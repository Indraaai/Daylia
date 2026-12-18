import type {
	AdminStats,
	AdminUserRow,
	CreateSystemLogInput,
	SystemLogEntry,
	UserRole
} from './admin.entity.ts';

export interface AdminRepository {
	getStats(): Promise<AdminStats>;
	listUsers(search?: string): Promise<AdminUserRow[]>;
	updateUserRole(userId: string, role: UserRole): Promise<void>;
	deleteUser(userId: string): Promise<void>;
	listLogs(limit?: number): Promise<SystemLogEntry[]>;
	createLog(input: CreateSystemLogInput): Promise<void>;
	clearLogs(): Promise<void>;
	checkDbHealth(): Promise<boolean>;
}
