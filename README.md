# Open-Meteo.com Website

[![codecov](https://codecov.io/gh/open-meteo/open-meteo-website/graph/badge.svg?token=ONBCGBA8PU)](https://codecov.io/gh/open-meteo/open-meteo-website)
[![Tests & Build](https://github.com/open-meteo/open-meteo-website/actions/workflows/build.yml/badge.svg)](https://github.com/open-meteo/open-meteo-website/actions/workflows/build.yml)
[![GitHub licence](https://img.shields.io/github/license/open-meteo/open-meteo-website)](https://github.com/open-meteo/open-meteo-website/blob/main/LICENSE)

This repository contains the [open-meteo.com](https://open-meteo.com/) website. The weather API code can be found in [this](https://github.com/open-meteo/open-meteo) repository.

The website is build using SvelteKit, Shadcn and Highcharts. It can be run locally using `npm`. The build it produces is entirely static and hosted on a CDN afterwards.

## Developing

Once you've cloned the project and installed dependencies with `npm install` (or `pnpm` or `yarn`), start a development server:

```bash
npm run dev
```

## Building

To create a production version of your app:

```bash
npm run build
```

You can preview the production build with `npm run preview`. Cloudflare builds and deploys the production version automatically, as Workers static assets configured in `wrangler.jsonc`.

## Contributing

Contributions are always welcome! Please create an issue ticket to discuss larger changes.

## Licence

Open-Meteo is open-source under the GNU Affero General Public Licence Version 3 (AGPLv3) or any later version. You can [find the licence here](LICENSE). Exceptions are third party source-code with individual licensing in each file.
