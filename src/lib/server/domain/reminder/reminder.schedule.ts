function getJakartaParts(date: Date): {
	dateKey: string;
	weekday: string;
	minutesOfDay: number;
} {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: 'Asia/Jakarta',
		weekday: 'short',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		hour12: false
	}).formatToParts(date);

	const get = (type: Intl.DateTimeFormatPartTypes) =>
		parts.find((p) => p.type === type)?.value ?? '';

	const hour = Number(get('hour')) % 24;
	const minute = Number(get('minute'));

	return {
		dateKey: `${get('year')}-${get('month')}-${get('day')}`,
		weekday: get('weekday'),
		minutesOfDay: hour * 60 + minute
	};
}

function matchesFrequencyDay(scheduleLower: string, weekday: string): boolean {
	if (scheduleLower.includes('setiap senin')) {
		return weekday === 'Mon';
	}
	if (scheduleLower.includes('senin & kamis')) {
		return weekday === 'Mon' || weekday === 'Thu';
	}
	if (scheduleLower.includes('akhir pekan')) {
		return weekday === 'Sat' || weekday === 'Sun';
	}
	return true;
}

function parseTargetMinutes(schedule: string): number {
	const match = /(?:pukul\s+|·\s*)(\d{1,2}):(\d{2})/i.exec(schedule);
	if (!match) return 8 * 60;
	const hour = Math.min(23, Math.max(0, Number(match[1])));
	const minute = Math.min(59, Math.max(0, Number(match[2])));
	return hour * 60 + minute;
}

export function isReminderDue(
	schedule: string,
	lastSentAt: Date | null,
	now = new Date()
): boolean {
	const current = getJakartaParts(now);

	if (lastSentAt) {
		const lastSent = getJakartaParts(lastSentAt);
		if (lastSent.dateKey === current.dateKey) {
			return false;
		}
	}

	if (!matchesFrequencyDay(schedule.toLowerCase(), current.weekday)) {
		return false;
	}

	const targetMinutes = parseTargetMinutes(schedule);
	return current.minutesOfDay >= targetMinutes;
}
