<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteDate } from 'svelte/reactivity';
	import { slide } from 'svelte/transition';

	import { urlHashStore } from '#lib/stores/url-hash-store.js';

	import { countPressureVariables, countVariables } from '#lib/utils/meteo.js';

	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import * as Alert from '#lib/components/ui/alert/index.js';

	import AccordionItem from '#lib/components/accordion/accordion-item.svelte';
	import LicenceSelector from '#lib/components/licence/licence-selector.svelte';
	import LocationSelection from '#lib/components/location/location-selection.svelte';
	import ModelAreaImage from '#lib/components/media/model-area-image.svelte';
	import ZoomableImageGallery from '#lib/components/media/zoomable-image-gallery.svelte';
	import PressureVariablesSelector from '#lib/components/pressure/pressure-variables-selector.svelte';
	import ResultsPreview from '#lib/components/response/results-preview.svelte';
	import AdditionalOptionsSelects from '#lib/components/select/additional-options-selects.svelte';
	import Settings from '#lib/components/settings/settings.svelte';
	import TimeSelector from '#lib/components/time/time-selector.svelte';
	import TiltAzimuthInputs from '#lib/components/variables/tilt-azimuth-inputs.svelte';
	import VariableCheckboxGroups from '#lib/components/variables/variable-checkbox-groups.svelte';

	import {
		forecastHoursOptions,
		forecastMinutely15Options,
		gridCellSelectionOptions,
		pastDaysOptions,
		pastHoursOptions,
		pastMinutely15Options,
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
		pressureVariables,
		solarVariables
	} from './options';

	const params = urlHashStore({
		latitude: [50.088],
		longitude: [14.4208],
		...defaultParameters,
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
	let forecastMinutely15 = $derived(
		forecastMinutely15Options.find((fmo) => String(fmo.value) == $params.forecast_minutely_15)
	);
	let pastMinutely15 = $derived(
		pastMinutely15Options.find((pmo) => String(pmo.value) == $params.past_minutely_15)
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
			(countVariables(solarVariables, $params.hourly).active ||
				($params.tilt ? Number($params.tilt) > 0 : false) ||
				($params.azimuth ? Number($params.azimuth) > 0 : false)) &&
			!accordionValues.includes('solar-variables')
		) {
			accordionValues.push('solar-variables');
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

		if (
			(countVariables(solarVariables, $params.minutely_15).active ||
				(pastMinutely15 ? pastMinutely15.value : false) ||
				(forecastMinutely15 ? forecastMinutely15.value : false)) &&
			!accordionValues.includes('minutely_15')
		) {
			accordionValues.push('minutely_15');
		}
	});

	let beginDate = new SvelteDate();
	beginDate.setMonth(beginDate.getMonth() - 3);

	let lastDate = new SvelteDate();
	lastDate.setDate(lastDate.getDate() + 10);
</script>

<svelte:head>
	<title>CHMI Aladin Weather Model API | Open-Meteo.com</title>
	<link rel="canonical" href="https://open-meteo.com/en/docs/chmi-api" />
	<meta
		name="description"
		content="Weather forecasts from the Czech CHMI ALADIN model at up to 1 km resolution for the Czech Republic and Central Europe. Free weather API for non-commercial use, no key required."
	/>
</svelte:head>

<form method="get" action="https://api.open-meteo.com/v1/forecast">
	<LocationSelection bind:params={$params} />

	<!-- TIME -->
	<TimeSelector
		bind:params={$params}
		{beginDate}
		{lastDate}
		{pastDaysOptions}
		{forecastDaysOptions}
	/>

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
				id="solar-variables"
				title="Solar Radiation Variables"
				count={countVariables(solarVariables, $params.hourly)}
			>
				<VariableCheckboxGroups
					class="grid md:grid-cols-2"
					groups={solarVariables}
					bind:values={$params.hourly}
					idSuffix="hourly"
				/>

				<small class="text-muted-foreground mt-1">
					Note: Solar radiation is averaged over the past hour. Use
					<mark>instant</mark> for radiation at the indicated time. For global tilted irradiance GTI please
					specify Tilt and Azimuth below.
				</small>

				<TiltAzimuthInputs bind:params={$params} />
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
						location worldwide. <mark>Seamless</mark> combines all models from a given provider into a
						seamless prediction.</small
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
	<div class="mt-3 md:mt-6"><LicenceSelector /></div>
</form>

<!-- RESULT -->
<div class="mt-6 md:mt-12">
	<ResultsPreview
		{params}
		{defaultParameters}
		model_default="chmi_aladin_seamless"
		defaultTimeParameters={false}
	/>
</div>

<!-- DATA SOURCES -->
<div class="mt-6 md:mt-12">
	<a href="#data_sources"><h2 id="data_sources" class="text-2xl md:text-3xl">Data Sources</h2></a>
	<div class="mt-2 md:mt-4">
		<p>
			The Czech Hydrometeorological Institute (CHMI) runs the ALADIN limited-area weather model and
			publishes forecasts as <a
				class="text-link underline"
				href="https://opendata.chmi.cz/meteorology/weather/nwp_aladin/"
				target="_blank">open data</a
			>. Both domains provide hourly forecasts for 3 days and are updated every 6 hours. The Central
			Europe domain additionally includes atmospheric data on 17 pressure levels. The
			<mark>CHMI Aladin Seamless</mark> model automatically uses the 1 km Czech Republic domain
			where available and falls back to the Central Europe domain otherwise. After 3 days,
			Open-Meteo combines forecasts with the
			<a href="/en/docs/ecmwf-api">ECMWF IFS HRES 9 km model</a> to provide up to 15 days of forecast.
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
						<th scope="row">CHMI Aladin Central Europe 2km</th>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[32px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/european_union.svg"
										alt="European Union"
										title="European Union"
									/>
								</div>
								Central Europe
							</div>
						</td>
						<td>2.3 km</td>
						<td>Hourly</td>
						<td>3 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<th scope="row">CHMI Aladin CZ 1km</th>

						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[32px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/cz.svg"
										alt="Czech Republic"
										title="Czech Republic"
									/>
								</div>
								Czech Republic
							</div>
						</td>
						<td>1 km</td>
						<td>Hourly</td>
						<td>3 days</td>
						<td>Every 6 hours</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>

	<ZoomableImageGallery class="mt-3 grid grid-cols-1 gap-3 md:mt-6 md:gap-6 lg:grid-cols-2">
		<ModelAreaImage
			figureClass="w-full"
			class="w-full"
			src="/images/models/chmi_aladin_central_europe_2km.webp"
			alt="CHMI Aladin Central Europe Model Area"
		>
			{#snippet caption()}
				CHMI Aladin Central Europe Model Area. Source:
				<a href="https://maps.open-meteo.com/?domain=chmi_aladin_central_europe_2km#4.5/47.67/15.7"
					>Open-Meteo</a
				>.
			{/snippet}
		</ModelAreaImage>

		<ModelAreaImage
			figureClass="w-full"
			class="w-full"
			src="/images/models/chmi_aladin_cz_1km.webp"
			alt="CHMI Aladin CZ Model Area"
		>
			{#snippet caption()}
				CHMI Aladin CZ Model Area. Source:
				<a href="https://maps.open-meteo.com/?domain=chmi_aladin_cz_1km#7.05/49.569/15.71"
					>Open-Meteo</a
				>.
			{/snippet}
		</ModelAreaImage>
	</ZoomableImageGallery>
</div>

<!-- DERIVED VARIABLES -->
<div class="mt-6 md:mt-12">
	<a href="#derived_variables"
		><h2 id="derived_variables" class="text-2xl md:text-3xl">Derived Variables</h2></a
	>
	<div class="mt-2 md:mt-4">
		<p>
			ALADIN natively provides temperature, humidity, wind, pressure, cloud cover, precipitation,
			precipitation type, radiation, CAPE, visibility and sunshine duration. Several convenient API
			variables are not predicted directly by the model. Open-Meteo derives them from the native
			fields for every forecast step.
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
						<th scope="row">Weather code</th>
						<td>
							Computed from cloud cover, temperature, precipitation, snowfall, wind gusts, CAPE and
							visibility. ALADIN does not publish a usable WMO weather symbol.
						</td>
					</tr>
					<tr>
						<th scope="row">Snowfall</th>
						<td>
							Converted from the native snowfall water equivalent, assuming 1 mm of water equals 0.7
							cm of snow.
						</td>
					</tr>
					<tr>
						<th scope="row">Surface pressure</th>
						<td>Calculated from mean sea-level pressure, 2 m temperature and terrain elevation.</td>
					</tr>
					<tr>
						<th scope="row">Apparent temperature</th>
						<td>
							Combines 2 m temperature, relative humidity, wind speed and shortwave radiation.
						</td>
					</tr>
					<tr>
						<th scope="row">Diffuse solar radiation</th>
						<td>
							Difference between the native shortwave (global) and native direct solar radiation. No
							radiation separation model is required.
						</td>
					</tr>
					<tr>
						<th scope="row">Direct normal irradiance DNI and global tilted irradiance GTI</th>
						<td>
							Calculated from direct and diffuse radiation using solar geometry and, for GTI, the
							selected panel tilt and azimuth.
						</td>
					</tr>
					<tr>
						<th scope="row">Reference evapotranspiration ET₀</th>
						<td>
							FAO-56 Penman-Monteith equation using temperature, humidity, wind speed and solar
							radiation.
						</td>
					</tr>
					<tr>
						<th scope="row">Vapour pressure deficit and wet bulb temperature</th>
						<td>Calculated from 2 m temperature, relative humidity and dew point.</td>
					</tr>
					<tr>
						<th scope="row">Terrestrial radiation and day-or-night flag</th>
						<td>Astronomical calculations for every grid cell and timestamp.</td>
					</tr>
					<tr>
						<th scope="row">Pressure-level wind speed and direction</th>
						<td>
							Calculated from the native U and V wind components (Central Europe domain only).
						</td>
					</tr>
					<tr>
						<th scope="row">Pressure-level dew point and cloud cover</th>
						<td>
							Calculated from pressure-level temperature and relative humidity (Central Europe
							domain only).
						</td>
					</tr>
				</tbody>
			</table>
		</div>
		<p class="text-muted-foreground mt-2">
			Unlike most regional weather models, ALADIN natively provides direct solar radiation and
			sunshine duration, so these are not estimated by Open-Meteo.
		</p>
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
				<strong>Pressure Level Data:</strong> Forecasts on pressure levels are only available for
				the Central Europe 2km domain on 17 levels (1000, 950, 925, 850, 800, 700, 600, 500, 450,
				400, 350, 300, 275, 250, 200, 150 and 100 hPa), e.g. <mark>temperature_850hPa</mark> or
				<mark>wind_speed_500hPa</mark>.
			</li>
			<li>
				<strong>Snow Depth:</strong> ALADIN provides the snow cover as water equivalent (<mark
					>snow_depth_water_equivalent</mark
				>). A snow depth in metres is not available.
			</li>
			<li>
				<strong>Forecast Length:</strong> ALADIN forecasts cover 3 days. For additional days, the
				individual domains return empty values, while <mark>CHMI Aladin Seamless</mark> continues with
				ECMWF.
			</li>
			<li>
				<strong>Precipitation Type:</strong> <mark>precipitation_type</mark> is the most frequent
				type of precipitation during the preceding hour, as published by CHMI. Intermittent codes
				are used if precipitation is present for less than 5/6 of the hour. In
				<mark>CHMI Aladin Seamless</mark>, hours after the end of the ALADIN forecast use the
				<a class="text-link underline" href="/en/docs/ecmwf-api">ECMWF</a> precipitation type, which is
				instantaneous, 3-hourly and has no intermittent codes. Values between the 3-hourly steps are interpolated
				and may not be valid codes.
			</li>
		</ul>
		<div class="-mx-6 mt-2 overflow-auto md:mt-4 md:ml-0 lg:mx-0">
			<table class="docs-table w-full">
				<caption>Precipitation type codes for CHMI ALADIN</caption>
				<thead>
					<tr>
						<th scope="col">Code</th>
						<th scope="col">Intermittent Code</th>
						<th scope="col">Description</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row">0</th>
						<td>-</td>
						<td>No precipitation</td>
					</tr>
					<tr>
						<th scope="row">1</th>
						<td>201</td>
						<td>Rain</td>
					</tr>
					<tr>
						<th scope="row">3</th>
						<td>-</td>
						<td>Freezing rain</td>
					</tr>
					<tr>
						<th scope="row">5</th>
						<td>205</td>
						<td>Dry snow</td>
					</tr>
					<tr>
						<th scope="row">6</th>
						<td>206</td>
						<td>Wet snow</td>
					</tr>
					<tr>
						<th scope="row">7</th>
						<td>207</td>
						<td>Mixed precipitation</td>
					</tr>
					<tr>
						<th scope="row">8</th>
						<td>-</td>
						<td>Ice pellets</td>
					</tr>
					<tr>
						<th scope="row">9</th>
						<td>-</td>
						<td>Graupel or small hail</td>
					</tr>
					<tr>
						<th scope="row">10</th>
						<td>-</td>
						<td>Hail</td>
					</tr>
					<tr>
						<th scope="row">11</th>
						<td>-</td>
						<td>Drizzle</td>
					</tr>
					<tr>
						<th scope="row">12</th>
						<td>-</td>
						<td>Freezing drizzle</td>
					</tr>
					<tr>
						<th scope="row">193</th>
						<td>213</td>
						<td>Wet snow with rain (sleet)</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
</div>
