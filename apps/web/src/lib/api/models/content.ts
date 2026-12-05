import type { WorkingHoursRule } from "@/lib/working-hours";
import type { FileItem, StudentGroupAccess } from "./learning";

export type AuthResponse = {
	status: string;
	token: string;
	user: {
		id: number;
		name: string;
		email: string;
		role: string;
		phone: string;
		[key: string]: unknown;
	};
	reload: boolean;
};

export type UserItem = {
	id: number;
	name: string;
	email: string;
	phone?: string;
	role: string;
	address?: string;
	include_in_analytics?: boolean;
	has_paid?: boolean;
	isPaid?: boolean;
	paymentExpiresAt?: string | null;
	avatar?: string;
	sortControl?: number;
	createdAt?: string;
	files?: FileItem[];
	studentGroup?: StudentGroupAccess | null;
};

export type AdminMenuItemData = {
	id: number;
	tabKey: string;
	sortControl: number;
};

export type RegistrationItem = {
	id: number;
	name: string;
	phone: string;
	email?: string;
	packageType?: string;
	message?: string;
	course_type?: string;
	createdAt?: string;
};

export type ContactMessageItem = {
	id: number;
	name: string;
	lastname?: string | null;
	email: string;
	phone: string;
	subject?: string | null;
	message: string;
	date?: string;
	createdAt?: string;
};

export type ContactItem = {
	id?: number;
	phone?: string;
	email?: string;
	address?: string;
	companyName?: string;
	facebook?: string;
	instagram?: string;
	telegram?: string;
	map_iframe?: string;
	workingHours?: string | WorkingHoursRule[];
	priceTheory?: number | null;
	pricePractical?: number | null;
	pricePackage?: number | null;
	statTheoryValue?: string;
	statTheoryCaption?: string;
	statPracticalValue?: string;
	statPracticalCaption?: string;
	statTotalValue?: string;
	statTotalCaption?: string;
};

export type FaqItemData = {
	id: number;
	question: string;
	answer: string;
	date?: string;
};

export type ProgramCardItem = {
	id: number;
	icon: string;
	label: string;
	value: string;
	unit: string;
	schedule: string;
	note: string;
	sortControl: number;
	date?: string;
};

export type GalleryFile = {
	id: number;
	name: string;
	ext: string;
	name_used?: string;
};

export type GalleryItem = {
	id: number;
	title: string;
	text?: string | null;
	date?: string;
	files?: GalleryFile[];
};
