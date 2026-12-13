<script lang="ts">
	import { enhance } from '$app/forms';
	import { Check, Users, X } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { GoalInviteInfo } from '#lib/server/domain/member/goal-member.entity.ts';

	let { invites }: { invites: GoalInviteInfo[] } = $props();
</script>

{#if invites.length > 0}
	<Card.Root class="gap-3 border-primary/25 bg-primary/[0.04] py-3.5">
		<Card.Header class="px-4 py-0">
			<div class="flex items-center gap-2">
				<Users class="size-4 text-primary" />
				<Card.Title class="text-sm font-semibold">
					Undangan Kolaborasi ({invites.length})
				</Card.Title>
			</div>
		</Card.Header>

		<Card.Content class="space-y-2 px-4 py-0">
			{#each invites as inv (inv.id)}
				<div
					class="flex flex-col gap-2 rounded-lg border bg-background p-3 sm:flex-row sm:items-center sm:justify-between"
				>
					<div class="text-sm">
						<span class="font-semibold">{inv.inviterName}</span>
						<span class="text-muted-foreground"> mengundangmu ke target </span>
						<span class="font-semibold">"{inv.goalTitle}"</span>
					</div>

					<div class="grid grid-cols-2 gap-2 sm:flex">
						<form
							method="POST"
							action="?/acceptInvite"
							use:enhance={() => {
								return async ({ result, update }) => {
									if (result.type === 'success') toast.success('Berhasil bergabung ke target!');
									await update();
								};
							}}
						>
							<input type="hidden" name="inviteId" value={inv.id} />
							<Button type="submit" size="sm" class="h-8 w-full sm:w-auto">
								<Check class="mr-1 size-3.5" />
								Terima
							</Button>
						</form>

						<form
							method="POST"
							action="?/declineInvite"
							use:enhance={() => {
								return async ({ result, update }) => {
									if (result.type === 'success') toast.success('Undangan ditolak');
									await update();
								};
							}}
						>
							<input type="hidden" name="inviteId" value={inv.id} />
							<Button type="submit" variant="outline" size="sm" class="h-8 w-full sm:w-auto">
								<X class="mr-1 size-3.5" />
								Tolak
							</Button>
						</form>
					</div>
				</div>
			{/each}
		</Card.Content>
	</Card.Root>
{/if}
