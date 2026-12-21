import type { APIRoute } from 'astro';
import { GITHUB_REPO } from '../../consts';

export const GET: APIRoute = ({ site }) => {
	const policy = new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/note-legali/`, site).href;
	const body = [
		`Contact: https://github.com/${GITHUB_REPO}/security/advisories/new`,
		'Expires: 2027-12-31T23:00:00.000Z',
		'Preferred-Languages: it, en, ar',
		`Policy: ${policy}`,
		'',
	];
	return new Response(body.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
