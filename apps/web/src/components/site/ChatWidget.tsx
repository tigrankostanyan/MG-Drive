import { MessageCircle, Send, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useContactInfo } from "@/hooks/use-contact-info";
import type { ContactItem } from "@/lib/api/types";
import { formatWorkingHours, normalizeWorkingHours } from "@/lib/working-hours";

const RESPONSE_DELAY_MS = 420;
const MAX_CHAT_MESSAGES = 100;
const MAX_INPUT_LENGTH = 500;

type Msg = { id: number; role: "bot" | "user"; text: string };

const formatPrice = (value?: number | null) =>
	value != null ? `${value.toLocaleString("hy-AM")} դրամ` : null;

function buildRules(contact: ContactItem | null) {
	const theory = formatPrice(contact?.priceTheory);
	const practical = formatPrice(contact?.pricePractical);
	const packagePrice = formatPrice(contact?.pricePackage);
	const priceParts = [
		theory ? `Տեսական դասընթացը՝ ${theory}` : null,
		practical ? `գործնական վարումը՝ ${practical}/ժամ` : null,
	].filter(Boolean);
	const priceAnswer = [
		priceParts.length ? `${priceParts.join(", ")}։` : null,
		packagePrice ? `Ամբողջական փաթեթը (տեսություն + 20 ժամ պրակտիկա)՝ ${packagePrice}։` : null,
	]
		.filter(Boolean)
		.join(" ");

	const workingHours = formatWorkingHours(normalizeWorkingHours(contact?.workingHours));
	const contactParts = [
		contact?.address ? `Մենք գտնվում ենք՝ ${contact.address}։` : null,
		contact?.phone ? `Հեռ.՝ ${contact.phone}` : null,
		workingHours ? `Աշխատանքային ժամերը՝ ${workingHours}։` : null,
	].filter(Boolean);
	const contactAnswer = contactParts.join(" ");

	return {
		rules: [
			priceAnswer && { keys: ["գին", "արժ", "վճար"], answer: priceAnswer },
			{
				keys: ["խումբ", "դասընթաց"],
				answer:
					"Խմբերը սկսվում են ամեն երկուշաբթի։ «Խմբեր» էջում կարող եք ընտրել թեման և անմիջապես լրացնել հարցերը։",
			},
			{
				keys: ["թեստ", "քննութ"],
				answer:
					"Յուրաքանչյուր թեստ պարունակում է 20 հարց և տևում է 30 րոպե՝ ինչպես իրական քննությանը։ Անցումային շեմը՝ 80% ճիշտ պատասխան։",
			},
			{
				keys: ["գրանց", "մուտք", "հաշիվ"],
				answer: "Գրանցվել և մուտք գործել կարող եք միայն Google հաշվով՝ «Մուտք» կոճակի միջոցով։",
			},
			contactAnswer && { keys: ["հասցե", "որտեղ", "կոնտակտ", "հեռախոս"], answer: contactAnswer },
			{
				keys: ["տարիք", "փաստաթուղթ"],
				answer: "B կարգի համար անհրաժեշտ է 18 տարեկան, անձնագիր և բժշկական տեղեկանք։",
			},
		].filter((rule): rule is { keys: string[]; answer: string } => typeof rule === "object"),
		fallback: [
			"Կներեք, դեռ սովորում եմ 🙂 Կարող եք հարցնել գների, խմբերի, թեստերի, գրանցման կամ հասցեի մասին",
			contact?.phone ? `, կամ զանգահարել ${contact.phone}։` : "։",
		].join(""),
	};
}

