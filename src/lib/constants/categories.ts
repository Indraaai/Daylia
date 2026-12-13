export const GOAL_CATEGORIES = [
	'Karier',
	'Kesehatan',
	'Keuangan',
	'Pendidikan',
	'Pribadi',
	'Hobi',
	'Lainnya'
] as const;

export type GoalCategory = (typeof GOAL_CATEGORIES)[number];
