<script lang="ts">
	import { onMount } from 'svelte';

	import { browser } from '$app/env';

	import {
		type Side,
		daysFromToday,
		monthStart,
		parseDateInput,
		toISODate
	} from '#lib/utils/date.js';
	import { todayUTC } from '#lib/utils/index.js';

	import * as Popover from '#lib/components/ui/popover/index.js';

	import DateField from './date-field.svelte';
	import RangeCalendar from './range-calendar-custom.svelte';

	interface Props {
		beginDate: Date;
		lastDate: Date;
		start_date?: string;
		end_date?: string;
	}

	let {
		beginDate = new Date('1940-01-01'),
		lastDate = todayUTC(),
		start_date = $bindable(),
		end_date = $bindable()
	}: Props = $props();

	// whole days, so the limits do not depend on the time of day
	const min = $derived(toISODate(beginDate));
	const max = $derived(toISODate(lastDate));

	$effect(() => {
		if (!start_date) {
			const date = daysFromToday(-7);
			start_date = date < min ? min : date;
		}

		if (!end_date) {
			const date = daysFromToday(7);
			end_date = date > max ? max : date;
		}
	});

	const isValid = (date: string) => {
		const parsed = parseDateInput(date);
		return parsed !== undefined && parsed >= min && parsed <= max;
	};
	const startError = $derived(
		start_date && !isValid(start_date) ? 'Start date invalid' : undefined
	);
	const endError = $derived.by(() => {
		if (!end_date) return undefined;
		if (!isValid(end_date)) return 'End date invalid';
		return start_date && !startError && end_date < start_date
			? 'End date before Start date'
			: undefined;
	});

	let fields: HTMLElement | null = $state(null);
	let content: HTMLElement | null = $state(null);
	let popoverOpen = $state(false);
	// Field that was clicked last, and the date the next picked day sets
	let side: Side = $state('start');
	let picking: Side = $state('start');

	// The calendars follow dates that are typed, not the ones picked in them
	const monthOf = (date?: string) => monthStart(new Date(parseDateInput(date) ?? max));
	let startMonth = $state(new Date());
	let endMonth = $state(new Date());

	onMount(() => {
		if (browser) {
			const observer = new IntersectionObserver(
				(entries) => {
					if (!entries[0].isIntersecting && popoverOpen) {
						popoverOpen = false;
					}
				},
				{
					root: null,
					rootMargin: window.innerWidth > 768 ? '100px' : '500px',
					threshold: 0
				}
			);

			if (fields) observer.observe(fields);

			return () => observer.disconnect();
		}
	});

	const selectField = (field: Side) => {
		side = field;
		picking = field;
	};

	// The fields keep the focus while the calendar is open, so dates can be typed.
	// Arrow down moves it into the calendar, escape moves it back.
	let focusOnOpen = false;
	const focusCalendar = () => {
		const calendar = content?.querySelector(`[data-side="${side}"]`);
		const day = calendar?.querySelector<HTMLElement>('[data-selected]:not(:disabled)');
		(day ?? calendar?.querySelector<HTMLElement>('button:not(:disabled)'))?.focus({
			preventScroll: true
		});
	};
	const openCalendar = (moveFocus: boolean) => {
		if (popoverOpen) {
			if (moveFocus) focusCalendar();
			return;
		}
		startMonth = monthOf(start_date);
		endMonth = monthOf(end_date);
		focusOnOpen = moveFocus;
		popoverOpen = true;
	};
</script>

<div>
	<Popover.Root bind:open={popoverOpen}>
		<div bind:this={fields} class="flex w-full flex-col gap-x-6 gap-y-3 md:flex-row">
			<DateField
				id="start_date_input"
				label="Start date"
				bind:value={
					() => start_date,
					(date) => {
						if (date === start_date) return;
						start_date = date;
						startMonth = monthOf(date);
					}
				}
				error={startError}
				active={popoverOpen && picking === 'start'}
				onfocus={() => selectField('start')}
				onopen={openCalendar}
			/>
			<DateField
				id="end_date_input"
				label="End date"
				bind:value={
					() => end_date,
					(date) => {
						if (date === end_date) return;
						end_date = date;
						endMonth = monthOf(date);
					}
				}
				error={endError}
				active={popoverOpen && picking === 'end'}
				onfocus={() => selectField('end')}
				onopen={openCalendar}
			/>
		</div>
		<Popover.Content
			bind:ref={content}
			customAnchor={fields}
			onOpenAutoFocus={(e) => {
				e.preventDefault();
				if (focusOnOpen) focusCalendar();
			}}
			onCloseAutoFocus={(e) => {
				e.preventDefault();
			}}
			onEscapeKeydown={() => {
				if (content?.contains(document.activeElement)) {
					document.getElementById(`${side}_date_input`)?.focus();
				}
			}}
			trapFocus={false}
			class="border-border relative max-h-(--bits-popover-content-available-height) w-auto min-w-(--bits-popover-anchor-width) overflow-auto p-0"
			align="start"
		>
			<RangeCalendar
				bind:start_date
				bind:end_date
				{startMonth}
				{endMonth}
				{min}
				{max}
				bind:picking
				{side}
			/>
			<Popover.Close
				class="ring-offset-background focus:ring-ring absolute top-3! right-3 cursor-pointer rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:pointer-events-none md:top-8"
			>
				<svg
					class="lucide lucide-x"
					xmlns="http://www.w3.org/2000/svg"
					width="16"
					height="16"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M18 6 6 18" />
					<path d="m6 6 12 12" />
				</svg>
				<span class="sr-only">Close</span></Popover.Close
			>
		</Popover.Content>
	</Popover.Root>
</div>
