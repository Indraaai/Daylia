import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals }) => {
	// Jika belum login, tendang ke /login
	if (!locals.user) {
		redirect(303, '/login');
	}

	// Kirim data user ke +layout.svelte
	return {
		user: locals.user,
		isAdmin: Boolean(locals.isAdmin)
	};
};
