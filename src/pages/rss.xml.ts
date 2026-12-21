import type { APIContext } from 'astro';
import { buildFeed } from '../lib/feed';
import { getPosts } from '../lib/posts';

export async function GET(context: APIContext) {
	return buildFeed(context, await getPosts(), { path: '/rss.xml' });
}
