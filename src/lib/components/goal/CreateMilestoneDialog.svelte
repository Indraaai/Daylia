<script lang="ts">
	import { enhance } from '$app/forms';
	import { Plus } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';

	let open = $state(false);
	let submitting = $state(false);
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} size="sm" class="w-full sm:w-auto">
				<Plus class="mr-1.5 size-4" />
				Tambah Milestone
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Tambah Milestone</Dialog.Title>
			<Dialog.Description>
				Pecah target ini menjadi beberapa milestone yang terukur.
			</Dialog.Description>
		</Dialog.Header>

		<form
			method="POST"
			action="?/createMilestone"
			class="space-y-4"
			use:enhance={() => {
				submitting = true;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						open = false;
						toast.success('Milestone ditambahkan');
					}
					await update();
				};
			}}
		>
			<div class="space-y-2">
				<Label for="ms-title">Judul Milestone *</Label>
				<Input
					id="ms-title"
					name="title"
					placeholder="Contoh: Minggu 1 — Persiapan & Riset"
					required
				/>
			</div>

			<div class="space-y-2">
				<Label for="ms-due-date">Target Tanggal (opsional)</Label>
				<Input id="ms-due-date" name="dueDate" type="date" />
			</div>

			<Dialog.Footer class="flex-col-reverse gap-2 pt-2 sm:flex-row">
				<Button type="button" variant="outline" onclick={() => (open = false)}>Batal</Button>
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Menyimpan...' : 'Simpan Milestone'}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
