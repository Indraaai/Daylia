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
		archivedGoals
	}: {
		activeGoals: Goal[];
		completedGoals: Goal[];
		archivedGoals: Goal[];
	} = $props();

	let draggedGoal = $state<{ id: string; from: GoalStatus } | null>(null);
	let dragOverColumn = $state<GoalStatus | null>(null);
	let movingId = $state<string | null>(null);

	const columns = $derived([
		{ key: 'active' as const, title: 'Aktif', items: activeGoals },
		{ key: 'completed' as const, title: 'Selesai', items: completedGoals },
		{ key: 'archived' as const, title: 'Diarsipkan', items: archivedGoals }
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
				'flex flex-col gap-3 rounded-xl border bg-muted/30 p-3 transition-colors sm:p-4',
				dragOverColumn === col.key ? 'bg-primary/5 ring-2 ring-primary/50' : ''
			]}
			ondragover={(e) => handleDragOver(e, col.key)}
			ondragleave={() => handleDragLeave(col.key)}
			ondrop={(e) => handleDrop(e, col.key)}
		>
			<div class="flex items-center justify-between">
				<h3 class="text-sm font-semibold">{col.title}</h3>
				<Badge variant="secondary">{col.items.length}</Badge>
			</div>

			{#if col.items.length === 0}
				<div class="rounded-lg border border-dashed py-8 text-center text-xs text-muted-foreground">
					{dragOverColumn === col.key ? 'Lepas kartu di sini' : 'Belum ada target'}
				</div>
			{:else}
				<div class="space-y-3">
					{#each col.items as item (item.id)}
						<div
							role="listitem"
							draggable={movingId !== item.id}
							ondragstart={(e) => handleDragStart(e, item.id, col.key)}
							ondragend={handleDragEnd}
							class={[
								'cursor-grab transition-opacity active:cursor-grabbing',
								draggedGoal?.id === item.id || movingId === item.id ? 'opacity-50' : ''
							]}
						>
							<Card.Root class="shadow-xs">
								<Card.Header class="space-y-2 p-3.5 pb-2">
									<div class="flex flex-wrap items-center justify-between gap-1.5">
										<div class="flex flex-wrap items-center gap-1.5">
											<GripVertical class="size-3.5 shrink-0 text-muted-foreground" />
											{#if item.category}
												<Badge variant="outline" class="text-[11px]">{item.category}</Badge>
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
										<a href={resolve('/(app)/goals/[id]', { id: item.id })} class="hover:underline">
											{item.title}
										</a>
									</Card.Title>
								</Card.Header>

								<Card.Footer class="flex flex-wrap gap-1.5 p-3.5 pt-2">
									{#if col.key !== 'completed'}
										<form method="POST" action="?/updateStatus" use:enhance>
											<input type="hidden" name="id" value={item.id} />
											<input type="hidden" name="status" value="completed" />
											<Button type="submit" variant="outline" size="sm" class="h-7 px-2 text-xs">
												<CheckCircle2 class="mr-1 size-3" />
												Selesai
											</Button>
										</form>
									{/if}

									{#if col.key !== 'active'}
										<form method="POST" action="?/updateStatus" use:enhance>
											<input type="hidden" name="id" value={item.id} />
											<input type="hidden" name="status" value="active" />
											<Button type="submit" variant="outline" size="sm" class="h-7 px-2 text-xs">
												<RotateCcw class="mr-1 size-3" />
												Aktifkan
											</Button>
										</form>
									{/if}

									{#if col.key !== 'archived'}
										<form method="POST" action="?/updateStatus" use:enhance>
											<input type="hidden" name="id" value={item.id} />
											<input type="hidden" name="status" value="archived" />
											<Button type="submit" variant="ghost" size="sm" class="h-7 px-2 text-xs">
												<Archive class="mr-1 size-3" />
												Arsipkan
											</Button>
										</form>
									{/if}
								</Card.Footer>
							</Card.Root>
						</div>
					{/each}
				</div>
			{/if}
		</div>
	{/each}
</div>
