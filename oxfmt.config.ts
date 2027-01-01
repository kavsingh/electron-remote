import { defineConfig } from "oxfmt";

import type { OxfmtConfig } from "oxfmt";

export default defineConfig({
	ignorePatterns: [
		"**/.turbo/**",
		"**/.agents/**",
		"**/dist/**",
		"**/out/**",
		"**/gen/**",
		"**/dist-*/**",
		"**/reports/**",
		"**/target/**",
		"**/*.gen.*",
		"**/__generated__/**",
		"!**/__generated__/mocks/**",
		"**/pnpm-lock.yaml",
	],
	printWidth: 80,
	useTabs: true,
	sortImports: {
		order: "asc",
		groups: [
			["builtin"],
			["external"],
			["subpath", "internal"],
			["parent"],
			["sibling", "index"],
			["type"],
		],
	},
	overrides: [
		{ files: ["*.{json,jsonc}"], options: { trailingComma: "none" } },
		{ files: ["./pnpm-workspace.yaml"], options: { singleQuote: true } },
	],
} satisfies OxfmtConfig);
