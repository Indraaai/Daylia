<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let registerHref = $derived(
		data.redirectTo
			? `${resolve('/(auth)/register')}?redirectTo=${encodeURIComponent(data.redirectTo)}`
			: resolve('/(auth)/register')
	);
</script>

<svelte:head>
	<title>Masuk — DAILYA</title>
	<meta
		name="description"
		content="Masuk ke akun DAILYA untuk memantau target, milestone, kolaborasi tim, dan progres harianmu."
	/>
	<link rel="canonical" href="https://dailya.my.id/login" />
	<meta property="og:image" content="https://dailya.my.id/og-image.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="https://dailya.my.id/og-image.png" />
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
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a href={registerHref} class="font-medium text-primary underline-offset-4 hover:underline">
				Daftar sekarang
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</p>
	{/snippet}
</AuthCard>
