import { fail, redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import { DomainError } from '#lib/server/domain/goal/goal.errors.ts';
import type { GoalStatus } from '#lib/server/domain/goal/goal.entity.ts';
import type { Actions, PageServerLoad } from './$types';

function readText(form: FormData, key: string): string {
	const value = form.get(key);
	return typeof value === 'string' ? value.trim() : '';
}

function readOptionalText(form: FormData, key: string): string | null {
	const text = readText(form, key);
	return text.length > 0 ? text : null;
}

const VALID_STATUSES: ReadonlySet<GoalStatus> = new Set([
	'active',
	'completed',
	'archived',
	'cancelled'
]);

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) {
		redirect(303, '/login');
	}

	const [activeGoals, completedGoals, archivedGoals, pendingInvites] = await Promise.all([
		container.getDashboardUseCase.execute(locals.user.id),
		container.goalRepo.listCompletedByUser(locals.user.id),
		container.goalRepo.listArchivedByUser(locals.user.id),
		container.goalMemberRepo.listPendingInvitesByEmail(locals.user.email)
	]);

	const today = new Date();
	today.setHours(0, 0, 0, 0);

	const upcoming = activeGoals
		.filter((g) => Boolean(g.targetDate))
		.map((g) => {
			const target = new Date(`${g.targetDate}T00:00:00`);
			const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
			return { goal: g, diffDays };
		})
		.filter((item) => item.diffDays <= 3)
		.sort((a, b) => a.diffDays - b.diffDays)
		.slice(0, 3);

	const focusGoals = await Promise.all(
		upcoming.map(async ({ goal, diffDays }) => {
			const milestones = await container.milestoneRepo.listByGoalWithSteps(goal.id);
			const totalSteps = milestones.reduce((sum, m) => sum + m.steps.length, 0);
			const doneSteps = milestones.reduce(
				(sum, m) => sum + m.steps.filter((s) => s.isDone).length,
				0
			);
			return {
				id: goal.id,
				title: goal.title,
				category: goal.category,
				targetDate: goal.targetDate!,
				diffDays,
				totalSteps,
				remainingSteps: totalSteps - doneSteps
			};
		})
	);

	return {
		currentUserId: locals.user.id,
		activeGoals,
		completedGoals,
		archivedGoals,
		focusGoals,
		pendingInvites
	};
};

export const actions = {
	create: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const form = await request.formData();
		try {
			await container.createGoalUseCase.execute({
				userId: locals.user.id,
				title: readText(form, 'title'),
				description: readOptionalText(form, 'description'),
				category: readOptionalText(form, 'category'),
				motivation: readOptionalText(form, 'motivation'),
				targetDate: readOptionalText(form, 'targetDate')
			});
			return { success: true, action: 'create' as const };
		} catch (e) {
			if (e instanceof DomainError) {
				return fail(400, { action: 'create' as const, message: e.message });
			}
			throw e;
		}
	},

	updateStatus: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const form = await request.formData();
		const id = readText(form, 'id');
		const status = readText(form, 'status') as GoalStatus;

		if (!id || !VALID_STATUSES.has(status)) {
			return fail(400, { action: 'updateStatus' as const, message: 'Data status tidak valid' });
		}

		try {
			const existing = await container.goalRepo.findByIdForUser(id, locals.user.id);
			if (!existing) {
				return fail(404, { action: 'updateStatus' as const, message: 'Target tidak ditemukan' });
			}
			if (existing.userId !== locals.user.id) {
				return fail(403, {
					action: 'updateStatus' as const,
					message: 'Hanya pemilik target yang dapat mengubah status'
				});
			}
			await container.goalRepo.updateStatus(id, locals.user.id, status);
			return { success: true, action: 'updateStatus' as const };
		} catch (e) {
			if (e instanceof DomainError) {
				return fail(404, { action: 'updateStatus' as const, message: e.message });
			}
			throw e;
		}
	},

	delete: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const form = await request.formData();
		const id = readText(form, 'id');
		if (!id) {
			return fail(400, { action: 'delete' as const, message: 'ID target tidak valid' });
		}

		const existing = await container.goalRepo.findByIdForUser(id, locals.user.id);
		if (!existing) {
			return fail(404, { action: 'delete' as const, message: 'Target tidak ditemukan' });
		}
		if (existing.userId !== locals.user.id) {
			return fail(403, {
				action: 'delete' as const,
				message: 'Hanya pemilik target yang dapat menghapus target'
			});
		}

		await container.goalRepo.delete(id, locals.user.id);
		return { success: true, action: 'delete' as const };
	},

	acceptInvite: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');
		const form = await request.formData();
		const inviteId = readText(form, 'inviteId');
		if (!inviteId) return fail(400, { action: 'invite' as const, message: 'Undangan tidak valid' });

		const pending = await container.goalMemberRepo.listPendingInvitesByEmail(locals.user.email);
		if (!pending.some((inv) => inv.id === inviteId)) {
			return fail(403, { action: 'invite' as const, message: 'Undangan tidak ditemukan' });
		}

		await container.goalMemberRepo.acceptInvite(inviteId, locals.user.id);
		return { success: true, action: 'acceptInvite' as const };
	},

	declineInvite: async ({ request, locals }) => {
		if (!locals.user) redirect(303, '/login');
		const form = await request.formData();
		const inviteId = readText(form, 'inviteId');
		if (!inviteId) return fail(400, { action: 'invite' as const, message: 'Undangan tidak valid' });

		const pending = await container.goalMemberRepo.listPendingInvitesByEmail(locals.user.email);
		if (!pending.some((inv) => inv.id === inviteId)) {
			return fail(403, { action: 'invite' as const, message: 'Undangan tidak ditemukan' });
		}

		await container.goalMemberRepo.declineInvite(inviteId);
		return { success: true, action: 'declineInvite' as const };
	}
} satisfies Actions;
