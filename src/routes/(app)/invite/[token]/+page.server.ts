import { error, redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) {
		redirect(303, '/login');
	}

	const invite = await container.goalMemberRepo.findInviteByToken(params.token);
	if (!invite) {
		error(404, 'Undangan tidak ditemukan atau sudah tidak berlaku');
	}

	return {
		invite
	};
};

export const actions = {
	accept: async ({ params, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const invite = await container.goalMemberRepo.findInviteByToken(params.token);
		if (!invite) error(404, 'Undangan tidak ditemukan');

		const goalId = await container.goalMemberRepo.acceptInvite(invite.id, locals.user.id);
		if (!goalId) redirect(303, '/dashboard');

		redirect(303, `/goals/${goalId}`);
	},

	decline: async ({ params, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const invite = await container.goalMemberRepo.findInviteByToken(params.token);
		if (invite) {
			await container.goalMemberRepo.declineInvite(invite.id);
		}
		redirect(303, '/dashboard');
	}
} satisfies Actions;
