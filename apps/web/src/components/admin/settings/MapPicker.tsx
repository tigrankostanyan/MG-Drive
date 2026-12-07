import { ExternalLink, Loader2, MapPin, RotateCcw } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { AdminCard } from "@/components/admin/AdminCard";
import { PlainField } from "@/components/admin/AdminFields";
import { buildMapEmbedUrl, type LatLng, parseCoordsFromEmbed } from "@/lib/map-embed";
import { safeMapEmbedUrl } from "@/lib/safe-url";

const LeafletMap = lazy(() => import("./LeafletMap"));

const DEFAULT_CENTER: LatLng = { lat: 40.619275, lng: 43.970479 };

/** Client-only guard: Leaflet must not run during SSR. */
function useMounted(): boolean {
	const [mounted, setMounted] = useState(false);
	useEffect(() => setMounted(true), []);
	return mounted;
}

/** Google Map location picker. */
export function MapPicker({
	value,
	onChange,
}: {
	value: string;
	onChange: (value: string) => void;
}) {
	const mounted = useMounted();
	const [point, setPoint] = useState<LatLng>(() => parseCoordsFromEmbed(value) ?? DEFAULT_CENTER);

	// Follow external resets of the stored value (e.g. a fresh contact row).
	useEffect(() => {
		const parsed = parseCoordsFromEmbed(value);
		if (parsed) setPoint(parsed);
	}, [value]);

	const applyPoint = (next: LatLng) => {
		setPoint(next);
		onChange(buildMapEmbedUrl(next));
	};

	const previewSrc = safeMapEmbedUrl(value) ?? safeMapEmbedUrl(buildMapEmbedUrl(point));

	return (
		<AdminCard
			icon={MapPin}
			iconClassName="bg-[image:var(--gradient-accent)] shadow-lg shadow-accent/30"
			stripClassName="bg-[image:var(--gradient-accent)] opacity-10"
			title="Գտնվելու Վայրը Քարտեզի Վրա"
			description="Կտտացրեք քարտեզին, որպեսզի նշեք դպրոցի հասցեն։ Կետը ավտոմատ կցուցադրվի կայքի կոնտակտ բաժնում։"
			headerAction={
				<button
					type="button"
					onClick={() => applyPoint(DEFAULT_CENTER)}
					className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
				>
					<RotateCcw className="size-4 shrink-0" />
					Սկզբնական դիրք
				</button>
			}
		>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<div className="space-y-4">
					{mounted ? (
						<Suspense
							fallback={
								<div className="flex h-[320px] items-center justify-center rounded-2xl border border-slate-200 text-sm text-slate-500 dark:border-slate-800">
									<Loader2 className="size-4 animate-spin" />
									<span className="ml-2">Քարտեզը բեռնվում է...</span>
								</div>
							}
						>
							<LeafletMap point={point} onPick={applyPoint} />
						</Suspense>
					) : (
						<div className="h-[320px] animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
					)}

					<div className="grid grid-cols-2 gap-4">
						<PlainField
							label="Լայնություն (lat)"
							type="number"
							step="any"
							min={-90}
							max={90}
							value={String(point.lat)}
							onChange={(e) => {
								const lat = Number(e.target.value);
								if (Number.isFinite(lat) && lat >= -90 && lat <= 90) {
									applyPoint({ lat, lng: point.lng });
								}
							}}
						/>
						<PlainField
							label="Երկայնություն (lng)"
							type="number"
							step="any"
							min={-180}
							max={180}
							value={String(point.lng)}
							onChange={(e) => {
								const lng = Number(e.target.value);
								if (Number.isFinite(lng) && lng >= -180 && lng <= 180) {
									applyPoint({ lat: point.lat, lng });
								}
							}}
						/>
					</div>
				</div>

				<div className="space-y-3">
					<p className="text-xs font-bold uppercase tracking-wider text-slate-400">Նախադիտում</p>
					<div className="h-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
						{previewSrc ? (
							<iframe
								key={previewSrc}
								src={previewSrc}
								width="100%"
								height="100%"
								style={{ border: 0 }}
								loading="lazy"
								sandbox="allow-scripts allow-same-origin allow-popups"
								referrerPolicy="no-referrer-when-downgrade"
								title="Նշված վայրի նախադիտում"
								className="size-full"
							/>
						) : null}
					</div>
					<a
						href={buildMapEmbedUrl(point).replace("&output=embed", "")}
						target="_blank"
						rel="noopener noreferrer"
						className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:underline"
					>
						<ExternalLink className="size-4" />
						Բացել Google Maps-ում
					</a>
				</div>
			</div>
		</AdminCard>
	);
}
