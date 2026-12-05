import { PenLine, Quote, Star } from "lucide-react";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { Carousel } from "./testimonials/Carousel";
import { ReviewDialog } from "./testimonials/ReviewDialog";
import { useReviews } from "./testimonials/useReviews";

const STAR_MAX = 5;

export function Testimonials() {
	const {
		testimonials,
		dialogOpen,
		setDialogOpen,
		rating,
		setRating,
		hoverRating,
		setHoverRating,
		comment,
		setComment,
		submitting,
		openReviewDialog,
		submitReview,
		canLeaveReview,
		isEmpty,
		isLoading,
	} = useReviews();

	const items = testimonials ?? [];
	const avgRating =
		items.length > 0
			? (items.reduce((sum, r) => sum + (r.rating || STAR_MAX), 0) / items.length).toFixed(1)
			: "5.0";

	return (
		<section
			id="testimonials"
			className="relative z-10 overflow-hidden bg-[#121317] text-white py-20 sm:py-24 lg:py-32"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
			/>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full bg-[radial-gradient(circle,rgba(4,77,218,0.16)_0%,transparent_68%)]"
			/>

			<div className="container relative z-10">
				<RevealOnScroll>
					<div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 sm:pb-16">
						<div className="max-w-2xl">
							<div className="inline-flex items-center gap-2.5 mb-4">
								<span className="size-2 rounded-full bg-primary" />
								<span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white/55">
									Ուսանողների կարծիքներ
								</span>
							</div>
							<h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-black tracking-tight leading-[1.06] text-white">
								Ինչու՞ են <span className="text-primary">ընտրում մեզ</span>.
							</h2>
						</div>

						<div className="flex flex-wrap items-center gap-3">
							{!isEmpty && (
								<div className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5">
									<Star className="size-4 text-amber-400 fill-amber-400" />
									<span className="font-display text-sm font-black text-white tabular-nums">
										{avgRating}
									</span>
									<span className="text-xs text-white/55 font-medium">· {items.length} կարծիք</span>
								</div>
							)}
							{!isEmpty && canLeaveReview && (
								<button
									type="button"
									onClick={openReviewDialog}
									className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(37,99,235,0.55)] transition-all hover:bg-primary-hover cursor-pointer"
								>
									<PenLine className="size-3.5" />
									<span>Թողեք ձեր կարծիքը</span>
								</button>
							)}
						</div>
					</div>
				</RevealOnScroll>

				{isLoading ? (
					<RevealOnScroll delay={50}>
						<div
							className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse"
							role="status"
							aria-busy="true"
							aria-label="Կարծիքները բեռնվում են"
						>
							{Array.from({ length: 3 }).map((_, idx) => (
								<div
									key={idx}
									className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 space-y-5"
								>
									<div className="h-4 w-28 rounded-lg bg-white/10" />
									<div className="space-y-2.5">
										<div className="h-4 w-full rounded-lg bg-white/10" />
										<div className="h-4 w-5/6 rounded-lg bg-white/10" />
										<div className="h-4 w-2/3 rounded-lg bg-white/10" />
									</div>
									<div className="flex items-center gap-3 pt-4 border-t border-white/10">
										<div className="size-11 rounded-full bg-white/10" />
										<div className="space-y-1.5">
											<div className="h-3.5 w-28 rounded bg-white/10" />
											<div className="h-3 w-20 rounded bg-white/10" />
										</div>
									</div>
								</div>
							))}
						</div>
					</RevealOnScroll>
				) : isEmpty ? (
					<RevealOnScroll delay={50}>
						<div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 sm:p-14 text-center">
							<div className="grid size-14 place-items-center rounded-2xl bg-primary/15 text-primary mx-auto mb-4">
								<Quote className="size-6" />
							</div>
							<h3 className="font-display text-lg sm:text-xl font-black text-white mb-2">
								Դեռ կարծիքներ չկան
							</h3>
							<p className="text-white/60 text-sm sm:text-base font-medium max-w-md mx-auto">
								Եղեք առաջինը, ով կկիսվի իր փորձառությամբ մեր վարման դպրոցի մասին։
							</p>
							{canLeaveReview && (
								<button
									type="button"
									onClick={openReviewDialog}
									className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(37,99,235,0.55)] transition-all hover:bg-primary-hover cursor-pointer"
								>
									<PenLine className="size-4" />
									<span>Թողեք ձեր կարծիքը</span>
								</button>
							)}
						</div>
					</RevealOnScroll>
				) : (
					<Carousel testimonials={items} />
				)}
			</div>

			<ReviewDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				rating={rating}
				onRatingChange={setRating}
				hoverRating={hoverRating}
				onHoverRatingChange={setHoverRating}
				comment={comment}
				onCommentChange={setComment}
				submitting={submitting}
				onSubmit={submitReview}
			/>
		</section>
	);
}
