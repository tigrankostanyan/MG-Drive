import type { ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ApiError } from "@/lib/api/client";
import { normalizeError } from "@/lib/api/errors";

export function CatalogErrorView({ error, reset }: ErrorComponentProps) {
	const normalizedError = normalizeError(error);

	let title = "Էջը չհաջողվեց բեռնել";
	let description = "Տեղի է ունեցել սխալ։ Կարող եք թարմացնել էջը կամ վերադառնալ գլխավոր էջ։";

	if (normalizedError.isAuthError && error instanceof ApiError) {
		if (error.message === "kicked_out") {
			title = "Նստաշրջանն ավարտվել է";
			description = "Ձեր հաշիվը մուտք է գործել այլ սարքից։ Խնդրում ենք մուտք գործել կրկին։";
		} else {
			title = "Նույնականացման սխալ";
			description = "Ձեզ դուրս կբերվի ինքնաշխատ։ Խնդրում ենք մուտք գործել կրկին։";
		}
	} else if (normalizedError.isNetworkError) {
		title = "Ցանցի կապ չկա";
		description = "Չհաջողվեց կապ հաստատել սերվերի հետ։ Խնդրում ենք ստուգել կապը և փորձել կրկին։";
	}

	return (
		<div className="w-full min-h-[calc(100vh-5rem)] bg-slate-50 dark:bg-slate-950 py-12 flex items-center justify-center">
			<EmptyState
				title={title}
				description={description}
				icon={<AlertTriangle className="size-6 stroke-[2]" />}
				action={<Button onClick={reset}>Կրկնել</Button>}
			/>
		</div>
	);
}
