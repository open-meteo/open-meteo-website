<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';

	import { parseDateInput } from '#lib/utils/date.js';
	import { slide } from '#lib/utils/transitions.js';

	import { Input } from '#lib/components/ui/input/index.js';

	interface Props {
		id: string;
		label: string;
		value?: string;
		error?: string;
		/** Whether the calendar currently picks this date */
		active: boolean;
		onfocus: () => void;
		onopen: (focusCalendar: boolean) => void;
	}

	let { id, label, value = $bindable(), error, active, onfocus, onopen }: Props = $props();

	// What is typed only becomes the date once it is complete
	let text = $derived(value ?? '');
	let unreadable = $state(false);

	const message = $derived(unreadable ? 'Use the format YYYY-MM-DD' : error);

	// the on-screen keyboard would cover the calendar
	const touch = new MediaQuery('(pointer: coarse)', false);

	const oninput = () => {
		unreadable = false;
		if (text.length === 10 && parseDateInput(text) === text) value = text;
	};

	const commit = () => {
		const date = parseDateInput(text);
		if (date) {
			value = date;
			text = date;
		}
		return date !== undefined;
	};
</script>

<div class="relative w-full">
	<label
		for={id}
		class="border-border ring-offset-background relative flex h-12 w-full cursor-pointer rounded-md border px-3 pt-6 transition-shadow duration-200 {active
			? 'ring-ring ring-2 ring-offset-2'
			: ''}"
	>
		<svg
			class="lucide lucide-calendar mr-1 -mt-2 self-center"
			xmlns="http://www.w3.org/2000/svg"
			width="16"
			height="16"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.65"
			stroke-linecap="round"
			stroke-linejoin="round"
		>
			<path d="M8 2v4" />
			<path d="M16 2v4" />
			<rect width="18" height="18" x="3" y="4" rx="2" />
			<path d="M3 10h18" />
		</svg>

		<Input
			{id}
			class="m-0 h-[unset] -mt-2 border-none p-0 ring-0! ring-offset-0!"
			type="text"
			autocomplete="off"
			inputmode={touch.current ? 'none' : undefined}
			bind:value={text}
			aria-invalid={message ? true : undefined}
			aria-describedby={message ? `${id}_error` : undefined}
			placeholder="YYYY-MM-DD"
			{oninput}
			{onfocus}
			onclick={() => onopen(false)}
			onblur={() => {
				// what could not be read goes back to the date in use
				if (!commit()) text = value ?? '';
				unreadable = false;
			}}
			onkeydown={(e: KeyboardEvent) => {
				if (e.key === 'Enter') {
					e.preventDefault();
					unreadable = !commit();
				} else if (e.key === 'ArrowDown') {
					e.preventDefault();
					onopen(true);
				}
			}}
		/>
		<span class="text-muted-foreground absolute top-[0.35rem] left-2 z-10 px-1 text-xs"
			>{label}</span
		>
	</label>
	{#if message}
		<div
			id="{id}_error"
			transition:slide
			class="mt-2 -mb-1 flex text-sm text-red-800 md:absolute dark:text-red-400 md:top-12 md:left-3"
		>
			{message}
		</div>
	{/if}
</div>
