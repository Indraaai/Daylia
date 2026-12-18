import { relations } from 'drizzle-orm';
import {
	pgTable,
	pgEnum,
	uuid,
	text,
	date,
	timestamp,
	boolean,
	integer,
	index
} from 'drizzle-orm/pg-core';
import { user } from './auth.schema';

// ===== ENUM =====
export const goalStatusEnum = pgEnum('goal_status', [
	'active',
	'completed',
	'archived',
	'cancelled'
]);

export const goalMemberRoleEnum = pgEnum('goal_member_role', ['owner', 'member']);

export const goalInviteStatusEnum = pgEnum('goal_invite_status', [
	'pending',
	'accepted',
	'declined'
]);

// ===== GOAL =====
export const goal = pgTable(
	'goal',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		description: text('description'),
		category: text('category'),
		motivation: text('motivation'),
		targetDate: date('target_date'),
		status: goalStatusEnum('status').default('active').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at')
			.defaultNow()
			.$onUpdate(() => new Date())
			.notNull()
	},
	(t) => [index('goal_userId_idx').on(t.userId), index('goal_status_idx').on(t.status)]
);

// ===== MILESTONE =====
export const milestone = pgTable(
	'milestone',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		goalId: uuid('goal_id')
			.notNull()
			.references(() => goal.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		dueDate: date('due_date'),
		sortOrder: integer('sort_order').default(0).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('milestone_goalId_idx').on(t.goalId)]
);

// ===== STEP =====
export const step = pgTable(
	'step',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		milestoneId: uuid('milestone_id')
			.notNull()
			.references(() => milestone.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		isDone: boolean('is_done').default(false).notNull(),
		completedAt: timestamp('completed_at'),
		sortOrder: integer('sort_order').default(0).notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('step_milestoneId_idx').on(t.milestoneId)]
);

// ===== GOAL LOG =====
export const goalLog = pgTable(
	'goal_log',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		goalId: uuid('goal_id')
			.notNull()
			.references(() => goal.id, { onDelete: 'cascade' }),
		note: text('note').notNull(),
		obstacle: text('obstacle'),
		nextStep: text('next_step'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('goalLog_goalId_idx').on(t.goalId)]
);

// ===== REMINDER =====
export const reminder = pgTable(
	'reminder',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		goalId: uuid('goal_id').references(() => goal.id, { onDelete: 'cascade' }),
		channel: text('channel').default('email').notNull(),
		schedule: text('schedule').notNull(),
		isActive: boolean('is_active').default(true).notNull(),
		lastSentAt: timestamp('last_sent_at'),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('reminder_userId_idx').on(t.userId), index('reminder_active_idx').on(t.isActive)]
);

// ===== GOAL MEMBER =====
export const goalMember = pgTable(
	'goal_member',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		goalId: uuid('goal_id')
			.notNull()
			.references(() => goal.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		role: goalMemberRoleEnum('role').default('member').notNull(),
		joinedAt: timestamp('joined_at').defaultNow().notNull()
	},
	(t) => [index('goalMember_goalId_idx').on(t.goalId), index('goalMember_userId_idx').on(t.userId)]
);

// ===== GOAL INVITE =====
export const goalInvite = pgTable(
	'goal_invite',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		goalId: uuid('goal_id')
			.notNull()
			.references(() => goal.id, { onDelete: 'cascade' }),
		email: text('email').notNull(),
		invitedBy: text('invited_by')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		token: text('token').notNull(),
		status: goalInviteStatusEnum('status').default('pending').notNull(),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(t) => [index('goalInvite_email_idx').on(t.email), index('goalInvite_token_idx').on(t.token)]
);

// ===== RELATIONS =====
export const goalRelations = relations(goal, ({ one, many }) => ({
	user: one(user, { fields: [goal.userId], references: [user.id] }),
	milestones: many(milestone),
	logs: many(goalLog),
	reminders: many(reminder),
	members: many(goalMember),
	invites: many(goalInvite)
}));

export const milestoneRelations = relations(milestone, ({ one, many }) => ({
	goal: one(goal, { fields: [milestone.goalId], references: [goal.id] }),
	steps: many(step)
}));

export const stepRelations = relations(step, ({ one }) => ({
	milestone: one(milestone, { fields: [step.milestoneId], references: [milestone.id] })
}));

export const goalLogRelations = relations(goalLog, ({ one }) => ({
	goal: one(goal, { fields: [goalLog.goalId], references: [goal.id] })
}));

export const reminderRelations = relations(reminder, ({ one }) => ({
	user: one(user, { fields: [reminder.userId], references: [user.id] }),
	goal: one(goal, { fields: [reminder.goalId], references: [goal.id] })
}));

export const goalMemberRelations = relations(goalMember, ({ one }) => ({
	goal: one(goal, { fields: [goalMember.goalId], references: [goal.id] }),
	user: one(user, { fields: [goalMember.userId], references: [user.id] })
}));

export const goalInviteRelations = relations(goalInvite, ({ one }) => ({
	goal: one(goal, { fields: [goalInvite.goalId], references: [goal.id] }),
	inviter: one(user, { fields: [goalInvite.invitedBy], references: [user.id] })
}));
