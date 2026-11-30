<script lang="ts">
	import { onMount } from 'svelte';
	import { SvelteDate } from 'svelte/reactivity';

	import InfoIcon from '@lucide/svelte/icons/info';

	import { urlHashStore } from '#lib/stores/url-hash-store.js';

	import { isAvailable, isDailyAvailable } from '#lib/utils/index.js';
	import { countPressureVariables, countVariables } from '#lib/utils/meteo.js';
	import { slide } from '#lib/utils/transitions.js';

	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Checkbox } from '#lib/components/ui/checkbox/index.js';
	import { Label } from '#lib/components/ui/label/index.js';

	import AccordionItem from '#lib/components/accordion/accordion-item.svelte';
	import ApiParameterTable from '#lib/components/docs/api-parameter-table.svelte';
	import { apiParameters } from '#lib/components/docs/api-parameters.svelte';
	import LicenceSelector from '#lib/components/licence/licence-selector.svelte';
	import LocationSelection from '#lib/components/location/location-selection.svelte';
	import PressureVariablesSelector from '#lib/components/pressure/pressure-variables-selector.svelte';
	import ResultsPreview from '#lib/components/response/results-preview.svelte';
	import AdditionalOptionsSelects from '#lib/components/select/additional-options-selects.svelte';
	import Settings from '#lib/components/settings/settings.svelte';
	import TimeSelector from '#lib/components/time/time-selector.svelte';
	import TiltAzimuthInputs from '#lib/components/variables/tilt-azimuth-inputs.svelte';
	import VariableCheckboxGroups from '#lib/components/variables/variable-checkbox-groups.svelte';
	import WmoCodesTable from '#lib/components/variables/wmo-codes-table.svelte';

	import {
		additionalVariables,
		daily,
		defaultParameters,
		hourly,
		levels,
		pressureVariables,
		solarVariables
	} from '../ensemble-options';
	import {
		forecastHoursOptions,
		gridCellSelectionOptions,
		pastHoursOptions,
		temporalResolutionOptions
	} from '../options';
	import { availableVariables, forecastDaysOptions, models, pastDaysOptions } from './options';

	const params = urlHashStore({
		latitude: [52.52],
		longitude: [13.41],
		...defaultParameters,
		hourly: ['temperature_2m'],
		models: ['dwd_icon_seamless_eps']
	});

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
				forecastHours?.value ||
				pastHours?.value ||
				temporalResolution?.value ||
				cellSelection?.value) &&
			!accordionValues.includes('additional-variables')
		) {
			accordionValues.push('additional-variables');
		}

		if (
			(countVariables(solarVariables, $params.hourly).active ||
				Number($params.tilt) > 0 ||
				Number($params.azimuth) > 0) &&
			!accordionValues.includes('solar-variables')
		) {
			accordionValues.push('solar-variables');
		}

		if (
			$params.hourly &&
			countPressureVariables(pressureVariables, levels, $params.hourly).active &&
			!accordionValues.includes('pressure-variables')
		) {
			accordionValues.push('pressure-variables');
		}
	});

	let beginDate = new Date('2023-04-01');

	let lastDate = new SvelteDate();
	lastDate.setDate(lastDate.getDate() + 35);

	let timezoneInvalid = $derived(
		$params.timezone == 'UTC' && ($params.daily ? $params.daily.length > 0 : false)
	);
</script>

<svelte:head>
	<title>Ensemble API | Open-Meteo.com</title>
	<link rel="canonical" href="https://open-meteo.com/en/docs/ensemble-api" />
	<meta
		name="description"
		content="Ensemble weather forecasts from ICON, GFS, ECMWF, GEM and more. Access individual ensemble members for probabilistic forecasting via a free JSON API."
	/>
</svelte:head>

<Alert.Root variant="info" class="mb-4">
	<InfoIcon />
	<Alert.Description>
		This API offers access to individual ensemble member forecasts from various weather models. You
		can retrieve up to three days of historical data. Additionally, we store <a
			href="/en/docs/ensemble-mean-api"
			title="Ensemble Mean API"
			class="text-link underline">ensemble means and spreads</a
		>
		with a longer retention period. For more information on ensemble models, see this
		<a
			class="text-link underline"
			href="https://openmeteo.substack.com/p/ensemble-weather-forecast-api"
			target="_blank">blog article</a
		>.
	</Alert.Description>
</Alert.Root>

