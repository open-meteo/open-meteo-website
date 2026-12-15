import { prefersReducedMotion } from 'svelte/motion';
import { get } from 'svelte/store';
import {
	fade as svelteFade,
	fly as svelteFly,
	scale as svelteScale,
	slide as svelteSlide
} from 'svelte/transition';

import { animationsDisabled } from '#lib/stores/settings.js';

import type {
	FadeParams,
	FlyParams,
	ScaleParams,
	SlideParams,
	TransitionConfig
} from 'svelte/transition';

const noMotion = () => get(animationsDisabled) || prefersReducedMotion.current;

/**
 * Svelte transitions run from JS, so the global `html.no-animations` CSS
 * kill-switch cannot reach them. These wrappers make every transition
 * instant while the user has animations disabled, here or in their system
 * settings — import them instead of `svelte/transition`.
 */
const gated =
	<P>(transition: (node: HTMLElement, params?: P) => TransitionConfig) =>
	(node: HTMLElement, params?: P): TransitionConfig =>
		noMotion() ? { duration: 0 } : transition(node, params);

export const fade = gated<FadeParams>(svelteFade);
export const fly = gated<FlyParams>(svelteFly);
export const slide = gated<SlideParams>(svelteSlide);
export const scale = gated<ScaleParams>(svelteScale);

/**
 * Fade out while removing the node from the layout flow, so the incoming
 * sibling takes its place immediately and the two cross-fade in the same spot
 * instead of stacking. The parent must be `position: relative`
 * (`AnimateHeight` provides this), which also animates the height difference.
 */
export const fadeOutAbsolute = (node: HTMLElement, params?: FadeParams): TransitionConfig => {
	if (noMotion()) return { duration: 0 };
	// Svelte keeps the node inert while it leaves. When the fade is cancelled
	// because the node is shown again, it has to return to the layout flow.
	const position = () => {
		node.style.position = node.inert ? 'absolute' : '';
		node.style.top = node.inert ? '0' : '';
		node.style.insetInline = node.inert ? '0' : '';
	};
	position();
	return { ...svelteFade(node, params), tick: position };
};
