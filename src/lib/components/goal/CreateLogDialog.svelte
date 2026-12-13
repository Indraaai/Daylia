<script lang="ts">
	import { enhance } from '$app/forms';
	import { Plus } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';

	let open = $state(false);
	let submitting = $state(false);
</script>

<Dialog.Root bind:open>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} size="sm" class="w-full sm:w-auto">
				<Plus class="mr-1.5 size-4" />
				Catat Progres
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
		<Dialog.Header>
			<Dialog.Title>Catat Progres Hari Ini</Dialog.Title>
			<Dialog.Description>
				Dokumentasikan perkembangan, hambatan, dan langkah berikutnya.
			</Dialog.Description>
		</Dialog.Header>

		<form
			method="POST"
			action="?/createLog"
			class="space-y-4"
			use:enhance={() => {
				submitting = true;
				return async ({ result, update }) => {
					submitting = false;
					if (result.type === 'success') {
						open = false;
						toast.success('Catatan progres disimpan');
					}
					await update();
				};
			}}
		>
			<div class="space-y-2">
				<Label for="log-note">Catatan Progres *</Label>
				<Textarea
					id="log-note"
					name="note"
					rows={3}
					placeholder="Apa yang sudah kamu kerjakan atau pelajari hari ini?"
					required
				/>
			</div>

			<div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<div class="space-y-2">
					<Label for="log-obstacle">Hambatan (opsional)</Label>
					<Input id="log-obstacle" name="obstacle" placeholder="Kendala yang ditemui..." />
				</div>

				<div class="space-y-2">
					<Label for="log-next-step">Langkah Berikutnya (opsional)</Label>
					<Input id="log-next-step" name="nextStep" placeholder="Rencana aksi selanjutnya..." />
				</div>
			</div>

			<Dialog.Footer class="flex-col-reverse gap-2 pt-2 sm:flex-row">
				<Button type="button" variant="outline" onclick={() => (open = false)}>Batal</Button>
				<Button type="submit" disabled={submitting}>
					{submitting ? 'Menyimpan...' : 'Simpan Catatan'}
				</Button>
			</Dialog.Footer>
		</form>
	</Dialog.Content>
</Dialog.Root>
