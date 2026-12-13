<script lang="ts">
	import { enhance } from '$app/forms';
	import { Bell, BellOff, Trash2 } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import CreateReminderDialog from '#lib/components/goal/CreateReminderDialog.svelte';
	import GoogleCalendarButton from '#lib/components/goal/GoogleCalendarButton.svelte';
	import type { Reminder } from '#lib/server/domain/reminder/reminder.entity.ts';

	let { reminders, goalTitle = '' }: { reminders: Reminder[]; goalTitle?: string } = $props();
</script>

<div class="space-y-4">
	<div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
		<div class="flex items-center gap-2">
			<Bell class="size-5 text-muted-foreground" />
			<h2 class="text-lg font-semibold">Pengingat ({reminders.length})</h2>
		</div>

		<CreateReminderDialog />
	</div>

	{#if reminders.length === 0}
		<Card.Root class="border-dashed">
			<Card.Content class="py-10 text-center">
				<p class="text-sm text-muted-foreground">
					Belum ada pengingat. Klik tombol <strong>Tambah Pengingat</strong> untuk mengatur jadwal.
				</p>
			</Card.Content>
		</Card.Root>
	{:else}
		<div class="space-y-3">
			{#each reminders as item (item.id)}
				<Card.Root>
					<Card.Content
						class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
					>
						<div class="space-y-1">
							<div class="flex flex-wrap items-center gap-2">
								<Badge variant={item.isActive ? 'default' : 'secondary'}>
									{item.isActive ? 'Aktif' : 'Nonaktif'}
								</Badge>
								<Badge variant="outline" class="capitalize">{item.channel}</Badge>
							</div>
							<p class="text-sm font-medium">{item.schedule}</p>
						</div>

						<div class="flex flex-wrap items-center gap-2">
							<GoogleCalendarButton
								title={goalTitle ? `Pengingat: ${goalTitle}` : 'Pengingat Goals Tracker'}
								details={`Jadwal: ${item.schedule} (${item.channel})`}
								compact
							/>
							<form method="POST" action="?/toggleReminder" use:enhance>
								<input type="hidden" name="reminderId" value={item.id} />
								<input type="hidden" name="isActive" value={String(item.isActive)} />
								<Button type="submit" variant="outline" size="sm">
									{#if item.isActive}
										<BellOff class="mr-1.5 size-3.5" />
										Nonaktifkan
									{:else}
										<Bell class="mr-1.5 size-3.5" />
										Aktifkan
									{/if}
								</Button>
							</form>

							<form method="POST" action="?/deleteReminder" use:enhance>
								<input type="hidden" name="reminderId" value={item.id} />
								<Button
									type="submit"
									variant="ghost"
									size="icon"
									class="size-8 text-muted-foreground hover:text-destructive"
									aria-label="Hapus pengingat"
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
