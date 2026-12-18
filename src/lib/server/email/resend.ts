import { Resend } from 'resend';
import { read } from '$app/server';
import logoAsset from '#lib/assets/daylia-icon.png';

function ensureEnvLoaded() {
	if (!process.env.RESEND_API_KEY) {
		try {
			process.loadEnvFile();
		} catch {
			// .env file may not exist in production
		}
	}
}

let cachedLogoBase64: string | null = null;

async function getLogoBase64(): Promise<string | null> {
	if (cachedLogoBase64) return cachedLogoBase64;
	try {
		const buffer = Buffer.from(await read(logoAsset).arrayBuffer());
		cachedLogoBase64 = buffer.toString('base64');
		return cachedLogoBase64;
	} catch {
		return null;
	}
}

export async function sendEmail(params: {
	to: string;
	subject: string;
	html: string;
	text?: string;
}): Promise<{ id: string | null; error: string | null }> {
	ensureEnvLoaded();
	const apiKey = process.env.RESEND_API_KEY;
	if (!apiKey) {
		return { id: null, error: 'RESEND_API_KEY belum dikonfigurasi di .env' };
	}

	const resend = new Resend(apiKey);
	const from = process.env.RESEND_FROM_EMAIL ?? 'DAYLIA <onboarding@resend.dev>';
	const logoBase64 = params.html.includes('cid:daylia-logo') ? await getLogoBase64() : null;

	try {
		const { data, error } = await resend.emails.send({
			from,
			to: params.to,
			subject: params.subject,
			html: params.html,
			text: params.text,
			...(logoBase64
				? {
						attachments: [
							{
								filename: 'daylia-icon.png',
								content: logoBase64,
								contentType: 'image/png',
								contentId: 'daylia-logo'
							}
						]
					}
				: {})
		});

		if (error) {
			return { id: null, error: error.message };
		}

		return { id: data?.id ?? null, error: null };
	} catch (err) {
		return {
			id: null,
			error: err instanceof Error ? err.message : 'Gagal mengirim email melalui Resend'
		};
	}
}
