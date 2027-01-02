import { licensePlugin } from "rolldown-license-plugin";
import { defineConfig } from "tsdown";

import packageJson from "./package.json" with { type: "json" };

import type { LicenseInfo } from "rolldown-license-plugin";
import type { UserConfig } from "tsdown";

const divider = "----------------------------------------";

function createBanner(deps: LicenseInfo[]) {
	const body = [];

	for (const dep of deps) {
		body.push(
			divider,
			`${dep.name}@${dep.version} (${dep.license})\n\n${dep.licenseText}`,
		);
	}

	return `/*! @license\n${body.join("\n\n").replace(/\*\//g, "* /")}\n*/\n`;
}

function licenses() {
	let licenseBanner = "";

	return {
		outputOptions: { legalComments: "inline" },
		plugins: [
			licensePlugin({
				done: (deps) => {
					licenseBanner = createBanner(deps);
				},
			}),

			{
				name: "prepend-license-banner",
				generateBundle: (_, bundle) => {
					if (!licenseBanner) return;

					for (const chunk of Object.values(bundle)) {
						if (chunk.type !== "chunk") continue;

						chunk.code = licenseBanner + chunk.code;
					}
				},
			},
		],
	} satisfies Pick<UserConfig, "plugins" | "outputOptions">;
}

export default defineConfig([
	{
		clean: true,
		entry: { preload: "src/preload.ts", electron: "src/electron.ts" },
		platform: "node",
		target: "node24",
		format: ["esm"],
		define: { BRIDGE_VERSION: JSON.stringify(packageJson.version) },
		...licenses(),
	},
	{
		entry: "src/browser.ts",
		platform: "browser",
		target: "chrome130",
		format: ["esm"],
		define: { BRIDGE_VERSION: JSON.stringify(packageJson.version) },
		...licenses(),
	},
]);
