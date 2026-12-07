import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronDown, ChevronUp } from "lucide-react";
import { useMemo, useState } from "react";
import faqIllustration from "@/assets/faq-illustration.jpg";
import { RevealOnScroll } from "@/components/shared/RevealOnScroll";
import { useFaqs } from "@/hooks/use-faqs";
import type { FaqItemData } from "@/lib/api/types";
import { FaqCard } from "./faq/FaqCard";

const INITIAL_VISIBLE_COUNT = 4;

export function Faq({ initialFaqs }: { initialFaqs?: FaqItemData[] }) {
	const { faqs, isLoading } = useFaqs(initialFaqs);
	const [showAll, setShowAll] = useState(false);
	const [openId, setOpenId] = useState<string | number | null>(null);
	const [hasInteracted, setHasInteracted] = useState(false);

	const visibleFaqs = useMemo(() => {
		if (showAll) return faqs;
		return faqs.slice(0, INITIAL_VISIBLE_COUNT);
	}, [faqs, showAll]);

	// Keep the first question open initially for immediate readability
	const effectiveOpenId = hasInteracted ? openId : (visibleFaqs[0]?.id ?? null);
	const hasMore = faqs.length > INITIAL_VISIBLE_COUNT;
	const isEmpty = !isLoading && faqs.length === 0;

	const handleToggle = (id: string | number) => {
		setHasInteracted(true);
		setOpenId((prev) => {
			const current = hasInteracted ? prev : (visibleFaqs[0]?.id ?? null);
			return current === id ? null : id;
		});
	};

	return (
		<section
			id="faq"
			className="relative z-10 overflow-hidden bg-white dark:bg-slate-950 text-slate-950 dark:text-white py-16 sm:py-24 lg:py-28 border-t border-slate-200/70 dark:border-white/10"
		>
			<div
				aria-hidden="true"
				className="pointer-events-none absolute right-[-6%] top-1/2 -translate-y-1/2 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.06)_0%,transparent_68%)] dark:bg-[radial-gradient(circle,rgba(37,99,235,0.14)_0%,transparent_68%)]"
			/>

			<div className="container relative z-10">
				<div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">
					{/* Left column: Heading & clean border-based accordion */}
					<div className="lg:col-span-6">
						<RevealOnScroll distance={28}>
							<div className="inline-flex items-center gap-2 mb-3">
								<span className="size-2 rounded-full bg-primary" />
								<span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
									ՀՏՀ
								</span>
							</div>

							<h2 className="font-display text-3xl sm:text-5xl lg:text-[52px] xl:text-[56px] font-black tracking-tight leading-[1.06] text-slate-950 dark:text-white">
								<span className="block">Հաճախ տրվող</span>
								<span className="block text-primary">
									հարցեր<span className="text-slate-950 dark:text-white">.</span>
								</span>
							</h2>
						</RevealOnScroll>

						<div id="faq-results" aria-busy={isLoading} className="mt-8 sm:mt-10">
							{isLoading ? (
								<div className="divide-y divide-slate-200/85 dark:divide-white/10">
									{Array.from({ length: 4 }).map((_, index) => (
										<div key={index} className="flex items-center justify-between gap-4 py-6">
											<div className="h-5 w-3/4 rounded-lg bg-slate-200/80 dark:bg-white/10 animate-pulse" />
											<div className="size-8.5 rounded-full bg-slate-200/80 dark:bg-white/10 animate-pulse shrink-0" />
										</div>
									))}
								</div>
							) : isEmpty ? (
								<div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] py-10 px-6 text-center">
									<p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 font-semibold">
										Դեռ հարցեր չկան։
									</p>
								</div>
							) : (
								<div>
									{visibleFaqs.map((item, idx) => (
										<RevealOnScroll key={item.id} delay={idx * 45} distance={26}>
											<FaqCard
												q={item.question}
												a={item.answer}
												isOpen={effectiveOpenId === item.id}
												onToggle={() => handleToggle(item.id)}
												isLast={idx === visibleFaqs.length - 1}
												buttonId={`faq-btn-${item.id}`}
												panelId={`faq-panel-${item.id}`}
											/>
										</RevealOnScroll>
									))}
								</div>
							)}

							{hasMore && !isLoading && (
								<RevealOnScroll delay={120} distance={20}>
									<div className="mt-7 flex justify-center sm:justify-start">
										<button
											type="button"
											onClick={() => setShowAll((prev) => !prev)}
											className="group inline-flex items-center gap-2 rounded-full border border-slate-200/90 dark:border-white/15 bg-white dark:bg-white/[0.05] px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 shadow-xs transition-all duration-200 hover:border-primary/40 hover:text-primary cursor-pointer"
										>
											<span>{showAll ? "Ցույց տալ քիչ" : `Ցույց տալ բոլորը (${faqs.length})`}</span>
											{showAll ? (
												<ChevronUp className="size-4 transition-transform group-hover:-translate-y-0.5" />
											) : (
												<ChevronDown className="size-4 transition-transform group-hover:translate-y-0.5" />
											)}
										</button>
									</div>
								</RevealOnScroll>
							)}
						</div>
					</div>

					{/* Right column: Larger Editorial FAQ Illustration + quick contact CTA */}
					<div className="lg:col-span-6">
						<RevealOnScroll delay={90} distance={36}>
							<div className="relative mx-auto flex w-full max-w-[660px] flex-col items-center">
								<div className="relative w-full dark:rounded-3xl dark:bg-white/[0.96] dark:p-6">
									<img
										src={faqIllustration}
										alt="Հաճախ տրվող հարցեր"
										loading="lazy"
										decoding="async"
										draggable={false}
										className="w-full h-auto sm:scale-105 lg:scale-110 object-contain select-none mix-blend-multiply dark:mix-blend-normal"
									/>
								</div>

								<div className="mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-2.5 sm:gap-3 rounded-2xl sm:rounded-full border border-slate-200/80 dark:border-white/12 bg-slate-50/90 dark:bg-white/[0.04] px-3.5 py-2 sm:pl-5 sm:pr-2 shadow-xs">
									<span className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
										Ունե՞ք այլ հարց
									</span>
									<Link
										to="/contact"
										className="group inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs sm:text-[13px] font-bold text-white shadow-xs transition-all duration-200 hover:bg-primary/90"
									>
										<span>Դիմել մեզ</span>
										<ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
									</Link>
								</div>
							</div>
						</RevealOnScroll>
					</div>
				</div>
			</div>
		</section>
	);
}
