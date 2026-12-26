import { defineConfig } from "@playwright/test";
import { config } from "repo/config";

export default defineConfig({
	webServer: {
		command: "pnpm exec vite preview --strictPort",
		cwd: config.frontendRoot,
		url: `http://127.0.0.1:${config.frontendPreviewServerOptions.port}`,
		timeout: 60_000,
		stdout: "pipe",
	},
	projects: [{ name: "tests", testDir: "tests", testMatch: "**/*.test.ts" }],
	outputDir: "reports/results",
	reporter: process.env["CI"]
		? [["github"], ["html", { outputFolder: "reports/html", open: "never" }]]
		: [
				["list"],
				["html", { outputFolder: "reports/html", open: "on-failure" }],
			],
});
