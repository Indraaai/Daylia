export interface CalendarEventInput {
	title: string;
	details?: string | null;
	date?: string | null;
}

function toCompactDate(dateStr: string): string {
	return dateStr.replaceAll('-', '');
}

function getNextDayCompact(dateStr: string): string {
	const [y, m, d] = dateStr.split('-').map(Number);
	const dt = new Date(Date.UTC(y, m - 1, d + 1));
	return dt.toISOString().slice(0, 10).replaceAll('-', '');
}

function getTodayDateString(): string {
	return new Date().toISOString().slice(0, 10);
}

export function buildGoogleCalendarUrl(input: CalendarEventInput): string {
	const targetDate = input.date || getTodayDateString();
	const start = toCompactDate(targetDate);
	const end = getNextDayCompact(targetDate);

	const params = new URLSearchParams({
		action: 'TEMPLATE',
		text: input.title,
		dates: `${start}/${end}`
	});

	if (input.details) {
		params.set('details', input.details);
	}

	return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(input: CalendarEventInput): string {
	const targetDate = input.date || getTodayDateString();
	const start = toCompactDate(targetDate);
	const end = getNextDayCompact(targetDate);
	const uid = `${Date.now()}@goalstracker.local`;
	const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
	const escapedDetails = (input.details ?? '').replace(/\r?\n/g, '\\n');

	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//GoalsTracker//ID',
		'BEGIN:VEVENT',
		`UID:${uid}`,
		`DTSTAMP:${stamp}`,
		`DTSTART;VALUE=DATE:${start}`,
		`DTEND;VALUE=DATE:${end}`,
		`SUMMARY:${input.title}`,
		escapedDetails ? `DESCRIPTION:${escapedDetails}` : '',
		'BEGIN:VALARM',
		'TRIGGER:-PT15H',
		'ACTION:DISPLAY',
		`DESCRIPTION:Pengingat: ${input.title}`,
		'END:VALARM',
		'END:VEVENT',
		'END:VCALENDAR'
	]
		.filter(Boolean)
		.join('\r\n');
}
