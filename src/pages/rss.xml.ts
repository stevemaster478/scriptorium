import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { AUTHOR, SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { getPosts } from '../lib/posts';
import { url } from '../lib/url';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function GET(context: APIContext) {
	const posts = await getPosts();
	const abs = (p: string) => new URL(url(p), context.site).href;
	const home = abs('/');
	return rss({
		title: SITE_TITLE,
		description: SITE_DESCRIPTION,
		site: context.site!,
		xmlns: {
			atom: 'http://www.w3.org/2005/Atom',
			webfeeds: 'http://webfeeds.org/rss/1.0',
		},
		// Immagine del feed: la usano Feedly, Inoreader, NetNewsWire e gli altri lettori.
		customData: [
			'<language>it</language>',
			`<copyright>© ${new Date().getFullYear()} ${esc(AUTHOR)}</copyright>`,
			`<atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml"/>`,
			`<image><url>${abs('/icon-512.png?v=3')}</url><title>${esc(SITE_TITLE)}</title><link>${home}</link><width>144</width><height>144</height></image>`,
			`<webfeeds:icon>${abs('/icon-512.png?v=3')}</webfeeds:icon>`,
			`<webfeeds:logo>${abs('/feed-logo.png')}</webfeeds:logo>`,
			`<webfeeds:cover image="${abs('/feed-logo.png')}"/>`,
			'<webfeeds:accentColor>5B0F19</webfeeds:accentColor>',
			'<webfeeds:related layout="card" target="browser"/>',
		].join(''),
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			categories: post.data.tags,
			link: url(`/blog/${post.id}/`),
			...(post.data.heroImage
				? { enclosure: { url: abs(post.data.heroImage), length: 0, type: post.data.heroImage.endsWith('.png') ? 'image/png' : 'image/jpeg' } }
				: {}),
		})),
	});
}
