import { z } from "zod";

interface LicensedDependency {
	name: string;
	version: string;
	licenses: Array<{ license: string; text: string }>;
}

const licensedDependencySchema: z.ZodType<LicensedDependency> = z.object({
	name: z.string(),
	version: z.string(),
	licenses: z.array(z.object({ license: z.string(), text: z.string() })),
});

interface LicenseFile {
	markdown: string;
	json: LicensedDependency[];
}

const licenseFileSchema: z.ZodType<LicenseFile> = z.object({
	markdown: z.string(),
	json: z.array(licensedDependencySchema),
});

export { licensedDependencySchema, licenseFileSchema };
export type { LicensedDependency, LicenseFile };
