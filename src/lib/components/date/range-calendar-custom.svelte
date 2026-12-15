<script lang="ts">
	import CalendarMonth from './calendar-month.svelte';

	import type { Picking } from '#lib/utils/date.js';

	interface Props {
		start_date?: string;
		end_date?: string;
		/** First and last selectable day */
		min: string;
		max: string;
		picking?: Picking;
	}

	let {
		start_date = $bindable(''),
		end_date = $bindable(''),
		min,
		max,
		picking = $bindable('start')
	}: Props = $props();

	// Picking the start continues with the end, in either calendar. After that
	// each calendar adjusts its own side. The range always stays in order.
	const pick = (date: string, side: 'start' | 'end') => {
		if (picking === 'start' || (picking === 'each' && side === 'start')) {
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
			picking = 'each';
		}
	};
</script>

<!-- small screens only show the calendar of the side being picked -->
<div class="flex w-full justify-between gap-3 p-3">
	<CalendarMonth
		side="start"
		class={picking === 'start' ? '' : 'max-md:hidden'}
		{start_date}
		{end_date}
		{min}
		{max}
		onpick={(date) => pick(date, 'start')}
	/>
	<div class="border-border border-r max-md:hidden"></div>
	<CalendarMonth
		side="end"
		class={picking === 'start' ? 'max-md:hidden' : ''}
		{start_date}
		{end_date}
		{min}
		{max}
		onpick={(date) => pick(date, 'end')}
		onbrowse={() => {
			if (picking === 'start') picking = 'each';
		}}
	/>
</div>
