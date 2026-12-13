<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { LogOut, Target } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import ThemeToggle from '#lib/components/ThemeToggle.svelte';
	import type { LayoutData } from './$types';

	let {
		data,
		children
	}: {
		data: LayoutData & { user?: { name?: string | null } | null };
		children: Snippet;
	} = $props();
</script>

<div class="min-h-screen bg-muted/20">
	<header class="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
		<div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
			<a
				href={resolve('/(app)/dashboard')}
				class="flex items-center gap-2 text-base font-semibold tracking-tight sm:text-lg"
			>
				<span
					class="flex size-7 items-center justify-center rounded-lg bg-foreground text-background"
				>
					<Target class="size-4" />
				</span>
				<span>Goals Tracker</span>
			</a>

			<div class="flex items-center gap-2 sm:gap-4">
				<ThemeToggle />
				<span class="max-w-[120px] truncate text-sm text-muted-foreground sm:max-w-none">
					{data.user?.name ?? 'User'}
				</span>

				<form method="POST" action={resolve('/logout')} use:enhance>
					<Button type="submit" variant="outline" size="sm">
						<LogOut class="size-3.5 sm:mr-1.5" />
						<span class="hidden sm:inline">Keluar</span>
					</Button>
				</form>
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
		{@render children()}
	</main>
</div>
