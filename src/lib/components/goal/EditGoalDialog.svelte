<script lang="ts">
	import { enhance } from '$app/forms';
	import { Pencil } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { GOAL_CATEGORIES } from '#lib/constants/categories.ts';
	import type { Goal } from '#lib/server/domain/goal/goal.entity.ts';

	let { goal }: { goal: Goal } = $props();

	let open = $state(false);
	let submitting = $state(false);
	let category = $state('');

	$effect(() => {
		if (open) {
			category = goal.category ?? '';
		}
	});
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline" size="sm">
				<Pencil class="mr-1.5 size-3.5" />
				Edit
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>Edit Target</Dialog.Title>
			<Dialog.Description>
				Perbarui judul, deskripsi, kategori, motivasi, atau tanggal target.
			</Dialog.Description>
		</Dialog.Header>

		<form
			method="POST"
			action="?/updateGoal"
			class="space-y-4"
			use:enhance={() => {
				submitting = true;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						open = false;
						toast.success('Target berhasil diperbarui');
					}
					await update();
				};
			}}
		>
			<div class="space-y-2">
				<Label for="edit-goal-title">Judul Target *</Label>
				<Input id="edit-goal-title" name="title" value={goal.title} required />
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div class="space-y-2">
					<Label for="edit-goal-category">Kategori</Label>
					<input type="hidden" name="category" value={category} />
					<Select.Root type="single" bind:value={category}>
						<Select.Trigger id="edit-goal-category" class="w-full">
							{category || 'Pilih kategori (opsional)'}
						</Select.Trigger>
						<Select.Content>
							<Select.Item value="" label="Tanpa kategori" />
							{#each GOAL_CATEGORIES as cat (cat)}
								<Select.Item value={cat} label={cat} />
							{/each}
							{#if goal.category && !GOAL_CATEGORIES.includes(goal.category as (typeof GOAL_CATEGORIES)[number])}
								<Select.Item value={goal.category} label={goal.category} />
							{/if}
						</Select.Content>
					</Select.Root>
				</div>

				<div class="space-y-2">
					<Label for="edit-goal-target-date">Target Tanggal</Label>
					<Input
						id="edit-goal-target-date"
						name="targetDate"
						type="date"
						value={goal.targetDate ?? ''}
					/>
				</div>
			</div>

			<div class="space-y-2">
				<Label for="edit-goal-description">Deskripsi</Label>
				<Textarea
					id="edit-goal-description"
					name="description"
					rows={3}
					value={goal.description ?? ''}
					placeholder="Jelaskan detail atau cakupan target ini..."
				/>
			</div>

			<div class="space-y-2">
				<Label for="edit-goal-motivation">Motivasi</Label>
				<Input
					id="edit-goal-motivation"
					name="motivation"
					value={goal.motivation ?? ''}
					placeholder="Mengapa target ini penting untukmu?"
				/>
			</div>

			<Dialog.Footer class="flex-col-reverse gap-2 pt-2 sm:flex-row">
				<Button type="button" variant="outline" onclick={() => (open = false)}>Batal</Button>
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
