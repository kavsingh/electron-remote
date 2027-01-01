import os from "node:os";

import { app } from "electron";
import { ResultAsync } from "neverthrow";
import { mem } from "systeminformation";

import type { AppInfo } from "@app/bridge/electron";
import type { SystemStats } from "@app/shared/common/system";

type ArchitectureInfo = Pick<AppInfo, "appArch" | "osArch">;

function getArchitectureInfo(): ArchitectureInfo {
	const appArch = process.arch;
	let osArch: NodeJS.Architecture = appArch;

	if (app.runningUnderARM64Translation) {
		osArch = "arm64";
	} else if (process.platform === "linux" && appArch === "x64") {
		const cpuModel = os.cpus()[0]?.model.toLowerCase() ?? "";

		if (/arm|aarch64|cortex|apple|neoverse|snapdragon/.test(cpuModel)) {
			osArch = "arm64";
		}
	}

	return { appArch, osArch };
}

function getSystemStats(): ResultAsync<SystemStats, Error> {
	return ResultAsync.fromPromise(
		mem(),
		(cause) => new Error("Failed to get system memory info", { cause }),
	).map((memInfo) => ({
		memTotal: String(memInfo.total),
		memUsed: String(memInfo.active),
		memAvailable: String(memInfo.available),
		sampledAt: String(Date.now()),
	}));
}

export { getArchitectureInfo, getSystemStats };
