import { Bell, Play } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { IconBox } from "@/components/ui/icon-box";
import {
	isNotificationSoundEnabled,
	playNotificationSoundPreview,
	setNotificationSoundEnabled,
} from "@/lib/notification-sound";

export function AccountSettingsNotificationsCard() {
	const [soundEnabled, setSoundEnabled] = useState(() => isNotificationSoundEnabled());

	const toggleSound = (value: boolean) => {
		setSoundEnabled(value);
		setNotificationSoundEnabled(value);
	};

	return (
		<Card variant="subtle" padding="lg">
			<div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-slate-200/70">
				<IconBox variant="primary" size="md" shape="rounded">
					<Bell className="size-4.5" />
				</IconBox>
				<div>
					<h3 className="text-base font-black text-slate-900">Ծանուցումներ</h3>
					<p className="text-xs text-slate-500 font-medium">Կառավարեք ծանուցումների ձայնը</p>
				</div>
			</div>

			<div className="flex items-center justify-between gap-4">
				<div className="flex items-center gap-3">
					<button
						type="button"
						onClick={playNotificationSoundPreview}
						aria-label="Լսել ծանուցման ձայնը"
						className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-xs transition-colors hover:border-primary/40 hover:text-primary dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
					>
						<Play className="size-4.5" />
					</button>
					<div>
						<p className="text-sm font-bold text-slate-900">Ծանուցման ձայն</p>
						<p className="text-xs text-slate-500 font-medium">
							Երբ միացված է, ծանուցումները հնչում են ձայնային ազդանշանով
						</p>
					</div>
				</div>
				<button
					type="button"
					role="switch"
					aria-checked={soundEnabled}
					aria-label="Ծանուցման ձայն"
					onClick={() => toggleSound(!soundEnabled)}
					className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
						soundEnabled ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
					}`}
				>
					<span
						className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-all ${
							soundEnabled ? "left-[22px]" : "left-0.5"
						}`}
					/>
				</button>
			</div>
		</Card>
	);
}
