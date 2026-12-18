import { and, count, desc, eq, gte, ilike, or, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/auth.schema.ts';
import { goal, milestone, reminder, step } from '#lib/server/db/goals.schema.ts';
import { systemLog } from '#lib/server/db/system.schema.ts';
import type {
	AdminStats,
	AdminUserRow,
	CreateSystemLogInput,
	SystemLogEntry,
	UserRole
} from '#lib/server/domain/admin/admin.entity.ts';
import type { AdminRepository } from '#lib/server/domain/admin/admin.repository.ts';

export class DrizzleAdminRepository implements AdminRepository {
	async checkDbHealth(): Promise<boolean> {
		try {
			await db.execute(sql`select 1`);
			return true;
		} catch {
			return false;
		}
	}

	async getStats(): Promise<AdminStats> {
		const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
		const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

		const [
			[userTotal],
			[newUsers],
			[goalTotal],
			[goalActive],
			[goalCompleted],
			[goalArchived],
			[milestoneTotal],
			[stepTotal],
			[stepDone],
			[reminderActive],
			[errorRecent]
		] = await Promise.all([
			db.select({ value: count() }).from(user),
			db.select({ value: count() }).from(user).where(gte(user.createdAt, sevenDaysAgo)),
			db.select({ value: count() }).from(goal),
			db.select({ value: count() }).from(goal).where(eq(goal.status, 'active')),
			db.select({ value: count() }).from(goal).where(eq(goal.status, 'completed')),
			db.select({ value: count() }).from(goal).where(eq(goal.status, 'archived')),
			db.select({ value: count() }).from(milestone),
			db.select({ value: count() }).from(step),
			db.select({ value: count() }).from(step).where(eq(step.isDone, true)),
			db
				.select({ value: count() })
				.from(reminder)
				.where(and(eq(reminder.isActive, true), eq(reminder.channel, 'email'))),
			db
				.select({ value: count() })
				.from(systemLog)
				.where(and(eq(systemLog.level, 'error'), gte(systemLog.createdAt, oneDayAgo)))
		]);

		return {
			totalUsers: Number(userTotal?.value ?? 0),
			newUsersLast7Days: Number(newUsers?.value ?? 0),
			totalGoals: Number(goalTotal?.value ?? 0),
			activeGoals: Number(goalActive?.value ?? 0),
			completedGoals: Number(goalCompleted?.value ?? 0),
			archivedGoals: Number(goalArchived?.value ?? 0),
			totalMilestones: Number(milestoneTotal?.value ?? 0),
			totalSteps: Number(stepTotal?.value ?? 0),
			completedSteps: Number(stepDone?.value ?? 0),
			activeReminders: Number(reminderActive?.value ?? 0),
			errorCount24h: Number(errorRecent?.value ?? 0)
		};
	}

	async listUsers(search?: string): Promise<AdminUserRow[]> {
		const trimmed = search?.trim();
		const whereClause = trimmed
			? or(ilike(user.name, `%${trimmed}%`), ilike(user.email, `%${trimmed}%`))
			: undefined;

		const rows = await db
			.select({
				id: user.id,
				name: user.name,
				email: user.email,
				role: user.role,
				emailVerified: user.emailVerified,
				goalCount: count(goal.id),
				createdAt: user.createdAt
			})
			.from(user)
			.leftJoin(goal, eq(goal.userId, user.id))
			.where(whereClause)
			.groupBy(user.id)
			.orderBy(desc(user.createdAt))
			.limit(100);

		return rows.map((r) => ({
			...r,
			goalCount: Number(r.goalCount ?? 0)
		}));
	}

	async updateUserRole(userId: string, role: UserRole): Promise<void> {
		await db.update(user).set({ role }).where(eq(user.id, userId));
	}

	async deleteUser(userId: string): Promise<void> {
		await db.delete(user).where(eq(user.id, userId));
	}

	async listLogs(limit = 60): Promise<SystemLogEntry[]> {
		return db.select().from(systemLog).orderBy(desc(systemLog.createdAt)).limit(limit);
	}

	async createLog(input: CreateSystemLogInput): Promise<void> {
		await db.insert(systemLog).values({
			level: input.level ?? 'error',
			source: input.source,
			message: input.message,
			details: input.details ?? null,
			path: input.path ?? null,
			userId: input.userId ?? null
		});
	}

	async clearLogs(): Promise<void> {
		await db.delete(systemLog);
	}
}
