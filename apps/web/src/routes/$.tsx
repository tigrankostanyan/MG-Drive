import { createFileRoute, notFound } from "@tanstack/react-router";
import { privateSeo } from "@/lib/seo";
import { NotFoundComponent } from "./-components/NotFoundComponent";

/** Catch-all route. */
export const Route = createFileRoute("/$")({
	beforeLoad: () => {
		throw notFound();
	},
	head: () =>
		privateSeo(
			"Էջը չի գտնվել — MG Drive",
			"Ձեր փնտրած էջը գոյություն չունի կամ տեղափոխվել է։ Վերադարձեք գլխավոր էջ։",
		),
	notFoundComponent: NotFoundComponent,
});
