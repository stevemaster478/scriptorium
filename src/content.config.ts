import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES, RESOURCE_KINDS, SERIES } from './consts';
import { entryId } from './lib/slug.mjs';

const categoryKeys = Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...(keyof typeof CATEGORIES)[]];
const seriesKeys = Object.keys(SERIES) as [keyof typeof SERIES, ...(keyof typeof SERIES)[]];
const resourceKeys = Object.keys(RESOURCE_KINDS) as [keyof typeof RESOURCE_KINDS, ...(keyof typeof RESOURCE_KINDS)[]];

// Indirizzi leggibili: «Cos'è l'Islām.md» → /…/cos-e-l-islam/ (uguali per i link [[…]] di Obsidian).
const generateId = ({ entry, data }: { entry: string; data: Record<string, unknown> }) =>
	typeof data.slug === 'string' && data.slug ? data.slug : entryId(entry);

// Obsidian può salvare i tag come elenco o come testo separato da virgole.
const tags = z.preprocess(
	(v) => (typeof v === 'string' ? v.split(',') : (v ?? [])),
	z.array(z.coerce.string().transform((s) => s.trim().replace(/^#/, ''))).transform((a) => a.filter(Boolean)),
);

// Icona in stile Notion: una emoji (o un breve simbolo) facoltativa.
const emoji = z.string().max(16).optional();

const attachments = z
	.array(
		z.object({
			file: z.string(),
			title: z.string().optional(),
			description: z.string().optional(),
		}),
	)
	.default([]);

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}', generateId }),
	schema: z.object({
		title: z.string(),
		// Titolo arabo facoltativo, mostrato sopra il titolo.
		titleAr: z.string().optional(),
		description: z.string().default(''),
		emoji,
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		category: z.enum(categoryKeys).default('varie'),
		tags,
		// Autore e traduttore del testo trasmesso (se diversi dal titolare del sito).
		author: z.string().optional(),
		translator: z.string().optional(),
		source: z.string().optional(),
		// Indirizzo del testo originale (sito di un ʿālim o di un ṭālib al-ʿilm, PDF…).
		sourceUrl: z.url().optional(),
		// Chi ha rivisto la trasmissione (es. un ṭālib al-ʿilm) e quando.
		reviewedBy: z.string().optional(),
		reviewedDate: z.coerce.date().optional(),
		// Percorso di lettura e posizione nel percorso.
		series: z.enum(seriesKeys).optional(),
		seriesOrder: z.number().optional(),
		// Percorso di un file in public/, es. /media/copertina.jpg
		heroImage: z.string().optional(),
		draft: z.boolean().default(false),
		// Allegati di qualsiasi tipo: immagini, video, audio, PDF, documenti, archivi…
		attachments,
	}),
});

// Appunti scritti in Obsidian: basta il testo, tutti i campi sono facoltativi.
const appunti = defineCollection({
	loader: glob({ base: './src/content/appunti', pattern: '**/*.md', generateId }),
	schema: z.object({
		title: z.string().optional(),
		description: z.string().optional(),
		emoji,
		date: z.coerce.date().optional(),
		updated: z.coerce.date().optional(),
		category: z.enum(categoryKeys).optional(),
		tags,
		source: z.string().optional(),
		draft: z.boolean().default(false),
		attachments,
	}),
});

// Siti e strumenti consigliati.
const risorse = defineCollection({
	loader: glob({ base: './src/content/risorse', pattern: '**/*.{yml,yaml,json}', generateId }),
	schema: z.object({
		name: z.string(),
		nameAr: z.string().optional(),
		url: z.url(),
		description: z.string().default(''),
		emoji,
		kind: z.enum(resourceKeys).default('siti'),
		language: z.string().optional(),
		order: z.number().default(100),
	}),
});

// Testi e documenti da scaricare.
const biblioteca = defineCollection({
	loader: glob({ base: './src/content/biblioteca', pattern: '**/*.{yml,yaml,json}', generateId }),
	schema: z.object({
		title: z.string(),
		titleAr: z.string().optional(),
		file: z.string(),
		author: z.string().optional(),
		translator: z.string().optional(),
		description: z.string().default(''),
		emoji,
		category: z.enum(categoryKeys).default('varie'),
		// Articolo del sito che presenta lo stesso testo (id), facoltativo.
		post: z.string().optional(),
		date: z.coerce.date().optional(),
	}),
});

// Domande dei visitatori, pubblicate dall'amministratore con la risposta trasmessa.
const domande = defineCollection({
	loader: glob({ base: './src/content/domande', pattern: '**/*.md', generateId }),
	schema: z.object({
		question: z.string(),
		// Firma scelta da chi ha posto la domanda (mai il nome reale). Vuota = anonimo.
		signature: z.string().optional(),
		signatureAr: z.string().optional(),
		signatureScript: z.enum(['din', 'ar']).default('din'),
		category: z.enum(categoryKeys).default('varie'),
		asked: z.coerce.date(),
		answered: z.coerce.date().optional(),
		// Chi ha risposto / da dove è tratta la risposta (studioso, ṭālib al-ʿilm, fatwā pubblicata…).
		answeredBy: z.string().optional(),
		source: z.string().optional(),
		draft: z.boolean().default(false),
	}),
});

export const collections = { blog, appunti, risorse, biblioteca, domande };
