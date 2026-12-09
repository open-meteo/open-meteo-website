<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteDate } from 'svelte/reactivity';

	import { urlHashStore } from '#lib/stores/url-hash-store.js';

	import { countPressureVariables, countVariables } from '#lib/utils/meteo.js';
	import { slide } from '#lib/utils/transitions.js';

	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import * as Alert from '#lib/components/ui/alert/index.js';

	import AccordionItem from '#lib/components/accordion/accordion-item.svelte';
	import ApiModeDescription from '#lib/components/api-mode/api-mode-description.svelte';
	import ApiModeSelector from '#lib/components/api-mode/api-mode-selector.svelte';
	import ApiModeTimeSelector from '#lib/components/api-mode/api-mode-time-selector.svelte';
	import { apiModeFormAction } from '#lib/components/api-mode/utils.js';
	import LicenceSelector from '#lib/components/licence/licence-selector.svelte';
	import LocationSelection from '#lib/components/location/location-selection.svelte';
	import PressureVariablesSelector from '#lib/components/pressure/pressure-variables-selector.svelte';
	import ResultsPreview from '#lib/components/response/results-preview.svelte';
	import AdditionalOptionsSelects from '#lib/components/select/additional-options-selects.svelte';
	import Settings from '#lib/components/settings/settings.svelte';
	import VariableCheckboxGroups from '#lib/components/variables/variable-checkbox-groups.svelte';

	import {
		forecastHoursOptions,
		gridCellSelectionOptions,
		pastDaysOptions,
		pastHoursOptions,
		temporalResolutionOptions
	} from '../options';
	import {
		additionalVariables,
		daily,
		defaultParameters,
		forecastDaysOptions,
		hourly,
		levels,
		models,
		pressureVariables
	} from './options';

	const params = urlHashStore({
		latitude: [46.0569],
		longitude: [14.5058],
		...defaultParameters,
		api_mode: 'forecast',
		run: '',
		hourly: ['temperature_2m']
	});

	let timezoneInvalid = $derived(
		$params.timezone == 'UTC' && ($params.daily ? $params.daily.length > 0 : false)
	);

	// Additional variable settings
	let pastHours = $derived(pastHoursOptions.find((pho) => String(pho.value) == $params.past_hours));
	let forecastHours = $derived(
		forecastHoursOptions.find((fho) => String(fho.value) == $params.forecast_hours)
	);
	let cellSelection = $derived(
		gridCellSelectionOptions.find((gcso) => String(gcso.value) == $params.cell_selection)
	);
	let temporalResolution = $derived(
		temporalResolutionOptions.find((tro) => String(tro.value) == $params.temporal_resolution)
	);

	let accordionValues: string[] = $state([]);
	onMount(() => {
		if (
			(countVariables(additionalVariables, $params.hourly).active ||
				(pastHours ? pastHours.value : false) ||
				(cellSelection ? cellSelection.value : false) ||
				(forecastHours ? forecastHours.value : false) ||
				(temporalResolution ? temporalResolution.value : false)) &&
			!accordionValues.includes('additional-variables')
		) {
			accordionValues.push('additional-variables');
		}

		if (
			$params.hourly &&
			countPressureVariables(pressureVariables, levels, $params.hourly).active &&
			!accordionValues.includes('pressure-levels')
		) {
			accordionValues.push('pressure-levels');
		}

		if (countVariables(models, $params.models).active && !accordionValues.includes('models')) {
			accordionValues.push('models');
		}
	});

	let beginDate = new SvelteDate();
	beginDate.setMonth(beginDate.getMonth() - 3);

	let lastDate = new SvelteDate();
	lastDate.setDate(lastDate.getDate() + 10);
</script>

<svelte:head>
	<title>ARSO Weather Model API | Open-Meteo.com</title>
	<link rel="canonical" href="https://open-meteo.com/en/docs/arso-api" />
	<meta
		name="description"
		content="Weather forecasts and 1 km INCA nowcasts from the Slovenian ARSO models for Slovenia and surrounding regions. Free weather API for non-commercial use, no key required."
	/>
