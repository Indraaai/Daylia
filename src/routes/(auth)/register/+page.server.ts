import { fail, redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import { AuthError } from '#lib/server/domain/auth/auth.errors.ts';
import type { Actions, PageServerLoad } from './$types';

function getSafeRedirect(url: URL): string {
	const raw = url.searchParams.get('redirectTo') ?? '';
	return raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard';
}

export const load: PageServerLoad = ({ locals, url }) => {
	const redirectTo = getSafeRedirect(url);
	if (locals.user) {
		redirect(303, redirectTo);
	}
	return {
		redirectTo: redirectTo === '/dashboard' ? '' : redirectTo
	};
};

export const actions = {
	default: async ({ request, url }) => {
		const form = await request.formData();
		const rawEmail = form.get('email');
		const rawPassword = form.get('password');
		const rawName = form.get('name');
		const email = typeof rawEmail === 'string' ? rawEmail : '';
		const password = typeof rawPassword === 'string' ? rawPassword : '';
		const name = typeof rawName === 'string' ? rawName : '';
		try {
			await container.registerUseCase.execute({
				email,
				password,
				name
			});
		} catch (e) {
			if (e instanceof AuthError) {
				return fail(400, { message: e.message });
			}
			throw e;
		}
		redirect(303, getSafeRedirect(url));
	}
} satisfies Actions;
