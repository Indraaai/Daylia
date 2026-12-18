import { index, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

export const systemLog = pgTable(
	'system_log',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		level: text('level').default('error').notNull(),
		source: text('source').notNull(),
		message: text('message').notNull(),
		details: text('details'),
		path: text('path'),
		userId: text('user_id'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [index('system_log_createdAt_idx').on(table.createdAt)]
);
