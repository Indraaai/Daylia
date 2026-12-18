import { json } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, url }) => {
	if (!process.env.CRON_SECRET) {
		try {
			process.loadEnvFile();
		} catch {
			// .env file may not exist in production
		}
	}

	const cronSecret = process.env.CRON_SECRET;
	const authHeader = request.headers.get('authorization');
	if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
		return json({ error: 'Unauthorized' }, { status: 401 });
	}

	const origin = process.env.ORIGIN ?? url.origin;
	const result = await container.sendReminderEmailUseCase.sendAllActive(origin);

	if (result.failed > 0) {
		try {
			await container.adminRepo.createLog({
				level: 'warn',
				source: 'cron',
				message: `Cron pengingat selesai dengan kegagalan (${result.sent} terkirim, ${result.skipped} dilewati, ${result.failed} gagal)`
			});
		} catch {
			// Ignore logging failure
		}
	}

	return json({
		ok: result.failed === 0,
		...result
	});
};
