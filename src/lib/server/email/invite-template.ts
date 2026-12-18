import { escapeHtml, wrapEmailLayout } from './email-layout.ts';

export function buildInviteEmailHtml(params: {
	inviterName: string;
	goalTitle: string;
	goalCategory?: string | null;
	goalTargetDate?: string | null;
	inviteUrl: string;
}): string {
	const { inviterName, goalTitle, goalCategory, goalTargetDate, inviteUrl } = params;

	const bodyHtml = `
		<h1 style="margin:0 0 12px 0;font-size:18px;line-height:1.4;font-weight:600;color:#0f172a;">
			Undangan Kolaborasi Target
		</h1>
		<p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#334155;">
			Halo, <strong>${escapeHtml(inviterName)}</strong> mengundang Anda untuk berkolaborasi menyelesaikan target berikut di DAILYA:
		</p>

		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;margin-bottom:22px;">
			<tr>
				<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;border-bottom:1px solid #f1f5f9;">
					Target
				</td>
				<td valign="top" style="padding:10px 0;font-size:14px;font-weight:600;color:#0f172a;border-bottom:1px solid #f1f5f9;">
					${escapeHtml(goalTitle)}
				</td>
			</tr>
			${
				goalCategory
					? `<tr>
							<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;border-bottom:1px solid #f1f5f9;">
								Kategori
							</td>
							<td valign="top" style="padding:10px 0;font-size:13px;color:#0f172a;border-bottom:1px solid #f1f5f9;">
								${escapeHtml(goalCategory)}
							</td>
						</tr>`
					: ''
			}
			${
				goalTargetDate
					? `<tr>
							<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;border-bottom:1px solid #f1f5f9;">
								Tenggat Waktu
							</td>
							<td valign="top" style="padding:10px 0;font-size:13px;color:#0f172a;border-bottom:1px solid #f1f5f9;">
								${escapeHtml(goalTargetDate)}
							</td>
						</tr>`
					: ''
			}
			<tr>
				<td width="130" valign="top" style="padding:10px 12px 10px 0;font-size:13px;color:#64748b;">
					Diundang oleh
				</td>
				<td valign="top" style="padding:10px 0;font-size:13px;color:#0f172a;">
					${escapeHtml(inviterName)}
				</td>
			</tr>
		</table>

		<p style="margin:0 0 20px 0;font-size:13px;line-height:1.6;color:#475569;">
			Setelah menerima undangan ini, Anda dapat melihat milestone, memperbarui langkah harian, dan mencatat progres bersama.
		</p>

		<div style="margin-bottom:20px;">
			<a href="${escapeHtml(inviteUrl)}" style="display:inline-block;background-color:#0f172a;color:#ffffff;text-decoration:none;padding:10px 20px;border-radius:6px;font-size:13px;font-weight:600;">
				Terima Undangan
			</a>
		</div>

		<p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;word-break:break-all;">
			Jika tombol di atas tidak berfungsi, buka tautan berikut di browser:<br />
			<a href="${escapeHtml(inviteUrl)}" style="color:#0f172a;text-decoration:underline;">${escapeHtml(inviteUrl)}</a>
		</p>
	`;

	return wrapEmailLayout({
		preheader: `${inviterName} mengundang Anda berkolaborasi pada target "${goalTitle}" di DAILYA.`,
		contextLabel: 'Undangan Kolaborasi',
		subjectHeading: `${inviterName} mengundang Anda berkolaborasi`,
		bodyHtml,
		footerNote:
			'Jika Anda tidak mengenal pengirim undangan ini, Anda dapat mengabaikan email ini dengan aman.'
	});
}

export function buildInviteEmailText(params: {
	inviterName: string;
	goalTitle: string;
	inviteUrl: string;
}): string {
	const { inviterName, goalTitle, inviteUrl } = params;
	return [
		`Halo,`,
		``,
		`${inviterName} mengundang Anda untuk berkolaborasi pada target "${goalTitle}" di DAILYA.`,
		``,
		`Buka tautan berikut untuk menerima undangan:`,
		inviteUrl,
		``,
		`Salam hangat,`,
		`Tim DAILYA`
	].join('\n');
}
