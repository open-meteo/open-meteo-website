<script lang="ts">
	import CalendarMonth from './calendar-month.svelte';

	import type { Side } from '#lib/utils/date.js';

	interface Props {
		start_date?: string;
		end_date?: string;
		/** Months the calendars open on */
		startMonth: Date;
		endMonth: Date;
		/** First and last selectable day */
		min: string;
		max: string;
		/** Date the next picked day sets */
		picking?: Side;
		/** The only calendar shown on small screens */
		side: Side;
	}

	let {
		start_date = $bindable(''),
		end_date = $bindable(''),
		startMonth,
		endMonth,
		min,
		max,
		picking = $bindable('start'),
		side
	}: Props = $props();

	// Both calendars pick the start first and then the end, so a range can be
	// selected within one or across both. The range always stays in order.
	const onpick = (date: string) => {
		if (picking === 'start') {
			start_date = date;
			if (end_date < date) end_date = date;
			picking = 'end';
		} else {
			if (date < start_date) {
				end_date = start_date;
				start_date = date;
			} else {
				end_date = date;
			}
			picking = 'start';
		}
	};
</script>

<div class="flex w-full justify-between gap-3 p-3">
	<CalendarMonth
		side="start"
		class={side === 'start' ? '' : 'max-md:hidden'}
		month={startMonth}
		{start_date}
		{end_date}
		{min}
		{max}
		{onpick}
	/>
	<div class="border-border border-r max-md:hidden"></div>
	<CalendarMonth
		side="end"
		class={side === 'end' ? '' : 'max-md:hidden'}
		month={endMonth}
		{start_date}
		{end_date}
		{min}
		{max}
		{onpick}
	/>
</div>
