import { Mail } from "lucide-react";
import { type Dispatch, type SetStateAction, useState } from "react";
import { toast } from "sonner";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { deleteContactMessage } from "@/lib/api/contact";
import { deleteRegistration } from "@/lib/api/registrations";
import type { ContactMessageItem, RegistrationItem } from "@/lib/api/types";
import { serverErrorText } from "@/lib/api-errors";
import { ContactMessagesList } from "./registrations/ContactMessagesList";
import { RegistrationsList } from "./registrations/RegistrationsList";

type LeadsSubTab = "registrations" | "contact-messages";

export function RegistrationsManagerView({
	registrations,
	onChange,
	contactMessages = [],
	onContactMessagesChange,
}: {
	registrations: RegistrationItem[];
	onChange: Dispatch<SetStateAction<RegistrationItem[]>>;
	contactMessages?: ContactMessageItem[];
	onContactMessagesChange?: Dispatch<SetStateAction<ContactMessageItem[]>>;
}) {
	const { confirm } = useConfirm();
	const [subTab, setSubTab] = useState<LeadsSubTab>("registrations");
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const { copiedField: copiedKey, copy } = useCopyToClipboard(1800, "Պատճենվեց", false);

	const handleCopy = (value: string, key: string, label: string) => {
		if (!value) return;
		void copy(value, key, `${label} պատճենվեց`);
	};

	const handleDeleteRegistration = async (id: number) => {
		if (deletingId !== null) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ այս հայտը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս հայտը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setDeletingId(`reg:${id}`);
		try {
			await deleteRegistration(id);
			toast.success("Հայտը ջնջվեց");
			onChange((prev) => prev.filter((r) => r.id !== id));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setDeletingId(null);
		}
	};

	const handleDeleteContactMessage = async (id: number) => {
		if (deletingId !== null) return;
		const isConfirmed = await confirm({
			title: "Ջնջե՞լ այս հաղորդագրությունը",
			description: "Համոզվա՞ծ եք, որ ցանկանում եք ջնջել այս կոնտակտային հաղորդագրությունը:",
			type: "danger",
		});
		if (!isConfirmed) return;
		setDeletingId(`msg:${id}`);
		try {
			await deleteContactMessage(id);
			toast.success("Հաղորդագրությունը ջնջվեց");
			onContactMessagesChange?.((prev) => prev.filter((m) => m.id !== id));
		} catch (err) {
			toast.error(serverErrorText(err, "Ջնջման սխալ"));
		} finally {
			setDeletingId(null);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-center gap-2">
				<button
					type="button"
					onClick={() => setSubTab("registrations")}
					className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
						subTab === "registrations"
							? "bg-primary text-white shadow-sm shadow-primary/25"
							: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
					}`}
				>
					<span>Դասընթացի հայտեր</span>
					<span
						className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
							subTab === "registrations"
								? "bg-white/20 text-white"
								: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
						}`}
					>
						{registrations.length}
					</span>
				</button>
				<button
					type="button"
					onClick={() => setSubTab("contact-messages")}
					className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
						subTab === "contact-messages"
							? "bg-primary text-white shadow-sm shadow-primary/25"
							: "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
					}`}
				>
					<Mail className="size-3.5" />
					<span>Կոնտակտի հաղորդագրություններ</span>
					<span
						className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
							subTab === "contact-messages"
								? "bg-white/20 text-white"
								: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
						}`}
					>
						{contactMessages.length}
					</span>
				</button>
			</div>

			{subTab === "registrations" ? (
				<RegistrationsList
					registrations={registrations}
					copiedKey={copiedKey}
					deletingId={deletingId}
					onCopy={handleCopy}
					onDelete={handleDeleteRegistration}
				/>
			) : (
				<ContactMessagesList
					contactMessages={contactMessages}
					copiedKey={copiedKey}
					deletingId={deletingId}
					onCopy={handleCopy}
					onDelete={handleDeleteContactMessage}
				/>
			)}
		</div>
	);
}
