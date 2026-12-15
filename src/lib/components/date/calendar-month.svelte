<script lang="ts">
	import { untrack } from 'svelte';

	import { monthStart, parseDateInput, toISODate } from '#lib/utils/date.js';
	import { fly, scale } from '#lib/utils/transitions.js';

	import { Button } from '#lib/components/ui/button/index.js';

	interface Props {
		/** Side of the range this calendar shows */
		side: 'start' | 'end';
		start_date: string;
		end_date: string;
		/** First and last selectable day */
		min: string;
		max: string;
		onpick: (date: string) => void;
		onbrowse?: () => void;
		class?: string;
	}

	let {
		side,
		start_date,
		end_date,
		min,
		max,
		onpick,
		onbrowse,
		class: className
	}: Props = $props();

	const weekdays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
	const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });
	const dayFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'full', timeZone: 'UTC' });
	const monthList = [...Array(12).keys()].map((m) => monthFormat.format(Date.UTC(2024, m)));
	const today = toISODate(new Date());

	const selected = $derived(side === 'start' ? start_date : end_date);
	const firstMonth = $derived(monthStart(new Date(min)));
	const lastMonth = $derived(monthStart(new Date(max)));

	// Month on display: browsing moves it without touching the selected dates,
	// a newly selected date moves it back to its own month
	let view = $derived(monthStart(new Date(parseDateInput(selected) ?? max)));
	let mode: 'days' | 'months' | 'years' = $state('days');

	const viewYear = $derived(view.getUTCFullYear());
	const viewMonth = $derived(view.getUTCMonth());

	const setView = (next: Date) => {
		view = next < firstMonth ? firstMonth : next > lastMonth ? lastMonth : next;
	};

	// the arrows step by year while picking a month or year
	const step = $derived(mode === 'days' ? 1 : 12);
	const canGoBack = $derived(
		mode === 'days' ? view > firstMonth : viewYear > firstMonth.getUTCFullYear()
	);
	const canGoForward = $derived(
		mode === 'days' ? view < lastMonth : viewYear < lastMonth.getUTCFullYear()
	);

	const browse = (months: number) => {
		setView(monthStart(view, months));
		onbrowse?.();
	};

	const days = $derived(
		[...Array(monthStart(view, 1).getTime() / 864e5 - view.getTime() / 864e5).keys()].map((d) =>
			toISODate(new Date(Date.UTC(viewYear, viewMonth, d + 1)))
		)
	);
	// empty cells before the first, with weeks starting on Monday
	const offset = $derived((view.getUTCDay() + 6) % 7);

	const yearList = $derived.by(() => {
		const firstYear = firstMonth.getUTCFullYear();
		const from = firstYear > 1990 ? firstYear - 10 : firstYear;
		return [...Array(lastMonth.getUTCFullYear() - from + 1).keys()].map((y) => from + y);
	});

	// Centre the year within its list, without scrolling the page
	const scrollToCenter = (node: HTMLElement) => {
		const list = node.offsetParent;
		if (list) list.scrollTop = node.offsetTop - (list.clientHeight - node.offsetHeight) / 2;
	};

	let previousView = untrack(() => view);
	let previousMode = untrack(() => mode);

	// Slide towards the new month, zoom slightly between days, months and years
	const enter = (node: HTMLElement) => {
		const zoom = mode !== previousMode;
		const direction = Math.sign(view.getTime() - previousView.getTime());
		previousView = view;
		previousMode = mode;
		return zoom
			? scale(node, { start: 0.96, duration: 150 })
			: fly(node, { x: direction * 24, duration: 180 });
	};
</script>

<div data-side={side} class="flex w-full flex-col items-center gap-3 {className ?? ''}">
	<div class="flex w-full justify-between">
		<Button
			variant="outline"
			class="px-3"
			aria-label={mode === 'days' ? 'Previous month' : 'Previous year'}
			disabled={!canGoBack}
			onclick={() => browse(-step)}
		>
			<svg
				class="lucide lucide-chevron-left"
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="m15 18-6-6 6-6" />
			</svg>
		</Button>
		<Button
			variant="ghost"
			class="w-40 px-0 py-4"
			onclick={() => {
				mode = mode === 'days' ? 'months' : mode === 'months' ? 'years' : 'days';
			}}
		>
			<!-- fixed-width parts keep the label from moving when the month name changes -->
			<span class="w-11 text-right tabular-nums">{viewYear}</span>
			<span>-</span>
			<span class="w-24 text-left">{monthList[viewMonth]}</span>
		</Button>
		<!-- the margin leaves room for the close button of the popover -->
		<Button
			variant="outline"
			class="mr-8 px-3 {side === 'start' ? 'md:mr-0' : ''}"
			aria-label={mode === 'days' ? 'Next month' : 'Next year'}
			disabled={!canGoForward}
			onclick={() => browse(step)}
		>
			<svg
				class="lucide lucide-chevron-right"
				xmlns="http://www.w3.org/2000/svg"
				width="24"
				height="24"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path d="m9 18 6-6-6-6" />
			</svg>
		</Button>
	</div>
	<div class="flex h-70 w-full min-w-70 items-start justify-center overflow-x-clip">
		{#key mode === 'days' ? view.getTime() : mode}
			<div in:enter class="relative max-h-full {mode === 'years' ? 'overflow-y-auto' : ''}">
				{#if mode === 'years'}
					<div class="grid grid-cols-4">
						{#each yearList as year (year)}
							<Button
								class={viewYear === year ? 'bg-accent/75' : ''}
								variant="ghost"
								disabled={year < firstMonth.getUTCFullYear()}
								onclick={() => {
									setView(new Date(Date.UTC(year, viewMonth, 1)));
									mode = 'months';
								}}
								{@attach viewYear === year ? scrollToCenter : undefined}>{year}</Button
							>
						{/each}
					</div>
				{:else if mode === 'months'}
					<div class="grid grid-cols-3 gap-1">
						{#each monthList as month, i (i)}
							{@const monthDate = new Date(Date.UTC(viewYear, i, 1))}
							<Button
								class={viewMonth === i ? 'bg-accent/75' : ''}
								variant="ghost"
								disabled={monthDate < firstMonth || monthDate > lastMonth}
								onclick={() => {
									setView(monthDate);
									mode = 'days';
									onbrowse?.();
								}}>{month}</Button
							>
						{/each}
					</div>
				{:else}
					<div class="grid w-70 grid-cols-7">
						{#each weekdays as weekday (weekday)}
							<div class="text-muted-foreground h-7 text-center text-sm" aria-hidden="true">
								{weekday}
							</div>
						{/each}
						{#each days as day, i (day)}
							{@const isEdge = day === start_date || day === end_date}
							<div
								style:grid-column-start={i === 0 ? offset + 1 : undefined}
								class="transition-colors duration-200
								{start_date <= day && day <= end_date ? 'bg-primary/10 dark:bg-primary/25' : ''}
								{day === start_date ? 'rounded-s-lg' : ''} {day === end_date ? 'rounded-e-lg' : ''}"
							>
								<Button
									class="w-full rounded-lg border-2 border-transparent px-0 duration-200 hover:border-foreground/50
									{day === today ? 'font-bold' : ''}
									{isEdge ? 'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground' : ''}"
									variant="ghost"
									aria-label={dayFormat.format(new Date(day))}
									aria-pressed={isEdge}
									data-selected={day === selected ? '' : undefined}
									disabled={day < min || day > max}
									onclick={() => onpick(day)}>{i + 1}</Button
								>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/key}
	</div>
</div>
