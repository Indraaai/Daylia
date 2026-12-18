<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { toast } from 'svelte-sonner';
	import { Archive, Calendar, CheckCircle2, RotateCcw, Sparkles, Trash2 } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { Goal } from '#lib/server/domain/goal/goal.entity.ts';

	let { goal, currentUserId = '' }: { goal: Goal; currentUserId?: string } = $props();
	let isOwner = $derived(!currentUserId || goal.userId === currentUserId);

	const statusLabel: Record<Goal['status'], string> = {
		active: 'Aktif',
		completed: 'Selesai',
		archived: 'Diarsipkan',
		cancelled: 'Dibatalkan'
	};
</script>

<Card.Root
	class="relative flex flex-col justify-between gap-3 pt-4 pb-0 transition-shadow hover:shadow-md"
>
	<Card.Header class="space-y-2.5 px-4">
		<div class="flex flex-wrap items-start justify-between gap-2">
			<div class="flex flex-wrap items-center gap-1.5">
				<Badge variant={goal.status === 'active' ? 'default' : 'secondary'}>
					{statusLabel[goal.status]}
				</Badge>
				{#if goal.category}
					<Badge variant="outline">{goal.category}</Badge>
				{/if}
				{#if !isOwner}
					<Badge variant="secondary">Shared</Badge>
				{/if}
			</div>

			{#if goal.targetDate}
				<span class="flex items-center gap-1 text-xs text-muted-foreground">
					<Calendar class="size-3.5" />
					{goal.targetDate}
				</span>
			{/if}
		</div>

		<Card.Title class="text-base leading-snug font-semibold">
			<a
				href={resolve('/(app)/goals/[id]', { id: goal.id })}
				class="after:absolute after:inset-0 after:z-0 hover:underline"
			>
				{goal.title}
			</a>
		</Card.Title>

		{#if goal.description}
			<Card.Description class="line-clamp-3 text-sm">{goal.description}</Card.Description>
		{/if}
	</Card.Header>

	{#if goal.motivation}
		<Card.Content class="px-4">
			<div class="flex items-start gap-2 rounded-lg border bg-muted/50 px-3 py-2 text-xs">
				<Sparkles class="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
				<p class="text-muted-foreground italic">"{goal.motivation}"</p>
			</div>
		</Card.Content>
	{/if}

	{#if isOwner}
		<Card.Footer
			class="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t px-4 pb-3 [.border-t]:pt-3"
		>
			<div class="flex flex-wrap items-center gap-2">
				{#if goal.status === 'active'}
					<form
						method="POST"
						action="?/updateStatus"
						use:enhance={() => {
							return async ({ result, update }) => {
								if (result.type === 'success') toast.success('Target ditandai selesai!');
								await update();
							};
						}}
					>
						<input type="hidden" name="id" value={goal.id} />
						<input type="hidden" name="status" value="completed" />
						<Button type="submit" variant="outline" size="sm">
							<CheckCircle2 class="mr-1.5 size-3.5" />
							Selesai
						</Button>
					</form>

					<form
						method="POST"
						action="?/updateStatus"
						use:enhance={() => {
							return async ({ result, update }) => {
								if (result.type === 'success') toast.success('Target dipindahkan ke arsip');
								await update();
							};
						}}
					>
						<input type="hidden" name="id" value={goal.id} />
						<input type="hidden" name="status" value="archived" />
						<Button type="submit" variant="ghost" size="sm">
							<Archive class="mr-1.5 size-3.5" />
							Arsipkan
						</Button>
					</form>
				{:else}
					<form
						method="POST"
						action="?/updateStatus"
						use:enhance={() => {
							return async ({ result, update }) => {
								if (result.type === 'success') toast.success('Target diaktifkan kembali');
								await update();
							};
						}}
					>
						<input type="hidden" name="id" value={goal.id} />
						<input type="hidden" name="status" value="active" />
						<Button type="submit" variant="outline" size="sm">
							<RotateCcw class="mr-1.5 size-3.5" />
							Aktifkan
						</Button>
					</form>
				{/if}
			</div>

			<form
				method="POST"
				action="?/delete"
				use:enhance={() => {
					return async ({ result, update }) => {
						if (result.type === 'success') toast.success('Target dihapus');
						await update();
					};
				}}
			>
				<input type="hidden" name="id" value={goal.id} />
				<Button
					type="submit"
					variant="ghost"
					size="icon"
					class="size-8 text-muted-foreground hover:text-destructive"
					aria-label="Hapus target"
				>
					<Trash2 class="size-4" />
				</Button>
			</form>
		</Card.Footer>
	{/if}
</Card.Root>
