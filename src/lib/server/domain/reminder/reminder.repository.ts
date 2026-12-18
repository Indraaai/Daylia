import type { Reminder } from './reminder.entity.ts';

export interface CreateReminderInput {
	userId: string;
	goalId: string;
	channel?: string;
	schedule: string;
}

export interface ActiveEmailReminderTarget {
	reminderId: string;
	goalId: string;
	userId: string;
	userEmail: string;
	userName: string;
	schedule: string;
	lastSentAt: Date | null;
}

export interface ReminderRepository {
	listByGoal(goalId: string, userId: string): Promise<Reminder[]>;
	listActiveEmailTargets(): Promise<ActiveEmailReminderTarget[]>;
	markSent(id: string, sentAt?: Date): Promise<void>;
	create(input: CreateReminderInput): Promise<Reminder>;
	toggleActive(id: string, userId: string, isActive: boolean): Promise<Reminder>;
	delete(id: string, userId: string): Promise<void>;
}
