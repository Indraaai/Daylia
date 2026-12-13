<script lang="ts">
	import { enhance } from '$app/forms';
	import { Users, X } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import InviteMemberDialog from '#lib/components/goal/InviteMemberDialog.svelte';
	import type { GoalMemberInfo } from '#lib/server/domain/member/goal-member.entity.ts';

	let {
		members,
		isOwner
	}: {
		members: GoalMemberInfo[];
		isOwner: boolean;
	} = $props();
</script>

<div
	class="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
>
	<div class="space-y-2">
		<div class="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
			<Users class="size-4" />
			<span>Kolaborasi ({members.length + 1} orang)</span>
		</div>

		<div class="flex flex-wrap items-center gap-1.5">
			<Badge variant="secondary" class="text-xs">
				{isOwner ? 'Pemilik (Kamu)' : 'Pemilik'}
			</Badge>

			{#each members as m (m.id)}
				<div
					class="inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2.5 py-0.5 text-xs"
				>
					<span>{m.userName}</span>
					{#if isOwner}
						<form
							method="POST"
							action="?/removeMember"
							use:enhance={() => {
								return async ({ result, update }) => {
									if (result.type === 'success') toast.success(`${m.userName} dikeluarkan`);
									await update();
								};
							}}
						>
							<input type="hidden" name="userId" value={m.userId} />
							<button
								type="submit"
								class="ml-0.5 text-muted-foreground hover:text-destructive"
								aria-label={`Keluarkan ${m.userName}`}
							>
								<X class="size-3" />
							</button>
						</form>
					{/if}
				</div>
			{/each}
		</div>
	</div>

	{#if isOwner}
		<InviteMemberDialog />
	{/if}
</div>
