import { useEffect, useRef } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import type { LatLng } from "@/lib/map-embed";
import "leaflet/dist/leaflet.css";

const OSM_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_ATTRIBUTION =
	'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Re-centres the map whenever the controlled point changes from outside. */
function Recenter({ point }: { point: LatLng }) {
	const map = useMap();
	useEffect(() => {
		map.setView([point.lat, point.lng]);
	}, [map, point.lat, point.lng]);
	return null;
}

function ClickHandler({ onPick }: { onPick: (point: LatLng) => void }) {
	useMapEvents({
		click(event) {
			onPick({ lat: event.latlng.lat, lng: event.latlng.lng });
		},
	});
	return null;
}

/** Interactive OpenStreetMap picker. */
export default function LeafletMap({
	point,
	onPick,
}: {
	point: LatLng;
	onPick: (point: LatLng) => void;
}) {
	// Keep Leaflet in charge of its own dragging vs. page scroll.
	const containerRef = useRef<HTMLDivElement>(null);

	return (
		<div
			ref={containerRef}
			className="h-[320px] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800"
		>
			<MapContainer
				center={[point.lat, point.lng]}
				zoom={16}
				scrollWheelZoom
				style={{ height: "100%", width: "100%" }}
			>
				<TileLayer url={OSM_URL} attribution={OSM_ATTRIBUTION} />
				<Marker position={[point.lat, point.lng]} />
				<ClickHandler onPick={onPick} />
				<Recenter point={point} />
			</MapContainer>
		</div>
	);
}
