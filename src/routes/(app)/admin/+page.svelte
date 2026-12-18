<script lang="ts">
	import { enhance } from '$app/forms';
	import { resolve } from '$app/paths';
	import { toast } from 'svelte-sonner';
	import {
		AlertTriangle,
		ArrowLeft,
		Bell,
		CheckCircle2,
		Database,
		Mail,
		Search,
		Shield,
		ShieldAlert,
		Target,
		Trash2,
		Users,
		XCircle
	} from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	let activeTab = $state<'users' | 'logs'>('users');
	let searchQuery = $derived(data.search);
	let runningReminders = $state(false);

	function formatDateTime(dateInput: Date | string): string {
		const date = new Date(dateInput);
		return date.toLocaleString('id-ID', {
			dateStyle: 'medium',
			timeStyle: 'short'
		});
	}
</script>

<svelte:head>
	<title>Admin Console — DAILYA</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
		<div class="space-y-1">
			<div class="flex items-center gap-2">
				<Button href={resolve('/(app)/dashboard')} variant="ghost" size="sm" class="-ml-2 h-8 px-2">
					<ArrowLeft class="mr-1 size-4" />
					Dashboard
				</Button>
			</div>
			<h1 class="flex items-center gap-2 text-2xl font-bold tracking-tight">
				<Shield class="size-6 text-primary" />
				Admin Console
			</h1>
			<p class="text-sm text-muted-foreground">
				Pantau kesehatan sistem, kelola pengguna, dan periksa log error aplikasi.
			</p>
		</div>

		<form
			method="POST"
			action="?/triggerReminders"
			use:enhance={() => {
				runningReminders = true;
				return async ({ result, update }) => {
					runningReminders = false;
					if (result.type === 'success') {
						const msg =
							(result.data as { message?: string } | undefined)?.message ??
							'Pengingat berhasil dijalankan';
						toast.success(msg);
					} else {
						toast.error('Gagal menjalankan pengingat');
					}
					await update();
				};
			}}
		>
			<Button type="submit" variant="outline" disabled={runningReminders} class="w-full sm:w-auto">
				<Mail class="mr-1.5 size-4" />
				{runningReminders ? 'Mengirim...' : 'Kirim Pengingat Massal'}
			</Button>
		</form>
	</div>

	<!-- Stats Cards -->
	<div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
		<Card.Root>
			<Card.Header class="flex flex-row items-center justify-between space-y-0 pb-2">
				<Card.Title class="text-xs font-medium text-muted-foreground sm:text-sm">
					Total Pengguna
				</Card.Title>
				<Users class="size-4 text-muted-foreground" />
			</Card.Header>
			<Card.Content>
				<div class="text-2xl font-bold">{data.stats.totalUsers}</div>
				<p class="text-xs text-muted-foreground">
					+{data.stats.newUsersLast7Days} dalam 7 hari terakhir
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="flex flex-row items-center justify-between space-y-0 pb-2">
				<Card.Title class="text-xs font-medium text-muted-foreground sm:text-sm">
					Total Target
				</Card.Title>
				<Target class="size-4 text-muted-foreground" />
			</Card.Header>
			<Card.Content>
				<div class="text-2xl font-bold">{data.stats.totalGoals}</div>
				<p class="text-xs text-muted-foreground">
					{data.stats.activeGoals} aktif · {data.stats.completedGoals} selesai
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="flex flex-row items-center justify-between space-y-0 pb-2">
				<Card.Title class="text-xs font-medium text-muted-foreground sm:text-sm">
					Pengingat Aktif
				</Card.Title>
				<Bell class="size-4 text-muted-foreground" />
			</Card.Header>
			<Card.Content>
				<div class="text-2xl font-bold">{data.stats.activeReminders}</div>
				<p class="text-xs text-muted-foreground">
					{data.stats.completedSteps}/{data.stats.totalSteps} langkah selesai
				</p>
			</Card.Content>
		</Card.Root>

		<Card.Root>
			<Card.Header class="flex flex-row items-center justify-between space-y-0 pb-2">
				<Card.Title class="text-xs font-medium text-muted-foreground sm:text-sm">
					Error (24 Jam)
				</Card.Title>
				<AlertTriangle
					class={[
						'size-4',
						data.stats.errorCount24h > 0 ? 'text-destructive' : 'text-muted-foreground'
					]}
				/>
			</Card.Header>
			<Card.Content>
				<div class="text-2xl font-bold">{data.stats.errorCount24h}</div>
				<p class="text-xs text-muted-foreground">Tercatat di system_log</p>
			</Card.Content>
		</Card.Root>
	</div>

	<!-- System Health Strip -->
	<Card.Root>
		<Card.Content class="flex flex-wrap items-center justify-between gap-3 p-4">
			<div class="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
				<span class="flex items-center gap-1.5 font-medium">
					<Database class="size-4 text-muted-foreground" />
					Database:
					{#if data.systemStatus.dbHealthy}
						<Badge
							variant="outline"
							class="border-emerald-300 text-emerald-700 dark:text-emerald-400"
						>
							<CheckCircle2 class="mr-1 size-3" /> Terhubung
						</Badge>
					{:else}
						<Badge variant="destructive">
							<XCircle class="mr-1 size-3" /> Terputus
						</Badge>
					{/if}
				</span>

				<span class="flex items-center gap-1.5">
					Resend API:
					<Badge variant={data.systemStatus.hasResendKey ? 'secondary' : 'outline'}>
						{data.systemStatus.hasResendKey ? 'Aktif' : 'Belum diset'}
					</Badge>
				</span>

				<span class="flex items-center gap-1.5">
					Google OAuth:
					<Badge variant={data.systemStatus.hasGoogleOAuth ? 'secondary' : 'outline'}>
						{data.systemStatus.hasGoogleOAuth ? 'Aktif' : 'Belum diset'}
					</Badge>
				</span>
			</div>

			<span class="text-xs text-muted-foreground">Origin: {data.systemStatus.origin}</span>
		</Card.Content>
	</Card.Root>

	<!-- Tab Switch -->
	<div class="flex items-center gap-2 border-b pb-3">
		<Button
			type="button"
			variant={activeTab === 'users' ? 'default' : 'ghost'}
			size="sm"
			onclick={() => (activeTab = 'users')}
		>
			<Users class="mr-1.5 size-4" />
			Pengguna ({data.users.length})
		</Button>
		<Button
			type="button"
			variant={activeTab === 'logs' ? 'default' : 'ghost'}
			size="sm"
			onclick={() => (activeTab = 'logs')}
		>
			<ShieldAlert class="mr-1.5 size-4" />
			Log Sistem ({data.logs.length})
		</Button>
	</div>

	{#if activeTab === 'users'}
		<div class="space-y-4">
			<form method="GET" action={resolve('/(app)/admin')} class="flex gap-2">
				<div class="relative flex-1 sm:max-w-sm">
					<Search class="absolute top-2.5 left-3 size-4 text-muted-foreground" />
					<Input
						name="q"
						bind:value={searchQuery}
						placeholder="Cari nama atau email pengguna..."
						class="pl-9"
					/>
				</div>
				<Button type="submit" variant="outline">Cari</Button>
				{#if data.search}
					<Button href={resolve('/(app)/admin')} variant="ghost">Reset</Button>
				{/if}
			</form>

			{#if data.users.length === 0}
				<Card.Root class="border-dashed">
					<Card.Content class="py-10 text-center text-sm text-muted-foreground">
						Tidak ada pengguna ditemukan.
					</Card.Content>
				</Card.Root>
			{:else}
				<div class="space-y-3">
					{#each data.users as u (u.id)}
						<Card.Root>
							<Card.Content
								class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
							>
								<div class="min-w-0 space-y-1">
									<div class="flex flex-wrap items-center gap-2">
										<span class="truncate font-semibold">{u.name}</span>
										<Badge variant={u.role === 'admin' ? 'default' : 'secondary'}>
											{u.role}
										</Badge>
										{#if u.emailVerified}
											<Badge variant="outline" class="text-[11px]">Verified</Badge>
										{/if}
									</div>
									<p class="truncate text-xs text-muted-foreground">{u.email}</p>
									<p class="text-xs text-muted-foreground">
										{u.goalCount} target · Bergabung {formatDateTime(u.createdAt)}
									</p>
								</div>

								<div class="flex flex-wrap items-center gap-2">
									<form
										method="POST"
										action="?/toggleRole"
										use:enhance={() => {
											return async ({ result, update }) => {
												if (result.type === 'success') {
													toast.success('Role pengguna diperbarui');
												} else if (result.type === 'failure') {
													toast.error(
														(result.data as { message?: string } | undefined)?.message ??
															'Gagal mengubah role'
													);
												}
												await update();
											};
										}}
									>
										<input type="hidden" name="userId" value={u.id} />
										<input
											type="hidden"
											name="role"
											value={u.role === 'admin' ? 'user' : 'admin'}
										/>
										<Button
											type="submit"
											variant="outline"
											size="sm"
											disabled={u.id === data.user?.id}
										>
											{u.role === 'admin' ? 'Jadikan User' : 'Jadikan Admin'}
										</Button>
									</form>

									<form
										method="POST"
										action="?/deleteUser"
										use:enhance={() => {
											return async ({ result, update }) => {
												if (result.type === 'success') {
													toast.success('Pengguna dihapus');
												} else if (result.type === 'failure') {
													toast.error(
														(result.data as { message?: string } | undefined)?.message ??
															'Gagal menghapus pengguna'
													);
												}
												await update();
											};
										}}
									>
										<input type="hidden" name="userId" value={u.id} />
										<Button
											type="submit"
											variant="ghost"
											size="icon"
											class="size-8 text-muted-foreground hover:text-destructive"
											disabled={u.id === data.user?.id}
											aria-label="Hapus pengguna"
										>
											<Trash2 class="size-4" />
										</Button>
									</form>
								</div>
							</Card.Content>
						</Card.Root>
					{/each}
				</div>
			{/if}
		</div>
	{:else}
		<div class="space-y-4">
			<div class="flex items-center justify-between">
				<p class="text-sm text-muted-foreground">
					Menampilkan hingga 60 log sistem dan error server terbaru.
				</p>
				{#if data.logs.length > 0}
					<form
						method="POST"
						action="?/clearLogs"
						use:enhance={() => {
							return async ({ result, update }) => {
								if (result.type === 'success') toast.success('Log dibersihkan');
								await update();
							};
						}}
					>
						<Button type="submit" variant="outline" size="sm">Bersihkan Log</Button>
					</form>
				{/if}
			</div>

			{#if data.logs.length === 0}
				<Card.Root class="border-dashed">
					<Card.Content class="py-10 text-center text-sm text-muted-foreground">
						Belum ada log error atau aktivitas sistem yang tercatat.
					</Card.Content>
				</Card.Root>
			{:else}
				<div class="space-y-3">
					{#each data.logs as log (log.id)}
						<Card.Root>
							<Card.Content class="space-y-2 p-4">
								<div class="flex flex-wrap items-center justify-between gap-2">
									<div class="flex flex-wrap items-center gap-2">
										<Badge
											variant={log.level === 'error'
												? 'destructive'
												: log.level === 'warn'
													? 'outline'
													: 'secondary'}
										>
											{log.level}
										</Badge>
										<Badge variant="outline">{log.source}</Badge>
										{#if log.path}
											<code class="rounded bg-muted px-1.5 py-0.5 text-xs">{log.path}</code>
										{/if}
									</div>
									<span class="text-xs text-muted-foreground">
										{formatDateTime(log.createdAt)}
									</span>
								</div>

								<p class="text-sm font-medium">{log.message}</p>

								{#if log.details}
									<details class="rounded-md bg-muted/60 p-2.5 text-xs">
										<summary class="cursor-pointer font-medium text-muted-foreground">
											Lihat stack trace / detail
										</summary>
										<pre
											class="mt-2 overflow-x-auto text-[11px] whitespace-pre-wrap">{log.details}</pre>
									</details>
								{/if}
							</Card.Content>
						</Card.Root>
					{/each}
				</div>
			{/if}
		</div>
	{/if}
</div>
