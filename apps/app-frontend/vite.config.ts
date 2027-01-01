import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { config } from "repo/config";
import { obfuscator } from "repo/vite.plugins";
import { defineConfig } from "vite";
import { checker } from "vite-plugin-checker";

export default defineConfig((configEnv) => {
	const isTest = configEnv.mode === "test";

	return {
		outDir: config.frontendBuildDir,
		server: config.frontendDevServerOptions,
		preview: config.frontendPreviewServerOptions,
		resolve: { conditions: ["browser", configEnv.mode], tsconfigPaths: true },
		build: {
			cssMinify: configEnv.command === "build",
			license: { fileName: "license.json" },
		},
		plugins: [
			!isTest && devtools(),
			tanstackRouter(),
			react({ compiler: true }),
			tailwindcss(),
			obfuscator(configEnv),
			!isTest && checker({ oxlint: true, overlay: { initialIsOpen: false } }),
		],
	};
});
