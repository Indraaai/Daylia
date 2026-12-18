<script lang="ts">
	import { Kanban, LayoutGrid, Search, Target, X } from '@lucide/svelte';
	import { SvelteSet } from 'svelte/reactivity';
	import * as Alert from '#lib/components/ui/alert/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import { GOAL_CATEGORIES } from '#lib/constants/categories.ts';
	import CreateGoalDialog from '#lib/components/goal/CreateGoalDialog.svelte';
	import FocusDeadlinesWidget from '#lib/components/goal/FocusDeadlinesWidget.svelte';
	import GoalCard from '#lib/components/goal/GoalCard.svelte';
	import GoalKanbanBoard from '#lib/components/goal/GoalKanbanBoard.svelte';
	import GoalStats from '#lib/components/goal/GoalStats.svelte';
	import PendingInvitesBanner from '#lib/components/goal/PendingInvitesBanner.svelte';
	import type { Goal } from '#lib/server/domain/goal/goal.entity.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	let tab = $state<'active' | 'completed' | 'archived'>('active');
	let viewMode = $state<'grid' | 'kanban'>('grid');
	let dialogOpen = $state(false);
	let searchQuery = $state('');
	let selectedCategory = $state('');

	let createError = $derived(form?.action === 'create' ? (form.message ?? null) : null);
	let actionError = $derived(
		form?.action && form.action !== 'create' ? (form.message ?? null) : null
	);

	let categoryOptions = $derived.by(() => {
		const set = new SvelteSet<string>(GOAL_CATEGORIES);
		for (const g of [...data.activeGoals, ...data.completedGoals, ...data.archivedGoals]) {
			if (g.category) set.add(g.category);
		}
		return Array.from(set);
	});

	function filterGoals(list: Goal[]): Goal[] {
		const q = searchQuery.trim().toLowerCase();
		return list.filter((g) => {
			const matchesCategory = !selectedCategory || g.category === selectedCategory;
			const matchesSearch =
				!q ||
				g.title.toLowerCase().includes(q) ||
				(g.description?.toLowerCase().includes(q) ?? false);
			return matchesCategory && matchesSearch;
		});
	}

	let filteredActiveGoals = $derived(filterGoals(data.activeGoals));
	let filteredCompletedGoals = $derived(filterGoals(data.completedGoals));
	let filteredArchivedGoals = $derived(filterGoals(data.archivedGoals));
	let displayedGoals = $derived(
		tab === 'active'
			? filteredActiveGoals
			: tab === 'completed'
				? filteredCompletedGoals
				: filteredArchivedGoals
	);
	let hasFilter = $derived(Boolean(searchQuery.trim() || selectedCategory));

	function resetFilter() {
		searchQuery = '';
		selectedCategory = '';
	}
</script>

<svelte:head>
	<title>Dashboard — DAYLIA</title>
</svelte:head>

