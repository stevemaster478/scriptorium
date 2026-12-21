import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	const body = ['User-agent: *', `Disallow: ${base}/admin/`, 'Allow: /', '', `Sitemap: ${new URL(`${base}/sitemap-index.xml`, site).href}`, ''];
	return new Response(body.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
