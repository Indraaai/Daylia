<script lang="ts">
	import { onMount } from 'svelte';
	import { Moon, Sun } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.ts';

	let isDark = $state(false);

	onMount(() => {
		isDark = document.documentElement.classList.contains('dark');
	});

	function toggleTheme() {
		isDark = !isDark;
		document.documentElement.classList.toggle('dark', isDark);
		try {
			localStorage.setItem('theme', isDark ? 'dark' : 'light');
		} catch {
			// Ignore storage errors
		}
	}
</script>

<Button
	type="button"
	variant="ghost"
	size="icon"
	onclick={toggleTheme}
	aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
	title={isDark ? 'Mode terang' : 'Mode gelap'}
>
	{#if isDark}
		<Sun class="size-4" />
	{:else}
		<Moon class="size-4" />
	{/if}
</Button>
