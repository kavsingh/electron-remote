import { createBridge } from "@app/bridge/preload";
import { contextBridge, ipcRenderer } from "electron";

import type { StaticApi } from "@app/bridge/preload";

// oxlint-disable-next-line typescript/no-unnecessary-type-parameters
function getArgumentValue<TVal extends string = string>(
	key: string,
): TVal | undefined {
	const val = process.argv
		.find((arg) => arg.startsWith(`--${key}=`))
		?.split("=")[1];

	// oxlint-disable-next-line typescript/no-unsafe-type-assertion
	return val as TVal | undefined;
}

function getList(key: string): string[] {
	const items: string[] = [];
	const value = getArgumentValue(key);

	if (!value) return items;

	for (const arg of value.split(",")) items.push(arg.trim());

	return items;
}

const appInfo: StaticApi["appInfo"] = {
	isPackaged: getArgumentValue("is-packaged") === "true",
	appVersion: getArgumentValue("app-version") ?? "0.0.0",
	electronVersion: process.versions.electron,
	appArch: getArgumentValue<NodeJS.Architecture>("app-arch") ?? process.arch,
	osArch: getArgumentValue<NodeJS.Architecture>("os-arch") ?? process.arch,
	platform: process.platform,
	platformVersion: process.getSystemVersion(),
	supportedIpc: {
		invoke: getList("supported-ipc-invoke"),
		events: getList("supported-ipc-events"),
	},
};

process.once("loaded", () => {
	const { namespace, api } = createBridge({ appInfo }, ipcRenderer);

	contextBridge.exposeInMainWorld(namespace, api);
});
