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

type PnpmLicense = z.infer<typeof pnpmLicenseSchema>;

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

interface GetLicensesSources {
	title: string;
	workspaceMember?: string | undefined;
	viteLicenseJsonPath?: string | undefined;
}

interface GetLicensesConfig {
	sources: GetLicensesSources[];
	onFailedPnpmLicenses?: OnFailedPnpmLicenses | undefined;
}

function pnpmLicenseCompat(input: PnpmLicense): QuantcoLicenseResolverInput {
	return {
		...input,
		version: input.versions[0] ?? "<unknown>",
		path: input.paths[0] ?? "<unknown>",
		license: input.license ?? "<unknown>",
	};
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
	const compat = Object.values(pnpmLicenses).flat().map(pnpmLicenseCompat);
	const resolved = await resolveLicensesBestEffort(compat);

	onFailedLicenses?.(resolved.failed);

	return resolved.successful.map((pkg) => ({
		name: pkg.name,
		version: pkg.version,
		license: pkg.license,
		licenseText: pkg.licenseText,
	}));
}

async function getViteLicenses(
	jsonFilepath: string,
): Promise<NormalizedLicense[]> {
	const content = await fs.readFile(jsonFilepath, { encoding: "utf8" });

	return viteLicensesOutputSchema.parse(JSON.parse(content)).map((pkg) => ({
		name: pkg.name,
		version: pkg.version,
		license: pkg.identifier,
		licenseText: pkg.text,
	}));
}

function dedupe(licenses: NormalizedLicense[]): NormalizedLicense[] {
	const seen = new Map<string, NormalizedLicense>();

	for (const license of licenses) {
		const key = `${license.name}@${license.version}`;
		const existing = seen.get(key);

		if (!existing?.licenseText) seen.set(key, license);
	}

	return Array.from(seen.values());
}

interface SourcedLicenses {
	title: string;
	licenses: NormalizedLicense[];
}

async function getLicensesForSources(
	sources: GetLicensesSources,
	onFailedPnpmLicenses?: OnFailedPnpmLicenses,
): Promise<SourcedLicenses[]> {
	if (!sources.viteLicenseJsonPath && !sources.workspaceMember) {
		console.warn(
			styleText(
				"yellow",
				`neither viteLicenseJsonPath nor workspaceMember is specified for ${sources.title}.`,
			),
		);

		return [];
	}

	const viteLicenses = sources.viteLicenseJsonPath
		? await getViteLicenses(sources.viteLicenseJsonPath)
		: [];
	const pnpmLicenses = sources.workspaceMember
		? await getPnpmLicensesForWorkspaceMember(
				sources.workspaceMember,
				onFailedPnpmLicenses,
			)
		: [];

	return [
		{
			title: sources.title,
			licenses: dedupe([...pnpmLicenses, ...viteLicenses]),
		},
	];
}

async function getLicenses(
	config: GetLicensesConfig,
	onFailedPnpmLicenses?: OnFailedPnpmLicenses,
): Promise<SourcedLicenses[]> {
	const sourcedLicenses = await Promise.all(
		config.sources.map((source) =>
			getLicensesForSources(source, onFailedPnpmLicenses),
		),
	);

	return sourcedLicenses.flat();
}

function createLicenseSourceText(input: SourcedLicenses) {
	const entries = input.licenses.map((pkg) => {
		return [
			`### ${pkg.name} - ${pkg.version}${pkg.license ? ` (${pkg.license})` : ""}`,
			pkg.licenseText.trim(),
		];
	});

	return [`## ${input.title}`, ...entries.flat()];
}

function createLicenseText(input: SourcedLicenses[]): string {
	const entries = input
		.flatMap((sourced) => createLicenseSourceText(sourced))
		.filter(Boolean);

	return [
		"# Licenses",
		"The listed software includes dependencies that contain the following licenses:",
		...entries,
	].join("\n\n");
}

export { getLicenses, createLicenseText };
export type { GetLicensesConfig, GetLicensesSources, OnFailedPnpmLicenses };
