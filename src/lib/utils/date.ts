/**
 * What the next picked day sets: the start, the end that goes with a start just
 * picked, or ('each') the side of the calendar it is picked in
 */
export type Picking = 'start' | 'end' | 'each';

/** UTC calendar day as `YYYY-MM-DD`; these strings sort chronologically */
export const toISODate = (date: Date): string => date.toISOString().split('T')[0];

/** Calendar day `days` away from today (UTC) as `YYYY-MM-DD` */
export const daysFromToday = (days: number): string =>
	toISODate(new Date(Date.now() + days * 24 * 60 * 60 * 1000));

/** First day of the month `months` away from the month of `date` (UTC) */
export const monthStart = (date: Date, months = 0): Date =>
	new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));

/**
 * Reads a typed date as `YYYY-MM-DD`. Only accepts year-first dates and the
 * dotted day-first notation: anything else is ambiguous, and `new Date(text)`
 * would read it in local time, which shifts the day east of UTC.
 */
export const parseDateInput = (text: string | undefined): string | undefined => {
	const trimmed = String(text ?? '').trim();
	const yearFirst = /^(\d{4})([-/.])(\d{1,2})\2(\d{1,2})$/.exec(trimmed);
	const dayFirst = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(trimmed);

	let year: number, month: number, day: number;
	if (yearFirst) {
		[year, month, day] = [yearFirst[1], yearFirst[3], yearFirst[4]].map(Number);
	} else if (dayFirst) {
		[day, month, year] = dayFirst.slice(1).map(Number);
	} else {
		return undefined;
	}

	// dates that do not exist (Feb 31) roll over to another month
	const date = new Date(Date.UTC(year, month - 1, day));
	if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1) return undefined;
	return toISODate(date);
};

/** Full-year ranges from `firstYear` on, with the last one ending at `lastDate` */
export const yearRanges = (
	firstYear: number,
	lastDate: string
): { year: number; start: string; end: string }[] => {
	const ranges = [];
	for (let year = firstYear; `${year}-01-01` <= lastDate; year++) {
		const end = `${year}-12-31`;
		ranges.push({ year, start: `${year}-01-01`, end: end < lastDate ? end : lastDate });
	}
	return ranges;
};
