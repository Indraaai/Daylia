import { Resend } from 'resend';

function ensureEnvLoaded() {
	if (!process.env.RESEND_API_KEY) {
		try {
			process.loadEnvFile();
		} catch {
			// .env file may not exist in production
		}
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
	const from = process.env.RESEND_FROM_EMAIL ?? 'Goals Tracker <onboarding@resend.dev>';

	const { data, error } = await resend.emails.send({
		from,
		to: params.to,
		subject: params.subject,
		html: params.html,
		text: params.text
	});

	if (error) {
		return { id: null, error: error.message };
	}

	return { id: data?.id ?? null, error: null };
}
