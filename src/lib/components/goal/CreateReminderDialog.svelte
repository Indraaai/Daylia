<script lang="ts">
	import { enhance } from '$app/forms';
	import { Plus } from '@lucide/svelte';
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
				Tambah Pengingat
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Tambah Pengingat Email</Dialog.Title>
			<Dialog.Description>
				Pilih frekuensi dan jam pengingat yang akan dikirim ke email akunmu.
			</Dialog.Description>
		</Dialog.Header>

		<form
			method="POST"
			action="?/createReminder"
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
			<input type="hidden" name="channel" value="email" />

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div class="space-y-2">
					<Label for="rem-frequency">Frekuensi</Label>
					<select
						id="rem-frequency"
						name="frequency"
						class="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs ring-offset-background focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none"
					>
						<option value="Setiap hari">Setiap hari</option>
						<option value="Setiap Senin">Setiap Senin</option>
						<option value="Senin & Kamis">Senin & Kamis</option>
						<option value="Setiap akhir pekan">Setiap akhir pekan</option>
					</select>
				</div>

				<div class="space-y-2">
					<Label for="rem-time">Jam Pengingat</Label>
					<Input id="rem-time" name="time" type="time" value="08:00" required />
				</div>
			</div>

			<Dialog.Footer class="flex-col-reverse gap-2 pt-2 sm:flex-row">
				<Button type="button" variant="outline" onclick={() => (open = false)}>Batal</Button>
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Menyimpan...' : 'Simpan Pengingat'}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
