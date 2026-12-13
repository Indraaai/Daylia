import type { Goal } from '#lib/server/domain/goal/goal.entity.ts';
import type { MilestoneWithSteps } from '#lib/server/domain/milestone/milestone.entity.ts';

function escapeHtml(text: string): string {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;');
}

function getDeadlineBadge(targetDate: string | null): string {
	if (!targetDate) return 'Belum ada tenggat waktu';
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const target = new Date(`${targetDate}T00:00:00`);
	const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

	if (diffDays > 0) return `${targetDate} (Sisa ${diffDays} hari lagi)`;
	if (diffDays === 0) return `${targetDate} (Tenggat hari ini!)`;
	return `${targetDate} (Terlewat ${Math.abs(diffDays)} hari)`;
}

export function buildReminderEmailHtml(params: {
	userName: string;
	goal: Goal;
	milestones: MilestoneWithSteps[];
	goalUrl: string;
}): string {
	const { userName, goal, milestones, goalUrl } = params;

	const totalSteps = milestones.reduce((sum, m) => sum + m.steps.length, 0);
	const doneSteps = milestones.reduce((sum, m) => sum + m.steps.filter((s) => s.isDone).length, 0);
	const percent = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

	const milestoneHtml =
		milestones.length === 0
			? `<p style="color:#6b7280;font-size:14px;">Belum ada milestone. Tambahkan milestone pertamamu agar langkah lebih terarah.</p>`
			: milestones
					.map((ms) => {
						const doneList = ms.steps.filter((s) => s.isDone);
						const todoList = ms.steps.filter((s) => !s.isDone);

						const todoItems =
							todoList.length > 0
								? todoList
										.map(
											(s) =>
												`<li style="margin:4px 0;color:#111827;">⬜ ${escapeHtml(s.title)}</li>`
										)
										.join('')
								: `<li style="margin:4px 0;color:#6b7280;">Semua langkah pada milestone ini sudah selesai!</li>`;

						const doneItems =
							doneList.length > 0
								? doneList
										.map(
											(s) =>
												`<li style="margin:4px 0;color:#6b7280;text-decoration:line-through;">✅ ${escapeHtml(s.title)}</li>`
										)
										.join('')
								: '';

						return `
							<div style="border:1px solid #e5e7eb;border-radius:10px;padding:14px;margin-bottom:12px;background:#ffffff;">
								<div style="font-weight:600;font-size:15px;color:#111827;">${escapeHtml(ms.title)}</div>
								<div style="font-size:12px;color:#6b7280;margin-top:4px;">
									${doneList.length}/${ms.steps.length} langkah selesai${ms.dueDate ? ` · Tenggat: ${escapeHtml(ms.dueDate)}` : ''}
								</div>
								<ul style="list-style:none;padding-left:0;margin:10px 0 0 0;font-size:13px;">
									${todoItems}
									${doneItems}
								</ul>
							</div>
						`;
					})
					.join('');

	return `
<!DOCTYPE html>
<html lang="id">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
	<div style="max-width:600px;margin:24px auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">
		<div style="background:#111827;color:#ffffff;padding:24px;">
			<div style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;opacity:0.75;">Goals Tracker · Asisten Pribadi</div>
			<h1 style="margin:8px 0 0 0;font-size:20px;font-weight:700;">Halo ${escapeHtml(userName)}, ini ringkasan progresmu!</h1>
		</div>

		<div style="padding:24px;">
			<div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:16px;margin-bottom:20px;">
				<div style="font-size:12px;color:#6b7280;">Target${goal.category ? ` · ${escapeHtml(goal.category)}` : ''}</div>
				<h2 style="margin:4px 0 8px 0;font-size:18px;color:#111827;">${escapeHtml(goal.title)}</h2>
				<div style="font-size:13px;color:#374151;">📅 <strong>Tenggat:</strong> ${escapeHtml(getDeadlineBadge(goal.targetDate))}</div>
				${
					goal.motivation
						? `<div style="margin-top:8px;font-size:13px;color:#4b5563;font-style:italic;">"${escapeHtml(goal.motivation)}"</div>`
						: ''
				}
				<div style="margin-top:14px;">
					<div style="font-size:12px;color:#374151;margin-bottom:6px;">
						Progres Keseluruhan: <strong>${doneSteps} dari ${totalSteps} langkah (${percent}%)</strong>
					</div>
					<div style="background:#e5e7eb;height:8px;border-radius:999px;overflow:hidden;">
						<div style="background:#111827;height:8px;width:${percent}%;border-radius:999px;"></div>
					</div>
				</div>
			</div>

			<h3 style="font-size:15px;color:#111827;margin:0 0 12px 0;">Rincian Milestone & Langkah</h3>
			${milestoneHtml}

			<div style="text-align:center;margin-top:24px;">
				<a href="${escapeHtml(goalUrl)}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;font-weight:600;">
					Buka Target di Goals Tracker
				</a>
			</div>
		</div>

		<div style="background:#f9fafb;padding:14px 24px;text-align:center;font-size:12px;color:#6b7280;border-top:1px solid #e5e7eb;">
			Kamu menerima email ini karena pengingat email aktif pada target ini di Goals Tracker.
		</div>
	</div>
</body>
</html>
	`.trim();
}

export function buildReminderEmailText(params: {
	userName: string;
	goal: Goal;
	milestones: MilestoneWithSteps[];
	goalUrl: string;
}): string {
	const { userName, goal, milestones, goalUrl } = params;
	const totalSteps = milestones.reduce((sum, m) => sum + m.steps.length, 0);
	const doneSteps = milestones.reduce((sum, m) => sum + m.steps.filter((s) => s.isDone).length, 0);
	const percent = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

	const lines: string[] = [
		`Halo ${userName}, ini ringkasan progres targetmu di Goals Tracker:`,
		'',
		`Target: ${goal.title}`,
		`Tenggat: ${getDeadlineBadge(goal.targetDate)}`,
		`Progres: ${doneSteps} dari ${totalSteps} langkah (${percent}%)`,
		''
	];

	for (const ms of milestones) {
		lines.push(`Milestone: ${ms.title}${ms.dueDate ? ` (Tenggat: ${ms.dueDate})` : ''}`);
		for (const s of ms.steps) {
			lines.push(`  ${s.isDone ? '[x]' : '[ ]'} ${s.title}`);
		}
		lines.push('');
	}

	lines.push(`Buka target: ${goalUrl}`);
	return lines.join('\n');
}
