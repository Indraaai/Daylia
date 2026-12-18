export function escapeHtml(text: string): string {
	return text
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

export function wrapEmailLayout(params: {
	preheader: string;
	contextLabel: string;
	subjectHeading: string;
	bodyHtml: string;
	footerNote: string;
}): string {
	const { preheader, contextLabel, subjectHeading, bodyHtml, footerNote } = params;

	return `<!DOCTYPE html>
<html lang="id">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1.0" />
	<title>${escapeHtml(subjectHeading)}</title>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Geist',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:#0f172a;-webkit-font-smoothing:antialiased;">
	<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
		${escapeHtml(preheader)}
	</div>

	<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:32px 12px;">
		<tr>
			<td align="center">
				<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
					<!-- Minimal Business Header -->
					<tr>
						<td style="padding:22px 32px;border-bottom:1px solid #e2e8f0;">
							<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
								<tr>
									<td valign="middle">
										<table role="presentation" cellpadding="0" cellspacing="0">
											<tr>
												<td valign="middle" style="padding-right:10px;">
													<img src="cid:daylia-logo" alt="DAILYA" width="22" height="22" style="display:block;border:0;outline:none;" />
												</td>
												<td valign="middle" style="font-size:15px;font-weight:700;letter-spacing:-0.01em;color:#0f172a;">
													DAILYA
												</td>
											</tr>
										</table>
									</td>
									<td align="right" valign="middle" style="font-size:12px;color:#64748b;">
										${escapeHtml(contextLabel)}
									</td>
								</tr>
							</table>
						</td>
					</tr>

					<!-- Main Content -->
					<tr>
						<td style="padding:28px 32px;">
							${bodyHtml}

							<p style="margin:28px 0 0 0;font-size:14px;line-height:1.6;color:#334155;">
								Salam hangat,<br />
								<strong style="color:#0f172a;">Tim DAILYA</strong>
							</p>
						</td>
					</tr>

					<!-- Clean Footer -->
					<tr>
						<td style="padding:18px 32px;background-color:#f8fafc;border-top:1px solid #e2e8f0;">
							<p style="margin:0 0 4px 0;font-size:12px;line-height:1.5;color:#64748b;">
								${escapeHtml(footerNote)}
							</p>
							<p style="margin:0;font-size:11px;color:#94a3b8;">
								&copy; 2026 DAILYA &middot; Daily clarity for meaningful goals
							</p>
						</td>
					</tr>
				</table>
			</td>
		</tr>
	</table>
</body>
</html>`;
}
