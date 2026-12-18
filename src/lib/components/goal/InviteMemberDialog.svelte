<script lang="ts">
	import { enhance } from '$app/forms';
	import { Check, Copy, UserPlus } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Dialog from '#lib/components/ui/dialog/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';

	let open = $state(false);
	let submitting = $state(false);
	let inviteUrl = $state<string | null>(null);
	let copied = $state(false);

	async function copyLink() {
		if (!inviteUrl) return;
		await navigator.clipboard.writeText(inviteUrl);
		copied = true;
		toast.success('Link undangan disalin!');
		setTimeout(() => (copied = false), 2000);
	}
</script>

<Dialog.Root
	bind:open
	onOpenChange={(v) => {
		if (!v) inviteUrl = null;
	}}
>
	<Dialog.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="outline" size="sm" class="w-full sm:w-auto">
				<UserPlus class="mr-1.5 size-3.5" />
				Undang Teman
			</Button>
		{/snippet}
	</Dialog.Trigger>

	<Dialog.Content class="max-h-[90vh] overflow-y-auto sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Undang Teman Kolaborasi</Dialog.Title>
			<Dialog.Description>
				Masukkan email teman untuk mengundang mereka mengerjakan target ini bersama.
			</Dialog.Description>
		</Dialog.Header>

		{#if inviteUrl}
			<div class="space-y-3">
				<p class="text-sm">
					Undangan berhasil dibuat! Kamu juga bisa menyalin link di bawah ini untuk dibagikan
					langsung:
				</p>
				<div class="flex items-center gap-2">
					<Input value={inviteUrl} readonly class="text-xs" />
					<Button
						type="button"
						variant="outline"
						size="icon"
						onclick={copyLink}
						aria-label="Salin link"
					>
						{#if copied}
							<Check class="size-4 text-emerald-500" />
						{:else}
							<Copy class="size-4" />
						{/if}
					</Button>
				</div>
				<Dialog.Footer>
					<Button type="button" class="w-full" onclick={() => (open = false)}>Selesai</Button>
				</Dialog.Footer>
			</div>
		{:else}
			<form
				method="POST"
				action="?/inviteMember"
				class="space-y-4"
				use:enhance={() => {
					submitting = true;
					return async ({ result, update }) => {
						submitting = false;
						if (result.type === 'success' && result.data && 'inviteUrl' in result.data) {
							inviteUrl = typeof result.data.inviteUrl === 'string' ? result.data.inviteUrl : '';
							const emailError =
								'emailError' in result.data && typeof result.data.emailError === 'string'
									? result.data.emailError
									: null;
							if (emailError) {
								toast.warning(`Link undangan dibuat, tetapi email gagal dikirim: ${emailError}`);
							} else {
								toast.success('Undangan berhasil dikirim!');
							}
						} else if (result.type === 'failure') {
							const msg =
								result.data && 'message' in result.data && typeof result.data.message === 'string'
									? result.data.message
									: 'Gagal mengirim undangan';
							toast.error(msg);
						}
						await update();
					};
				}}
			>
				<div class="space-y-2">
					<Label for="invite-email">Email Teman *</Label>
					<Input
						id="invite-email"
						name="email"
						type="email"
						placeholder="teman@email.com"
						required
					/>
				</div>

				<Dialog.Footer class="flex-col-reverse gap-2 pt-2 sm:flex-row">
					<Button type="button" variant="outline" onclick={() => (open = false)}>Batal</Button>
					<Button type="submit" disabled={submitting}>
						{submitting ? 'Mengirim...' : 'Kirim Undangan'}
					</Button>
				</Dialog.Footer>
			</form>
		{/if}
	</Dialog.Content>
</Dialog.Root>
