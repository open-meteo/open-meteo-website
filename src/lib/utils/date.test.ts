import { describe, expect, test } from 'vitest';

import { monthStart, parseDateInput, toISODate, yearRanges } from './date';

describe('monthStart', () => {
	test('does not skip short months from day 31', () => {
		expect(toISODate(monthStart(new Date('2024-12-31'), -1))).toBe('2024-11-01');
		expect(toISODate(monthStart(new Date('2024-03-31'), -1))).toBe('2024-02-01');
	});

	test('crosses years', () => {
		expect(toISODate(monthStart(new Date('2024-12-31'), 1))).toBe('2025-01-01');
		expect(toISODate(monthStart(new Date('2024-02-29'), -12))).toBe('2023-02-01');
	});
});

describe('parseDateInput', () => {
	test.each([
		['2024-01-05', '2024-01-05'],
		['2024-1-5', '2024-01-05'],
		['2024/01/05', '2024-01-05'],
		[' 31.12.2024 ', '2024-12-31'],
		['2024-02-29', '2024-02-29']
	])('reads %j as %s', (text, expected) => {
		expect(parseDateInput(text)).toBe(expected);
	});

	test.each([
		'',
		'2',
		'2024',
		'2024-1',
		'1/2/2024',
		'2024-13-01',
		'2023-02-29',
		'hello',
		undefined
	])('rejects %j', (text) => {
		expect(parseDateInput(text)).toBeUndefined();
	});
});

describe('yearRanges', () => {
	test('ends the running year at the last date', () => {
		expect(yearRanges(2025, '2026-12-13')).toEqual([
			{ year: 2025, start: '2025-01-01', end: '2025-12-31' },
			{ year: 2026, start: '2026-01-01', end: '2026-12-13' }
		]);
	});

	test('leaves out a new year without data yet', () => {
		expect(yearRanges(2026, '2026-12-30').map((range) => range.year)).toEqual([2026]);
	});
});
