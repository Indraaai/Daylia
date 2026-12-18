<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import {
		ArrowLeft,
		Bell,
		BookOpen,
		Calendar,
		CheckCircle2,
		Circle,
		Layers3,
		Plus,
		Sparkles,
		Trash2
	} from '@lucide/svelte';
	import * as Alert from '#lib/components/ui/alert/index.ts';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Separator } from '#lib/components/ui/separator/index.ts';
	import CreateMilestoneDialog from '#lib/components/goal/CreateMilestoneDialog.svelte';
	import EditGoalDialog from '#lib/components/goal/EditGoalDialog.svelte';
	import GoalMembersSection from '#lib/components/goal/GoalMembersSection.svelte';
	import GoogleCalendarButton from '#lib/components/goal/GoogleCalendarButton.svelte';
	import GoalLogSection from '#lib/components/goal/GoalLogSection.svelte';
	import GoalReminderSection from '#lib/components/goal/GoalReminderSection.svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let activeTab = $state<'milestones' | 'logs' | 'reminders'>('milestones');

	const statusLabel: Record<string, string> = {
		active: 'Aktif',
		completed: 'Selesai',
		archived: 'Diarsipkan',
		cancelled: 'Dibatalkan'
	};

	let totalSteps = $derived(data.milestones.reduce((sum, m) => sum + m.steps.length, 0));
	let doneSteps = $derived(
		data.milestones.reduce((sum, m) => sum + m.steps.filter((s) => s.isDone).length, 0)
	);
	let progressPercent = $derived(totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0);
</script>

<svelte:head>
	<title>{data.goal.title} — DAILYA</title>
</svelte:head>