<form method="get" action="https://ensemble-api.open-meteo.com/v1/ensemble">
	<!-- LOCATION -->
	<LocationSelection bind:params={$params} />

	<!-- TIME -->
	<TimeSelector
		bind:params={$params}
		{forecastDaysOptions}
		{pastDaysOptions}
		{beginDate}
		{lastDate}
	/>

	<!-- ENSEMBLE -->
	<div class="mt-6 md:mt-12">
		<a href="#ensemble_models">
			<h2 id="ensemble_models" class="text-2xl md:text-3xl">Ensemble Models</h2>
		</a>
		<VariableCheckboxGroups
			class="mt-2 grid grid-flow-row gap-x-2 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
			groups={models}
			bind:values={$params.models}
			idSuffix="models"
		/>
	</div>

	<!-- HOURLY -->
	<div class="mt-6 md:mt-12">
		<a href="#hourly_weather_variables"
			><h2 id="hourly_weather_variables" class="text-2xl md:text-3xl">
				Hourly Weather Variables
			</h2></a
		>
		<div
			class="mt-2 grid grid-flow-row gap-x-2 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
		>
			{#each hourly as group, i (i)}
				<div>
					{#each group as { value, label } (value)}
						<div class="group flex items-center" title={label}>
							<Checkbox
								id="{value}_hourly"
								class="bg-muted/50 border-border-dark cursor-pointer duration-100 group-hover:border-current"
								{value}
								checked={$params.hourly?.includes(value)}
								disabled={!isAvailable(value, $params.models, availableVariables)}
								aria-labelledby="{value}_label"
								onCheckedChange={() => {
									if ($params.hourly?.includes(value)) {
										$params.hourly = $params.hourly.filter((item: string) => {
											return item !== value;
										});
									} else if ($params.hourly) {
										$params.hourly.push(value);
										$params.hourly = $params.hourly;
									}
								}}
							/>
							<Label
								id="{value}_label"
								for="{value}_hourly"
								class="cursor-pointer truncate py-[0.1rem] pl-[0.42rem]">{label}</Label
							>
						</div>
					{/each}
				</div>
			{/each}
		</div>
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
				<div class="grid md:grid-cols-2">
					{#each additionalVariables as group, i (i)}
						<div>
							{#each group as { value, label } (value)}
								<div class="group flex items-center" title={label}>
									<Checkbox
										id="{value}_hourly"
										class="bg-muted/50 border-border-dark cursor-pointer duration-100 group-hover:border-current"
										{value}
										checked={$params.hourly?.includes(value)}
										disabled={!isAvailable(value, $params.models, availableVariables)}
										aria-labelledby="{value}_label"
										onCheckedChange={() => {
											if ($params.hourly?.includes(value)) {
												$params.hourly = $params.hourly.filter((item: string) => {
													return item !== value;
												});
											} else if ($params.hourly) {
												$params.hourly.push(value);
												$params.hourly = $params.hourly;
											}
										}}
									/>
									<Label
										id="{value}_label"
										for="{value}_hourly"
										class="cursor-pointer truncate py-[0.1rem] pl-[0.42rem]">{label}</Label
									>
								</div>
							{/each}
						</div>
					{/each}
				</div>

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
				<div class="grid md:grid-cols-2">
					{#each solarVariables as group, i (i)}
						<div>
							{#each group as { value, label } (value)}
								<div class="group flex items-center" title={label}>
									<Checkbox
										id="{value}_hourly"
										class="bg-muted/50 border-border-dark cursor-pointer duration-100 group-hover:border-current"
										{value}
										checked={$params.hourly?.includes(value)}
										disabled={!isAvailable(
											'shortwave_radiation',
											$params.models,
											availableVariables
										)}
										aria-labelledby="{value}_hourly_label"
										onCheckedChange={() => {
											if ($params.hourly?.includes(value)) {
												$params.hourly = $params.hourly.filter((item: string) => {
													return item !== value;
												});
											} else if ($params.hourly) {
												$params.hourly.push(value);
												$params.hourly = $params.hourly;
											}
										}}
									/>
									<Label
										id="{value}_hourly_label"
										for="{value}_hourly"
										class="cursor-pointer truncate py-[0.1rem] pl-[0.42rem]">{label}</Label
									>
								</div>
							{/each}
						</div>
					{/each}
				</div>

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
				<PressureVariablesSelector
					{pressureVariables}
					{levels}
					bind:values={$params.hourly}
					isDisabled={(value) => !isAvailable(value, $params.models, availableVariables)}
				/>
			</AccordionItem>
		</Accordion.Root>
	</div>

	<!-- DAILY -->
	<div class="mt-6 md:mt-12">
		<a href="#daily_weather_variables"
			><h2 id="daily_weather_variables" class="text-2xl md:text-3xl">Daily Weather Variables</h2></a
		>
		<div
			class="mt-2 grid grid-flow-row gap-x-2 gap-y-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
		>
			{#each daily as group, i (i)}
				<div>
					{#each group as { value, label } (value)}
						<div class="group flex items-center" title={label}>
							<Checkbox
								id="{value}_daily"
								class="bg-muted/50 border-border-dark cursor-pointer duration-100 group-hover:border-current"
								{value}
								checked={$params.daily?.includes(value)}
								aria-labelledby="{value}_daily_label"
								disabled={!isDailyAvailable(value, $params.models, availableVariables)}
								onCheckedChange={() => {
									if ($params.daily?.includes(value)) {
										$params.daily = $params.daily.filter((item: string) => {
											return item !== value;
										});
									} else if ($params.daily) {
										$params.daily.push(value);
										$params.daily = $params.daily;
									}
								}}
							/>
							<Label
								id="{value}_daily_label"
								for="{value}_daily"
								class="cursor-pointer truncate py-[0.1rem] pl-[0.42rem]">{label}</Label
							>
						</div>
					{/each}
				</div>
			{/each}
		</div>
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
	<div class="mt-3 md:mt-6"><LicenceSelector requires_professional_plan={true} /></div>
</form>

<!-- RESULT -->
<div class="mt-6 md:mt-12">
	<ResultsPreview
		{params}
		{defaultParameters}
		type="ensemble"
		action="ensemble"
		sdk_type="ensemble_api"
	/>
</div>

<!-- DATA SOURCES -->
<div class="mt-6 md:mt-12">
	<a href="#data_sources"><h2 id="data_sources" class="text-2xl md:text-3xl">Data Sources</h2></a>
	<div class="mt-2 md:mt-4">
		<p>
			Ensemble models are a type of weather forecasting technique that use multiple members or
			versions of a model to produce a range of possible outcomes for a given forecast. Each member
			is initialized with slightly different initial conditions and/or model parameters to account
			for uncertainties and variations in the atmosphere, resulting in a set of perturbed forecasts.
		</p>
		<p>
			By combining the perturbed forecasts, the ensemble model generates a probability distribution
			of possible outcomes, indicating not only the most likely forecast but also the range of
			possible outcomes and their likelihoods. This probabilistic approach provides more
			comprehensive and accurate forecast guidance, especially for high-impact weather events where
			uncertainties are high.
		</p>
		<p>
			Different national weather services calculate ensemble models, each with varying resolutions
			of weather variables and forecast time-range. For instance, the German weather service DWD's
			ICON model provides exceptionally high resolution for Europe but only forecasts up to 7 days.
			Meanwhile, the GFS model can forecast up to 35 days, albeit at a lower resolution of 50 km.
			The appropriate ensemble model to use would depend on the forecast horizon and region of
			interest.
		</p>
		<p class="mt-2">
			Since 6 October 2026, ICON ensembles use native grids with no changes required to existing
			model names.
		</p>
		<p>
			Native, full-resolution ECMWF IFS (O1280 grid) and AIFS (N320 grid) ensemble models are
			available for Europe, preserving original model output and offering 1-hourly timesteps for
			IFS. Retrieved via ECMWF pre-scheduled delivery, this data arrives significantly earlier than
			the standard 0.25° open-data distribution, though IFS ensembles are limited to 0z and 6z runs
			with a smaller set of variables.
		</p>
		<div class="-mx-6 overflow-auto md:ml-0 lg:mx-0">
			<table class="docs-table w-full min-w-300">
				<caption
					>You can find the update timings in the <a
						class="text-link underline"
						href="/en/docs/model-updates">model updates documentation</a
					>. To ensure ease of use, all data is interpolated to a 1-hourly time-step resolution. As
					the forecast horizon extends further into the future, some ensemble models may reduce the
					time resolution to 6-hourly intervals.</caption
				>
				<thead>
					<tr>
						<th scope="col">National Weather Service</th>
						<th scope="col">Weather Model</th>
						<th scope="col">Region</th>
						<th scope="col">Resolution</th>
						<th scope="col">Members</th>
						<th scope="col">Forecast Length</th>
						<th scope="col">Update frequency</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row" rowspan="3">Deutscher Wetterdienst (DWD)</th>
						<td>ICON-D2-EPS</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/de.svg"
										alt="Germany"
										title="Germany"
									/>
									<img
										height="26"
										width="26"
										src="/images/country-flags/ch.svg"
										alt="Switzerland"
										title="Switzerland"
									/>
									<img
										height="26"
										width="26"
										src="/images/country-flags/at.svg"
										alt="Austria"
										title="Austria"
									/>
								</div>
								Central Europe
							</div>
						</td>
						<td>2 km, hourly</td>
						<td>20</td>
						<td>2 days</td>
						<td>Every 3 hours</td>
					</tr>
					<tr>
						<td class="pl-2">ICON-EU-EPS</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/european_union.svg"
										alt="European Union"
										title="European Union"
									/>
								</div>
								Europe
							</div>
						</td>
						<td>~6.5 km, hourly</td>
						<td>40</td>
						<td>5 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<td class="pl-2">ICON-EPS</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>~13 km, hourly</td>
						<td>40</td>
						<td>7.5 days</td>
						<td>Every 12 hours</td>
					</tr>
					<tr>
						<th scope="row" rowspan="4">NOAA</th>
						<td>GFS Ensemble 0.25°</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>0.25° (~25km), 3-hourly</td>
						<td>31</td>
						<td>10 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<td class="pl-2">GFS Ensemble 0.5°</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>50 km, 3-hourly</td>
						<td>31</td>
						<td>35 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<td class="pl-2">AIGFS 0.25°</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>0.25° (~25km), 6-hourly</td>
						<td>31</td>
						<td>16 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<td class="pl-2">RRFS CONUS</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/us.svg"
										alt="United States"
										title="United States"
									/>
									<img
										height="26"
										width="26"
										src="/images/country-flags/ca.svg"
										alt="Canada"
										title="Canada"
									/>
								</div>
								CONUS
							</div>
						</td>
						<td>3 km, hourly</td>
						<td>5</td>
						<td>2.5 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<th scope="row" rowspan="4">ECMWF</th>
						<td>IFS 0.25°</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>0.25° (~25km), 3-hourly</td>
						<td>51</td>
						<td>15 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<td class="pl-2">AIFS 0.25°</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>0.25° (~25km), 6-hourly</td>
						<td>51</td>
						<td>15 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<td>IFS Europe (native O1280)</td>
						<td
							><div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/european_union.svg"
										alt="European Union"
										title="European Union"
									/>
								</div>
								Europe
							</div></td
						>
						<td
							>9-km, 1-hourly, <small class="text-muted-foreground"
								>3-hourly after 90 hours, 6-hourly after 144 hours</small
							></td
						>
						<td>51</td>
						<td>15 days</td>
						<td>Only 0z and 6z run</td>
					</tr>
					<tr>
						<td>AIFS Europe (native N320)</td>
						<td
							><div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/european_union.svg"
										alt="European Union"
										title="European Union"
									/>
								</div>
								Europe
							</div></td
						>
						<td>31 km, 6-hourly</td>
						<td>51</td>
						<td>15 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<th scope="row">Canadian Weather Service</th>
						<td>GEM</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>0.25° (~25km), 3-hourly</td>
						<td>21</td>
						<td>16 days (39 days every Mo+Thu)</td>
						<td>Every 12 hours</td>
					</tr>
					<tr class="opacity-50">
						<th scope="row">Australian Bureau of Meteorology (BOM)</th>
						<td>ACCESS-GE</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>40 km, 3-hourly</td>
						<td>18</td>
						<td>10 days</td>
						<td>
							Every 6 hours
							<div class="text-muted-foreground text-xs">no updates since 2025-06-26</div>
						</td>
					</tr>
					<tr>
						<th scope="row" rowspan="2">UK Met Office</th>
						<td>MOGREPS-UK</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/gb.svg"
										alt="United Kingdom"
										title="United Kingdom"
									/>
								</div>
								UK
							</div>
						</td>
						<td>2 km, 1-hourly</td>
						<td>3</td>
						<td>5 days</td>
						<td>Every hour</td>
					</tr>
					<tr>
						<td class="pl-2">MOGREPS-G</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>20 km, 1-hourly</td>
						<td>18</td>
						<td>8 days</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<th scope="row" rowspan="2">MeteoSwiss</th>
						<td>ICON CH1</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/ch.svg"
										alt="Switzerland"
										title="Switzerland"
									/>
								</div>
								Central Europe
							</div>
						</td>
						<td>1 km, 1-hourly</td>
						<td>11</td>
						<td>33 hours</td>
						<td>Every 3 hours</td>
					</tr>
					<tr>
						<td class="pl-2">ICON CH2</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<img
										height="26"
										width="26"
										src="/images/country-flags/ch.svg"
										alt="Switzerland"
										title="Switzerland"
									/>
								</div>
								Central Europe
							</div>
						</td>
						<td>2 km, 1-hourly</td>
						<td>21</td>
						<td>12 hours</td>
						<td>Every 6 hours</td>
					</tr>
					<tr>
						<th>Google</th>
						<td>WeatherNext 2</td>
						<td>
							<div class="flex items-center gap-2">
								<div class="flex w-[94px] shrink-0 items-center gap-2">
									<div class="flex h-[26px] w-[26px] items-center justify-center text-[23px]">
										🌍
									</div>
								</div>
								Global
							</div>
						</td>
						<td>0.25° (~25km), 6-hourly</td>
						<td>64</td>
						<td>15 days</td>
						<td>Every 12 hours</td>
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
			The API endpoint <mark>/v1/ensemble</mark> accepts a geographical coordinate, a list of weather
			variables and responds with a JSON hourly weather forecast for 7 days for each ensemble member.
			Time always starts at 0:00 today. All URL parameters are listed below:
		</p>
		<ApiParameterTable
			parameters={[
				apiParameters.coordinates,
				{
					...apiParameters.models,
					required: true,
					defaultValue: '',
					description: 'Select one or more ensemble weather models as comma-separated list'
				},
				apiParameters.elevation,
				apiParameters.hourly,
				apiParameters.temperature_unit,
				apiParameters.wind_speed_unit,
				apiParameters.precipitation_unit,
				apiParameters.timeformat,
				apiParameters.timezone,
				apiParameters.past_days,
				{
					...apiParameters.forecast_days,
					format: 'Integer (0-35)',
					description:
						'Per default, only 7 days are returned. Up to 35 days of forecast are possible.'
				},
				apiParameters.forecast_hours_minutely_15,
				apiParameters.start_date,
				apiParameters.start_hour_minutely_15,
				apiParameters.cell_selection,
				apiParameters.apikey
			]}
		/>
	</div>
	<p class="text-muted-foreground mt-2">
		Additional optional URL parameters will be added. For API stability, no required parameters will
		be added in the future!
	</p>
</div>

<!-- API DOCS - HOURLY -->
<div class="mt-6 md:mt-12">
	<a href="#hourly_parameter_definition"
		><h3 id="hourly_parameter_definition" class="text-xl md:text-2xl">
			Hourly Parameter Definition
		</h3></a
	>
	<div class="mt-2 md:mt-4">
		<p>
			The parameter <mark>&hourly=</mark> accepts the following values. Most weather variables are given
			as an instantaneous value for the indicated hour. Some variables like precipitation are calculated
			from the preceding hour as an average or sum.
		</p>
		<div class="-mx-6 overflow-auto md:ml-0 lg:mx-0">
			<table class="docs-table w-full min-w-300">
				<thead>
					<tr>
						<th scope="col">Variable</th>
						<th scope="col">Valid time</th>
						<th scope="col">Unit</th>
						<th scope="col">Description</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row">temperature_2m</th>
						<td>Instant</td>
						<td>°C (°F)</td>
						<td>Air temperature at 2 meters above ground</td>
					</tr>
					<tr>
						<th scope="row">relative_humidity_2m</th>
						<td>Instant</td>
						<td>%</td>
						<td>Relative humidity at 2 meters above ground</td>
					</tr>
					<tr>
						<th scope="row">dew_point_2m</th>
						<td>Instant</td>
						<td>°C (°F)</td>
						<td>Dew point temperature at 2 meters above ground</td>
					</tr>
					<tr>
						<th scope="row">apparent_temperature</th>
						<td>Instant</td>
						<td>°C (°F)</td>
						<td
							>Apparent temperature is the perceived feels-like temperature combining wind chill
							factor, relative humidity and solar radiation</td
						>
					</tr>
					<tr>
						<th scope="row">pressure_msl<br />surface_pressure</th>
						<td>Instant</td>
						<td>hPa</td>
						<td
							>Atmospheric air pressure reduced to mean sea level (msl) or pressure at surface.
							Typically pressure on mean sea level is used in meteorology. Surface pressure gets
							lower with increasing elevation.</td
						>
					</tr>
					<tr>
						<th scope="row">cloud_cover</th>
						<td>Instant</td>
						<td>%</td>
						<td>Total cloud cover as an area fraction</td>
					</tr>
					<tr>
						<th scope="row"
							>wind_speed_10m<br />wind_speed_80m<br />wind_speed_100m<br /><br
							/>wind_speed_120m</th
						>
						<td>Instant</td>
						<td>km/h (mph, m/s, knots)</td>
						<td
							>Wind speed at 10, 80, 100 or 120 meters above ground. Wind speed on 10 meters is the
							standard level.</td
						>
					</tr>
					<tr>
						<th scope="row"
							>wind_direction_10m<br />wind_direction_80m<br />wind_direction_100m<br
							/>wind_direction_120m</th
						>
						<td>Instant</td>
						<td>°</td>
						<td>Wind direction at 10, 80, 100 or 120 meters above ground</td>
					</tr>
					<tr>
						<th scope="row">wind_gusts_10m</th>
						<td>Preceding hour max</td>
						<td>km/h (mph, m/s, knots)</td>
						<td>Gusts at 10 meters above ground as a maximum of the preceding hour</td>
					</tr>
					<tr>
						<th scope="row">shortwave_radiation</th>
						<td>Preceding hour mean</td>
						<td>W/m²</td>
						<td
							>Shortwave solar radiation as average of the preceding hour. This is equal to the
							total global horizontal irradiation
						</td>
					</tr>
					<tr>
						<th scope="row">direct_radiation<br />direct_normal_irradiance</th>
						<td>Preceding hour mean</td>
						<td>W/m²</td>
						<td
							>Direct solar radiation as average of the preceding hour on the horizontal plane and
							the normal plane (perpendicular to the sun). HRRR offers direct radiation directly. In
							GFS it is approximated based on <a
								href="https://www.ise.fraunhofer.de/content/dam/ise/de/documents/publications/conference-paper/36-eupvsec-2019/Guzman_5CV31.pdf"
								target="_blank">Razo, Müller Witwer</a
							></td
						>
					</tr>
					<tr>
						<th scope="row">diffuse_radiation</th>
						<td>Preceding hour mean</td>
						<td>W/m²</td>
						<td
							>Diffuse solar radiation as average of the preceding hour. HRRR offers diffuse
							radiation directly. In GFS it is approximated based on <a
								href="https://www.ise.fraunhofer.de/content/dam/ise/de/documents/publications/conference-paper/36-eupvsec-2019/Guzman_5CV31.pdf"
								target="_blank">Razo, Müller Witwer</a
							></td
						>
					</tr>
					<tr>
						<th scope="row">global_tilted_irradiance</th>
						<td>Preceding hour mean</td>
						<td>W/m²</td>
						<td
							>Total radiation received on a tilted pane as average of the preceding hour. The
							calculation is assuming a fixed albedo of 20% and in isotropic sky. Please specify
							tilt and azimuth parameter. Tilt ranges from 0° to 90° and is typically around 45°.
							Azimuth should be close to 0° (0° south, -90° east, 90° west, ±180 north). If azimuth
							is set to "nan", the calculation assumes a vertical tracker (east-west). If tilt is
							set to "nan", it is assumed that the panel has a horizontal tracker (up-down). If both
							are set to "nan", a bi-axial tracker is assumed.</td
						>
					</tr>
					<tr>
						<th scope="row">sunshine_duration</th>
						<td>Preceding hour sum</td>
						<td>Seconds</td>
						<td
							>Number of seconds of sunshine of the preceding hour per hour calculated by direct
							normalized irradiance exceeding 120 W/m², following the WMO definition.</td
						>
					</tr>
					<tr>
						<th scope="row">vapour_pressure_deficit</th>
						<td>Instant</td>
						<td>kPa</td>
						<td
							>Vapor Pressure Deficit (VPD) in kilopascal (kPa). For high VPD (&gt;1.6), water
							transpiration of plants increases. For low VPD (&lt;0.4), transpiration decreases</td
						>
					</tr>
					<tr>
						<th scope="row">evapotranspiration</th>
						<td>Preceding hour sum</td>
						<td>mm (inch)</td>
						<td
							>Evapotranspiration from land surface and plants that weather models assumes for this
							location. Available soil water is considered. 1 mm evapotranspiration per hour equals
							1 liter of water per square meter.</td
						>
					</tr>
					<tr>
						<th scope="row">et0_fao_evapotranspiration</th>
						<td>Preceding hour sum</td>
						<td>mm (inch)</td>
						<td
							>ET₀ Reference Evapotranspiration of a well watered grass field. Based on <a
								href="https://www.fao.org/3/x0490e/x0490e04.htm"
								target="_blank">FAO-56 Penman-Monteith equations</a
							> ET₀ is calculated from temperature, wind speed, humidity and solar radiation. Unlimited
							soil water is assumed. ET₀ is commonly used to estimate the required irrigation for plants.</td
						>
					</tr>
					<tr>
						<th scope="row">weather_code</th>
						<td>Instant for clouds and fog, preceding time step for precipitation</td>
						<td>WMO code</td>
						<td
							>Weather condition as a numeric code. Follow WMO weather interpretation codes. See
							table below for details. Weather code is calculated from cloud cover analysis,
							precipitation, snowfall, cape, lifted index and gusts.</td
						>
					</tr>
					<tr>
						<th scope="row">precipitation</th>
						<td>Preceding hour sum</td>
						<td>mm (inch)</td>
						<td>Total precipitation (rain, showers, snow) sum of the preceding hour</td>
					</tr>
					<tr>
						<th scope="row">snowfall</th>
						<td>Preceding hour sum</td>
						<td>cm (inch)</td>
						<td
							>Snowfall amount of the preceding hour in centimeters. For the water equivalent in
							millimeter, divide by 7. E.g. 7 cm snow = 10 mm precipitation water equivalent</td
						>
					</tr>
					<tr>
						<th scope="row">rain</th>
						<td>Preceding hour sum</td>
						<td>mm (inch)</td>
						<td>Liquid precipitation of the preceding hour in millimeter</td>
					</tr>
					<tr>
						<th scope="row">weather_code</th>
						<td>Instant for clouds and fog, preceding time step for precipitation</td>
						<td>WMO code</td>
						<td
							>Weather condition as a numeric code. Follow WMO weather interpretation codes. See
							table below for details.</td
						>
					</tr>
					<tr>
						<th scope="row">snow_depth</th>
						<td>Instant</td>
						<td>meters</td>
						<td>Snow depth on the ground</td>
					</tr>
					<tr>
						<th scope="row">freezing_level_height</th>
						<td>Instant</td>
						<td>meters</td>
						<td>Altitude above sea level of the 0°C level</td>
					</tr>
					<tr>
						<th scope="row">visibility</th>
						<td>Instant</td>
						<td>meters</td>
						<td>Viewing distance in meters. Influenced by low clouds, humidity and aerosols.</td>
					</tr>
					<tr>
						<th scope="row">cape</th>
						<td>Instant</td>
						<td>J/kg</td>
						<td
							>Convective available potential energy. See <a
								href="https://en.wikipedia.org/wiki/Convective_available_potential_energy"
								target="_blank">Wikipedia</a
							>.</td
						>
					</tr>
					<tr>
						<th scope="row"> surface_temperature </th>
						<td>Instant</td>
						<td>°C (°F)</td>
						<td>Temperature of the top soil level</td>
					</tr>
					<tr>
						<th scope="row">
							soil_temperature_0_to_10cm<br />soil_temperature_10_to_40cm<br
							/>soil_temperature_40_to_100cm<br />soil_temperature_100_to_200cm
						</th>
						<td>Instant</td>
						<td>°C (°F)</td>
						<td
							>Temperature in the soil as an average on 0-10, 10-40, 40-100 and 100-200 cm depths.</td
						>
					</tr>
					<tr>
						<th scope="row">
							soil_moisture_0_to_10cm<br />soil_moisture_10_to_40cm<br
							/>soil_moisture_40_to_100cm<br />soil_moisture_100_to_200cm
						</th>
						<td>Instant</td>
						<td>m³/m³</td>
						<td
							>Average soil water content as volumetric mixing ratio at 0-10, 10-40, 40-100 and
							100-200 cm depths.</td
						>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- API DOCS - DAILY -->
<div class="mt-6 md:mt-12">
	<a href="#daily_parameter_definition"
		><h3 id="daily_parameter_definition" class="text-xl md:text-2xl">
			Daily Parameter Definition
		</h3></a
	>
	<div class="mt-2 md:mt-4">
		<p>
			Aggregations are a simple 24 hour aggregation from hourly values. The parameter <mark
				>&daily=</mark
			> accepts the following values:
		</p>
		<div class="-mx-6 overflow-auto md:ml-0 lg:mx-0">
			<table class="docs-table w-full min-w-250">
				<thead>
					<tr>
						<th scope="col">Variable</th>
						<th scope="col">Unit</th>
						<th scope="col">Description</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<th scope="row"
							>temperature_2m_max<br /><span class="additional">temperature_2m_mean</span><br
							/>temperature_2m_min</th
						>
						<td>°C (°F)</td>
						<td>Maximum, mean and minimum daily air temperature at 2 meters above ground</td>
					</tr>
					<tr>
						<th scope="row"
							>apparent_temperature_max<br />apparent_temperature_mean<br
							/>apparent_temperature_min</th
						>
						<td>°C (°F)</td>
						<td>Maximum, mean and minimum daily apparent temperature</td>
					</tr>
					<tr>
						<th scope="row">cloud_cover_max<br />cloud_cover_mean<br />cloud_cover_min</th>
						<td>%</td>
						<td>Maximum, mean and minimum cloud cover as an area fraction</td>
					</tr>
					<tr>
						<th scope="row"
							>relative_humidity_2m_max<br />relative_humidity_2m_mean<br
							/>relative_humidity_2m_min</th
						>
						<td>%</td>
						<td>Maximum, mean and minimum relative humidity at 2 meters above ground</td>
					</tr>
					<tr>
						<th scope="row">rain_sum</th>
						<td>mm</td>
						<td>Sum of daily rain</td>
					</tr>
					<tr>
						<th scope="row">snowfall_sum</th>
						<td>cm</td>
						<td>Sum of daily snowfall</td>
					</tr>
					<tr>
						<th scope="row">precipitation_sum</th>
						<td>mm</td>
						<td>Sum of daily precipitation (including rain, showers and snowfall)</td>
					</tr>
					<tr>
						<th scope="row">precipitation_hours</th>
						<td>hours</td>
						<td>The number of hours with rain</td>
					</tr>
					<tr>
						<th scope="row"
							>pressure_msl_max<br />pressure_msl_mean<br />pressure_msl_min<br
							/>surface_pressure_max<br />surface_pressure_mean<br />surface_pressure_min</th
						>
						<td>hPa</td>
						<td
							>Atmospheric air pressure reduced to mean sea level (msl) or pressure at surface.
							Typically pressure on mean sea level is used in meteorology. Surface pressure gets
							lower with increasing elevation.</td
						>
					</tr>
					<tr>
						<th scope="row"
							>wind_speed_10m_max<br />wind_speed_10m_mean<br />wind_speed_10m_min<br
							/>wind_gusts_10m_max<br />wind_gusts_10m_mean<br />wind_gusts_10m_min</th
						>
						<td>km/h (mph, m/s, knots)</td>
						<td>Maximum, mean and minimum wind speed and gusts on a day</td>
					</tr>
					<tr>
						<th scope="row">wind_direction_10m_dominant<br />wind_direction_100m_dominant</th>
						<td>°</td>
						<td>Dominant wind direction</td>
					</tr>
					<tr>
						<th scope="row">dew_point_2m_max<br />dew_point_2m_mean<br />dew_point_2m_min</th>
						<td>°C (°F)</td>
						<td>Dew point temperature at 2 meters above ground</td>
					</tr>
					<tr>
						<th scope="row">shortwave_radiation_sum</th>
						<td>MJ/m²</td>
						<td>The sum of solar radiation on a given day in Megajoules</td>
					</tr>
					<tr>
						<th scope="row">cape_max<br />cape_mean<br /> cape_min</th>
						<td>J/kg</td>
						<td
							>Convective available potential energy. See <a
								href="https://en.wikipedia.org/wiki/Convective_available_potential_energy"
								target="_blank">Wikipedia</a
							>.</td
						>
					</tr>
					<tr>
						<th scope="row">et0_fao_evapotranspiration</th>
						<td>mm</td>
						<td>Daily sum of ET₀ Reference Evapotranspiration of a well watered grass field</td>
					</tr>
				</tbody>
			</table>
		</div>
	</div>
</div>

<!-- WEATHER VARIABLES -->
<div class="mt-6 md:mt-12">
	<a href="#weather_variable_documentation"
		><h2 id="weather_variable_documentation" class="text-2xl md:text-3xl">
			Weather variable documentation
		</h2></a
	>
	<WmoCodesTable />
</div>
