import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext } from "@tanstack/react-router";
import { fetchContactInfo } from "@/lib/api/contact";
import { getSiteSetting, type SiteSettingItem } from "@/lib/api/site-setting";
import type { ContactItem } from "@/lib/api/types";
import { getSession, type SessionResult } from "@/lib/auth-guard";
import { mediaUrl } from "@/lib/media";
import {
	absoluteUrl,
	DEFAULT_OG_IMAGE,
	jsonLd,
	SITE_DESCRIPTION,
	SITE_LOCALE,
	SITE_NAME,
	SITE_TAGLINE,
	siteJsonLd,
} from "@/lib/seo";
import { cachedPublic } from "@/lib/ssr-cache";
import appCss from "../styles.css?url";
import { ErrorComponent } from "./-components/ErrorComponent";
import { NotFoundComponent } from "./-components/NotFoundComponent";
import { RootLayout } from "./-components/RootLayout";
import { RootShell } from "./-components/RootShell";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
	head: ({ loaderData }) => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
			{ name: "theme-color", content: "#044dda" },
			{ name: "mobile-web-app-capable", content: "yes" },
			{ name: "apple-mobile-web-app-capable", content: "yes" },
			{ name: "apple-mobile-web-app-title", content: "MG Drive" },
			{ title: `${SITE_NAME} — ${SITE_TAGLINE}` },
			{ name: "description", content: SITE_DESCRIPTION },
			{ property: "og:title", content: `${SITE_NAME} — ${SITE_TAGLINE}` },
			{ property: "og:description", content: SITE_DESCRIPTION },
			{ property: "og:type", content: "website" },
			{ property: "og:site_name", content: SITE_NAME },
			{ property: "og:locale", content: SITE_LOCALE },
			{ property: "og:image", content: absoluteUrl(DEFAULT_OG_IMAGE) },
			{ name: "twitter:card", content: "summary_large_image" },
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
			{ rel: "icon", href: mediaUrl("/images/logo/favicon.ico"), type: "image/x-icon" },
			{ rel: "manifest", href: "/manifest.json" },
			{ rel: "apple-touch-icon", href: mediaUrl("/images/logo/icon-192.png") },
		],
		scripts: [
			{
				src: "/pwa-init.js",
				defer: true,
			},
			...jsonLd(
				siteJsonLd((loaderData as { contact?: ContactItem | null } | undefined)?.contact ?? null),
			),
		],
	}),

	beforeLoad: async () => {
		const auth = await getSession();
		return { auth };
	},
	loader: async ({ context: { queryClient } }) => {
		const [contactRes, siteSettingRes] = await Promise.all([
			cachedPublic("contact", () => fetchContactInfo().catch(() => ({ data: null }))),
			cachedPublic("site-setting", () => getSiteSetting().catch(() => ({ data: null }))),
		]);
		if (contactRes?.data) {
			queryClient.setQueryData(["contact-info"], contactRes.data);
		}
		if (siteSettingRes?.data) {
			queryClient.setQueryData(["site-setting"], siteSettingRes.data);
		}
		return {
			contact: contactRes?.data ?? null,
			siteSetting: siteSettingRes?.data ?? null,
		};
	},
	shellComponent: RootShell,
	component: RootRouteComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent,
});

function RootRouteComponent() {
	const { queryClient, auth } = Route.useRouteContext() as {
		queryClient: QueryClient;
		auth?: SessionResult | undefined;
	};
	const { contact, siteSetting } = Route.useLoaderData() as {
		contact?: ContactItem | null;
		siteSetting?: SiteSettingItem | null;
	};
	return (
		<RootLayout
			queryClient={queryClient}
			auth={auth}
			contact={contact ?? null}
			siteSetting={siteSetting ?? null}
		/>
	);
}
