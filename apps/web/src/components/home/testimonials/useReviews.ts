import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { useAuthModal } from "@/components/auth/auth-modal-context";
import { useAsyncSubmit } from "@/hooks/use-async-submit";
import { useSession } from "@/hooks/use-session";
import type { ReviewItem } from "@/lib/api/reviews";
import { addReview, fetchReviews } from "@/lib/api/reviews";
import { normalizeUser } from "@/lib/auth-session-resolver";
import { logError } from "@/lib/error-logger";
import { notify } from "@/lib/notify";

const DEFAULT_RATING = 5;

const reviewPayloadSchema = z.object({
	rating: z.number().int().min(1, "Ընտրեք գնահատականը").max(5, "Առավելագույնը 5 աստղ"),
	comment: z
		.string()
		.trim()
		.min(5, "Մեկնաբանությունը պետք է լինի առնվազն 5 նշան")
		.max(1000, "Մեկնաբանությունը չի կարող գերազանցել 1000 նիշը"),
});

export function useReviews() {
	const { isOpen: authModalOpen, openAuthModal } = useAuthModal();
	const { user: sessionUser } = useSession();
	const user = useMemo(() => normalizeUser(sessionUser), [sessionUser]);
	const [testimonials, setTestimonials] = useState<ReviewItem[] | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [rating, setRating] = useState(DEFAULT_RATING);
	const [hoverRating, setHoverRating] = useState(0);
	const [comment, setComment] = useState("");
	const pendingOpenAfterLoginRef = useRef(false);

	useEffect(() => {
		const abortController = new AbortController();
		fetchReviews()
			.then((res) => {
				if (!abortController.signal.aborted) setTestimonials(res.data);
			})
			.catch((error) => {
				if (abortController.signal.aborted) return;
				logError(error, { scope: "reviews.useReviews" });
				setTestimonials([]);
			})
			.finally(() => {
				if (!abortController.signal.aborted) setIsLoading(false);
			});
		return () => {
			abortController.abort();
		};
	}, []);

	const refreshReviews = () => {
		setIsLoading(true);
		fetchReviews()
			.then((res) => setTestimonials(res.data))
			.catch((error) => {
				logError(error, { scope: "reviews.refresh" });
				setTestimonials([]);
			})
			.finally(() => setIsLoading(false));
	};

	const hasReviewed = Boolean(
		user && testimonials?.some((r) => r.user_id === user.id || r.user?.id === user.id),
	);
	const canLeaveReview = user?.role !== "admin" && !(user && isLoading) && !hasReviewed;

	useEffect(() => {
		if (!pendingOpenAfterLoginRef.current) return;
		if (user) {
			if (isLoading) return;
			pendingOpenAfterLoginRef.current = false;
			if (user.role === "admin" || hasReviewed) return;
			setRating(DEFAULT_RATING);
			setHoverRating(0);
			setComment("");
			setDialogOpen(true);
		} else if (!authModalOpen) {
			pendingOpenAfterLoginRef.current = false;
		}
	}, [user, authModalOpen, isLoading, hasReviewed]);

	const openReviewDialog = () => {
		if (!canLeaveReview) return;
		if (!user) {
			pendingOpenAfterLoginRef.current = true;
			openAuthModal();
			return;
		}
		setRating(DEFAULT_RATING);
		setHoverRating(0);
		setComment("");
		setDialogOpen(true);
	};

	const { isSubmitting: submitting, run } = useAsyncSubmit({
		fallbackError: "Չհաջողվեց պահպանել կարծիքը",
		onSuccess: () => {
			notify.success("Շնորհակալություն ձեր կարծիքի համար");
			setDialogOpen(false);
			refreshReviews();
		},
		onError: (message) => notify.error(message),
	});

	const submitReview = () => {
		const parsed = reviewPayloadSchema.safeParse({ rating, comment });
		if (!parsed.success) {
			notify.error(parsed.error.issues[0]?.message ?? "Մուտքագրված տվյալները սխալ են");
			return;
		}
		void run(() => addReview(parsed.data));
	};

	const isEmpty = !isLoading && (testimonials?.length ?? 0) === 0;

	return {
		testimonials,
		isLoading,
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
	};
}
