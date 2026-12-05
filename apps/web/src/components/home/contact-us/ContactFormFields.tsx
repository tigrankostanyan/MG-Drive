import type { UseFormReturn } from "react-hook-form";
import { CustomSelect, type CustomSelectOption } from "@/components/ui/custom-select";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ContactFormValues } from "./contact.schema";

const FIELD_INPUT_CLASS =
	"h-12 rounded-xl border-blue-100/90 bg-white/95 hover:border-blue-200 focus:border-primary focus:ring-2 focus:ring-primary/15 text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)]";

const PHONE_WRAPPER_CLASS =
	"flex h-12 w-full rounded-xl border border-blue-100/90 bg-white/95 overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-blue-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15";

const PHONE_INPUT_CLASS =
	"h-full w-full bg-transparent px-3.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none";

const SERVICE_OPTIONS: CustomSelectOption[] = [
	{ value: "", label: "Ընտրեք ծառայությունը (ոչ պարտադիր)" },
	{ value: "Տեսական դասընթացներ", label: "Տեսական դասընթացներ" },
	{ value: "Գործնական վարման դասեր", label: "Գործնական վարման դասեր" },
	{ value: "Քննական թեստերի պատրաստում", label: "Քննական թեստերի պատրաստում" },
	{ value: "Գրանցում և խորհրդատվություն", label: "Գրանցում և խորհրդատվություն" },
	{ value: "Այլ հարց", label: "Այլ հարց" },
];

export function ContactFormFields({ form }: { form: UseFormReturn<ContactFormValues> }) {
	return (
		<>
			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					control={form.control}
					name="name"
					render={({ field }) => (
						<FormItem>
							<FormLabel required className="text-slate-700 font-semibold text-xs">
								Անուն
							</FormLabel>
							<FormControl>
								<Input
									placeholder="Ձեր անունը"
									autoComplete="given-name"
									maxLength={100}
									className={FIELD_INPUT_CLASS}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="lastname"
					render={({ field }) => (
						<FormItem>
							<FormLabel className="text-slate-700 font-semibold text-xs">Ազգանուն</FormLabel>
							<FormControl>
								<Input
									placeholder="Ձեր ազգանունը"
									autoComplete="family-name"
									maxLength={100}
									className={FIELD_INPUT_CLASS}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<div className="grid gap-4 sm:grid-cols-2">
				<FormField
					control={form.control}
					name="email"
					render={({ field }) => (
						<FormItem>
							<FormLabel required className="text-slate-700 font-semibold text-xs">
								Էլ․ փոստ
							</FormLabel>
							<FormControl>
								<Input
									type="email"
									placeholder="email@example.com"
									autoComplete="email"
									maxLength={254}
									className={FIELD_INPUT_CLASS}
									{...field}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={form.control}
					name="phone"
					render={({ field }) => (
						<FormItem>
							<FormLabel required className="text-slate-700 font-semibold text-xs">
								Հեռախոսահամար
							</FormLabel>
							<div className={PHONE_WRAPPER_CLASS}>
								<span className="flex items-center justify-center border-r border-blue-100/90 bg-slate-50/70 px-3 text-sm font-semibold text-slate-600">
									+374
								</span>
								<FormControl>
									<input
										type="tel"
										inputMode="tel"
										autoComplete="tel"
										maxLength={25}
										placeholder="00 000 000"
										className={PHONE_INPUT_CLASS}
										{...field}
									/>
								</FormControl>
							</div>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>

			<FormField
				control={form.control}
				name="subject"
				render={({ field }) => (
					<FormItem>
						<FormLabel className="text-slate-700 font-semibold text-xs">
							Հետաքրքրող ծառայություն
						</FormLabel>
						<FormControl>
							<CustomSelect
								variant="field"
								value={field.value ?? ""}
								onChange={field.onChange}
								options={SERVICE_OPTIONS}
								ariaLabel="Հետաքրքրող ծառայություն"
								buttonClassName="h-12 border-blue-100/90 bg-white/95 hover:border-blue-200 focus:border-primary focus:ring-2 focus:ring-primary/15 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>

			<FormField
				control={form.control}
				name="message"
				render={({ field }) => (
					<FormItem>
						<FormLabel required className="text-slate-700 font-semibold text-xs">
							Հաղորդագրություն
						</FormLabel>
						<FormControl>
							<Textarea
								rows={4}
								maxLength={2000}
								placeholder="Գրեք Ձեր հարցը կամ հաղորդագրությունը..."
								className="rounded-xl border-blue-100/90 bg-white/95 hover:border-blue-200 focus:border-primary focus:ring-2 focus:ring-primary/15 text-slate-900 placeholder:text-slate-400 shadow-[0_1px_2px_rgba(15,23,42,0.03)] min-h-[120px]"
								{...field}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
		</>
	);
}
