import type { ReactNode } from "react";
import { TabSkeleton } from "./AdminSkeletons";
import type { TabType } from "./types";

type GateResource = { ready: boolean; isError: boolean; retry: () => void };

/** Shows the tab skeleton while its data loads and an inline retry when loading fails. */
export function AdminTabGate({
	tab,
	resources,
	children,
}: {
	tab: TabType;
	resources: GateResource[];
	children: ReactNode;
}) {
	const failed = resources.filter((r) => r.isError && !r.ready);
	if (failed.length > 0) {
		return (
			<div
				role="alert"
				className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 dark:border-rose-800 dark:bg-rose-950/30"
			>
				<p className="text-sm text-rose-700 dark:text-rose-300">Տվյալների բեռնման սխալ</p>
				<button
					type="button"
					onClick={() => {
						for (const r of failed) r.retry();
					}}
					className="rounded-full border border-rose-200 bg-white px-4 py-1.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-transparent dark:text-rose-300"
				>
					Կրկին փորձել
				</button>
			</div>
		);
	}
	if (!resources.every((r) => r.ready)) return <TabSkeleton tab={tab} />;
	return <>{children}</>;
}
