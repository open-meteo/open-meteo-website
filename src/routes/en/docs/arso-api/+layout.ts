import type { LayoutLoad } from './$types';

export const load = (() => {
	return {
		heroTitle: 'ARSO Forecast API',
		heroDescription: 'Weather forecasts and nowcasts from the Slovenian Environment Agency (ARSO)',
		heroImage: '/images/backgrounds/wallis_dawn.webp',
		heroImagePosition: 'center 30%'
	};
}) satisfies LayoutLoad;
