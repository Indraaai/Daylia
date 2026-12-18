import { error, fail, redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) {
		redirect(303, `/login?redirectTo=${encodeURIComponent(`/invite/${params.token}`)}`);
	}

	const invite = await container.goalMemberRepo.findInviteByToken(params.token);
	if (!invite) {
		error(404, 'Undangan tidak ditemukan atau sudah tidak berlaku');
	}

	return {
		invite,
		userEmail: locals.user.email,
		emailMismatch: invite.email.toLowerCase() !== locals.user.email.toLowerCase()
	};
};

export const actions = {
	accept: async ({ params, locals }) => {
		if (!locals.user) {
			redirect(303, `/login?redirectTo=${encodeURIComponent(`/invite/${params.token}`)}`);
		}

		const invite = await container.goalMemberRepo.findInviteByToken(params.token);
		if (!invite) error(404, 'Undangan tidak ditemukan');
		if (invite.email.toLowerCase() !== locals.user.email.toLowerCase()) {
			return fail(403, {
				message: `Undangan ini ditujukan untuk ${invite.email}. Silakan masuk menggunakan akun tersebut.`
			});
		}
		if (invite.status !== 'pending') {
			redirect(303, invite.status === 'accepted' ? `/goals/${invite.goalId}` : '/dashboard');
		}

		const goalId = await container.goalMemberRepo.acceptInvite(invite.id, locals.user.id);
		if (!goalId) redirect(303, '/dashboard');

		redirect(303, `/goals/${goalId}`);
	},

	decline: async ({ params, locals }) => {
		if (!locals.user) {
			redirect(303, `/login?redirectTo=${encodeURIComponent(`/invite/${params.token}`)}`);
		}

		const invite = await container.goalMemberRepo.findInviteByToken(params.token);
		if (invite) {
			if (invite.email.toLowerCase() !== locals.user.email.toLowerCase()) {
				return fail(403, {
					message: `Undangan ini ditujukan untuk ${invite.email}.`
				});
			}
			if (invite.status === 'pending') {
				await container.goalMemberRepo.declineInvite(invite.id);
			}
		}
		redirect(303, '/dashboard');
	}
} satisfies Actions;
