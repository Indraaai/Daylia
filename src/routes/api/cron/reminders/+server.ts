import { json } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ request, url }) => {
	const cronSecret = process.env.CRON_SECRET;
	if (cronSecret) {
		const authHeader = request.headers.get('authorization');
		if (authHeader !== `Bearer ${cronSecret}`) {
			return json({ error: 'Unauthorized' }, { status: 401 });
		}
	}

	const origin = process.env.ORIGIN ?? url.origin;
	const result = await container.sendReminderEmailUseCase.sendAllActive(origin);

	return json({
		ok: true,
		...result
	});
};
