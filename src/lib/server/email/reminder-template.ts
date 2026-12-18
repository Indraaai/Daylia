import type { Goal } from '#lib/server/domain/goal/goal.entity.ts';
import type { MilestoneWithSteps } from '#lib/server/domain/milestone/milestone.entity.ts';
import { escapeHtml, wrapEmailLayout } from './email-layout.ts';

function formatDeadline(targetDate: string | null): string {
	if (!targetDate) return 'Belum ditentukan';
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	const target = new Date(`${targetDate}T00:00:00`);
	const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

	if (diffDays > 0) return `${targetDate} (sisa ${diffDays} hari)`;
	if (diffDays === 0) return `${targetDate} (tenggat hari ini)`;
	return `${targetDate} (terlewat ${Math.abs(diffDays)} hari)`;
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
	const deadlineText = formatDeadline(goal.targetDate);

	const milestoneHtml =
		milestones.length === 0
			? `<p style="margin:0;font-size:13px;line-height:1.6;color:#64748b;">
					Belum ada milestone yang ditambahkan pada target ini.
				</p>`
			: milestones
					.map((ms) => {
						const doneCount = ms.steps.filter((s) => s.isDone).length;
						const stepRows =
							ms.steps.length === 0
								? `<div style="font-size:13px;color:#64748b;padding:4px 0;">Belum ada langkah pada milestone ini.</div>`
								: ms.steps
										.map((s) =>
											s.isDone
												? `<tr>
														<td width="22" valign="top" style="padding:3px 0;font-size:13px;color:#64748b;">&#10003;</td>
														<td style="padding:3px 0;font-size:13px;line-height:1.5;color:#64748b;text-decoration:line-through;">${escapeHtml(s.title)}</td>
													</tr>`
												: `<tr>
														<td width="22" valign="top" style="padding:3px 0;font-size:13px;color:#0f172a;">&#9675;</td>
														<td style="padding:3px 0;font-size:13px;line-height:1.5;color:#1e293b;">${escapeHtml(s.title)}</td>
													</tr>`
										)
										.join('');

						return `
							<div style="padding:14px 0;border-bottom:1px solid #f1f5f9;">
								<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
									<tr>
										<td style="font-size:14px;font-weight:600;color:#0f172a;">
											${escapeHtml(ms.title)}
										</td>
										<td align="right" style="font-size:12px;color:#64748b;white-space:nowrap;">
											${doneCount}/${ms.steps.length} langkah${ms.dueDate ? ` &middot; ${escapeHtml(ms.dueDate)}` : ''}
										</td>
									</tr>
								</table>
								${
									ms.steps.length > 0
										? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
												${stepRows}
											</table>`
										: stepRows
								}
							</div>
						`;
					})
					.join('');

	const bodyHtml = `
		<h1 style="margin:0 0 12px 0;font-size:18px;line-height:1.4;font-weight:600;color:#0f172a;">
			Ringkasan Progres Target
		</h1>
		<p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#334155;">
			Halo ${escapeHtml(userName)}, berikut adalah laporan ringkas progres target Anda di DAILYA beserta daftar langkah yang perlu ditindaklanjuti.
		</p>

		<!-- Structured Summary Table -->
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;margin-bottom:24px;">
			<tr>
				<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;border-bottom:1px solid #f1f5f9;">
					Target
				</td>
				<td valign="top" style="padding:10px 0;font-size:14px;font-weight:600;color:#0f172a;border-bottom:1px solid #f1f5f9;">
					${escapeHtml(goal.title)}
				</td>
			</tr>
			${
				goal.category
					? `<tr>
							<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;border-bottom:1px solid #f1f5f9;">
								Kategori
							</td>
							<td valign="top" style="padding:10px 0;font-size:13px;color:#0f172a;border-bottom:1px solid #f1f5f9;">
								${escapeHtml(goal.category)}
							</td>
						</tr>`
					: ''
			}
			<tr>
				<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;border-bottom:1px solid #f1f5f9;">
					Tenggat Waktu
				</td>
				<td valign="top" style="padding:10px 0;font-size:13px;color:#0f172a;border-bottom:1px solid #f1f5f9;">
					${escapeHtml(deadlineText)}
				</td>
			</tr>
			<tr>
				<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;${goal.motivation ? 'border-bottom:1px solid #f1f5f9;' : ''}">
					Progres
				</td>
				<td valign="top" style="padding:10px 0;font-size:13px;color:#0f172a;${goal.motivation ? 'border-bottom:1px solid #f1f5f9;' : ''}">
					<strong>${percent}%</strong> (${doneSteps} dari ${totalSteps} langkah selesai)
				</td>
			</tr>
			${
				goal.motivation
					? `<tr>
							<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;">
								Catatan
							</td>
							<td valign="top" style="padding:10px 0;font-size:13px;font-style:italic;color:#475569;">
								"${escapeHtml(goal.motivation)}"
							</td>
						</tr>`
					: ''
			}
		</table>

		<div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
			Rincian Milestone &amp; Langkah
		</div>
		${milestoneHtml}

		<div style="margin-top:24px;">
			<a href="${escapeHtml(goalUrl)}" style="display:inline-block;background-color:#0f172a;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:6px;font-size:13px;font-weight:600;">
				Buka Target di DAILYA
			</a>
		</div>
	`;

	return wrapEmailLayout({
		preheader: `Ringkasan "${goal.title}": ${percent}% (${doneSteps}/${totalSteps} langkah) — ${deadlineText}`,
		contextLabel: 'Pengingat Target',
		subjectHeading: `Ringkasan Progres: ${goal.title}`,
		bodyHtml,
		footerNote:
			'Email ini dikirim otomatis karena pengingat email aktif pada target Anda di DAILYA.'
	});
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
	const deadlineText = formatDeadline(goal.targetDate);

	const lines: string[] = [
		`Halo ${userName},`,
		'',
		`Berikut ringkasan progres target Anda di DAILYA:`,
		`Target: ${goal.title}`,
		...(goal.category ? [`Kategori: ${goal.category}`] : []),
		`Tenggat Waktu: ${deadlineText}`,
		`Progres: ${percent}% (${doneSteps} dari ${totalSteps} langkah selesai)`,
		''
	];

	for (const ms of milestones) {
		lines.push(`${ms.title}${ms.dueDate ? ` (Tenggat: ${ms.dueDate})` : ''}`);
		for (const s of ms.steps) {
			lines.push(`  ${s.isDone ? '[x]' : '[ ]'} ${s.title}`);
		}
		lines.push('');
	}

	lines.push(`Buka target: ${goalUrl}`);
	lines.push('', 'Salam hangat,', 'Tim DAILYA');
	return lines.join('\n');
}
