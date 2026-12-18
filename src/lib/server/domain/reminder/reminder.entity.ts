export interface Reminder {
	id: string;
	userId: string;
	goalId: string | null;
	channel: string;
	schedule: string;
	isActive: boolean;
	lastSentAt: Date | null;
	createdAt: Date;
}
