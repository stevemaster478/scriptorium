// Immagine di anteprima (1200×630) di ogni articolo, per WhatsApp, Telegram, social e lettori RSS.
// Generata durante la build: nessun servizio esterno.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { APIContext } from 'astro';
import satori from 'satori';
import sharp from 'sharp';
import { AUTHOR, CATEGORIES, SERIES } from '../../consts';
import { getPosts, type Post } from '../../lib/posts';

export async function getStaticPaths() {
	return (await getPosts()).map((post) => ({ params: { slug: post.id }, props: { post } }));
}

const font = (file: string) => readFileSync(join(process.cwd(), 'node_modules/@fontsource/noto-serif/files', file));
const FONTS = [
	{ name: 'Noto Serif', data: font('noto-serif-latin-400-normal.woff'), weight: 400 as const, style: 'normal' as const },
	{ name: 'Noto Serif Ext', data: font('noto-serif-latin-ext-400-normal.woff'), weight: 400 as const, style: 'normal' as const },
	{ name: 'Noto Serif', data: font('noto-serif-latin-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
	{ name: 'Noto Serif Ext', data: font('noto-serif-latin-ext-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
];

let callig: Promise<string> | undefined;
const calligraphy = () =>
	(callig ??= sharp(join(process.cwd(), 'src/assets/calligrafia.jpg'))
		.resize(440, 440, { fit: 'cover' })
		.jpeg({ quality: 80 })
		.toBuffer()
		.then((b) => `data:image/jpeg;base64,${b.toString('base64')}`));

type El = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}): El => ({
	type,
	props: { style, children, ...extra },
});

export async function GET({ props }: APIContext) {
	const post = (props as { post: Post }).post;
	const { title, category, series, author } = post.data;
	const kicker = [CATEGORIES[category].label, series ? `Percorso «${SERIES[series].title}»` : ''].filter(Boolean).join('  ·  ');
	const size = title.length > 70 ? 50 : title.length > 40 ? 60 : 70;

	const tree = el(
		'div',
		{
			width: '100%',
			height: '100%',
			display: 'flex',
			alignItems: 'center',
			padding: '56px 64px',
			gap: '48px',
			backgroundColor: '#3a0910',
			backgroundImage: 'linear-gradient(135deg, #5b0f19 0%, #3a0910 55%, #250509 100%)',
			fontFamily: 'Noto Serif, Noto Serif Ext',
			color: '#f7f1e6',
		},
		[
			el('div', { display: 'flex', flexDirection: 'column', width: '620px', flexShrink: 0, gap: '22px' }, [
				el('div', { fontSize: 26, color: '#e8c98c', letterSpacing: '1px' }, kicker),
				el('div', { fontSize: size, fontWeight: 700, lineHeight: 1.15, color: '#f3dfb3' }, title),
				el('div', { width: '120px', height: '4px', backgroundColor: '#c08a3e', borderRadius: '2px' }),
				el('div', { fontSize: 26, color: '#f7f1e6', opacity: 0.85 }, author && author !== AUTHOR ? `${author}  ·  trasmesso da ${AUTHOR}` : AUTHOR),
			]),
			el(
				'div',
				{ display: 'flex', width: '380px', height: '380px', borderRadius: '50%', border: '6px solid #c08a3e', overflow: 'hidden', flexShrink: 0 },
				[el('img', { width: '368px', height: '368px', objectFit: 'cover' }, undefined, { src: await calligraphy(), width: 368, height: 368 })],
			),
		],
	);

	const svg = await satori(tree as never, { width: 1200, height: 630, fonts: FONTS });
	const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
	return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
}
