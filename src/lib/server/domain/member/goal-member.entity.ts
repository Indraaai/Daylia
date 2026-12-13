export type GoalMemberRole = 'owner' | 'member';
export type GoalInviteStatus = 'pending' | 'accepted' | 'declined';

export interface GoalMemberInfo {
	id: string;
	goalId: string;
	userId: string;
	role: GoalMemberRole;
	joinedAt: Date;
	userName: string;
	userEmail: string;
}

export interface GoalInviteInfo {
	id: string;
	goalId: string;
	goalTitle: string;
	email: string;
	inviterName: string;
	token: string;
	status: GoalInviteStatus;
	createdAt: Date;
}
