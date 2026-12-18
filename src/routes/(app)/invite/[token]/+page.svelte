<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import { Users } from '@lucide/svelte';
	import * as Alert from '#lib/components/ui/alert/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head>
	<title>Undangan Kolaborasi — DAYLIA</title>
</svelte:head>

<div class="mx-auto max-w-md py-10">
	<Card.Root class="gap-4 py-5">
		<Card.Header class="space-y-2 text-center">
			<div
				class="mx-auto flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary"
			>
				<Users class="size-6" />
			</div>
			<Card.Title class="text-xl font-bold">Undangan Kolaborasi</Card.Title>
			<Card.Description>
				<strong>{data.invite.inviterName}</strong> mengundangmu untuk mengerjakan target bersama:
			</Card.Description>
		</Card.Header>

		<Card.Content class="space-y-3 text-center">
			<div class="rounded-lg border bg-muted/40 p-4">
				<p class="font-semibold">{data.invite.goalTitle}</p>
			</div>

			{#if form?.message}
				<Alert.Root variant="destructive" class="text-left">
					<Alert.Description>{form.message}</Alert.Description>
				</Alert.Root>
			{:else if data.emailMismatch}
				<Alert.Root variant="destructive" class="text-left">
					<Alert.Description>
						Undangan ini ditujukan untuk <strong>{data.invite.email}</strong>, sedangkan kamu sedang
						masuk sebagai <strong>{data.userEmail}</strong>. Silakan keluar dan masuk menggunakan
						email yang diundang.
					</Alert.Description>
				</Alert.Root>
			{:else if data.invite.status !== 'pending'}
				<Alert.Root class="text-left">
					<Alert.Description>
						Undangan ini sudah {data.invite.status === 'accepted' ? 'diterima' : 'ditolak'}.
					</Alert.Description>
				</Alert.Root>
			{/if}
		</Card.Content>

		<Card.Footer class="flex flex-col gap-2 sm:flex-row">
			{#if data.invite.status === 'pending' && !data.emailMismatch}
				<form method="POST" action="?/decline" class="w-full" use:enhance>
					<Button type="submit" variant="outline" class="w-full">Tolak</Button>
				</form>
				<form method="POST" action="?/accept" class="w-full" use:enhance>
					<Button type="submit" class="w-full">Gabung Target</Button>
				</form>
			{:else}
				<Button href={resolve('/(app)/dashboard')} class="w-full">Kembali ke Dashboard</Button>
			{/if}
		</Card.Footer>
	</Card.Root>
</div>
