import { error, fail, redirect } from '@sveltejs/kit';
import { container } from '#lib/server/container.ts';
import { createMilestoneSchema } from '#lib/server/domain/milestone/milestone.validator.ts';
import { createGoalSchema } from '#lib/server/domain/goal/goal.validator.ts';
import { createStepSchema } from '#lib/server/domain/step/step.validator.ts';
import { createGoalLogSchema } from '#lib/server/domain/log/goal-log.validator.ts';
import { createReminderSchema } from '#lib/server/domain/reminder/reminder.validator.ts';
import { inviteMemberSchema } from '#lib/server/domain/member/goal-member.validator.ts';
import { sendEmail } from '#lib/server/email/resend.ts';
import { buildInviteEmailHtml, buildInviteEmailText } from '#lib/server/email/invite-template.ts';
import { DomainError } from '#lib/server/domain/goal/goal.errors.ts';
import type { Actions, PageServerLoad } from './$types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isUuid(value: string): boolean {
	return UUID_REGEX.test(value);
}

function readText(form: FormData, key: string): string {
	const value = form.get(key);
	return typeof value === 'string' ? value.trim() : '';
}

function readOptionalText(form: FormData, key: string): string | null {
	const text = readText(form, key);
	return text.length > 0 ? text : null;
}

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) {
		redirect(303, '/login');
	}

	if (!isUuid(params.id)) {
		error(404, 'Target tidak ditemukan');
	}

	const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
	if (!goal) {
		error(404, 'Target tidak ditemukan');
	}

	const [milestones, logs, reminders, members] = await Promise.all([
		container.milestoneRepo.listByGoalWithSteps(goal.id),
		container.goalLogRepo.listByGoal(goal.id),
		container.reminderRepo.listByGoal(goal.id, locals.user.id),
		container.goalMemberRepo.listMembersByGoal(goal.id)
	]);

	return {
		goal,
		isOwner: goal.userId === locals.user.id,
		milestones,
		logs,
		reminders,
		members
	};
};