export function ChatWidget() {
	const contact = useContactInfo();
	const [open, setOpen] = useState(false);
	const [input, setInput] = useState("");
	const [msgs, setMsgs] = useState<Msg[]>([]);
	const scroller = useRef<HTMLDivElement>(null);
	const nextMsgIdRef = useRef(1);
	const { rules, fallback } = useMemo(() => buildRules(contact), [contact]);

	useEffect(() => {
		setMsgs([{ id: 1, role: "bot", text: "Բարև Ձեզ։ Ինչպե՞ս կարող եմ օգնել։" }]);
		nextMsgIdRef.current = 2;
	}, []);
	useEffect(() => {
		const lastMessage = msgs.at(-1);
		if (!open || !lastMessage) return;
		scroller.current?.scrollTo({
			top: scroller.current.scrollHeight,
			behavior: "smooth",
		});
	}, [msgs, open]);
	const send = () => {
		const text = input.trim().slice(0, MAX_INPUT_LENGTH);
		if (!text) return;
		const q = text.toLowerCase();
		const hit = rules.find((r) => r.keys.some((k) => q.includes(k)));
		setInput("");
		const userId = nextMsgIdRef.current++;
		const userMsg: Msg = { id: userId, role: "user", text };
		setMsgs((m) => [...m, userMsg].slice(-MAX_CHAT_MESSAGES));
		setTimeout(() => {
			const botId = nextMsgIdRef.current++;
			const botMsg: Msg = { id: botId, role: "bot", text: hit ? hit.answer : fallback };
			setMsgs((m) => [...m, botMsg].slice(-MAX_CHAT_MESSAGES));
		}, RESPONSE_DELAY_MS);
	};
	return (
		<div className="fixed bottom-[100px] right-3.5 min-[576px]:bottom-4 sm:bottom-6 sm:right-6 z-[60] flex flex-col items-end gap-3">
			{open && (
				<div className="surface-card flex h-[min(27rem,calc(100dvh-11.5rem))] min-[576px]:h-[min(27rem,calc(100dvh-6.5rem))] w-[22rem] max-w-[calc(100vw-1.75rem)] flex-col overflow-hidden rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 bg-white dark:bg-slate-900 animate-in fade-in slide-in-from-bottom-3 duration-300">
					<div className="bg-primary flex items-center justify-between px-4 py-3.5 text-white shadow-xs">
						<div className="flex items-center gap-2">
							<span className="size-2 rounded-full bg-emerald-400 ring-2 ring-emerald-400/30 animate-pulse" />
							<span className="text-sm font-bold text-white tracking-wide">Առցանց Օգնական</span>
						</div>
						<button
							type="button"
							onClick={() => setOpen(false)}
							className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors outline-none cursor-pointer"
							aria-label="Փակել չատը"
						>
							<X className="size-4.5" />
						</button>
					</div>
					<div ref={scroller} className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
						{msgs.map((m) => (
							<div
								key={m.id}
								className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-xs ${
									m.role === "user"
										? "ml-auto bg-primary text-white font-medium"
										: "border border-slate-200/80 bg-white text-slate-800"
								}`}
							>
								{m.text}
							</div>
						))}
					</div>
					<div className="flex items-center gap-2 border-t border-slate-200/80 p-3 bg-white">
						<input
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={(e) => e.key === "Enter" && send()}
							maxLength={MAX_INPUT_LENGTH}
							placeholder="Գրեք Ձեր հարցը..."
							aria-label="Գրեք Ձեր հարցը"
							className="h-10 min-w-0 flex-1 rounded-xl bg-slate-100/90 px-3.5 text-[13px] border border-slate-200/80 outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all text-slate-900 placeholder:text-slate-400"
						/>
						<button
							type="button"
							onClick={send}
							className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-white hover:bg-primary/90 transition-all active:scale-95 outline-none shadow-xs cursor-pointer"
							aria-label="Ուղարկել"
						>
							<Send className="size-4" />
						</button>
					</div>
				</div>
			)}
			<button
				type="button"
				onClick={() => setOpen((v) => !v)}
				className="grid size-12 sm:size-14 place-items-center rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/40 active:translate-y-0 active:scale-95 outline-none cursor-pointer"
				aria-label="Բացել չատը"
			>
				<MessageCircle className="size-5.5 sm:size-6.5" />
			</button>
		</div>
	);
}
