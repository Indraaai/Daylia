<script lang="ts">
	import { Archive, CalendarClock, Target } from '@lucide/svelte';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { Goal } from '#lib/server/domain/goal/goal.entity.ts';

	let {
		activeGoals,
		archivedCount
	}: {
		activeGoals: Goal[];
		archivedCount: number;
	} = $props();

	let nearestTarget = $derived.by(() => {
		const dated = activeGoals
			.filter((g) => Boolean(g.targetDate))
			.sort((a, b) => (a.targetDate ?? '').localeCompare(b.targetDate ?? ''));
		return dated[0]?.targetDate ?? null;
	});
</script>

<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
	<Card.Root class="gap-1.5 py-3.5 sm:py-4">
		<Card.Header class="flex flex-row items-center justify-between space-y-0 px-4 py-0">
			<Card.Title class="text-xs font-medium sm:text-sm">Target Aktif</Card.Title>
			<Target class="size-4 text-muted-foreground" />
		</Card.Header>
		<Card.Content class="px-4 py-0">
			<div class="text-xl font-bold sm:text-2xl">{activeGoals.length}</div>
			<p class="text-[11px] text-muted-foreground sm:text-xs">Sedang dikerjakan</p>
		</Card.Content>
	</Card.Root>

	<Card.Root class="gap-1.5 py-3.5 sm:py-4">
		<Card.Header class="flex flex-row items-center justify-between space-y-0 px-4 py-0">
			<Card.Title class="text-xs font-medium sm:text-sm">Diarsipkan</Card.Title>
			<Archive class="size-4 text-muted-foreground" />
		</Card.Header>
		<Card.Content class="px-4 py-0">
			<div class="text-xl font-bold sm:text-2xl">{archivedCount}</div>
			<p class="text-[11px] text-muted-foreground sm:text-xs">Disimpan di arsip</p>
		</Card.Content>
	</Card.Root>

	<Card.Root class="col-span-2 gap-1.5 py-3.5 sm:col-span-1 sm:py-4">
		<Card.Header class="flex flex-row items-center justify-between space-y-0 px-4 py-0">
			<Card.Title class="text-xs font-medium sm:text-sm">Tenggat Terdekat</Card.Title>
			<CalendarClock class="size-4 text-muted-foreground" />
		</Card.Header>
		<Card.Content class="px-4 py-0">
			<div class="text-xl font-bold sm:text-2xl">{nearestTarget ?? '—'}</div>
			<p class="text-[11px] text-muted-foreground sm:text-xs">
				{nearestTarget ? 'Target tanggal paling dekat' : 'Belum ada tanggal target'}
			</p>
		</Card.Content>
	</Card.Root>
</div>
