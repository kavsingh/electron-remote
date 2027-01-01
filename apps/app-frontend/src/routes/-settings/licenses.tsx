import { Card } from "design-system/components";
import { Markdown } from "markdown-to-jsx/react";

import { ipcApi } from "~/rtk/services/ipc";

export function Licenses() {
	const { data: licenses } = ipcApi.useGetThirdPartyLicensesQuery();

	return (
		<Card.Root>
			<Card.Header>
				<Card.Title>Third Party Licenses</Card.Title>
			</Card.Header>
			<Card.Content>
				<div className="max-h-[50vh] min-h-100 w-full overflow-x-hidden overflow-y-auto">
					<Markdown
						className="select-text"
						options={{
							overrides: {
								h1: {
									props: {
										component: "h4",
										className: "text-xl font-bold mb-4",
									},
								},
								h2: {
									props: {
										component: "h5",
										className:
											"text-lg font-bold my-4 pt-3 border-t border-t-border",
									},
								},
								p: { props: { className: "text-sm mt-2" } },
								a: {
									props: {
										className: "text-blue-600 underline",
										target: "_blank",
									},
								},
							},
						}}
					>
						{licenses?.markdown ?? null}
					</Markdown>
				</div>
			</Card.Content>
		</Card.Root>
	);
}
