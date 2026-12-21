// Configurazione del pannello /admin/, con l'indirizzo del sito preso dalla build
// (così resta corretta anche passando a un dominio personalizzato).
import type { APIRoute } from 'astro';
import template from '../../admin/config.yml?raw';

export const GET: APIRoute = ({ site }) => {
	const home = new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/'), site).href;
	return new Response(template.replace('__SITE_URL__', home), { headers: { 'Content-Type': 'text/yaml; charset=utf-8' } });
};
