<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Archive, Calendar, CheckCircle2, GripVertical, RotateCcw } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { Goal, GoalStatus } from '#lib/server/domain/goal/goal.entity.ts';

	let {
		activeGoals,
		completedGoals,
		archivedGoals,
		currentUserId = ''
	}: {
		activeGoals: Goal[];
		completedGoals: Goal[];
		archivedGoals: Goal[];
		currentUserId?: string;
	} = $props();

	function canManage(goalItem: Goal): boolean {
		return !currentUserId || goalItem.userId === currentUserId;
	}

	let draggedGoal = $state<{ id: string; from: GoalStatus } | null>(null);
	let dragOverColumn = $state<GoalStatus | null>(null);
	let movingId = $state<string | null>(null);

	const columns = $derived([
		{
			key: 'active' as const,
			title: 'Aktif',
			items: activeGoals,
			dot: 'bg-sky-500 dark:bg-sky-400',
			columnClass: 'border-sky-200/80 bg-sky-50/60 dark:border-sky-900/60 dark:bg-sky-950/25',
			dragOverClass: 'bg-sky-100/70 ring-2 ring-sky-400/60 dark:bg-sky-900/35',
			titleClass: 'text-sky-950 dark:text-sky-100',
			badgeClass:
				'border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-800 dark:bg-sky-900/60 dark:text-sky-200',
			cardClass:
				'border-sky-200/70 border-l-4 border-l-sky-500 dark:border-sky-900/50 dark:border-l-sky-400',
			emptyClass: 'border-sky-200/80 text-sky-700/70 dark:border-sky-900/60 dark:text-sky-300/70'
		},
		{
			key: 'completed' as const,
			title: 'Selesai',
			items: completedGoals,
			dot: 'bg-emerald-500 dark:bg-emerald-400',
			columnClass:
				'border-emerald-200/80 bg-emerald-50/60 dark:border-emerald-900/60 dark:bg-emerald-950/25',
			dragOverClass: 'bg-emerald-100/70 ring-2 ring-emerald-400/60 dark:bg-emerald-900/35',
			titleClass: 'text-emerald-950 dark:text-emerald-100',
			badgeClass:
				'border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200',
			cardClass:
				'border-emerald-200/70 border-l-4 border-l-emerald-500 dark:border-emerald-900/50 dark:border-l-emerald-400',
			emptyClass:
				'border-emerald-200/80 text-emerald-700/70 dark:border-emerald-900/60 dark:text-emerald-300/70'
		},
		{
			key: 'archived' as const,
			title: 'Diarsipkan',
			items: archivedGoals,
			dot: 'bg-slate-400 dark:bg-slate-500',
			columnClass: 'border-slate-200/90 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/45',
			dragOverClass: 'bg-slate-200/70 ring-2 ring-slate-400/60 dark:bg-slate-800/60',
			titleClass: 'text-slate-700 dark:text-slate-300',
			badgeClass:
				'border-slate-300/80 bg-slate-200/80 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
			cardClass: 'border-l-4 border-l-slate-400 opacity-90 dark:border-l-slate-600',
			emptyClass: 'border-slate-300/80 text-slate-500 dark:border-slate-800 dark:text-slate-400'
		}
	]);

	function handleDragStart(e: DragEvent, id: string, from: GoalStatus) {
		draggedGoal = { id, from };
		if (e.dataTransfer) {
			e.dataTransfer.effectAllowed = 'move';
			e.dataTransfer.setData('text/plain', id);
		}
	}

	function handleDragOver(e: DragEvent, colKey: GoalStatus) {
		if (!draggedGoal || draggedGoal.from === colKey) return;
		e.preventDefault();
		if (e.dataTransfer) {
			e.dataTransfer.dropEffect = 'move';
		}
		dragOverColumn = colKey;
	}

	function handleDragLeave(colKey: GoalStatus) {
		if (dragOverColumn === colKey) {
			dragOverColumn = null;
		}
	}

	function handleDragEnd() {
		draggedGoal = null;
		dragOverColumn = null;
	}

	async function handleDrop(e: DragEvent, targetStatus: GoalStatus) {
		e.preventDefault();
		const current = draggedGoal;
		draggedGoal = null;
		dragOverColumn = null;

		if (!current || current.from === targetStatus) return;

		movingId = current.id;
		try {
			const formData = new FormData();
			formData.set('id', current.id);
			formData.set('status', targetStatus);

			const res = await fetch('?/updateStatus', {
				method: 'POST',
				body: formData
			});

			if (res.ok) {
				await invalidateAll();
				toast.success('Status target diperbarui');
			} else {
				toast.error('Gagal memindahkan target');
			}
		} catch {
			toast.error('Terjadi kesalahan jaringan saat memindahkan target');
		} finally {
			movingId = null;
		}
	}
</script>

