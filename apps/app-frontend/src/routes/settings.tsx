import { createFileRoute } from "@tanstack/react-router";
import { Page } from "design-system/layouts";

import { Licenses } from "./-settings/licenses";
import { ThemeSwitch } from "./-settings/theme-switch";

function Settings() {
	return (
		<>
			<Page.Header>Settings</Page.Header>
			<Page.Content>
				<div className="space-y-6">
					<ThemeSwitch />
					<Licenses />
				</div>
			</Page.Content>
		</>
	);
}

export const Route = createFileRoute("/settings")({ component: Settings });
