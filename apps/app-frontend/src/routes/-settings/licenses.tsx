import { Card } from "design-system/components";

import { ipcApi } from "~/rtk/services/ipc";

export function Licenses() {
	const { data: licenses } = ipcApi.useGetThirdPartyLicensesQuery();

	return (
		<Card.Root>
			<Card.Header>
				<Card.Title>Third Party Licenses</Card.Title>
			</Card.Header>
			<Card.Content>
				<pre className="max-h-[50vh] min-h-100 w-full overflow-x-hidden overflow-y-auto rounded bg-muted p-2 text-sm wrap-anywhere whitespace-pre-wrap">
					{licenses?.markdown}
				</pre>
			</Card.Content>
		</Card.Root>
	);
}
