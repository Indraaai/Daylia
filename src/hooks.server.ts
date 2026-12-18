import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { auth } from '#lib/server/auth.ts';
import { isAdminUser } from '#lib/server/admin-guard.ts';
import { container } from '#lib/server/container.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
		event.locals.isAdmin = isAdminUser(session.user);
	} else {
		event.locals.isAdmin = false;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;

export const handleError: HandleServerError = async ({ error, event }) => {
	const status =
		typeof error === 'object' && error !== null && 'status' in error
			? Number((error as { status?: unknown }).status ?? 500)
			: 500;

	if (status >= 500) {
		const errObj = error instanceof Error ? error : new Error(String(error));
		try {
			await container.adminRepo.createLog({
				level: 'error',
				source: 'server',
				message: errObj.message || 'Unhandled server error',
				details: errObj.stack ?? null,
				path: event.url.pathname,
				userId: event.locals.user?.id ?? null
			});
		} catch (logErr) {
			console.error('Failed to persist system error log:', logErr);
		}
	}

	return {
		message: status === 404 ? 'Halaman tidak ditemukan' : 'Terjadi kesalahan pada server'
	};
};
