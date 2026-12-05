import { Inbox } from "lucide-react";
import type { RegistrationItem } from "@/lib/api/types";
import { CopyValue, LeadActions, LeadCard, LeadEmptyNotice } from "./LeadPrimitives";

interface RegistrationsListProps {
	registrations: RegistrationItem[];
	copiedKey: string | null;
	deletingId: string | null;
	onCopy: (value: string, key: string, label: string) => void;
	onDelete: (id: number) => void;
}

export function RegistrationsList({
	registrations,
	copiedKey,
	deletingId,
	onCopy,
	onDelete,
}: RegistrationsListProps) {
	return (
		<>
			<div className="space-y-3 md:hidden">
				{registrations.map((r) => {
					const phoneKey = `reg-phone:${r.id}`;
					return (
						<LeadCard
							key={r.id}
							title={r.name}
							subtitle={r.email || "Կայքի գրանցում"}
							rows={[
								{
									label: "Հեռախոս",
									value: (
										<CopyValue
											value={r.phone}
											copied={copiedKey === phoneKey}
											onCopy={() => onCopy(r.phone, phoneKey, "Հեռախոսահամարը")}
										/>
									),
								},
								{
									label: "Դասընթաց",
									value:
										r.packageType ||
										r.message ||
										r.course_type ||
										"Վարման դպրոցի ուսուցման գրանցում",
								},
							]}
							actions={
								<LeadActions
									phone={r.phone}
									deleting={deletingId === `reg:${r.id}`}
									onDelete={() => onDelete(r.id)}
									deleteLabel={`Ջնջել ${r.name} հայտը`}
								/>
							}
						/>
					);
				})}
				{registrations.length === 0 && (
					<LeadEmptyNotice
						card
						icon={<Inbox className="size-8" />}
						title="Նոր հայտեր չկան"
						description="Երբ կայքից նոր գրանցում լինի, այն կհայտնվի այստեղ։"
					/>
				)}
			</div>

			<div className="hidden overflow-x-auto no-scrollbar rounded-3xl border border-slate-200/80 bg-white shadow-sm md:block dark:border-slate-800 dark:bg-slate-900/60">
				<table className="w-full min-w-[640px] text-left text-xs">
					<thead>
						<tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 dark:border-slate-800 dark:bg-slate-900">
							<th className="py-3.5 pl-6 font-bold">Դիմորդ</th>
							<th className="py-3.5 font-bold">Հեռախոսահամար</th>
							<th className="py-3.5 font-bold">Դասընթաց / Փաթեթ</th>
							<th className="py-3.5 pr-6 text-right font-bold">Գործողություններ</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
						{registrations.map((r) => {
							const phoneKey = `reg-phone:${r.id}`;
							return (
								<tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
									<td className="py-4 pl-6">
										<p className="font-extrabold text-slate-900 dark:text-white text-sm">
											{r.name}
										</p>
										<p className="text-[11px] text-slate-400">{r.email || "Կայքի գրանցում"}</p>
									</td>
									<td className="py-4">
										<CopyValue
											value={r.phone}
											copied={copiedKey === phoneKey}
											onCopy={() => onCopy(r.phone, phoneKey, "Հեռախոսահամարը")}
										/>
									</td>
									<td className="py-4 text-slate-600 dark:text-slate-300">
										{r.packageType ||
											r.message ||
											r.course_type ||
											"Վարման դպրոցի ուսուցման գրանցում"}
									</td>
									<td className="py-4 pr-6">
										<div className="flex justify-end">
											<LeadActions
												phone={r.phone}
												deleting={deletingId === `reg:${r.id}`}
												onDelete={() => onDelete(r.id)}
												deleteLabel={`Ջնջել ${r.name} հայտը`}
											/>
										</div>
									</td>
								</tr>
							);
						})}
						{registrations.length === 0 && (
							<tr>
								<td colSpan={4} className="py-16">
									<LeadEmptyNotice
										icon={<Inbox className="size-8" />}
										title="Նոր հայտեր չկան"
										description="Երբ կայքից նոր գրանցում լինի, այն կհայտնվի այստեղ։"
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
