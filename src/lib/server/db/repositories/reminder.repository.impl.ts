import { and, desc, eq, isNotNull } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/auth.schema.ts';
import { reminder } from '#lib/server/db/goals.schema.ts';
import { NotFoundError } from '#lib/server/domain/goal/goal.errors.ts';
import type {
	ActiveEmailReminderTarget,
	CreateReminderInput,
	ReminderRepository
} from '#lib/server/domain/reminder/reminder.repository.ts';
import type { Reminder } from '#lib/server/domain/reminder/reminder.entity.ts';

export class DrizzleReminderRepository implements ReminderRepository {
	async listByGoal(goalId: string, userId: string): Promise<Reminder[]> {
		return db
			.select()
			.from(reminder)
			.where(and(eq(reminder.goalId, goalId), eq(reminder.userId, userId)))
			.orderBy(desc(reminder.createdAt));
	}

	async listActiveEmailTargets(): Promise<ActiveEmailReminderTarget[]> {
		const rows = await db
			.select({
				reminderId: reminder.id,
				goalId: reminder.goalId,
				userId: reminder.userId,
				userEmail: user.email,
				userName: user.name
			})
			.from(reminder)
			.innerJoin(user, eq(reminder.userId, user.id))
			.where(
				and(eq(reminder.isActive, true), eq(reminder.channel, 'email'), isNotNull(reminder.goalId))
			);

		return rows.filter((r): r is ActiveEmailReminderTarget => Boolean(r.goalId));
	}

	async create(input: CreateReminderInput): Promise<Reminder> {
		const [row] = await db
			.insert(reminder)
			.values({
				userId: input.userId,
				goalId: input.goalId,
				channel: input.channel ?? 'email',
				schedule: input.schedule,
				isActive: true
			})
			.returning();

		return row;
	}

	async toggleActive(id: string, userId: string, isActive: boolean): Promise<Reminder> {
		const [row] = await db
			.update(reminder)
			.set({ isActive })
			.where(and(eq(reminder.id, id), eq(reminder.userId, userId)))
			.returning();

		if (!row) throw new NotFoundError('Pengingat tidak ditemukan');
		return row;
	}

	async delete(id: string, userId: string): Promise<void> {
		await db.delete(reminder).where(and(eq(reminder.id, id), eq(reminder.userId, userId)));
	}
}
