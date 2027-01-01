import { baseConfig } from "code-config/oxlint";
import { defineConfig } from "oxlint";

import type { OxlintConfig } from "oxlint";

export default defineConfig({
	ignorePatterns: [
		".turbo/*",
		".agents/**",
		".temp/*",
		"target/*",
		"apps/*",
		"packages/*",
		"pnpm-*.yaml",
	],
	extends: [baseConfig],
} satisfies OxlintConfig);
