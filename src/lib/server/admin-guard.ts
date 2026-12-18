export function isAdminUser(
	user?: { role?: string | null; email?: string | null } | null
): boolean {
	if (!user) return false;
	if (user.role === 'admin') return true;

	const raw = process.env.ADMIN_EMAILS ?? '';
	if (!raw || !user.email) return false;

	const allowed = raw
		.split(',')
		.map((e) => e.trim().toLowerCase())
		.filter(Boolean);

	return allowed.includes(user.email.toLowerCase());
}
