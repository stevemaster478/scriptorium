// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// Indirizzo pubblico del sito. Su GitHub Pages (repository di progetto) è
// https://<utente>.github.io/<repository>. Il workflow di deploy li imposta
// automaticamente; i valori qui sotto valgono per build locali.
const SITE = process.env.SITE_URL ?? 'https://stevemaster478.github.io';
const BASE = process.env.BASE_PATH ?? '/scriptorium';

// https://astro.build/config
export default defineConfig({
	site: SITE,
	base: BASE || '/',
	trailingSlash: 'ignore',
	// Navigazione istantanea: le pagine vengono precaricate (e, sui browser che lo
	// supportano, pre-renderizzate) quando il link entra nello schermo o al passaggio del mouse.
	prefetch: {
		prefetchAll: true,
		defaultStrategy: 'viewport',
	},
	experimental: {
		clientPrerender: true,
	},
	integrations: [
		mdx(),
		sitemap({
			filter: (page) => !page.includes('/admin'),
		}),
	],
	markdown: {
		// Shiki usa stili inline, incompatibili con la CSP: si usa Prism.
		syntaxHighlight: 'prism',
	},
	// I font vengono scaricati in fase di build e serviti dal sito stesso:
	// nessuna connessione a Google Fonts o ad altri terzi (GDPR).
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: 'Amiri',
			cssVariable: '--font-amiri',
			weights: ['400', '700'],
			styles: ['normal'],
			subsets: ['arabic', 'latin', 'latin-ext'],
			fallbacks: ['serif'],
		},
		{
			provider: fontProviders.fontsource(),
			name: 'Noto Serif',
			cssVariable: '--font-noto-serif',
			weights: ['400', '700'],
			styles: ['normal', 'italic'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['serif'],
		},
	],
	security: {
		// Content Security Policy in un <meta> (GitHub Pages non permette
		// header HTTP personalizzati). Script e stili sono autorizzati via hash.
		csp: {
			directives: [
				"default-src 'self'",
				"img-src 'self' data:",
				"media-src 'self'",
				"font-src 'self'",
				"frame-src 'self'",
				"object-src 'none'",
				"base-uri 'self'",
				"form-action 'none'",
				'upgrade-insecure-requests',
			],
		},
	},
});
