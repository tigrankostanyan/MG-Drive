const VERSION = "v4";
const STATIC_CACHE = `mg-static-${VERSION}`;
const OFFLINE_URL = "/offline.html";

const PRECACHE = [
	OFFLINE_URL,
	"/manifest.json",
	"/images/logo/favicon.ico",
	"/images/logo/icon-192.png",
	"/images/logo/icon-512.png",
	"/images/logo/logo.png",
];

self.addEventListener("install", (event) => {
	event.waitUntil(
		caches
			.open(STATIC_CACHE)
			.then((cache) => Promise.allSettled(PRECACHE.map((item) => cache.add(item))))
			.then(() => self.skipWaiting()),
	);
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) =>
				Promise.all(keys.filter((k) => k !== STATIC_CACHE).map((k) => caches.delete(k))),
			)
			.then(() => self.clients.claim()),
	);
});

function isHeavyRuntimeAsset(url) {
	return url.pathname.startsWith("/models/") || url.pathname.startsWith("/draco/");
}

function isGatedMedia(url) {
	return url.pathname.startsWith("/images/questions/") || url.pathname.startsWith("/images/users/");
}

function isStaticAsset(url) {
	if (isGatedMedia(url)) return false;
	return (
		url.pathname.startsWith("/assets/") ||
		url.pathname.startsWith("/images/") ||
		isHeavyRuntimeAsset(url) ||
		/\.(?:png|jpg|jpeg|webp|svg|ico|woff2?|css|js|glb|wasm)$/.test(url.pathname)
	);
}

self.addEventListener("fetch", (event) => {
	const { request } = event;
	if (request.method !== "GET") return;

	const url = new URL(request.url);
	if (url.origin !== self.location.origin) return;
	if (
		url.pathname.startsWith("/api/") ||
		url.pathname.startsWith("/telemetry") ||
		url.pathname.startsWith("/monitor") ||
		url.pathname.startsWith("/health") ||
		url.pathname === "/sw.js"
	) {
		return;
	}

	if (request.mode === "navigate") {
		event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
		return;
	}

	if (isHeavyRuntimeAsset(url)) {
		event.respondWith(
			caches.open(STATIC_CACHE).then(async (cache) => {
				const cached = await cache.match(request);
				if (cached) return cached;
				const res = await fetch(request);
				if (res.ok) cache.put(request, res.clone());
				return res;
			}),
		);
		return;
	}

	if (isStaticAsset(url)) {
		const immutable = url.pathname.startsWith("/assets/");
		event.respondWith(
			caches.open(STATIC_CACHE).then(async (cache) => {
				const cached = await cache.match(request);
				if (immutable && cached) return cached;
				const network = fetch(request)
					.then((res) => {
						if (res.ok) cache.put(request, res.clone());
						return res;
					})
					.catch(() => cached || new Response("", { status: 503 }));
				return cached || network;
			}),
		);
	}
});
