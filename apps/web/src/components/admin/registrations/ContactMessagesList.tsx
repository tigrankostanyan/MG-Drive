import { Mail } from "lucide-react";
import type { ContactMessageItem } from "@/lib/api/types";
import { CopyValue, LeadActions, LeadCard, LeadEmptyNotice } from "./LeadPrimitives";

interface ContactMessagesListProps {
	contactMessages: ContactMessageItem[];
	copiedKey: string | null;
	deletingId: string | null;
	onCopy: (value: string, key: string, label: string) => void;
	onDelete: (id: number) => void;
}

export function ContactMessagesList({
	contactMessages,
	copiedKey,
	deletingId,
	onCopy,
	onDelete,
}: ContactMessagesListProps) {
	return (
		<>
			<div className="space-y-3 md:hidden">
				{contactMessages.map((m) => {
					const fullName = [m.name, m.lastname].filter(Boolean).join(" ");
					const phoneKey = `msg-phone:${m.id}`;
					const emailKey = `msg-email:${m.id}`;
					return (
						<LeadCard
							key={m.id}
							title={fullName}
							subtitle={
								<CopyValue
									value={m.email}
									copied={copiedKey === emailKey}
									onCopy={() => onCopy(m.email, emailKey, "Էլ․ փոստը")}
									className="!font-sans !text-[11px] !text-slate-400"
								/>
							}
							rows={[
								{
									label: "Հեռախոս",
									value: (
										<CopyValue
											value={m.phone}
											copied={copiedKey === phoneKey}
											onCopy={() => onCopy(m.phone, phoneKey, "Հեռախոսահամարը")}
										/>
									),
								},
								{
									label: "Հաղորդագրություն",
									value: (
										<div className="space-y-1">
											{m.subject && (
												<p className="font-bold text-slate-800 dark:text-slate-100">{m.subject}</p>
											)}
											<p className="whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
										</div>
									),
								},
							]}
							actions={
								<LeadActions
									phone={m.phone}
									deleting={deletingId === `msg:${m.id}`}
									onDelete={() => onDelete(m.id)}
									deleteLabel={`Ջնջել ${fullName} հաղորդագրությունը`}
								/>
							}
						/>
					);
				})}
				{contactMessages.length === 0 && (
					<LeadEmptyNotice
						card
						icon={<Mail className="size-8" />}
						title="Կոնտակտի հաղորդագրություններ չկան"
						description="Երբ կայքի կոնտակտային ֆորմայով հաղորդագրություն ուղարկեն, այն կհայտնվի այստեղ։"
					/>
				)}
			</div>

			<div className="hidden overflow-x-auto no-scrollbar rounded-3xl border border-slate-200/80 bg-white shadow-sm md:block dark:border-slate-800 dark:bg-slate-900/60">
				<table className="w-full min-w-[720px] text-left text-xs">
					<thead>
						<tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 dark:border-slate-800 dark:bg-slate-900">
							<th className="py-3.5 pl-6 font-bold">Ուղարկող</th>
							<th className="py-3.5 font-bold">Հեռախոսահամար</th>
							<th className="py-3.5 font-bold">Հաղորդագրություն</th>
							<th className="py-3.5 pr-6 text-right font-bold">Գործողություններ</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
						{contactMessages.map((m) => {
							const fullName = [m.name, m.lastname].filter(Boolean).join(" ");
							const phoneKey = `msg-phone:${m.id}`;
							const emailKey = `msg-email:${m.id}`;
							return (
								<tr key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
									<td className="py-4 pl-6 align-top">
										<p className="font-extrabold text-slate-900 dark:text-white text-sm">
											{fullName}
										</p>
										<CopyValue
											value={m.email}
											copied={copiedKey === emailKey}
											onCopy={() => onCopy(m.email, emailKey, "Էլ․ փոստը")}
											className="!font-sans !text-[11px] !text-slate-400 mt-0.5"
										/>
									</td>
									<td className="py-4 align-top">
										<CopyValue
											value={m.phone}
											copied={copiedKey === phoneKey}
											onCopy={() => onCopy(m.phone, phoneKey, "Հեռախոսահամարը")}
										/>
									</td>
									<td className="py-4 pr-4 align-top max-w-md">
										{m.subject && (
											<p className="font-bold text-slate-800 dark:text-slate-100 mb-1">
												{m.subject}
											</p>
										)}
										<p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap break-words leading-relaxed">
											{m.message}
										</p>
									</td>
									<td className="py-4 pr-6 align-top">
										<div className="flex justify-end">
											<LeadActions
												phone={m.phone}
												deleting={deletingId === `msg:${m.id}`}
												onDelete={() => onDelete(m.id)}
												deleteLabel={`Ջնջել ${fullName} հաղորդագրությունը`}
											/>
										</div>
									</td>
								</tr>
							);
						})}
						{contactMessages.length === 0 && (
							<tr>
								<td colSpan={4} className="py-16">
									<LeadEmptyNotice
										icon={<Mail className="size-8" />}
										title="Կոնտակտի հաղորդագրություններ չկան"
										description="Երբ կայքի կոնտակտային ֆորմայով հաղորդագրություն ուղարկեն, այն կհայտնվի այստեղ։"
									/>
								</td>
							</tr>
						)}
					</tbody>
				</table>
			</div>
		</>
	);
}
