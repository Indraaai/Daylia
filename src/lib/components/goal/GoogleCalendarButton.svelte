<script lang="ts">
	import { CalendarPlus, Download } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { buildGoogleCalendarUrl, buildIcsContent } from '#lib/utils/google-calendar.ts';

	let {
		title,
		details = null,
		date = null,
		compact = false
	}: {
		title: string;
		details?: string | null;
		date?: string | null;
		compact?: boolean;
	} = $props();

	let calendarUrl = $derived(buildGoogleCalendarUrl({ title, details, date }));

	function downloadIcs() {
		const content = buildIcsContent({ title, details, date });
		const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'goal'}.ics`;
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<div class="inline-flex items-center gap-1">
	<Button
		href={calendarUrl}
		target="_blank"
		rel="noopener noreferrer"
		variant="outline"
		size="sm"
		class={compact ? 'h-7 px-2 text-xs' : ''}
		title="Tambahkan ke Google Calendar"
	>
		<CalendarPlus class={compact ? 'mr-1 size-3' : 'mr-1.5 size-3.5'} />
		{compact ? 'Kalender' : 'Google Calendar'}
	</Button>

	<Button
		type="button"
		variant="ghost"
		size="icon"
		class={compact ? 'size-7' : 'size-8'}
		onclick={downloadIcs}
		title="Unduh file .ics"
		aria-label="Unduh file .ics"
	>
		<Download class={compact ? 'size-3' : 'size-3.5'} />
	</Button>
</div>
