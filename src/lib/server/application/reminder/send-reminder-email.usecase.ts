import type { GoalRepository } from '#lib/server/domain/goal/goal.repository.ts';
import type { MilestoneRepository } from '#lib/server/domain/milestone/milestone.repository.ts';
import type { ReminderRepository } from '#lib/server/domain/reminder/reminder.repository.ts';
import { isReminderDue } from '#lib/server/domain/reminder/reminder.schedule.ts';
import {
	buildReminderEmailHtml,
	buildReminderEmailText
} from '#lib/server/email/reminder-template.ts';
import { sendEmail } from '#lib/server/email/resend.ts';

export class SendReminderEmailUseCase {
	constructor(
		private readonly goalRepo: GoalRepository,
		private readonly milestoneRepo: MilestoneRepository,
		private readonly reminderRepo: ReminderRepository
	) {}

	async sendForGoal(params: {
		goalId: string;
		userId: string;
		userEmail: string;
		userName: string;
		origin: string;
	}): Promise<{ ok: boolean; error?: string }> {
		const goal = await this.goalRepo.findByIdForUser(params.goalId, params.userId);
		if (!goal) {
			return { ok: false, error: 'Target tidak ditemukan' };
		}

		const milestones = await this.milestoneRepo.listByGoalWithSteps(goal.id);
		const goalUrl = `${params.origin}/goals/${goal.id}`;
		const html = buildReminderEmailHtml({
			userName: params.userName,
			goal,
			milestones,
			goalUrl
		});
		const text = buildReminderEmailText({
			userName: params.userName,
			goal,
			milestones,
			goalUrl
		});

		const result = await sendEmail({
			to: params.userEmail,
			subject: `Pengingat Target: ${goal.title}`,
			html,
			text
		});

		if (result.error) {
			return { ok: false, error: result.error };
		}

		return { ok: true };
	}

	async sendAllActive(
		origin: string,
		options?: { force?: boolean }
	): Promise<{ sent: number; skipped: number; failed: number }> {
		const targets = await this.reminderRepo.listActiveEmailTargets();
		const now = new Date();
		let sent = 0;
		let skipped = 0;
		let failed = 0;

		for (const target of targets) {
			if (!options?.force && !isReminderDue(target.schedule, target.lastSentAt, now)) {
				skipped++;
				continue;
			}

			const res = await this.sendForGoal({
				goalId: target.goalId,
				userId: target.userId,
				userEmail: target.userEmail,
				userName: target.userName,
				origin
			});
			if (res.ok) {
				await this.reminderRepo.markSent(target.reminderId, now);
				sent++;
			} else {
				failed++;
			}
		}

		return { sent, skipped, failed };
	}
}
