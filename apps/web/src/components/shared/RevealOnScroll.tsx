import { type ReactNode, useEffect, useRef, useState } from "react";

type ObserverCallback = (entry: IntersectionObserverEntry) => void;

let sharedObserver: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, ObserverCallback>();

function getObserver(): IntersectionObserver {
	if (!sharedObserver) {
		sharedObserver = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					callbacks.get(entry.target)?.(entry);
				}
			},
			{
				threshold: 0.08,
				rootMargin: "0px 0px -30px 0px",
			},
		);
	}
	return sharedObserver;
}

export function RevealOnScroll({
	children,
	className = "",
	delay = 0,
	distance = 32,
}: {
	children: ReactNode;
	className?: string;
	delay?: number;
	distance?: number;
}) {
	const ref = useRef<HTMLDivElement | null>(null);
	const [visible, setVisible] = useState(false);

	useEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") {
			setVisible(true);
			return;
		}
		if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
			setVisible(true);
			return;
		}

		const observer = getObserver();
		callbacks.set(el, (entry) => {
			if (entry.isIntersecting) {
				setVisible(true);
			} else if (entry.boundingClientRect.top > window.innerHeight * 0.85) {
				setVisible(false);
			}
		});
		observer.observe(el);

		return () => {
			callbacks.delete(el);
			observer.unobserve(el);
		};
	}, []);

	const clampedDelay = Math.min(240, Math.max(0, delay));

	return (
		<div
			ref={ref}
			className={className}
			style={{
				opacity: visible ? 1 : 0,
				transform: visible ? "translate3d(0, 0, 0)" : `translate3d(0, ${distance}px, 0)`,
				transition: `opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${visible ? clampedDelay : 0}ms, transform 0.75s cubic-bezier(0.16, 1, 0.3, 1) ${visible ? clampedDelay : 0}ms`,
				willChange: visible ? "auto" : "opacity, transform",
			}}
		>
			{children}
		</div>
	);
}
