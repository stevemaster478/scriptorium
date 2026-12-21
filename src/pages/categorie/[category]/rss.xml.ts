import type { APIContext } from 'astro';
import { CATEGORIES, type CategoryKey } from '../../../consts';
import { buildFeed } from '../../../lib/feed';
import { getPosts } from '../../../lib/posts';

export function getStaticPaths() {
	return (Object.keys(CATEGORIES) as CategoryKey[]).map((category) => ({ params: { category } }));
}

export async function GET(context: APIContext) {
	const category = context.params.category as CategoryKey;
	const c = CATEGORIES[category];
	const posts = (await getPosts()).filter((p) => p.data.category === category);
	return buildFeed(context, posts, {
		path: `/categorie/${category}/rss.xml`,
		title: c.label,
		description: `Gli articoli di ${c.label} (${c.ar}).`,
	});
}
