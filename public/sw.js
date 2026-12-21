// Service worker: rende il sito leggibile anche senza connessione.
// Si attiva SOLO se il visitatore lo chiede (pulsante «Usa il sito anche offline»).
// Conserva nella memoria del browser una copia delle pagine e dei file del sito:
// nessun dato personale, nessun contatto con terzi.
const VERSION = 'v1';
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const BASE = new URL(self.registration.scope).pathname; // es. "/"
const START = ['', 'strumenti/', 'percorsi/', 'blog/', 'offline/'].map((p) => BASE + p);

const sameOrigin = (url) => url.origin === self.location.origin;
const isAsset = (url) => /\/(_astro|media|fonts?)\//.test(url.pathname) || /\.(png|ico|webmanifest|woff2?|css|js|svg|jpg|webp)$/.test(url.pathname);
const skip = (url) => url.pathname.startsWith(BASE + 'admin') || url.pathname.endsWith('/sw.js');

// Pagine iniziali e i file che usano (script, stili, font), così funzionano offline da subito.
async function precache() {
	const pages = await caches.open(PAGES);
	const assets = await caches.open(ASSETS);
	for (const page of START) {
		try {
			const res = await fetch(page, { cache: 'no-cache' });
			if (!res.ok) continue;
			const html = await res.clone().text();
			await pages.put(page, res);
			const files = new Set([...html.matchAll(/(?:href|src)="(\/[^"]+\.(?:js|css|woff2|png|ico|webmanifest))"/g)].map((m) => m[1]));
			await Promise.all([...files].map((f) => assets.add(f).catch(() => {})));
		} catch {
			/* senza rete: si riproverà alla prossima visita */
		}
	}
}

self.addEventListener('install', (event) => {
	event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		caches
			.keys()
			.then((keys) => Promise.all(keys.filter((k) => ![PAGES, ASSETS].includes(k)).map((k) => caches.delete(k))))
			.then(() => self.clients.claim()),
	);
});

self.addEventListener('fetch', (event) => {
	const req = event.request;
	if (req.method !== 'GET') return;
	const url = new URL(req.url);
	if (!sameOrigin(url) || skip(url)) return;

	// Pagine: prima la rete (contenuti aggiornati), poi la copia salvata, infine la pagina «offline».
	if (req.mode === 'navigate') {
		event.respondWith(
			fetch(req)
				.then((res) => {
					if (res.ok) caches.open(PAGES).then((c) => c.put(req, res.clone()));
					return res;
				})
				.catch(async () => (await caches.match(req, { ignoreSearch: true })) ?? (await caches.match(BASE + 'offline/')) ?? Response.error()),
		);
		return;
	}

	// File del sito: la copia salvata subito, aggiornata in background.
	if (isAsset(url)) {
		event.respondWith(
			caches.open(ASSETS).then(async (cache) => {
				const hit = await cache.match(req);
				const net = fetch(req)
					.then((res) => {
						if (res.ok) cache.put(req, res.clone());
						return res;
					})
					.catch(() => hit);
				return hit ?? net;
			}),
		);
	}
});
