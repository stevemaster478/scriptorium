// Feed RSS (generale e per disciplina), con l'immagine di anteprima di ogni articolo.
import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { AUTHOR, SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import type { Post } from './posts';
import { url } from './url';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function buildFeed(context: APIContext, posts: Post[], opts: { path: string; title?: string; description?: string }) {
	const abs = (p: string) => new URL(url(p), context.site).href;
	const home = abs('/');
	const title = opts.title ? `${opts.title} · ${SITE_TITLE}` : SITE_TITLE;
	return rss({
		title,
		description: opts.description ?? SITE_DESCRIPTION,
		site: context.site!,
		xmlns: {
			atom: 'http://www.w3.org/2005/Atom',
			webfeeds: 'http://webfeeds.org/rss/1.0',
		},
		// Immagine del feed: la usano Feedly, Inoreader, NetNewsWire e gli altri lettori.
		customData: [
			'<language>it</language>',
			`<copyright>© ${new Date().getFullYear()} ${esc(AUTHOR)}</copyright>`,
			`<atom:link href="${abs(opts.path)}" rel="self" type="application/rss+xml"/>`,
			`<image><url>${abs('/icon-512.png?v=3')}</url><title>${esc(title)}</title><link>${home}</link><width>144</width><height>144</height></image>`,
			`<webfeeds:icon>${abs('/icon-512.png?v=3')}</webfeeds:icon>`,
			`<webfeeds:logo>${abs('/feed-logo.png')}</webfeeds:logo>`,
			`<webfeeds:cover image="${abs('/feed-logo.png')}"/>`,
			'<webfeeds:accentColor>5B0F19</webfeeds:accentColor>',
			'<webfeeds:related layout="card" target="browser"/>',
		].join(''),
		items: posts.map((post) => {
			const img = post.data.heroImage ?? `/og/${post.id}.png`;
			return {
				title: post.data.title,
				description: post.data.description,
				pubDate: post.data.pubDate,
				categories: post.data.tags,
				link: url(`/blog/${post.id}/`),
				enclosure: { url: abs(img), length: 0, type: img.endsWith('.png') ? 'image/png' : 'image/jpeg' },
			};
		}),
	});
}

/** Link per iscriversi con Feedly (si apre sul sito di Feedly; da qui non parte nulla). */
export const feedlyUrl = (feedAbsUrl: string) => `https://feedly.com/i/subscription/feed/${encodeURIComponent(feedAbsUrl)}`;
