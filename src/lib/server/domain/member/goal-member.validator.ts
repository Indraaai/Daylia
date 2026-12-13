import { z } from 'zod';

export const inviteMemberSchema = z.object({
	email: z.string().trim().email('Format email teman tidak valid')
});
