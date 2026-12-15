import svg from '@poppanator/sveltekit-svg';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { execSync } from 'child_process';
import { type MdsvexOptions, mdsvex } from 'mdsvex';
import { createHighlighter } from 'shiki';
import { defineConfig } from 'vite';

// The version name MUST be deterministic: it is baked into both the
// prerendered HTML and the client bundle, and Vite evaluates this config more
// than once per build. A `Date.now()` fallback produces two different values,
// the `__sveltekit_*` globals stop matching, and hydration crashes on every
// page (breaking client-side routing and view transitions in production).
const buildVersion = () => {
	if (process.env.CF_PAGES_COMMIT_SHA) {
		return process.env.CF_PAGES_COMMIT_SHA;
	}

	try {
		return execSync('git rev-parse HEAD', { encoding: 'utf-8' }).trim();
	} catch {
		return 'dev';
	}
};

const themes = {
	dark: 'material-theme-darker',
	light: 'material-theme-lighter'
};

const highlighter = await createHighlighter({
	themes: Object.values(themes),
	langs: ['json', 'bash', 'python', 'typescript', 'swift', 'html']
});

const mdsvexOptions: MdsvexOptions = {
	extensions: ['.svx', '.md'],
	highlight: (code, { lang }) => highlighter.codeToHtml(code, { lang: lang || 'text', themes })
};

export default defineConfig({
	plugins: [
		tailwindcss(),
		mdsvex(mdsvexOptions),
		sveltekit({
			extensions: ['.svelte', '.svx', '.md'],
			preprocess: [vitePreprocess()],
			compilerOptions: { modernAst: true },
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				precompress: false,
				strict: true
			}),
			paths: { relative: false },
			version: {
				name: buildVersion(),
				pollInterval: 2 * 60 * 1000 /* 2 mins */
			},
			output: { bundleStrategy: 'split' }
		}),
		svg()
	]
});