<div class="space-y-6">
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div>
			<h1 class="text-2xl font-bold tracking-tight sm:text-3xl">Dashboard Target</h1>
			<p class="text-sm text-muted-foreground">
				Pantau progres harian dan kelola target yang sedang kamu kejar.
			</p>
		</div>

		<CreateGoalDialog bind:open={dialogOpen} errorMessage={createError} />
	</div>

	{#if actionError}
		<Alert.Root variant="destructive">
			<Alert.Description>{actionError}</Alert.Description>
		</Alert.Root>
	{/if}

	<GoalStats activeGoals={data.activeGoals} archivedCount={data.archivedGoals.length} />

	<PendingInvitesBanner invites={data.pendingInvites} />

	<FocusDeadlinesWidget items={data.focusGoals} />

	<div class="space-y-4">
		<div class="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
			{#if viewMode === 'grid'}
				<div class="grid w-full grid-cols-3 gap-1 rounded-lg bg-muted p-1 sm:flex sm:w-auto">
					<Button
						variant={tab === 'active' ? 'default' : 'ghost'}
						size="sm"
						class="w-full sm:w-auto"
						onclick={() => (tab = 'active')}
					>
						Aktif ({filteredActiveGoals.length})
					</Button>
					<Button
						variant={tab === 'completed' ? 'default' : 'ghost'}
						size="sm"
						class="w-full sm:w-auto"
						onclick={() => (tab = 'completed')}
					>
						Selesai ({filteredCompletedGoals.length})
					</Button>
					<Button
						variant={tab === 'archived' ? 'default' : 'ghost'}
						size="sm"
						class="w-full sm:w-auto"
						onclick={() => (tab = 'archived')}
					>
						Arsip ({filteredArchivedGoals.length})
					</Button>
				</div>
			{:else}
				<p class="text-sm text-muted-foreground">Papan Kanban berdasarkan status target</p>
			{/if}

			<div class="grid w-full grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:flex sm:w-auto">
				<Button
					variant={viewMode === 'grid' ? 'default' : 'ghost'}
					size="sm"
					class="w-full sm:w-auto"
					onclick={() => (viewMode = 'grid')}
				>
					<LayoutGrid class="mr-1.5 size-3.5" />
					Grid
				</Button>
				<Button
					variant={viewMode === 'kanban' ? 'default' : 'ghost'}
					size="sm"
					class="w-full sm:w-auto"
					onclick={() => (viewMode = 'kanban')}
				>
					<Kanban class="mr-1.5 size-3.5" />
					Kanban
				</Button>
			</div>
		</div>

		<div class="flex flex-col gap-2 sm:flex-row sm:items-center">
			<div class="relative flex-1">
				<Search
					class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
				/>
				<Input
					bind:value={searchQuery}
					placeholder="Cari target berdasarkan judul atau deskripsi..."
					class="pr-8 pl-9"
				/>
				{#if searchQuery}
					<button
						type="button"
						onclick={() => (searchQuery = '')}
						class="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
						aria-label="Hapus pencarian"
					>
						<X class="size-4" />
					</button>
				{/if}
			</div>

			<Select.Root type="single" bind:value={selectedCategory}>
				<Select.Trigger aria-label="Filter kategori" class="w-full sm:w-52">
					{selectedCategory || 'Semua Kategori'}
				</Select.Trigger>
				<Select.Content>
					<Select.Item value="" label="Semua Kategori" />
					{#each categoryOptions as cat (cat)}
						<Select.Item value={cat} label={cat} />
					{/each}
				</Select.Content>
			</Select.Root>

			{#if hasFilter}
				<Button variant="ghost" size="sm" onclick={resetFilter} class="w-full sm:w-auto">
					Reset
				</Button>
			{/if}
		</div>

		{#if viewMode === 'kanban'}
			<GoalKanbanBoard
				activeGoals={filteredActiveGoals}
				completedGoals={filteredCompletedGoals}
				archivedGoals={filteredArchivedGoals}
				currentUserId={data.currentUserId}
			/>
		{:else if displayedGoals.length === 0}
			<Card.Root class="border-dashed">
				<Card.Content class="flex flex-col items-center justify-center py-12 text-center">
					<div class="mb-4 flex size-12 items-center justify-center rounded-full bg-muted">
						<Target class="size-6 text-muted-foreground" />
					</div>
					<h2 class="text-base font-semibold">
						{#if hasFilter}
							Tidak ada target yang cocok
						{:else if tab === 'active'}
							Belum ada target aktif
						{:else if tab === 'completed'}
							Belum ada target selesai
						{:else}
							Belum ada target di arsip
						{/if}
					</h2>
					<p class="mt-1 max-w-sm text-sm text-muted-foreground">
						{#if hasFilter}
							Coba ubah kata kunci pencarian atau pilih kategori lain.
						{:else if tab === 'active'}
							Mulai dengan membuat satu target yang jelas agar langkahmu lebih terarah.
						{:else if tab === 'completed'}
							Target yang sudah kamu selesaikan akan muncul di sini.
						{:else}
							Target yang kamu arsipkan akan muncul di sini.
						{/if}
					</p>
					{#if hasFilter}
						<Button class="mt-5" size="sm" variant="outline" onclick={resetFilter}>
							Reset Filter
						</Button>
					{:else if tab === 'active'}
						<Button class="mt-5" size="sm" onclick={() => (dialogOpen = true)}>
							Buat Target Pertama
						</Button>
					{/if}
				</Card.Content>
			</Card.Root>
		{:else}
			<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
				{#each displayedGoals as item (item.id)}
					<GoalCard goal={item} currentUserId={data.currentUserId} />
				{/each}
			</div>
		{/if}
	</div>
</div>