export const actions = {
	updateGoal: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });
		if (goal.userId !== locals.user.id) {
			return fail(403, { message: 'Hanya pemilik target yang dapat mengedit target' });
		}

		const form = await request.formData();
		const parsed = createGoalSchema.safeParse({
			title: readText(form, 'title'),
			description: readOptionalText(form, 'description'),
			category: readOptionalText(form, 'category'),
			motivation: readOptionalText(form, 'motivation'),
			targetDate: readOptionalText(form, 'targetDate')
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? 'Data target tidak valid'
			});
		}

		await container.goalRepo.update(goal.id, locals.user.id, {
			title: parsed.data.title,
			description: parsed.data.description ?? null,
			category: parsed.data.category ?? null,
			motivation: parsed.data.motivation ?? null,
			targetDate: parsed.data.targetDate ?? null
		});

		return { success: true };
	},

	createMilestone: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const parsed = createMilestoneSchema.safeParse({
			goalId: goal.id,
			title: readText(form, 'title'),
			dueDate: readOptionalText(form, 'dueDate')
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? 'Data milestone tidak valid'
			});
		}

		await container.milestoneRepo.create(parsed.data);
		return { success: true };
	},

	deleteMilestone: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const milestoneId = readText(form, 'milestoneId');
		if (!isUuid(milestoneId)) return fail(400, { message: 'ID milestone tidak valid' });

		const ms = await container.milestoneRepo.findById(milestoneId);
		if (!ms || ms.goalId !== goal.id) {
			return fail(404, { message: 'Milestone tidak ditemukan' });
		}

		await container.milestoneRepo.delete(milestoneId);
		return { success: true };
	},

	createStep: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const parsed = createStepSchema.safeParse({
			milestoneId: readText(form, 'milestoneId'),
			title: readText(form, 'title')
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? 'Data langkah tidak valid'
			});
		}

		const ms = await container.milestoneRepo.findById(parsed.data.milestoneId);
		if (!ms || ms.goalId !== goal.id) {
			return fail(404, { message: 'Milestone tidak ditemukan' });
		}

		await container.stepRepo.create(parsed.data);
		return { success: true };
	},

	toggleStep: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const stepId = readText(form, 'stepId');
		const isDone = readText(form, 'isDone') === 'true';

		if (!isUuid(stepId)) return fail(400, { message: 'ID langkah tidak valid' });

		const existingStep = await container.stepRepo.findById(stepId);
		const ms = existingStep
			? await container.milestoneRepo.findById(existingStep.milestoneId)
			: null;
		if (!ms || ms.goalId !== goal.id) {
			return fail(404, { message: 'Langkah tidak ditemukan' });
		}

		try {
			await container.stepRepo.toggleDone(stepId, !isDone);
			return { success: true };
		} catch (e) {
			if (e instanceof DomainError) return fail(404, { message: e.message });
			throw e;
		}
	},

	deleteStep: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const stepId = readText(form, 'stepId');
		if (!isUuid(stepId)) return fail(400, { message: 'ID langkah tidak valid' });

		const existingStep = await container.stepRepo.findById(stepId);
		const ms = existingStep
			? await container.milestoneRepo.findById(existingStep.milestoneId)
			: null;
		if (!ms || ms.goalId !== goal.id) {
			return fail(404, { message: 'Langkah tidak ditemukan' });
		}

		await container.stepRepo.delete(stepId);
		return { success: true };
	},

	createLog: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const parsed = createGoalLogSchema.safeParse({
			goalId: goal.id,
			note: readText(form, 'note'),
			obstacle: readOptionalText(form, 'obstacle'),
			nextStep: readOptionalText(form, 'nextStep')
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? 'Catatan progres tidak valid'
			});
		}

		await container.goalLogRepo.create(parsed.data);
		return { success: true };
	},

	deleteLog: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const logId = readText(form, 'logId');
		if (!isUuid(logId)) return fail(400, { message: 'ID catatan tidak valid' });

		const logs = await container.goalLogRepo.listByGoal(goal.id);
		if (!logs.some((l) => l.id === logId)) {
			return fail(404, { message: 'Catatan tidak ditemukan' });
		}

		await container.goalLogRepo.delete(logId);
		return { success: true };
	},

	createReminder: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const frequency = readText(form, 'frequency');
		const time = readText(form, 'time');
		const rawSchedule = readText(form, 'schedule');
		const schedule =
			frequency && time ? `${frequency} · ${time}` : rawSchedule || 'Setiap hari · 08:00';

		const parsed = createReminderSchema.safeParse({
			userId: locals.user.id,
			goalId: goal.id,
			channel: readText(form, 'channel') || 'email',
			schedule
		});

		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? 'Data pengingat tidak valid'
			});
		}

		await container.reminderRepo.create(parsed.data);
		return { success: true };
	},

	toggleReminder: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const reminderId = readText(form, 'reminderId');
		const isActive = readText(form, 'isActive') === 'true';

		if (!isUuid(reminderId)) return fail(400, { message: 'ID pengingat tidak valid' });

		try {
			await container.reminderRepo.toggleActive(reminderId, locals.user.id, !isActive);
			return { success: true };
		} catch (e) {
			if (e instanceof DomainError) return fail(404, { message: e.message });
			throw e;
		}
	},

	deleteReminder: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal) return fail(404, { message: 'Target tidak ditemukan' });

		const form = await request.formData();
		const reminderId = readText(form, 'reminderId');
		if (!isUuid(reminderId)) return fail(400, { message: 'ID pengingat tidak valid' });

		await container.reminderRepo.delete(reminderId, locals.user.id);
		return { success: true };
	},

	sendReminderNow: async ({ params, locals, url }) => {
		if (!locals.user) redirect(303, '/login');
		if (!isUuid(params.id)) return fail(404, { message: 'Target tidak ditemukan' });

		const origin = process.env.ORIGIN ?? url.origin;
		const res = await container.sendReminderEmailUseCase.sendForGoal({
			goalId: params.id,
			userId: locals.user.id,
			userEmail: locals.user.email,
			userName: locals.user.name,
			origin
		});

		if (!res.ok) {
			return fail(500, { message: res.error ?? 'Gagal mengirim email pengingat' });
		}

		return { reminderSent: true };
	},

	inviteMember: async ({ request, params, locals, url }) => {
		if (!locals.user) redirect(303, '/login');

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal || goal.userId !== locals.user.id) {
			return fail(403, { message: 'Hanya pemilik target yang dapat mengundang teman' });
		}

		const form = await request.formData();
		const parsed = inviteMemberSchema.safeParse({ email: readText(form, 'email') });
		if (!parsed.success) {
			return fail(400, {
				message: parsed.error.issues[0]?.message ?? 'Email tidak valid'
			});
		}

		if (parsed.data.email.toLowerCase() === locals.user.email.toLowerCase()) {
			return fail(400, { message: 'Kamu tidak perlu mengundang dirimu sendiri' });
		}

		const members = await container.goalMemberRepo.listMembersByGoal(goal.id);
		if (members.some((m) => m.userEmail.toLowerCase() === parsed.data.email.toLowerCase())) {
			return fail(400, { message: 'Pengguna tersebut sudah menjadi anggota target ini' });
		}

		const token = crypto.randomUUID();
		await container.goalMemberRepo.createInvite({
			goalId: goal.id,
			email: parsed.data.email,
			invitedBy: locals.user.id,
			token
		});

		const origin = process.env.ORIGIN ?? url.origin;
		const inviteUrl = `${origin}/invite/${token}`;

		const emailRes = await sendEmail({
			to: parsed.data.email,
			subject: `${locals.user.name} mengundangmu berkolaborasi di DAILYA`,
			html: buildInviteEmailHtml({
				inviterName: locals.user.name,
				goalTitle: goal.title,
				goalCategory: goal.category,
				goalTargetDate: goal.targetDate,
				inviteUrl
			}),
			text: buildInviteEmailText({
				inviterName: locals.user.name,
				goalTitle: goal.title,
				inviteUrl
			})
		});

		if (emailRes.error) {
			try {
				await container.adminRepo.createLog({
					level: 'warn',
					source: 'email',
					message: `Gagal kirim email undangan ke ${parsed.data.email}: ${emailRes.error}`,
					userId: locals.user.id
				});
			} catch {
				// Ignore logging failure
			}
		}

		return { inviteUrl, emailError: emailRes.error };
	},

	removeMember: async ({ request, params, locals }) => {
		if (!locals.user) redirect(303, '/login');

		const goal = await container.goalRepo.findByIdForUser(params.id, locals.user.id);
		if (!goal || goal.userId !== locals.user.id) {
			return fail(403, { message: 'Hanya pemilik target yang dapat mengeluarkan anggota' });
		}

		const form = await request.formData();
		const memberUserId = readText(form, 'userId');
		if (!memberUserId) return fail(400, { message: 'ID anggota tidak valid' });

		await container.goalMemberRepo.removeMember(goal.id, memberUserId);
		return { success: true };
	}
} satisfies Actions;
