<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<svelte:head>
	<title>Masuk — DAYLIA</title>
</svelte:head>

<AuthCard
	title="Masuk ke Akun Anda"
	description="Masukkan email dan kata sandi untuk melanjutkan"
	errorMessage={form?.message}
>
	<form class="space-y-4" method="POST" use:enhance>
		<div class="space-y-2">
			<Label for="email">Alamat Email</Label>
			<Input
				id="email"
				name="email"
				type="email"
				autocomplete="email"
				placeholder="nama@email.com"
				required
			/>
		</div>

		<div class="space-y-2">
			<Label for="password">Kata Sandi</Label>
			<Input
				id="password"
				name="password"
				type="password"
				autocomplete="current-password"
				placeholder="••••••••"
				required
			/>
		</div>

		<Button type="submit" class="w-full">Masuk</Button>
	</form>

	{#snippet footer()}
		<p class="text-muted-foreground">
			Belum punya akun?
			<a
				href={resolve('/(auth)/register')}
				class="font-medium text-primary underline-offset-4 hover:underline"
			>
				Daftar sekarang
			</a>
		</p>
	{/snippet}
</AuthCard>
