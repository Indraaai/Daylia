import { and, asc, desc, eq, inArray, or } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { goal, goalMember, milestone } from '#lib/server/db/goals.schema.ts';
import { NotFoundError } from '#lib/server/domain/goal/goal.errors.ts';
import type {
	CreateGoalInput,
	GoalRepository,
	UpdateGoalInput
} from '#lib/server/domain/goal/goal.repository.ts';
import type { Goal, GoalDetails, GoalStatus } from '#lib/server/domain/goal/goal.entity.ts';

export class DrizzleGoalRepository implements GoalRepository {
	private async getSharedGoalIds(userId: string): Promise<string[]> {
		const rows = await db
			.select({ goalId: goalMember.goalId })
			.from(goalMember)
			.where(eq(goalMember.userId, userId));
		return rows.map((r) => r.goalId);
	}

	async findByIdForUser(id: string, userId: string): Promise<Goal | null> {
		const [owned] = await db
			.select()
			.from(goal)
			.where(and(eq(goal.id, id), eq(goal.userId, userId)))
			.limit(1);
		if (owned) return owned;

		const [membership] = await db
			.select({ goalId: goalMember.goalId })
			.from(goalMember)
			.where(and(eq(goalMember.goalId, id), eq(goalMember.userId, userId)))
			.limit(1);
		if (!membership) return null;

		const [shared] = await db.select().from(goal).where(eq(goal.id, id)).limit(1);
		return shared ?? null;
	}

	private async listByStatusForUser(userId: string, status: GoalStatus): Promise<Goal[]> {
		const sharedIds = await this.getSharedGoalIds(userId);
		const accessFilter =
			sharedIds.length > 0
				? or(eq(goal.userId, userId), inArray(goal.id, sharedIds))
				: eq(goal.userId, userId);

		return db
			.select()
			.from(goal)
			.where(and(accessFilter, eq(goal.status, status)))
			.orderBy(desc(goal.updatedAt));
	}

	async listActiveByUser(userId: string): Promise<Goal[]> {
		return this.listByStatusForUser(userId, 'active');
	}

	async listArchivedByUser(userId: string): Promise<Goal[]> {
		return this.listByStatusForUser(userId, 'archived');
	}

	async listCompletedByUser(userId: string): Promise<Goal[]> {
		return this.listByStatusForUser(userId, 'completed');
	}

	async create(input: CreateGoalInput): Promise<Goal> {
		const [row] = await db
			.insert(goal)
			.values({
				userId: input.userId,
				title: input.title,
				description: input.description ?? null,
				category: input.category ?? null,
				motivation: input.motivation ?? null,
				targetDate: input.targetDate ?? null,
				status: 'active'
			})
			.returning();

		return row;
	}

	async update(id: string, userId: string, patch: UpdateGoalInput): Promise<Goal> {
		const [row] = await db
			.update(goal)
			.set({
				...patch,
				updatedAt: new Date()
			})
			.where(and(eq(goal.id, id), eq(goal.userId, userId)))
			.returning();

		if (!row) throw new NotFoundError('Goal tidak ditemukan');
		return row;
	}

	async updateStatus(id: string, userId: string, status: GoalStatus): Promise<Goal> {
		const [row] = await db
			.update(goal)
			.set({ status, updatedAt: new Date() })
			.where(and(eq(goal.id, id), eq(goal.userId, userId)))
			.returning();

		if (!row) throw new NotFoundError('Goal tidak ditemukan');
		return row;
	}

	async delete(id: string, userId: string): Promise<void> {
		await db.delete(goal).where(and(eq(goal.id, id), eq(goal.userId, userId)));
	}

	async findByIdWithDetailsForUser(id: string, userId: string): Promise<GoalDetails | null> {
		const found = await this.findByIdForUser(id, userId);
		if (!found) return null;

		const milestones = await db
			.select()
			.from(milestone)
			.where(eq(milestone.goalId, found.id))
			.orderBy(asc(milestone.sortOrder), asc(milestone.createdAt));

		return {
			...found,
			milestones
		};
	}
}