<div class="space-y-6">
	<div>
		<Button href={resolve('/(app)/dashboard')} variant="ghost" size="sm" class="-ml-2">
			<ArrowLeft class="mr-1.5 size-4" />
			Kembali ke Dashboard
		</Button>
	</div>

	{#if form?.message}
		<Alert.Root variant="destructive">
			<Alert.Description>{form.message}</Alert.Description>
		</Alert.Root>
	{/if}

	<Card.Root class="gap-4 pt-4 pb-0 sm:pt-5">
		<Card.Header class="space-y-2.5 px-4 sm:px-6">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex flex-wrap items-center gap-1.5">
					<Badge variant={data.goal.status === 'active' ? 'default' : 'secondary'}>
						{statusLabel[data.goal.status] ?? data.goal.status}
					</Badge>
					{#if data.goal.category}
						<Badge variant="outline">{data.goal.category}</Badge>
					{/if}
				</div>

				{#if data.goal.targetDate}
					<span class="flex items-center gap-1.5 text-xs text-muted-foreground">
						<Calendar class="size-3.5" />
						{data.goal.targetDate}
					</span>
				{/if}
			</div>

			<Card.Title class="text-xl font-bold tracking-tight sm:text-2xl">
				{data.goal.title}
			</Card.Title>

			{#if data.goal.description}
				<Card.Description class="text-sm leading-relaxed">
					{data.goal.description}
				</Card.Description>
			{/if}
		</Card.Header>

		<Card.Content class="space-y-4 px-4 sm:px-6">
			{#if data.goal.motivation}
				<div class="flex items-start gap-2.5 rounded-lg border bg-muted/50 px-3.5 py-2.5 text-sm">
					<Sparkles class="mt-0.5 size-4 shrink-0 text-muted-foreground" />
					<p class="text-muted-foreground italic">"{data.goal.motivation}"</p>
				</div>
			{/if}

			<div class="space-y-2">
				<div class="flex items-center justify-between text-xs sm:text-sm">
					<span class="font-medium">Progres Keseluruhan</span>
					<span class="text-muted-foreground">
						{doneSteps} dari {totalSteps} langkah ({progressPercent}%)
					</span>
				</div>
				<div class="h-2.5 w-full overflow-hidden rounded-full bg-muted">
					<div
						class="h-full rounded-full bg-primary transition-all duration-300"
						style={`width: ${progressPercent}%`}
					></div>
				</div>
			</div>
		</Card.Content>

		<Card.Footer
			class="flex flex-wrap items-center justify-between gap-2 border-t px-4 pb-3 sm:px-6 sm:pb-4 [.border-t]:pt-3"
		>
			{#if data.isOwner}
				<EditGoalDialog goal={data.goal} />
			{/if}
			<GoogleCalendarButton
				title={`[Goal] ${data.goal.title}`}
				details={data.goal.description ?? data.goal.motivation}
				date={data.goal.targetDate}
			/>
		</Card.Footer>
	</Card.Root>

	<GoalMembersSection members={data.members} isOwner={data.isOwner} />

	<div class="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 sm:inline-flex">
		<Button
			variant={activeTab === 'milestones' ? 'default' : 'ghost'}
			size="sm"
			class="h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm"
			onclick={() => (activeTab = 'milestones')}
		>
			<Layers3 class="mr-1 size-3.5 shrink-0 sm:mr-1.5 sm:size-4" />
			<span class="truncate">Milestone ({data.milestones.length})</span>
		</Button>
		<Button
			variant={activeTab === 'logs' ? 'default' : 'ghost'}
			size="sm"
			class="h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm"
			onclick={() => (activeTab = 'logs')}
		>
			<BookOpen class="mr-1 size-3.5 shrink-0 sm:mr-1.5 sm:size-4" />
			<span class="truncate">Jurnal ({data.logs.length})</span>
		</Button>
		<Button
			variant={activeTab === 'reminders' ? 'default' : 'ghost'}
			size="sm"
			class="h-8 px-2 text-xs sm:h-9 sm:px-3 sm:text-sm"
			onclick={() => (activeTab = 'reminders')}
		>
			<Bell class="mr-1 size-3.5 shrink-0 sm:mr-1.5 sm:size-4" />
			<span class="truncate">Pengingat ({data.reminders.length})</span>
		</Button>
	</div>

	{#if activeTab === 'milestones'}
		<div class="space-y-4">
			<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div class="flex items-center gap-2">
					<Layers3 class="size-5 text-muted-foreground" />
					<h2 class="text-lg font-semibold">Daftar Milestone ({data.milestones.length})</h2>
				</div>

				<CreateMilestoneDialog />
			</div>

			{#if data.milestones.length === 0}
				<Card.Root class="border-dashed">
					<Card.Content class="py-10 text-center">
						<p class="text-sm text-muted-foreground">
							Belum ada milestone. Klik tombol <strong>Tambah Milestone</strong> untuk mulai menyusun
							langkah.
						</p>
					</Card.Content>
				</Card.Root>
			{:else}
				<div class="space-y-4">
					{#each data.milestones as ms (ms.id)}
						{@const msDone = ms.steps.filter((s) => s.isDone).length}
						<Card.Root>
							<Card.Header class="pb-3">
								<div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
									<div class="space-y-1">
										<Card.Title class="text-base font-semibold">{ms.title}</Card.Title>
										<div class="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
											<span>{msDone} / {ms.steps.length} langkah selesai</span>
											{#if ms.dueDate}
												<span class="flex items-center gap-1">
													<Calendar class="size-3.5" />
													{ms.dueDate}
												</span>
											{/if}
										</div>
									</div>

									<div class="flex items-center justify-end gap-1">
										<GoogleCalendarButton
											title={`[Milestone] ${ms.title}`}
											details={`Target: ${data.goal.title}`}
											date={ms.dueDate ?? data.goal.targetDate}
											compact
										/>
										<form method="POST" action="?/deleteMilestone" use:enhance>
											<input type="hidden" name="milestoneId" value={ms.id} />
											<Button
												type="submit"
												variant="ghost"
												size="icon"
												class="size-8 text-muted-foreground hover:text-destructive"
												aria-label="Hapus milestone"
											>
												<Trash2 class="size-4" />
											</Button>
										</form>
									</div>
								</div>
							</Card.Header>

							<Separator />

							<Card.Content class="space-y-3 pt-4">
								{#if ms.steps.length > 0}
									<ul class="space-y-2">
										{#each ms.steps as s (s.id)}
											<li
												class="flex items-center justify-between gap-2 rounded-lg border bg-muted/30 px-3 py-2"
											>
												<form
													method="POST"
													action="?/toggleStep"
													class="flex flex-1"
													use:enhance={() => {
														return async ({ result, update }) => {
															if (result.type === 'success') {
																toast.success(
																	s.isDone ? 'Langkah dibuka kembali' : 'Langkah selesai!'
																);
															}
															await update();
														};
													}}
												>
													<input type="hidden" name="stepId" value={s.id} />
													<input type="hidden" name="isDone" value={String(s.isDone)} />
													<button
														type="submit"
														class="flex w-full items-center gap-2.5 text-left text-sm"
													>
														{#if s.isDone}
															<CheckCircle2 class="size-4 shrink-0 text-primary" />
															<span class="text-muted-foreground line-through">{s.title}</span>
														{:else}
															<Circle class="size-4 shrink-0 text-muted-foreground" />
															<span>{s.title}</span>
														{/if}
													</button>
												</form>

												<form method="POST" action="?/deleteStep" use:enhance>
													<input type="hidden" name="stepId" value={s.id} />
													<Button
														type="submit"
														variant="ghost"
														size="icon"
														class="size-7 text-muted-foreground hover:text-destructive"
														aria-label="Hapus langkah"
													>
														<Trash2 class="size-3.5" />
													</Button>
												</form>
											</li>
										{/each}
									</ul>
								{/if}

								<form
									method="POST"
									action="?/createStep"
									class="flex flex-col gap-2 pt-1 sm:flex-row"
									use:enhance
								>
									<input type="hidden" name="milestoneId" value={ms.id} />
									<Input
										name="title"
										placeholder="Tambah langkah baru..."
										class="h-9 flex-1 text-sm"
										required
									/>
									<Button type="submit" variant="secondary" size="sm" class="w-full sm:w-auto">
										<Plus class="mr-1 size-3.5" />
										Langkah
									</Button>
								</form>
							</Card.Content>
						</Card.Root>
					{/each}
				</div>
			{/if}
		</div>
	{:else if activeTab === 'logs'}
		<GoalLogSection logs={data.logs} />
	{:else}
		<GoalReminderSection
			reminders={data.reminders}
			goalTitle={data.goal.title}
			reminderSent={Boolean(form?.reminderSent)}
		/>
	{/if}
</div>
