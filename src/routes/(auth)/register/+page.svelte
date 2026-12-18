<script lang="ts">
	import { resolve } from '$app/paths';
	import { enhance } from '$app/forms';
	import AuthCard from '#lib/components/auth/AuthCard.svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let loginHref = $derived(
		data.redirectTo
			? `${resolve('/(auth)/login')}?redirectTo=${encodeURIComponent(data.redirectTo)}`
			: resolve('/(auth)/login')
	);
</script>

<svelte:head>
	<title>Daftar — DAILYA</title>
	<meta
		name="description"
		content="Daftar akun DAILYA gratis untuk mulai menyusun target, milestone, dan kolaborasi bersama teman."
	/>
	<link rel="canonical" href="https://dailya.my.id/register" />
	<meta property="og:image" content="https://dailya.my.id/og-image.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="https://dailya.my.id/og-image.png" />
</svelte:head>

<AuthCard
	title="Daftar Akun Baru"
	description="Buat akun untuk mulai melacak target Anda"
	errorMessage={form?.message}
>
	<form class="space-y-4" method="POST" use:enhance>
		<div class="space-y-2">
			<Label for="name">Nama Lengkap</Label>
			<Input id="name" name="name" type="text" placeholder="Nama Anda" required />
		</div>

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
				autocomplete="new-password"
				placeholder="••••••••"
				required
			/>
		</div>

		<Button type="submit" class="w-full">Daftar</Button>
	</form>

	{#snippet footer()}
		<p class="text-muted-foreground">
			Sudah punya akun?
			<!-- eslint-disable svelte/no-navigation-without-resolve -->
			<a href={loginHref} class="font-medium text-primary underline-offset-4 hover:underline">
				Masuk di sini
			</a>
			<!-- eslint-enable svelte/no-navigation-without-resolve -->
		</p>
	{/snippet}
</AuthCard>
