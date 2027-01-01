import { execSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import { styleText } from "node:util";

import { resolveLicensesBestEffort } from "@quantco/pnpm-licenses";
import { z } from "zod";

const repoRoot = path.resolve(import.meta.dirname, "../../");

const pnpmLicenseSchema = z.object({
	name: z.string(),
	versions: z.string().array(),
	paths: z.string().array(),
	license: z.string().optional(),
	author: z.string().optional(),
	homepage: z.string().optional(),
	description: z.string().optional(),
});

const pnpmLicensesOutputSchema = z.record(
	z.string(),
	z.array(pnpmLicenseSchema),
);

const viteLicenseSchema = z.object({
	name: z.string(),
	version: z.string(),
	identifier: z.string(),
	text: z.string(),
});

const viteLicensesOutputSchema = z.array(viteLicenseSchema);

type QuantcoLicenseResolverInput = Parameters<
	typeof resolveLicensesBestEffort
>[0][number];

type QuantcoResolveLicensesResult = Awaited<
	ReturnType<typeof resolveLicensesBestEffort>
>;

type QuantcoFailedLicense = QuantcoResolveLicensesResult["failed"][number];

type OnFailedPnpmLicenses = (failed: QuantcoFailedLicense[]) => void;

interface NormalizedLicense {
	name: string;
	version: string;
	license: string;
	licenseText: string;
}

interface AggregatedLicense {
	name: string;
	version: string;
	licenses: Array<{ license: string; text: string }>;
}

interface GetLicensesConfig {
	workspaceMembers: string[];
	viteLicenseJsonPaths: string[];
	onFailedPnpmLicenses?: OnFailedPnpmLicenses | undefined;
}

function aggregate(licenses: NormalizedLicense[]): AggregatedLicense[] {
	const seen = new Map<string, AggregatedLicense>();

	for (const license of licenses) {
		const key = `${license.name}@${license.version}`;
		const existing = seen.get(key);

		if (!existing) {
			seen.set(key, {
				name: license.name,
				version: license.version,
				licenses: [{ license: license.license, text: license.licenseText }],
			});

			continue;
		}

		if (!existing.licenses.some((l) => l.text === license.licenseText)) {
			existing.licenses.push({
				license: license.license,
				text: license.licenseText,
			});
		}
	}

	return Array.from(seen.values());
}

async function getPnpmLicensesForWorkspaceMember(
	name: string,
	onFailedLicenses?: OnFailedPnpmLicenses,
): Promise<NormalizedLicense[]> {
	const pnpmResult = execSync(
		`pnpm licenses list --json --prod --filter ${name}`,
		{ encoding: "utf8", cwd: repoRoot },
	);

	const pnpmLicenses = pnpmLicensesOutputSchema.parse(JSON.parse(pnpmResult));
	const compat = Object.values(pnpmLicenses)
		.flat()
		.map((pkg): QuantcoLicenseResolverInput => {
			return Object.assign(pkg, {
				version: pkg.versions[0] ?? "<unknown>",
				path: pkg.paths[0] ?? "<unknown>",
				license: pkg.license ?? "<unknown>",
			});
		});
	const resolved = await resolveLicensesBestEffort(compat);

	onFailedLicenses?.(resolved.failed);

	return resolved.successful.map((pkg) => ({
		name: pkg.name.trim(),
		version: pkg.version.trim(),
		license: pkg.license.trim(),
		licenseText: pkg.licenseText.trim(),
	}));
}

async function getViteLicenses(
	jsonFilepath: string,
): Promise<NormalizedLicense[]> {
	const content = await fs.readFile(jsonFilepath, { encoding: "utf8" });

	return viteLicensesOutputSchema.parse(JSON.parse(content)).map((pkg) => ({
		name: pkg.name.trim(),
		version: pkg.version.trim(),
		license: pkg.identifier.trim(),
		licenseText: pkg.text.trim(),
	}));
}

async function getLicenses(
	config: GetLicensesConfig,
	onFailedPnpmLicenses?: OnFailedPnpmLicenses,
): Promise<AggregatedLicense[]> {
	if (!config.viteLicenseJsonPaths.length && !config.workspaceMembers.length) {
		console.warn(styleText("yellow", "no licenses sources specified"));

		return [];
	}

	const results = await Promise.all([
		...config.viteLicenseJsonPaths.map(getViteLicenses),
		...config.workspaceMembers.map((workspaceMember) => {
			return getPnpmLicensesForWorkspaceMember(
				workspaceMember,
				onFailedPnpmLicenses,
			);
		}),
	]);

	return aggregate(results.flat());
}

function createLicenseText(input: AggregatedLicense[]): string {
	const entries = input.flatMap((pkg) => {
		return pkg.licenses.flatMap((license) => [
			`### ${pkg.name} - ${pkg.version}${license.license ? ` (${license.license})` : ""}`,
			license.text,
		]);
	});

	return [
		"# Licenses",
		"This software includes dependencies that contain the following licenses:",
		...entries,
	].join("\n\n");
}

export { getLicenses, createLicenseText };
export type { GetLicensesConfig, OnFailedPnpmLicenses, AggregatedLicense };