</svelte:head>

<form
	method="get"
	action={apiModeFormAction($params.api_mode, 'https://api.open-meteo.com/v1/forecast')}
>
	<LocationSelection bind:params={$params} />

	<!-- API MODE & TIME -->
	<div class="mt-6 grid grid-cols-1 items-start gap-x-6 gap-y-4 lg:grid-cols-2">
		<div>
			<ApiModeSelector bind:params={$params} />
			<ApiModeTimeSelector
				bind:params={$params}
				{beginDate}
				{lastDate}
				{pastDaysOptions}
				{forecastDaysOptions}
			/>
		</div>
		<ApiModeDescription bind:params={$params} {forecastDaysOptions} />
	</div>

	<!-- HOURLY -->
	<div class="mt-6 md:mt-12">
		<a href="#hourly_weather_variables"
			><h2 id="hourly_weather_variables" class="text-2xl md:text-3xl">
				Hourly Weather Variables
			</h2></a
		>
		<VariableCheckboxGroups
			class="mt-2 grid grid-flow-row gap-x-2 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
			groups={hourly}
			bind:values={$params.hourly}
			idSuffix="hourly"
		/>
	</div>

	<!-- ADDITIONAL VARIABLES -->
	<div class="mt-6">
		<Accordion.Root
			type="multiple"
			class="border-border rounded-lg border"
			bind:value={accordionValues}
		>
			<AccordionItem
				id="additional-variables"
				title="Additional Variables And Options"
				count={countVariables(additionalVariables, $params.hourly)}
			>
				<VariableCheckboxGroups
					class="grid md:grid-cols-2"
					groups={additionalVariables}
					bind:values={$params.hourly}
					idSuffix="hourly"
				/>

				<small class="text-muted-foreground mt-1">
					Note: You can further adjust the forecast time range for hourly weather variables using <mark
						>&forecast_hours=</mark
					>
					and <mark>&past_hours=</mark> as shown below.
				</small>
				<AdditionalOptionsSelects
					bind:params={$params}
					{forecastHoursOptions}
					{pastHoursOptions}
					{temporalResolutionOptions}
					{gridCellSelectionOptions}
				/>
			</AccordionItem>
			<AccordionItem
				id="pressure-levels"
				title="Pressure Level Variables"
				count={countPressureVariables(pressureVariables, levels, $params.hourly)}
			>
				<PressureVariablesSelector {pressureVariables} {levels} bind:values={$params.hourly} />
			</AccordionItem>
			<AccordionItem
				id="models"
				title="Weather models"
				count={countVariables(models, $params.models)}
			>
				<VariableCheckboxGroups
					class="mt-2 grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
					groupClass="mb-3"
					groups={models}
					bind:values={$params.models}
					idSuffix="model"
				/>
				<div>
					<small class="text-muted-foreground"
						>Note: The default <mark>Best Match</mark> provides the best forecast for any given
						location worldwide. <mark>ARSO Seamless</mark> combines ARSO INCA 1 km nowcasts, ARSO ALADIN
						4 km, and ECMWF IFS for extended forecasts.</small
					>
				</div>
			</AccordionItem>
		</Accordion.Root>
	</div>

	<!-- DAILY -->
	<div class="mt-6 md:mt-12">
		<a href="#daily_weather_variables"
			><h2 id="daily_weather_variables" class="text-2xl md:text-3xl">Daily Weather Variables</h2></a
		>
		<VariableCheckboxGroups
			class="mt-2 grid grid-flow-row gap-x-2 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
			groups={daily}
			bind:values={$params.daily}
			idSuffix="daily"
		/>
		{#if timezoneInvalid}
			<div transition:slide>
				<Alert.Root variant="warning" class="mt-2 md:mt-4">
					<Alert.Description>
						It is recommended to select a timezone for daily data. Per default the API will use
						GMT+0.
					</Alert.Description>
				</Alert.Root>
			</div>
		{/if}
	</div>

	<!-- SETTINGS -->
	<div class="mt-6 md:mt-12">
		<Settings bind:params={$params} />
	</div>

	<!-- LICENSE -->
	<div class="mt-3 md:mt-6">
		<LicenceSelector requires_professional_plan={$params.api_mode !== 'forecast'} />
	</div>
</form>

<!-- RESULT -->
<div class="mt-6 md:mt-12">
	<ResultsPreview
		{params}
		{defaultParameters}
		model_default="arso_seamless"
		defaultTimeParameters={false}
	/>
</div>

<!-- DATA SOURCES -->
<div class="mt-6 md:mt-12">
	<a href="#data_sources"><h2 id="data_sources" class="text-2xl md:text-3xl">Data Sources</h2></a>
	<div class="mt-2 md:mt-4">
		<p>
			The Slovenian Environment Agency (ARSO — Agencija Republike Slovenije za okolje) publishes
			both the ALADIN limited-area NWP model (<a
				class="text-link underline"
				href="https://meteo.arso.gov.si/uploads/probase/www/model/data/"
				target="_blank">model data</a
			>) and rapid-update INCA nowcasts (<a
				class="text-link underline"
				href="https://meteo.arso.gov.si/uploads/probase/www/nowcast/data/"
				target="_blank">nowcast data</a
			>; see
			<a
				class="text-link underline"
				href="https://meteo.arso.gov.si/uploads/meteo/help/sl/NumericniRezultatiGRIB.html"
				target="_blank">GRIB documentation</a
			>). INCA provides 1 km resolution analysis and short-range forecasts over Slovenia (+6 h
			hourly for 2 m temperature and 10 m wind; +1 h every 30 minutes for precipitation and cloud
			cover), while ALADIN provides hourly forecasts for 72 hours at ~4 km resolution every 6 hours,
			plus 4 pressure levels (925, 850, 700, 500 hPa). <mark>ARSO Seamless</mark> blends INCA 1 km
			for immediate hours, ALADIN 4 km out to 3 days, and
			<a href="/en/docs/ecmwf-api">ECMWF IFS HRES 9 km</a> out to 15 days.
		</p>
		<div class="-mx-6 overflow-auto md:ml-0 lg:mx-0">
			<table class="docs-table w-full min-w-250">
				<caption
					>You can find the update timings in the <a
						class="text-link underline"
						href="/en/docs/model-updates">model updates documentation</a
					>.</caption
				>
				<thead>
					<tr>
						<th scope="col">Weather Model</th>
						<th scope="col">Region</th>
						<th scope="col">Spatial Resolution</th>
						<th scope="col">Temporal Resolution</th>
						<th scope="col">Forecast Length</th>
						<th scope="col">Update frequency</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row">ARSO INCA Slovenia 1km</th>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[32px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/si.svg"
										alt="Slovenia"
										title="Slovenia"
									/>
								</div>
								Slovenia
							</div>
						</td>
						<td>1 km</td>
						<td>Hourly</td>
						<td>6 hours</td>
						<td>Hourly</td>
					</tr>
					<tr>
						<th scope="row">ARSO INCA Slovenia 1km 30min</th>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[32px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/si.svg"
										alt="Slovenia"
										title="Slovenia"
									/>
								</div>
								Slovenia
							</div>
						</td>
						<td>1 km</td>
						<td>30 minutes</td>
						<td>1 hour</td>
						<td>Every 30 minutes</td>
					</tr>
					<tr>
						<th scope="row">ARSO Aladin Slovenia 4km</th>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[32px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/si.svg"
										alt="Slovenia"
										title="Slovenia"
									/>
								</div>
								Slovenia
							</div>
						</td>
						<td>4 km</td>
						<td>Hourly</td>
						<td>3 days</td>
						<td>Every 6 hours</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- DERIVED VARIABLES -->
<div class="mt-6 md:mt-12">
	<a href="#derived_variables"
		><h2 id="derived_variables" class="text-2xl md:text-3xl">Derived Variables</h2></a
	>
	<div class="mt-2 md:mt-4">
		<p>
			ARSO ALADIN natively provides 2 m temperature, 2 m relative humidity, 10 m U/V wind
			components, mean sea-level pressure, total cloud cover, total precipitation, and upper-air
			fields at 925, 850, 700, and 500 hPa. Additional API variables are derived by Open-Meteo for
			every forecast step.
		</p>
		<div class="-mx-6 overflow-auto md:ml-0 lg:mx-0">
			<table class="docs-table w-full min-w-300">
				<thead>
					<tr>
						<th scope="col">Derived Variable</th>
						<th scope="col">How is it derived?</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row">Wind speed and direction (10 m & pressure levels)</th>
						<td>Calculated from the native U and V wind components.</td>
					</tr>
					<tr>
						<th scope="row">Dew point (2 m & pressure levels)</th>
						<td>Calculated from temperature and relative humidity.</td>
					</tr>
					<tr>
						<th scope="row">Weather code</th>
						<td>
							Computed from cloud cover, temperature, precipitation, and derived snowfall. ALADIN
							does not publish a WMO weather symbol.
						</td>
					</tr>
					<tr>
						<th scope="row">Rain and snowfall</th>
						<td>Derived from total precipitation and 2 m temperature.</td>
					</tr>
					<tr>
						<th scope="row">Surface pressure</th>
						<td>Calculated from mean sea-level pressure, 2 m temperature, and terrain elevation.</td
						>
					</tr>
					<tr>
						<th scope="row">Vapour pressure deficit and wet bulb temperature</th>
						<td>Calculated from 2 m temperature, relative humidity, and dew point.</td>
					</tr>
					<tr>
						<th scope="row">Pressure-level cloud cover</th>
						<td>Estimated from pressure-level relative humidity.</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- API DOCS -->
<div class="mt-6 md:mt-12">
	<a href="#api_documentation"
		><h2 id="api_documentation" class="text-2xl md:text-3xl">API Documentation</h2></a
	>
	<div class="mt-2 md:mt-4">
		<p>
			For a detailed list of all available weather variables please refer to the general <a
				href="/en/docs">Weather Forecast API</a
			>. Only notable remarks are listed below
		</p>
		<ul class="ml-6 list-disc">
			<li>
				<strong>Pressure Level Data:</strong> Forecasts on pressure levels are available on 4
				standard levels (925, 850, 700, and 500 hPa), e.g. <mark>temperature_850hPa</mark> or
				<mark>wind_speed_500hPa</mark>.
			</li>
			<li>
				<strong>Forecast Length:</strong> INCA nowcasts cover +6 hours for 2 m temperature and 10 m
				wind (<mark>arso_inca_slovenia_1km</mark>) and +1 hour at 30-minute resolution for
				precipitation and cloud cover (<mark>arso_inca_slovenia_1km_30min</mark>, also merged into
				<mark>arso_inca_slovenia_1km</mark>). ALADIN forecasts cover 72 hours (3 days). Selecting
				longer horizons with <mark>arso_seamless</mark> or <mark>arso_aladin_seamless</mark> fills remaining
				days using ALADIN and ECMWF IFS; standalone models return null values beyond their native horizon.
			</li>
			<li>
				<strong>30-Minute Nowcasts:</strong> Use <mark>temporal_resolution=minutely_30</mark> with
				<mark>arso_seamless</mark> or <mark>arso_inca_slovenia_1km</mark> (or
				<mark>temporal_resolution=native</mark> with <mark>arso_inca_slovenia_1km_30min</mark>) to
				retrieve 30-minute INCA precipitation and cloud cover. Note that standalone
				<mark>arso_inca_slovenia_1km_30min</mark> only provides <mark>precipitation</mark> and
				<mark>cloud_cover</mark>; derived rain/snowfall and weather codes require
				<mark>arso_inca_slovenia_1km</mark> or <mark>arso_seamless</mark>.
			</li>
			<li>
				<strong>Precipitation Probability:</strong> Only available in <mark>arso_seamless</mark> and
				<mark>arso_aladin_seamless</mark> (sourced from ECMWF IFS Ensemble); standalone ARSO models return
				null values for precipitation probability.
			</li>
		</ul>
	</div>
</div>
