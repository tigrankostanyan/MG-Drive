import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, CheckCircle2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useAsyncSubmit } from "@/hooks/use-async-submit";
import { sendContactMessage } from "@/lib/api/contact";
import { ContactFormFields } from "./ContactFormFields";
import { type ContactFormValues, contactFormSchema } from "./contact.schema";
import { EMPTY_CONTACT_FORM } from "./data";

export function ContactForm() {
	const [sent, setSent] = useState(false);
	const form = useForm<ContactFormValues>({
		resolver: zodResolver(contactFormSchema),
		defaultValues: { ...EMPTY_CONTACT_FORM },
	});

	const { isSubmitting, error, run } = useAsyncSubmit({
		fallbackError: "Հաղորդագրությունը չուղարկվեց։ Խնդրում ենք փորձել կրկին",
		onSuccess: () => {
			setSent(true);
			form.reset({ ...EMPTY_CONTACT_FORM });
		},
	});

	const onSubmit = (values: ContactFormValues) => run(() => sendContactMessage(values));

	return (
		<div className="lg:col-span-7">
			<div className="h-full rounded-3xl bg-[#f5f8ff] border border-blue-100/90 shadow-[0_20px_50px_-24px_rgba(37,99,235,0.12)] p-4 min-[360px]:p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
				<div className="mb-4">
					<span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 border border-blue-100/80 shadow-[0_2px_10px_-4px_rgba(37,99,235,0.18)]">
						<Sparkles className="size-3.5 text-primary" />
						<span>Հետադարձ կապ</span>
					</span>
				</div>

				<h2 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-black text-slate-950 tracking-tight leading-[1.15] mb-3 break-words">
					Ուղարկեք մեզ <span className="text-primary">հաղորդագրություն</span>
				</h2>
				<p className="text-sm text-slate-600 mb-7 max-w-xl leading-relaxed font-medium">
					Լրացրեք ստորև ներկայացված ձևաթուղթը, և մեր մասնագետը կկապվի Ձեզ հետ հնարավորինս շուտ՝
					պատասխանելու Ձեր բոլոր հարցերին։
				</p>

				{sent ? (
					<div className="flex flex-col items-center justify-center py-10 sm:py-14 text-center rounded-2xl bg-white/80 border border-blue-100/80">
						<div className="grid size-16 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 mb-5 ring-8 ring-emerald-500/5">
							<CheckCircle2 className="size-8" />
						</div>
						<h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
							Շնորհակալություն
						</h3>
						<p className="text-sm text-slate-500 max-w-sm mb-6 leading-relaxed">
							Ձեր հաղորդագրությունն ուղարկված է։ Մեր մասնագետը կկապվի Ձեզ հետ շուտով։
						</p>
						<Button type="button" variant="outline" onClick={() => setSent(false)}>
							Ուղարկել նոր հաղորդագրություն
						</Button>
					</div>
				) : (
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
							<ContactFormFields form={form} />

							{error && (
								<p role="alert" className="text-sm font-medium text-red-600">
									{error}
								</p>
							)}

							<div className="pt-2">
								<Button
									type="submit"
									size="lg"
									isLoading={isSubmitting}
									className="w-full sm:w-auto px-4 sm:pl-6 sm:pr-2.5 gap-2 sm:gap-3 text-xs min-[360px]:text-sm group"
								>
									<span>Ուղարկել հաղորդագրություն</span>
									<span className="size-8 rounded-full bg-white text-primary flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
										<ArrowUpRight className="size-4" />
									</span>
								</Button>
							</div>
						</form>
					</Form>
				)}
			</div>
		</div>
	);
}
