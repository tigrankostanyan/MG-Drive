import { Quote, Star } from "lucide-react";
import { useState } from "react";
import type { ReviewItem } from "@/lib/api/reviews";
import { getUserImageUrl, pickUserImage } from "@/lib/media";
import { initialsOf } from "./helpers";

const STAR_MAX = 5;

export function ReviewCard({ item, isFeatured }: { item: ReviewItem; isFeatured: boolean }) {
	const [imgFailed, setImgFailed] = useState(false);
	const avatarUrl = getUserImageUrl(pickUserImage(item.user?.files)) || item.user?.avatar || null;
	const showAvatar = Boolean(avatarUrl) && !imgFailed;

	return (
		<article
			className={`relative shrink-0 w-[min(310px,calc(100vw-2rem))] sm:w-[370px] lg:w-[calc((100%-3rem)/3)] min-w-[260px] sm:min-w-[300px] snap-start rounded-3xl p-5 sm:p-8 flex flex-col justify-between transition-[transform,border-color,background-color] duration-300 overflow-hidden group select-none ${
				isFeatured
					? "bg-white/[0.07] border border-primary/45 shadow-[0_18px_45px_-20px_rgba(37,99,235,0.35)] hover:-translate-y-1"
					: "bg-white/[0.04] border border-white/10 shadow-[0_14px_36px_-20px_rgba(0,0,0,0.45)] hover:-translate-y-1 hover:border-primary/40 hover:bg-white/[0.06]"
			}`}
		>
			<div
				aria-hidden="true"
				className={`pointer-events-none absolute inset-x-0 top-0 h-px transition-colors duration-500 ${
					isFeatured
						? "bg-gradient-to-r from-transparent via-blue-400/70 to-transparent"
						: "bg-gradient-to-r from-transparent via-white/15 to-transparent group-hover:via-blue-400/50"
				}`}
			/>

			<div>
				<div className="flex items-center justify-between gap-3 mb-5">
					<div className="flex gap-1">
						{Array.from({ length: STAR_MAX }, (_, i) => i + 1).map((star) => (
							<Star
								key={star}
								className={`size-4 ${
									star <= (item.rating || STAR_MAX)
										? "text-amber-400 fill-amber-400"
										: "text-white/15"
								}`}
							/>
						))}
					</div>
					<div className="grid size-9 place-items-center rounded-xl bg-primary/15 border border-primary/25 text-primary">
						<Quote className="size-4 rotate-180" />
					</div>
				</div>

				<p className="text-[15px] sm:text-base leading-relaxed font-medium text-white/85 mb-7">
					«{item.comment}»
				</p>
			</div>

			<div className="flex items-center gap-3.5 pt-5 border-t border-white/10">
				<div className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/20 border border-primary/35 font-bold text-xs text-blue-200 transition-transform duration-300 group-hover:scale-105">
					{showAvatar && avatarUrl ? (
						<img
							src={avatarUrl}
							alt={item.name}
							width={44}
							height={44}
							loading="lazy"
							decoding="async"
							referrerPolicy="no-referrer"
							onError={() => setImgFailed(true)}
							className="size-full object-cover"
						/>
					) : (
						initialsOf(item.name)
					)}
				</div>
				<div className="min-w-0">
					<p className="font-display font-bold text-sm sm:text-[15px] text-white truncate">
						{item.name}
					</p>
					<p className="text-xs text-white/50 font-medium truncate">
						{item.type || "Շրջանավարտ · MG Drive"}
					</p>
				</div>
			</div>
		</article>
	);
}
