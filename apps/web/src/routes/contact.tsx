import { createFileRoute } from "@tanstack/react-router";
import { ContactUs } from "@/components/home/ContactUs";
import { pageSeo, SITE_NAME } from "@/lib/seo";

const CONTACT_SEO = pageSeo({
	title: `Կապ մեզ հետ — ${SITE_NAME}`,
	description:
		"Կապվեք MG Drive ավտոդպրոցի հետ՝ դասընթացների, քննական թեստերի և գրանցման վերաբերյալ հարցերի համար։",
	path: "/contact",
});

export const Route = createFileRoute("/contact")({
	head: () => ({
		meta: CONTACT_SEO.meta,
		links: CONTACT_SEO.links,
	}),
	component: ContactPage,
});

function ContactPage() {
	return <ContactUs />;
}
