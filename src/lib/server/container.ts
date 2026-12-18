import { BetterAuthRepository } from '#lib/server/db/repositories/auth.repository.impl.ts';
import { RegisterUseCase } from '#lib/server/application/auth/register.usecase.ts';
import { LoginUseCase } from '#lib/server/application/auth/login.usecase.ts';
import { LogoutUseCase } from '#lib/server/application/auth/logout.usecase.ts';
import { DrizzleGoalRepository } from '#lib/server/db/repositories/goal.repository.impl.ts';
import { DrizzleMilestoneRepository } from '#lib/server/db/repositories/milestone.repository.impl.ts';
import { DrizzleStepRepository } from '#lib/server/db/repositories/step.repository.impl.ts';
import { DrizzleGoalLogRepository } from '#lib/server/db/repositories/goal-log.repository.impl.ts';
import { DrizzleReminderRepository } from '#lib/server/db/repositories/reminder.repository.impl.ts';
import { DrizzleGoalMemberRepository } from '#lib/server/db/repositories/goal-member.repository.impl.ts';
import { DrizzleAdminRepository } from '#lib/server/db/repositories/admin.repository.impl.ts';
import { GetDashboardUseCase } from '#lib/server/application/goal/get-dashboard.usecase.ts';
import { CreateGoalUseCase } from '#lib/server/application/goal/create-goal.usecase.ts';
import { SendReminderEmailUseCase } from '#lib/server/application/reminder/send-reminder-email.usecase.ts';
import { GetGoalDetailUseCase } from './application/goal/get-goal-detail.usecase';

const authRepo = new BetterAuthRepository();
const goalRepo = new DrizzleGoalRepository();
const milestoneRepo = new DrizzleMilestoneRepository();
const stepRepo = new DrizzleStepRepository();
const goalLogRepo = new DrizzleGoalLogRepository();
const reminderRepo = new DrizzleReminderRepository();
const goalMemberRepo = new DrizzleGoalMemberRepository();
const adminRepo = new DrizzleAdminRepository();

export const container = {
	authRepo,
	registerUseCase: new RegisterUseCase(authRepo),
	loginUseCase: new LoginUseCase(authRepo),
	logoutUseCase: new LogoutUseCase(authRepo),

	goalRepo,
	milestoneRepo,
	stepRepo,
	goalLogRepo,
	reminderRepo,
	goalMemberRepo,
	adminRepo,
	createGoalUseCase: new CreateGoalUseCase(goalRepo),
	getDashboardUseCase: new GetDashboardUseCase(goalRepo),
	sendReminderEmailUseCase: new SendReminderEmailUseCase(goalRepo, milestoneRepo, reminderRepo),
	getGoalDetailUseCase: new GetGoalDetailUseCase(goalRepo)
};
