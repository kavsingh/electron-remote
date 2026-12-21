import { defineConfig } from "tsdown";

import packageJson from "./package.json" with { type: "json" };

export default defineConfig([
	{
		clean: true,
		entry: { preload: "src/preload.ts", electron: "src/electron.ts" },
		platform: "node",
		target: "node24",
		format: ["esm"],
		define: { BRIDGE_VERSION: JSON.stringify(packageJson.version) },
	},
	{
		entry: "src/browser.ts",
		platform: "browser",
		target: "chrome130",
		format: ["esm"],
		define: { BRIDGE_VERSION: JSON.stringify(packageJson.version) },
	},
]);
