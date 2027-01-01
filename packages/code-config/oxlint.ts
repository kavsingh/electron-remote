import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "oxlint";
import { tailwindcss } from "oxlint-tailwindcss/config";

import type { ExternalPluginEntry, OxlintConfig } from "oxlint";

function resolvePath(specifier: string): string {
	return fileURLToPath(import.meta.resolve(specifier));
}

function resolvePlugin(plugin: ExternalPluginEntry): ExternalPluginEntry {
	return typeof plugin === "string"
		? resolvePath(plugin)
		: { ...plugin, specifier: resolvePath(plugin.specifier) };
}

const baseConfig: OxlintConfig = defineConfig({
	options: {
		typeAware: true,
		typeCheck: true,
		maxWarnings: 0,
		reportUnusedDisableDirectives: "error",
	},
	categories: { correctness: "error", suspicious: "error", perf: "error" },
	plugins: ["oxc", "eslint", "typescript", "import", "promise", "unicorn"],
	jsPlugins: [
		resolvePlugin({ name: "eslint-js", specifier: "oxlint-plugin-eslint" }),
	],
	rules: {
		"eslint/curly": ["error", "multi-line", "consistent"],
		"eslint/eqeqeq": "error",
		"eslint/no-plusplus": ["error", { allowForLoopAfterthoughts: true }],
		"eslint/no-shadow": ["error", { ignoreTypeValueShadow: false }],
		"no-underscore-dangle": "off",
		"eslint/no-unreachable": "error",
		"eslint/no-unused-vars": [
			"error",
			{
				args: "all",
				argsIgnorePattern: "^_",
				caughtErrors: "all",
				caughtErrorsIgnorePattern: "^_",
				destructuredArrayIgnorePattern: "^_",
				varsIgnorePattern: "^_",
				ignoreRestSiblings: true,
			},
		],
		"eslint/no-use-before-define": "error",

		"import/consistent-type-specifier-style": ["error", "prefer-top-level"],
		"import/exports-last": "error",
		"import/group-exports": "error",
		"import/no-cycle": "error",
		"import/no-default-export": "error",
		"import/no-duplicates": ["error", { considerQueryString: true }],
		"import/no-mutable-exports": "error",

		"promise/always-return": ["error", { ignoreLastCallback: true }],

		"unicorn/catch-error-name": ["error", { name: "cause" }],
		"unicorn/filename-case": ["error", { cases: { kebabCase: true } }],
		"unicorn/prefer-node-protocol": "error",
		"unicorn/prefer-type-error": "error",

		"eslint-js/no-restricted-syntax": [
			"error",
			{ selector: "ThrowStatement", message: "Never throw." },
		],

		// enable rules from "pedantic", "style" and "nursery" for typescript
		// @TODO: refactor using https://github.com/oxc-project/oxc/issues/19486
		// if-and-when it lands
		"typescript/adjacent-overload-signatures": "error",
		"typescript/array-type": ["error", { default: "array-simple" }],
		"typescript/consistent-generic-constructors": ["error", "constructor"],
		"typescript/consistent-indexed-object-style": ["error", "record"],
		"typescript/consistent-return": "error",
		"typescript/consistent-type-assertions": [
			"error",
			{ assertionStyle: "as" },
		],
		"typescript/consistent-type-definitions": ["error", "interface"],
		"typescript/consistent-type-exports": "error",
		"typescript/no-confusing-void-expression": [
			"error",
			{ ignoreVoidOperator: true, ignoreVoidReturningFunctions: true },
		],
		"typescript/no-deprecated": "error",
		"typescript/no-empty-interface": ["error", { allowSingleExtends: true }],
		"typescript/no-explicit-any": "error",
		"typescript/no-import-type-side-effects": "error",
		"typescript/no-inferrable-types": "error",
		"typescript/no-invalid-void-type": [
			"error",
			{ allowInGenericTypeArguments: true },
		],
		"typescript/no-namespace": "error",
		"typescript/no-non-null-asserted-nullish-coalescing": "error",
		"typescript/no-non-null-assertion": "error",
		"typescript/no-misused-promises": "error",
		"typescript/no-unnecessary-condition": "error",
		"typescript/no-unnecessary-qualifier": "error",
		"typescript/no-unnecessary-type-parameters": "error",
		"typescript/no-unsafe-argument": "error",
		"typescript/no-unsafe-assignment": "error",
		"typescript/no-unsafe-call": "error",
		"typescript/no-unsafe-function-type": "error",
		"typescript/no-unsafe-member-access": "error",
		"typescript/no-unsafe-return": "error",
		"typescript/no-useless-default-assignment": "error",
		"typescript/only-throw-error": "error",
		"typescript/parameter-properties": ["error", { prefer: "class-property" }],
		"typescript/prefer-find": "error",
		"typescript/prefer-for-of": "error",
		"typescript/prefer-function-type": "error",
		"typescript/prefer-includes": "error",
		"typescript/prefer-nullish-coalescing": "error",
		"typescript/prefer-optional-chain": "error",
		"typescript/prefer-promise-reject-errors": "error",
		"typescript/prefer-readonly": "error",
		"typescript/prefer-reduce-type-parameter": "error",
		"typescript/prefer-regexp-exec": "error",
		"typescript/prefer-return-this-type": "error",
		"typescript/prefer-string-starts-ends-with": "error",
		"typescript/prefer-ts-expect-error": "error",
		"typescript/restrict-template-expressions": [
			"error",
			{ allowNumber: true },
		],
		"typescript/require-await": "error",
		"typescript/return-await": ["error", "error-handling-correctness-only"],
		"typescript/strict-void-return": "error",
		"typescript/switch-exhaustiveness-check": [
			"error",
			{
				allowDefaultCaseForExhaustiveSwitch: true,
				considerDefaultExhaustiveForUnions: true,
				requireDefaultForNonUnion: true,
			},
		],
		"typescript/unified-signatures": "error",
	},
	overrides: [
		{
			files: ["./*.config.{ts,js}", "./.*rc.{ts,js}"],
			plugins: ["import"],
			rules: { "import/no-default-export": "off" },
		},
	],
} satisfies OxlintConfig);

function reactConfig({ files }: { files: string[] }): OxlintConfig {
	return defineConfig({
		overrides: [
			{
				files,
				plugins: ["jsx-a11y", "react"],
				rules: {
					"jsx-a11y/control-has-associated-label": "off",
					"react/react-in-jsx-scope": "off",
				},
			},
		],
	} satisfies OxlintConfig);
}

const tailwindRecommended = tailwindcss({ recommended: true });

function tailwindcssConfig({
	cwd,
	entryPoint,
	files,
}: {
	cwd: string;
	entryPoint: string;
	files: string[];
}): OxlintConfig {
	return defineConfig({
		settings: { tailwindcss: { entryPoint: path.resolve(cwd, entryPoint) } },
		overrides: [
			{
				files,
				jsPlugins: tailwindRecommended.jsPlugins.map(resolvePlugin),
				rules: {
					...tailwindRecommended.rules,
					"tailwindcss/enforce-logical": "error",
					"tailwindcss/prefer-scale-token": "error",
					"tailwindcss/prefer-theme-tokens": "error",
				},
			},
		],
	} satisfies OxlintConfig);
}

export { baseConfig, reactConfig, tailwindcssConfig };
