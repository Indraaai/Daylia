import { fail, redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import type { Actions, PageServerLoad } from './$types';

function readText(form: FormData, key: string): string {
	const value = form.get(key);
	return typeof value === 'string' ? value.trim() : '';
}

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.user || !locals.isAdmin) {
		redirect(303, '/dashboard');
	}

	const search = url.searchParams.get('q')?.trim() ?? '';

	const [stats, users, logs, dbHealthy] = await Promise.all([
		container.adminRepo.getStats(),
		container.adminRepo.listUsers(search),
		container.adminRepo.listLogs(60),
		container.adminRepo.checkDbHealth()
	]);

	return {
		search,
		stats,
		users,
		logs,
		systemStatus: {
			dbHealthy,
			hasResendKey: Boolean(process.env.RESEND_API_KEY),
			hasFromEmail: Boolean(process.env.RESEND_FROM_EMAIL),
			hasGoogleOAuth: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
			origin: process.env.ORIGIN ?? url.origin
		}
	};
};

export const actions = {
	toggleRole: async ({ request, locals }) => {
		if (!locals.user || !locals.isAdmin) return fail(403, { message: 'Akses ditolak' });

		const form = await request.formData();
		const targetUserId = readText(form, 'userId');
		const nextRole = readText(form, 'role');

		if (!targetUserId || (nextRole !== 'admin' && nextRole !== 'user')) {
			return fail(400, { message: 'Data role tidak valid' });
		}

		if (targetUserId === locals.user.id && nextRole !== 'admin') {
			return fail(400, { message: 'Tidak bisa menurunkan role akun sendiri' });
		}

		await container.adminRepo.updateUserRole(targetUserId, nextRole);
		await container.adminRepo.createLog({
			level: 'info',
			source: 'admin',
			message: `Role user ${targetUserId} diubah menjadi ${nextRole}`,
			userId: locals.user.id
		});

		return { success: true, message: `Role berhasil diubah menjadi ${nextRole}` };
	},

	deleteUser: async ({ request, locals }) => {
		if (!locals.user || !locals.isAdmin) return fail(403, { message: 'Akses ditolak' });

		const form = await request.formData();
		const targetUserId = readText(form, 'userId');
		if (!targetUserId) return fail(400, { message: 'ID user tidak valid' });

		if (targetUserId === locals.user.id) {
			return fail(400, { message: 'Tidak bisa menghapus akun sendiri' });
		}

		await container.adminRepo.deleteUser(targetUserId);
		await container.adminRepo.createLog({
			level: 'warn',
			source: 'admin',
			message: `Akun user ${targetUserId} dihapus oleh admin`,
			userId: locals.user.id
		});

		return { success: true, message: 'User berhasil dihapus' };
	},

	triggerReminders: async ({ locals, url }) => {
		if (!locals.user || !locals.isAdmin) return fail(403, { message: 'Akses ditolak' });

		const origin = process.env.ORIGIN ?? url.origin;
		const result = await container.sendReminderEmailUseCase.sendAllActive(origin, { force: true });

		await container.adminRepo.createLog({
			level: result.failed > 0 ? 'warn' : 'info',
			source: 'reminder',
			message: `Pengiriman pengingat massal selesai (${result.sent} terkirim, ${result.failed} gagal)`,
			userId: locals.user.id
		});

		return {
			success: true,
			message: `Pengingat selesai: ${result.sent} terkirim, ${result.failed} gagal`
		};
	},

	clearLogs: async ({ locals }) => {
		if (!locals.user || !locals.isAdmin) return fail(403, { message: 'Akses ditolak' });

		await container.adminRepo.clearLogs();
		return { success: true, message: 'Log sistem dibersihkan' };
	}
} satisfies Actions;
