export type UserRole = 'user' | 'admin';

export type SystemLogLevel = 'error' | 'warn' | 'info';

export interface AdminStats {
	totalUsers: number;
	newUsersLast7Days: number;
	totalGoals: number;
	activeGoals: number;
	completedGoals: number;
	archivedGoals: number;
	totalMilestones: number;
	totalSteps: number;
	completedSteps: number;
	activeReminders: number;
	errorCount24h: number;
}

export interface AdminUserRow {
	id: string;
	name: string;
	email: string;
	role: string;
	emailVerified: boolean;
	goalCount: number;
	createdAt: Date;
}

export interface SystemLogEntry {
	id: string;
	level: string;
	source: string;
	message: string;
	details: string | null;
	path: string | null;
	userId: string | null;
	createdAt: Date;
}

export interface CreateSystemLogInput {
	level?: SystemLogLevel;
	source: string;
	message: string;
	details?: string | null;
	path?: string | null;
	userId?: string | null;
}
