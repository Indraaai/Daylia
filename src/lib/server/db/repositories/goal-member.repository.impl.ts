import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { user } from '#lib/server/db/auth.schema.ts';
import { goal, goalInvite, goalMember } from '#lib/server/db/goals.schema.ts';
import type {
	CreateInviteInput,
	GoalMemberRepository
} from '#lib/server/domain/member/goal-member.repository.ts';
import type {
	GoalInviteInfo,
	GoalMemberInfo
} from '#lib/server/domain/member/goal-member.entity.ts';

export class DrizzleGoalMemberRepository implements GoalMemberRepository {
	async listMembersByGoal(goalId: string): Promise<GoalMemberInfo[]> {
		return db
			.select({
				id: goalMember.id,
				goalId: goalMember.goalId,
				userId: goalMember.userId,
				role: goalMember.role,
				joinedAt: goalMember.joinedAt,
				userName: user.name,
				userEmail: user.email
			})
			.from(goalMember)
			.innerJoin(user, eq(goalMember.userId, user.id))
			.where(eq(goalMember.goalId, goalId))
			.orderBy(asc(goalMember.joinedAt));
	}

	async removeMember(goalId: string, userId: string): Promise<void> {
		await db
			.delete(goalMember)
			.where(and(eq(goalMember.goalId, goalId), eq(goalMember.userId, userId)));
	}

	async createInvite(input: CreateInviteInput): Promise<{ id: string; token: string }> {
		const [row] = await db
			.insert(goalInvite)
			.values({
				goalId: input.goalId,
				email: input.email.toLowerCase(),
				invitedBy: input.invitedBy,
				token: input.token,
				status: 'pending'
			})
			.returning({ id: goalInvite.id, token: goalInvite.token });

		return row;
	}

	async listPendingInvitesByEmail(email: string): Promise<GoalInviteInfo[]> {
		return db
			.select({
				id: goalInvite.id,
				goalId: goalInvite.goalId,
				goalTitle: goal.title,
				email: goalInvite.email,
				inviterName: user.name,
				token: goalInvite.token,
				status: goalInvite.status,
				createdAt: goalInvite.createdAt
			})
			.from(goalInvite)
			.innerJoin(goal, eq(goalInvite.goalId, goal.id))
			.innerJoin(user, eq(goalInvite.invitedBy, user.id))
			.where(and(eq(goalInvite.email, email.toLowerCase()), eq(goalInvite.status, 'pending')))
			.orderBy(desc(goalInvite.createdAt));
	}

	async findInviteByToken(token: string): Promise<GoalInviteInfo | null> {
		const [row] = await db
			.select({
				id: goalInvite.id,
				goalId: goalInvite.goalId,
				goalTitle: goal.title,
				email: goalInvite.email,
				inviterName: user.name,
				token: goalInvite.token,
				status: goalInvite.status,
				createdAt: goalInvite.createdAt
			})
			.from(goalInvite)
			.innerJoin(goal, eq(goalInvite.goalId, goal.id))
			.innerJoin(user, eq(goalInvite.invitedBy, user.id))
			.where(eq(goalInvite.token, token))
			.limit(1);

		return row ?? null;
	}

	async acceptInvite(inviteId: string, userId: string): Promise<string | null> {
		return db.transaction(async (tx) => {
			const [invite] = await tx
				.select()
				.from(goalInvite)
				.where(and(eq(goalInvite.id, inviteId), eq(goalInvite.status, 'pending')))
				.limit(1);

			if (!invite) return null;

			await tx.update(goalInvite).set({ status: 'accepted' }).where(eq(goalInvite.id, inviteId));

			const [targetGoal] = await tx
				.select({ userId: goal.userId })
				.from(goal)
				.where(eq(goal.id, invite.goalId))
				.limit(1);

			if (targetGoal && targetGoal.userId !== userId) {
				const [existing] = await tx
					.select({ id: goalMember.id })
					.from(goalMember)
					.where(and(eq(goalMember.goalId, invite.goalId), eq(goalMember.userId, userId)))
					.limit(1);

				if (!existing) {
					await tx.insert(goalMember).values({
						goalId: invite.goalId,
						userId,
						role: 'member'
					});
				}
			}

			return invite.goalId;
		});
	}

	async declineInvite(inviteId: string): Promise<void> {
		await db
			.update(goalInvite)
			.set({ status: 'declined' })
			.where(and(eq(goalInvite.id, inviteId), eq(goalInvite.status, 'pending')));
	}
}
