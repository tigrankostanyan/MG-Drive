import { useId } from "react";

interface DaysRemainingCalendarProps {
	days: number;
	className?: string;
}

const RING_CENTERS = [27, 49, 71, 93] as const;
const LONG_SHADOW_STEPS = Array.from({ length: 28 }, (_, i) => i + 1);
const RING_SHADOW_STEPS = Array.from({ length: 14 }, (_, i) => i + 1);

/** Calendar badge showing remaining PRO access days. */
export function DaysRemainingCalendar({
	days,
	className = "size-11 sm:size-12",
}: DaysRemainingCalendarProps) {
	const uid = useId().replace(/:/g, "");
	const displayDays = Math.max(0, Math.floor(days));
	const label = `Մնացել է ${displayDays} օր`;
	const digits = String(displayDays);
	const fontSize = digits.length >= 3 ? 42 : 56;
	const textY = digits.length >= 3 ? 88 : 93;

	return (
		<div
			role="img"
			aria-label={label}
			title={label}
			data-testid="days-remaining-calendar"
			className={`relative inline-flex select-none items-center justify-center drop-shadow-[0_4px_10px_rgba(15,23,42,0.12)] transition-transform duration-200 hover:scale-105 ${className}`}
		>
			<svg
				viewBox="0 0 120 120"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				className="size-full overflow-visible"
				aria-hidden="true"
			>
				<defs>
					<clipPath id={`${uid}-card-clip`}>
						<rect x="4" y="13" width="112" height="103" rx="18" />
					</clipPath>
					<clipPath id={`${uid}-header-clip`}>
						<rect x="4" y="13" width="112" height="29" />
					</clipPath>
					<clipPath id={`${uid}-body-clip`}>
						<rect x="4" y="42" width="112" height="74" />
					</clipPath>

					<linearGradient
						id={`${uid}-body-grad`}
						x1="14"
						y1="20"
						x2="108"
						y2="114"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0%" stopColor="#FFFFFF" />
						<stop offset="60%" stopColor="#F3F4F6" />
						<stop offset="100%" stopColor="#E2E4E7" />
					</linearGradient>

					<linearGradient
						id={`${uid}-header-grad`}
						x1="60"
						y1="13"
						x2="60"
						y2="42"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0%" stopColor="#FF7575" />
						<stop offset="55%" stopColor="#EE3E3E" />
						<stop offset="100%" stopColor="#D62424" />
					</linearGradient>

					<linearGradient id={`${uid}-ring-grad`} x1="0" y1="0" x2="1" y2="0">
						<stop offset="0%" stopColor="#4F636E" />
						<stop offset="45%" stopColor="#2A3B44" />
						<stop offset="100%" stopColor="#172227" />
					</linearGradient>

					<linearGradient
						id={`${uid}-num-grad`}
						x1="60"
						y1="46"
						x2="60"
						y2="98"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0%" stopColor="#FF7070" />
						<stop offset="50%" stopColor="#EC3B3B" />
						<stop offset="100%" stopColor="#D42222" />
					</linearGradient>
				</defs>

				<g clipPath={`url(#${uid}-card-clip)`}>
					<rect x="4" y="13" width="112" height="103" rx="18" fill={`url(#${uid}-body-grad)`} />

					<g clipPath={`url(#${uid}-body-clip)`}>
						{LONG_SHADOW_STEPS.map((step) => (
							<text
								key={step}
								x={60 + step}
								y={textY + step}
								textAnchor="middle"
								fill="#C8CCD0"
								fillOpacity={Math.max(0.04, 0.24 - step * 0.007)}
								fontSize={fontSize}
								fontWeight="900"
								fontFamily="'Inter', 'Segoe UI', Arial, sans-serif"
								letterSpacing="-1.5"
							>
								{digits}
							</text>
						))}
					</g>

					<text
						x="60"
						y={textY}
						textAnchor="middle"
						fill={`url(#${uid}-num-grad)`}
						fontSize={fontSize}
						fontWeight="900"
						fontFamily="'Inter', 'Segoe UI', Arial, sans-serif"
						letterSpacing="-1.5"
					>
						{digits}
					</text>

					<g clipPath={`url(#${uid}-header-clip)`}>
						<rect x="4" y="13" width="112" height="29" fill={`url(#${uid}-header-grad)`} />

						{RING_CENTERS.map((cx) =>
							RING_SHADOW_STEPS.map((step) => (
								<circle
									key={`${cx}-s-${step}`}
									cx={cx + step}
									cy={27.5 + step}
									r="6.2"
									fill="#9E1414"
									fillOpacity={Math.max(0.03, 0.16 - step * 0.01)}
								/>
							)),
						)}

						{RING_CENTERS.map((cx) => (
							<circle key={cx} cx={cx} cy="27.5" r="6.3" fill="#FFFFFF" />
						))}
					</g>
				</g>

				<rect
					x="4"
					y="13"
					width="112"
					height="103"
					rx="18"
					stroke="#CBD5E1"
					strokeOpacity="0.55"
					strokeWidth="1.5"
				/>

				{RING_CENTERS.map((cx) => (
					<rect
						key={`ring-${cx}`}
						x={cx - 3.6}
						y="3"
						width="7.2"
						height="25.5"
						rx="3.6"
						fill={`url(#${uid}-ring-grad)`}
					/>
				))}
			</svg>
		</div>
	);
}
