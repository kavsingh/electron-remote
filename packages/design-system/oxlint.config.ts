import { baseConfig, reactConfig, tailwindcssConfig } from "code-config/oxlint";
import { defineConfig } from "oxlint";

import type { OxlintConfig } from "oxlint";

const react = reactConfig({
	files: ["./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}"],
});
const tailwindcss = tailwindcssConfig({
	cwd: import.meta.dirname,
	entryPoint: "index.css",
	files: ["./components/**/*.{ts,tsx}"],
});

const config: OxlintConfig = defineConfig({
	extends: [baseConfig, react, tailwindcss],
	env: { node: true, browser: false },
	ignorePatterns: [
		"dist/**",
		"out/**",
		"reports/**",
		"**/*.gen.*",
		"**/__generated__/**",
		"!**/__generated__/__mocks__/**",
	],
	settings: {
		...baseConfig.settings,
		...react.settings,
		...tailwindcss.settings,
		vitest: { typecheck: true },
	},
	overrides: [
		{
			files: ["./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}"],
			env: { node: false, browser: true },
			rules: {
				"eslint/no-console": "error",

				"import/no-nodejs-modules": "error",
				"import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
			},
		},
	],
} satisfies OxlintConfig);

export default config;
