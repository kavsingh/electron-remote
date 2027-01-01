import fs from "node:fs/promises";
import path from "node:path";

import { licenseFileSchema } from "@app/shared/common/licenses";
import { app } from "electron";

export async function readThirdPartyLicenses() {
	const resourcesPath = app.isPackaged
		? process.resourcesPath
		: path.resolve(import.meta.dirname, "..");

	const markdownPath = path.resolve(resourcesPath, "LICENSES.third-party.md");
	const jsonPath = path.resolve(resourcesPath, "LICENSES.third-party.json");

	const json: unknown = JSON.parse(
		await fs.readFile(jsonPath, { encoding: "utf8" }),
	);

	return licenseFileSchema.parse({
		json,
		markdown: await fs.readFile(markdownPath, { encoding: "utf8" }),
	});
}
