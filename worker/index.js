// Riceve le domande del modulo /domande/ e le salva come «issue» in un
// repository GitHub PRIVATO, dove solo il titolare del sito può leggerle.
// Nessun indirizzo IP, cookie o dato di navigazione viene conservato.
//
// Variabili (wrangler.toml / segreti):
//   GITHUB_TOKEN    token "fine-grained" con permesso Issues: Read and write sul repository privato
//   GITHUB_REPO     es. stevemaster478/scriptorium-domande
//   ALLOWED_ORIGIN  es. https://stevemaster478.github.io

const CATEGORIES = ['aqida', 'manhag', 'tafsir', 'hadith', 'fiqh', 'sira', 'tarih', 'luga', 'fawaid', 'varie', ''];

const json = (body, status, origin) =>
	new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': 'application/json',
			'Access-Control-Allow-Origin': origin,
			'Access-Control-Allow-Methods': 'POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
			'Access-Control-Max-Age': '86400',
			Vary: 'Origin',
		},
	});

const clean = (v, max) =>
	String(v ?? '')
		.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
		.trim()
		.slice(0, max);

export default {
	async fetch(request, env) {
		const origin = env.ALLOWED_ORIGIN;
		if (request.method === 'OPTIONS') return json({}, 204, origin);
		if (request.method !== 'POST') return json({ error: 'method' }, 405, origin);
		if (request.headers.get('Origin') !== origin) return json({ error: 'origin' }, 403, origin);
		if (Number(request.headers.get('Content-Length') ?? 0) > 20000) return json({ error: 'size' }, 413, origin);

		// Limite facoltativo di invii (binding "LIMITER" di Cloudflare): l'IP è usato
		// solo in memoria, per il conteggio, e non viene registrato da nessuna parte.
		if (env.LIMITER) {
			const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') ?? 'anon' });
			if (!success) return json({ error: 'rate' }, 429, origin);
		}

		let data;
		try {
			data = await request.json();
		} catch {
			return json({ error: 'json' }, 400, origin);
		}
		// Trappole contro i programmi automatici: campo nascosto compilato o invio istantaneo.
		if (data.website || Number(data.elapsed) < 4000) return json({ ok: true }, 200, origin);

		const question = clean(data.question, 3000);
		const category = CATEGORIES.includes(data.category) ? data.category : '';
		const signature = clean(data.signature, 80);
		const signatureAr = clean(data.signatureAr, 80);
		const signatureRaw = clean(data.signatureRaw, 80);
		const script = data.signatureScript === 'ar' ? 'ar' : 'din';
		if (question.length < 20) return json({ error: 'short' }, 400, origin);

		const today = new Date().toISOString().slice(0, 10);
		const fence = '````';
		const body = [
			`**Disciplina:** ${category || 'non indicata'}`,
			`**Firma:** ${signature ? `${signature} / ${signatureAr} (mostrare: ${script === 'ar' ? 'arabo' : 'DIN 31635'}${data.approx ? ', resa approssimativa da verificare' : ''}) — scritta così: «${signatureRaw}»` : 'anonimo'}`,
			`**Ricevuta il:** ${today}`,
			'',
			fence,
			question,
			fence,
			'',
			'<details><summary>Modello per pubblicarla (src/content/domande/…md)</summary>',
			'',
			'```yaml',
			'---',
			`question: ${JSON.stringify(question.slice(0, 600))}`,
			signature ? `signature: ${JSON.stringify(signature)}` : '# signature: (anonimo)',
			signatureAr ? `signatureAr: ${JSON.stringify(signatureAr)}` : '',
			`signatureScript: ${script}`,
			`category: ${category || 'varie'}`,
			`asked: ${today}`,
			'answered: ',
			'answeredBy: ',
			'source: ',
			'---',
			'```',
			'</details>',
		]
			.filter((l) => l !== '')
			.join('\n');

		const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/issues`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${env.GITHUB_TOKEN}`,
				Accept: 'application/vnd.github+json',
				'User-Agent': 'scriptorium-domande',
				'X-GitHub-Api-Version': '2022-11-28',
			},
			body: JSON.stringify({
				title: question.replace(/\s+/g, ' ').slice(0, 90),
				body,
				labels: ['domanda', ...(category ? [category] : [])],
			}),
		});
		if (!res.ok) return json({ error: 'store' }, 502, origin);
		return json({ ok: true }, 200, origin);
	},
};
