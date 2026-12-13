<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowRight, Flame } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';

	export interface FocusGoalItem {
		id: string;
		title: string;
		category: string | null;
		targetDate: string;
		diffDays: number;
		totalSteps: number;
		remainingSteps: number;
	}

	let { items }: { items: FocusGoalItem[] } = $props();

	function formatCountdown(diffDays: number): string {
		if (diffDays < 0) return `Terlewat ${Math.abs(diffDays)} hari`;
		if (diffDays === 0) return 'Hari ini!';
		return `Sisa ${diffDays} hari`;
	}
</script>

{#if items.length > 0}
	<Card.Root class="gap-3 border-primary/20 bg-primary/[0.03] py-4">
		<Card.Header class="px-4 pb-0">
			<div class="flex items-center gap-2">
				<span class="flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
					<Flame class="size-3.5" />
				</span>
				<Card.Title class="text-sm font-semibold sm:text-base">Fokus & Tenggat Terdekat</Card.Title>
			</div>
			<Card.Description class="text-xs">
				Target aktif yang tenggatnya dalam 3 hari ke depan atau sudah lewat.
			</Card.Description>
		</Card.Header>

		<Card.Content>
			<div class="grid grid-cols-1 gap-3 md:grid-cols-3">
				{#each items as item (item.id)}
					<a
						href={resolve('/(app)/goals/[id]', { id: item.id })}
						class="flex flex-col justify-between gap-2 rounded-lg border bg-background p-3.5 transition-colors hover:border-primary/40"
					>
						<div class="space-y-1.5">
							<div class="flex flex-wrap items-center justify-between gap-1.5">
								<Badge
									variant={item.diffDays <= 0 ? 'destructive' : 'secondary'}
									class="text-[11px]"
								>
									{formatCountdown(item.diffDays)}
								</Badge>
								{#if item.category}
									<Badge variant="outline" class="text-[11px]">{item.category}</Badge>
								{/if}
							</div>
							<p class="line-clamp-2 text-sm font-semibold">{item.title}</p>
						</div>

						<div class="flex items-center justify-between pt-1 text-xs text-muted-foreground">
							<span>
								{#if item.totalSteps === 0}
									Belum ada langkah
								{:else if item.remainingSteps === 0}
									Semua langkah selesai
								{:else}
									{item.remainingSteps} langkah tersisa
								{/if}
							</span>
							<ArrowRight class="size-3.5 shrink-0" />
						</div>
					</a>
				{/each}
			</div>
		</Card.Content>
	</Card.Root>
{/if}