<div class="grid grid-cols-1 gap-4 lg:grid-cols-3">
	{#each columns as col (col.key)}
		<div
			role="region"
			aria-label={`Kolom ${col.title}`}
			class={[
				'flex flex-col gap-3 rounded-xl border p-3.5 transition-colors sm:p-4',
				col.columnClass,
				dragOverColumn === col.key ? col.dragOverClass : ''
			]}
			ondragover={(e) => handleDragOver(e, col.key)}
			ondragleave={() => handleDragLeave(col.key)}
			ondrop={(e) => handleDrop(e, col.key)}
		>
			<div class="flex items-center justify-between">
				<div class="flex items-center gap-2">
					<span class={['size-2.5 rounded-full', col.dot]}></span>
					<h3 class={['text-sm font-semibold', col.titleClass]}>{col.title}</h3>
				</div>
				<Badge variant="outline" class={col.badgeClass}>{col.items.length}</Badge>
			</div>

			{#if col.items.length === 0}
				<div class={['rounded-lg border border-dashed py-8 text-center text-xs', col.emptyClass]}>
					{dragOverColumn === col.key ? 'Lepas kartu di sini' : 'Belum ada target'}
				</div>
			{:else}
				<div class="space-y-3">
					{#each col.items as item (item.id)}
						{@const isOwner = canManage(item)}
						<div
							role="listitem"
							draggable={isOwner && movingId !== item.id}
							ondragstart={(e) => isOwner && handleDragStart(e, item.id, col.key)}
							ondragend={handleDragEnd}
							class={[
								isOwner
									? 'cursor-grab transition-opacity active:cursor-grabbing'
									: 'transition-opacity',
								draggedGoal?.id === item.id || movingId === item.id ? 'opacity-50' : ''
							]}
						>
							<Card.Root
								class={[
									'relative gap-2.5 pt-3.5 pb-0 shadow-xs transition-shadow hover:shadow-md',
									col.cardClass
								]}
							>
								<Card.Header class="space-y-1.5 px-3.5 py-0">
									<div class="flex flex-wrap items-center justify-between gap-1.5">
										<div class="flex flex-wrap items-center gap-1.5">
											{#if isOwner}
												<GripVertical class="size-3.5 shrink-0 text-muted-foreground" />
											{/if}
											{#if item.category}
												<Badge variant="outline" class="text-[11px]">{item.category}</Badge>
											{/if}
											{#if !isOwner}
												<Badge variant="secondary" class="text-[11px]">Shared</Badge>
											{/if}
										</div>
										{#if item.targetDate}
											<span class="flex items-center gap-1 text-[11px] text-muted-foreground">
												<Calendar class="size-3" />
												{item.targetDate}
											</span>
										{/if}
									</div>
									<Card.Title class="text-sm leading-snug font-semibold">
										<a
											href={resolve('/(app)/goals/[id]', { id: item.id })}
											class="after:absolute after:inset-0 after:z-0 hover:underline"
										>
											{item.title}
										</a>
									</Card.Title>
								</Card.Header>

								{#if isOwner}
									<Card.Footer
										class="relative z-10 grid grid-cols-2 gap-2 border-t px-3.5 pb-3 sm:flex sm:flex-wrap [.border-t]:pt-2.5"
									>
										{#if col.key !== 'completed'}
											<form
												method="POST"
												action="?/updateStatus"
												class="w-full sm:w-auto"
												use:enhance
											>
												<input type="hidden" name="id" value={item.id} />
												<input type="hidden" name="status" value="completed" />
												<Button
													type="submit"
													variant="outline"
													size="sm"
													class="h-8 w-full px-2 text-xs hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 sm:h-7 sm:w-auto dark:hover:border-emerald-800 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
												>
													<CheckCircle2 class="mr-1 size-3" />
													Selesai
												</Button>
											</form>
										{/if}

										{#if col.key !== 'active'}
											<form
												method="POST"
												action="?/updateStatus"
												class="w-full sm:w-auto"
												use:enhance
											>
												<input type="hidden" name="id" value={item.id} />
												<input type="hidden" name="status" value="active" />
												<Button
													type="submit"
													variant="outline"
													size="sm"
													class="h-8 w-full px-2 text-xs hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 sm:h-7 sm:w-auto dark:hover:border-sky-800 dark:hover:bg-sky-950/50 dark:hover:text-sky-300"
												>
													<RotateCcw class="mr-1 size-3" />
													Aktifkan
												</Button>
											</form>
										{/if}

										{#if col.key !== 'archived'}
											<form
												method="POST"
												action="?/updateStatus"
												class="w-full sm:w-auto"
												use:enhance
											>
												<input type="hidden" name="id" value={item.id} />
												<input type="hidden" name="status" value="archived" />
												<Button
													type="submit"
													variant="outline"
													size="sm"
													class="h-8 w-full px-2 text-xs hover:border-slate-300 hover:bg-slate-100 hover:text-slate-800 sm:h-7 sm:w-auto dark:hover:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
												>
													<Archive class="mr-1 size-3" />
													Arsipkan
												</Button>
											</form>
										{/if}
									</Card.Footer>
								{/if}
							</Card.Root>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/each}
</div>
