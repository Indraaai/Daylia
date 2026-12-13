import { redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import type { Actions } from './$types';

export const actions = {
	default: async ({ request }) => {
		await container.logoutUseCase.execute(request.headers);
		redirect(303, '/');
	}
} satisfies Actions;
