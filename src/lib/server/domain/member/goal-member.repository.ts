import type { GoalInviteInfo, GoalMemberInfo } from './goal-member.entity.ts';

export interface CreateInviteInput {
	goalId: string;
	email: string;
	invitedBy: string;
	token: string;
}

export interface GoalMemberRepository {
	listMembersByGoal(goalId: string): Promise<GoalMemberInfo[]>;
	removeMember(goalId: string, userId: string): Promise<void>;
	createInvite(input: CreateInviteInput): Promise<{ id: string; token: string }>;
	listPendingInvitesByEmail(email: string): Promise<GoalInviteInfo[]>;
	findInviteByToken(token: string): Promise<GoalInviteInfo | null>;
	acceptInvite(inviteId: string, userId: string): Promise<string | null>;
	declineInvite(inviteId: string): Promise<void>;
}
