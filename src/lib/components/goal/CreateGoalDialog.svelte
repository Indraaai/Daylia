<script lang="ts">
	import { enhance } from '$app/forms';
	import { Plus } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import * as Alert from '#lib/components/ui/alert/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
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
	let category = $state('');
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
						toast.success('Target baru berhasil dibuat!');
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
					<input type="hidden" name="category" value={category} />
					<Select.Root type="single" bind:value={category}>
						<Select.Trigger id="goal-category" class="w-full">
							{category || 'Pilih kategori (opsional)'}
						</Select.Trigger>
						<Select.Content>
							<Select.Item value="" label="Tanpa kategori" />
							{#each GOAL_CATEGORIES as cat (cat)}
								<Select.Item value={cat} label={cat} />
							{/each}
						</Select.Content>
					</Select.Root>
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
