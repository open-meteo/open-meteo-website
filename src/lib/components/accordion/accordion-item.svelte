<script lang="ts">
	import { Accordion as AccordionPrimitive } from 'bits-ui';

	import { fade } from '#lib/utils/transitions.js';

	import * as Accordion from '#lib/components/ui/accordion/index.js';

	interface Props {
		id: string;
		title: string;
		count?: { active: number; total: number };
		last?: boolean;
		anchor?: string;
		/** Keep the content in the page while closed, for text search engines should find */
		eager?: boolean;

		children?: import('svelte').Snippet;
	}

	let {
		id,
		title,
		count = { active: 0, total: 0 },
		last = false,
		anchor,
		eager = false,
		children
	}: Props = $props();

	// A closed section stays out of the page: the forms in them are most of a docs
	// page's HTML and of the work to make it interactive. Once opened it stays, so
	// that closing can animate. Not state on purpose, it only changes with `open`.
	let rendered = false;
	const show = (open: boolean) => (rendered ||= open || eager);
</script>

<Accordion.Item class="accordion-item border-border {last ? 'border-none' : ''}" value={id}>
	<Accordion.Trigger
		class="group border-border data-[state=open]:bg-accent flex cursor-pointer px-4 underline-offset-3 data-[state=open]:border-b xl:px-6 xl:py-5"
	>
		<div class="flex">
			<h2 id="heading-{id}" class="after:content-none">
				{title}
			</h2>
			{#if count.active > 0}
				<div transition:fade={{ duration: 200 }} class="relative">
					<div
						class="bg-secondary border-foreground/25 absolute -top-1 ml-2 rounded-full border-2 px-3 py-1 text-sm no-underline"
					>
						{count.active}{#if count.total > 0}&nbsp;/&nbsp;{count.total}{/if}
					</div>
				</div>
			{/if}
			{#if anchor}
				<a
					href={anchor}
					aria-label="Link to {title}"
					class="ml-2 self-center opacity-0 duration-200 group-hover:opacity-100 focus-visible:opacity-100"
					onclick={(e) => e.stopPropagation()}
				>
					<img
						src="/images/logos/link.svg"
						alt=""
						height="18"
						width="18"
						class="rotate-90 dark:invert"
					/>
				</a>
			{/if}
		</div>
	</Accordion.Trigger>
	<!-- the same markup as Accordion.Content, which does not tell whether it is open -->
	<AccordionPrimitive.Content>
		{#snippet child({ props, open })}
			<div
				{...props}
				data-slot="accordion-content"
				class="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden"
			>
				<div class="p-4 xl:p-6">
					{#if show(open)}{@render children?.()}{/if}
				</div>
			</div>
		{/snippet}
	</AccordionPrimitive.Content>
</Accordion.Item>
