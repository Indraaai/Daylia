import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	if (!locals.user || !locals.isAdmin) {
		redirect(303, '/dashboard');
	}

	return {
		isAdmin: true
	};
};
