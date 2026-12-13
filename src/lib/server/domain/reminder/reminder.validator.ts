import { z } from 'zod';

export const createReminderSchema = z.object({
	userId: z.string().min(1, 'ID user tidak valid'),
	goalId: z.string().uuid('ID goal tidak valid'),
	channel: z.literal('email').default('email'),
	schedule: z
		.string()
		.trim()
		.min(1, 'Jadwal pengingat wajib diisi')
		.max(120, 'Jadwal terlalu panjang')
});
