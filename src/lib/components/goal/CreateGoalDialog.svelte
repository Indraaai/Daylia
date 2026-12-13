<script lang="ts">
	import { enhance } from '$app/forms';
	import { Plus } from '@lucide/svelte';
	import * as Alert from '#lib/components/ui/alert/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { GOAL_CATEGORIES } from '#lib/constants/categories.ts';

	let {
		open = $bindable(false),
		errorMessage = null
	}: {
		open?: boolean;
		errorMessage?: string | null;
	} = $props();

	let submitting = $state(false);
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} class="w-full sm:w-auto">
				<Plus class="mr-2 size-4" />
				Target Baru
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>Buat Target Baru</Dialog.Title>
			<Dialog.Description>
				Tentukan tujuan yang spesifik agar lebih mudah diukur dan dicapai.
			</Dialog.Description>
		</Dialog.Header>

		{#if errorMessage}
			<Alert.Root variant="destructive">
				<Alert.Description>{errorMessage}</Alert.Description>
			</Alert.Root>
		{/if}

		<form
			method="POST"
			action="?/create"
			class="space-y-4"
			use:enhance={() => {
				submitting = true;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						open = false;
					}
					await update();
				};
			}}
		>
			<div class="space-y-2">
				<Label for="goal-title">Judul Target *</Label>
				<Input id="goal-title" name="title" placeholder="Contoh: Lari 5K tanpa berhenti" required />
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div class="space-y-2">
					<Label for="goal-category">Kategori</Label>
					<select
						id="goal-category"
						name="category"
						class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs ring-offset-background focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
					>
						<option value="">Pilih kategori (opsional)</option>
						{#each GOAL_CATEGORIES as cat (cat)}
							<option value={cat}>{cat}</option>
						{/each}
					</select>
				</div>

				<div class="space-y-2">
					<Label for="goal-target-date">Target Tanggal</Label>
					<Input id="goal-target-date" name="targetDate" type="date" />
				</div>
			</div>

			<div class="space-y-2">
				<Label for="goal-description">Deskripsi</Label>
				<Textarea
					id="goal-description"
					name="description"
					rows={3}
					placeholder="Jelaskan detail atau cakupan target ini..."
				/>
			</div>

			<div class="space-y-2">
				<Label for="goal-motivation">Motivasi</Label>
				<Input
					id="goal-motivation"
					name="motivation"
					placeholder="Mengapa target ini penting untukmu?"
				/>
			</div>

			<Dialog.Footer class="flex-col-reverse gap-2 pt-2 sm:flex-row">
				<Button type="button" variant="outline" onclick={() => (open = false)}>Batal</Button>
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Menyimpan...' : 'Simpan Target'}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
