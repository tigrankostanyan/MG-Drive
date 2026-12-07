import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

type Env = {
	VITE_SITE_URL?: string;
	VITE_GOOGLE_CLIENT_ID?: string;
	VITE_SENTRY_DSN?: string;
	VITE_SENTRY_ENVIRONMENT?: string;
	API_URL?: string;
	SENTRY_ORG?: string;
	SENTRY_PROJECT?: string;
	SENTRY_AUTH_TOKEN?: string;
} & Record<string, string>;

export default defineConfig(async ({ command, mode }) => {
	const env = loadEnv(mode, process.cwd(), "") as Env;
	// Inline VITE_* environment variables into import.meta.env for client-side access.
	// Do NOT inline process.env.API_URL or process.env.NODE_ENV into production builds,
	// so the Nitro Node server always reads runtime environment variables.
	const envDefine: Record<string, string> = {};
	for (const [key, value] of Object.entries(env)) {
		if (key.startsWith("VITE_")) {
			envDefine[`import.meta.env.${key}`] = JSON.stringify(value);
		}
	}

	const plugins = [
		tanstackStart({
			importProtection: {
				behavior: "error",
				client: {
					files: ["**/server/**"],
					specifiers: ["server-only"],
				},
			},
			// Redirect TanStack Start's bundled server
			server: { entry: "server" },
		}),
		react(),
		tailwindcss(),
	];

	// SSR deploy layer — only needed for production builds
	if (command === "build") {
		const { nitro } = await import("nitro/vite");
		// inlineDynamicImports avoids a Nitro 3 beta chunk-splitting bug that
		// emits stale cross-chunk re-exports (breaks the Node SSR server).
		plugins.push(
			nitro({
				defaultPreset: "node-server",
				minify: false,
				inlineDynamicImports: true,
				compressPublicAssets: { gzip: true, brotli: true },
				routeRules: {
					"/assets/**": {
						headers: { "cache-control": "public, max-age=31536000, immutable" },
					},
					"/models/**": {
						headers: { "cache-control": "public, max-age=31536000, immutable" },
					},
					"/draco/**": {
						headers: { "cache-control": "public, max-age=31536000, immutable" },
					},
					"/manifest.json": {
						headers: { "cache-control": "public, max-age=86400" },
					},
					"/pwa-init.js": {
						headers: { "cache-control": "public, max-age=86400" },
					},
				},
			}),
		);
	}

	// Upload source maps to Sentry when release credentials are configured.
	const org = env.SENTRY_ORG;
	const project = env.SENTRY_PROJECT;
	const authToken = env.SENTRY_AUTH_TOKEN;
	if (org && project && authToken) {
		const { sentryTanstackStart } = await import("@sentry/tanstackstart-react/vite");
		plugins.push(sentryTanstackStart({ org, project, authToken }));
	}

	return {
		define: envDefine,
		server: {
			host: "::",
			port: 8080,
			allowedHosts: [".trycloudflare.com"],
			proxy: {
				"/api": {
					target: env.API_URL || "http://localhost:3300",
					changeOrigin: true,
					secure: false,
					xfwd: true,
					// Vite's proxy types are not exported; use biome-ignore for the configure callback
					// biome-ignore lint/suspicious/noExplicitAny: Vite proxy types are not exported
					configure: (proxy: any, options: any) => {
						// Tune keep-alive on the proxy target so the Vite dev server
						// reuses connections to the backend instead of opening/closing
						// per request, which causes intermittent ECONNREFUSED errors.
						void new URL(options.target);
						// biome-ignore lint/suspicious/noExplicitAny: Vite proxy request type not exported
						proxy.on("proxyReq", (proxyReq: any) => {
							proxyReq.setHeader("Connection", "keep-alive");
						});
						// biome-ignore lint/suspicious/noExplicitAny: Vite proxy error handler types not exported
						proxy.on("error", (err: any, _req: any, res: any) => {
							if (res.headersSent) return;
							if (err.code === "ECONNREFUSED") {
								res.setHeader("Content-Type", "application/json");
								res.writeHead(502);
								res.end(
									JSON.stringify({
										status: "error",
										code: "BAD_GATEWAY",
										message:
											"Backend is not reachable. Ensure the dev server is running on port 3300.",
									}),
								);
							}
						});
					},
				},
				"/images": {
					target: env.API_URL || "http://localhost:3300",
					changeOrigin: true,
					secure: false,
					xfwd: true,
				},
			},
		},
		resolve: {
			tsconfigPaths: true,
			dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
		},
		optimizeDeps: {
			include: [
				"three",
				"three/examples/jsm/loaders/DRACOLoader.js",
				"three/examples/jsm/loaders/GLTFLoader.js",
			],
		},
		plugins,
	};
});
