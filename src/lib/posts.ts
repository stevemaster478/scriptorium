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

/** Minuti di lettura stimati (≈ 200 parole al minuto). */
export function readingTime(post: Post): number {
	const words = (post.body ?? '').replace(/<[^>]+>|[#>*_`[\]()-]/g, ' ').split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

export interface Topic {
	slug: string;
	label: string;
	count: number;
}

/** Argomenti (tag) con il numero di articoli, dal più usato. */
export function getTopics(posts: Post[]): Topic[] {
	const map = new Map<string, Topic>();
	for (const p of posts)
		for (const t of p.data.tags) {
			const slug = slugifyTag(t);
			const cur = map.get(slug) ?? { slug, label: t, count: 0 };
			cur.count++;
			map.set(slug, cur);
		}
	return [...map.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'it'));
}

/** Gli articoli di un percorso di lettura, nell'ordine indicato. */
export function seriesPosts(series: string, posts: Post[]): Post[] {
	return posts
		.filter((p) => p.data.series === series)
		.sort((a, b) => (a.data.seriesOrder ?? 99) - (b.data.seriesOrder ?? 99) || a.data.pubDate.valueOf() - b.data.pubDate.valueOf());
}

/** Articoli affini: stessi argomenti (peso 2) o stessa disciplina (peso 1). */
export function relatedPosts(post: Post, posts: Post[], n = 3): Post[] {
	const tags = new Set(post.data.tags.map(slugifyTag));
	return posts
		.filter((p) => p.id !== post.id)
		.map((p) => ({
			p,
			score:
				p.data.tags.filter((t) => tags.has(slugifyTag(t))).length * 2 + (p.data.category === post.data.category ? 1 : 0),
		}))
		.filter((x) => x.score > 0)
		.sort((a, b) => b.score - a.score || b.p.data.pubDate.valueOf() - a.p.data.pubDate.valueOf())
		.slice(0, n)
		.map((x) => x.p);
}
