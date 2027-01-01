import fs from "node:fs/promises";
import path from "node:path";
import { styleText } from "node:util";

import bundleObfuscator from "vite-plugin-bundle-obfuscator";

import { getLicenses, createLicenseText } from "./licenses.ts";

import type { GetLicensesConfig, OnFailedPnpmLicenses } from "./licenses.ts";
import type { ConfigEnv, Plugin, PluginOption } from "vite";

function ensureProtected(protectedStrings: string[]): Plugin {
	return {
		name: "ensure-protected-strings",
		apply: "build",
		enforce: "post",
		generateBundle(_, bundle) {
			console.log("\nensuring protected strings are not present in bundle...");

			for (const output of Object.values(bundle)) {
				const code =
					output.type === "chunk" ? output.code : output.source.toString();

				if (protectedStrings.some((str) => !!str && code.includes(str))) {
					// oxlint-disable-next-line eslint-js/no-restricted-syntax
					throw new Error(
						"obfuscation failed: protected string found in bundle",
					);
				}
			}
		},
	};
}

function obfuscator(
	configEnv: ConfigEnv,
	protectedStrings?: string[],
): PluginOption[] {
	const base = bundleObfuscator({
		enable: configEnv.mode === "production",
		apply: "build",
		excludes: [/node_modules/],
		options: {
			optionsPreset: "default",
			sourceMap: true,
			...(protectedStrings?.length
				? {
						forceTransformStrings: protectedStrings,
						stringArrayEncoding: ["base64"],
					}
				: {}),
		},
	});

	return protectedStrings?.length
		? [base, ensureProtected(protectedStrings)]
		: [base];
}

const warnOnFailed: OnFailedPnpmLicenses = (failed) => {
	if (failed.length > 0) {
		console.error(
			styleText(
				"red",
				"Failed to resolve licenses for some pnpm dependencies:",
			),
		);
		console.error(failed.map((f) => f.name).join("\n"));
	}
};

function prepareLicenseFile(
	destDir: string,
	fileName: string,
	getLicensesConfig: GetLicensesConfig,
): Plugin {
	return {
		name: "prepare-license-file",
		apply: "build",
		enforce: "post",
		closeBundle: {
			order: "post",
			async handler() {
				console.info("\ngenerating license file...");

				const licenses = await getLicenses({
					...getLicensesConfig,
					onFailedPnpmLicenses:
						getLicensesConfig.onFailedPnpmLicenses ?? warnOnFailed,
				});

				const outDir = path.resolve(destDir);

				await fs.mkdir(outDir, { recursive: true });
				await Promise.all([
					fs.writeFile(
						path.join(outDir, `${fileName}.json`),
						JSON.stringify(licenses, null, 2),
						"utf8",
					),
					fs.writeFile(
						path.join(outDir, `${fileName}.md`),
						createLicenseText(licenses),
						"utf8",
					),
				]);
			},
		},
	};
}

export { obfuscator, prepareLicenseFile };
export type { GetLicensesConfig, OnFailedPnpmLicenses };
