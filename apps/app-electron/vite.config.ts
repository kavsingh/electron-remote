import path from "node:path";

import { config } from "repo/config";
import { obfuscator, prepareLicenseFile } from "repo/vite.plugins";
import { defineConfig } from "vite";
import { checker } from "vite-plugin-checker";
import electron from "vite-plugin-electron";

import packageJson from "./package.json" with { type: "json" };
import { prepareFrontend } from "./vite.plugins.ts";

const electronOutDir = path.dirname(config.electronEntry);
const baseOutDir = path.resolve(electronOutDir, "..");
const frontendOutDir = path.resolve(baseOutDir, "renderer");

const mainConfig = defineConfig((configEnv) => {
	return {
		resolve: { conditions: ["node", configEnv.mode], tsconfigPaths: true },
		build: {
			outDir: electronOutDir,
			minify: configEnv.command === "build" ? "terser" : false,
			rolldownOptions: { external: Object.keys(packageJson.dependencies) },
			license: { fileName: "license.json" },
		},
		plugins: [
			obfuscator(configEnv),
			configEnv.mode !== "test" && checker({ oxlint: true, overlay: false }),
		],
		define: {
			"import.meta.env.REMOTE_ENTRY_URL": JSON.stringify(
				configEnv.command === "serve"
					? `http://localhost:${config.frontendDevServerOptions.port}`
					: "http://localhost:5321",
			),
			"import.meta.env.REMOTE_ENTRY_URL_E2E": JSON.stringify(
				`http://localhost:${config.frontendPreviewServerOptions.port}`,
			),
		},
	};
});

const preloadConfig = defineConfig((configEnv) => {
	return {
		resolve: { conditions: ["node", configEnv.mode], tsconfigPaths: true },
		plugins: [
			obfuscator(configEnv),
			configEnv.mode !== "test" && checker({ oxlint: true, overlay: false }),
		],
		build: {
			outDir: electronOutDir,
			codeSplitting: false,
			minify: configEnv.command === "build" ? "terser" : false,
			rolldownOptions: {
				input: path.resolve(
					import.meta.dirname,
					"src/preload/preload-renderer.ts",
				),
				output: {
					format: "cjs",
					entryFileNames: "[name].cjs",
					chunkFileNames: "[name].cjs",
					assetFileNames: "[name].[ext]",
				},
			},
		},
	};
});

export { mainConfig };

export default defineConfig((configEnv) => {
	return {
		build: { outDir: electronOutDir, emptyOutDir: true },
		plugins: [
			electron([
				{ entry: "src/main/index.ts", vite: mainConfig(configEnv) },
				{ vite: preloadConfig(configEnv) },
			]),
			prepareFrontend(frontendOutDir),
			prepareLicenseFile(baseOutDir, "LICENSES.third-party", {
				sources: [
					{
						title: "App Electron",
						workspaceMember: "app-electron",
						viteLicenseJsonPath: path.resolve(electronOutDir, "license.json"),
					},
					{
						title: "App Frontend",
						workspaceMember: "app-frontend",
						viteLicenseJsonPath: path.resolve(frontendOutDir, "license.json"),
					},
				],
			}),
		],
	};
});
