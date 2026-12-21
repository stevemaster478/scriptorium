import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIES } from './consts';

const categoryKeys = Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...(keyof typeof CATEGORIES)[]];

const blog = defineCollection({
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		// Titolo arabo facoltativo, mostrato sopra il titolo.
		titleAr: z.string().optional(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		category: z.enum(categoryKeys).default('varie'),
		tags: z.array(z.string()).default([]),
		// Percorso di un file in public/, es. /media/copertina.jpg
		heroImage: z.string().optional(),
		draft: z.boolean().default(false),
		// Allegati di qualsiasi tipo: immagini, video, audio, PDF, documenti, archivi…
		attachments: z
			.array(
				z.object({
					file: z.string(),
					title: z.string().optional(),
					description: z.string().optional(),
				}),
			)
			.default([]),
	}),
});

export const collections = { blog };
