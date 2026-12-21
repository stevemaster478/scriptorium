import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Tutti i post pubblicati (le bozze sono visibili solo in sviluppo), dal più recente. */
export async function getPosts(): Promise<Post[]> {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function slugifyTag(tag: string): string {
	return tag
		.normalize('NFD')
		.replace(/[\u0300-\u036f\u02be\u02bf]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
		.replace(/^-|-$/g, '');
}
