// Compatibilità con Obsidian: la cartella src/content è un vault di Obsidian e
// ciò che vi si scrive viene mostrato sul sito così com'è. Sono supportati:
//   [[Nota]]  [[Nota|testo]]  [[Nota#Titolo]]      → link interni
//   ![[foto.jpg]]  ![[foto.jpg|400]]  ![[file.pdf]] → immagini, PDF, audio, video, file
//   > [!nota] Titolo   > [!hadith]-  (richiudibile) → riquadri (callout)
//   ==testo evidenziato==                           → evidenziazione
//   %% commento %%                                  → nascosto sul sito
import { cpSync, createReadStream, existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { entryId, headingSlug } from './slug.mjs';

const ROOT = process.cwd();
const CONTENT = join(ROOT, 'src', 'content');
/** Allegati inseriti da Obsidian (serviti come /media/allegati/…). */
export const ATTACHMENTS_DIR = join(CONTENT, 'allegati');
const PUBLIC_MEDIA = join(ROOT, 'public', 'media');

/** Raccolte i cui file possono essere collegati con [[…]], e il loro indirizzo. */
const LINKABLE = { blog: 'blog', appunti: 'appunti' };

const IMAGE = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg', 'bmp'];
const AUDIO = ['mp3', 'ogg', 'oga', 'opus', 'wav', 'm4a', 'aac', 'flac', 'weba'];
const VIDEO = ['mp4', 'webm', 'ogv', 'mov', 'm4v'];

/** Etichette predefinite dei riquadri: quelle di Obsidian, più alcune islamiche. */
const CALLOUTS = {
	note: 'Nota', nota: 'Nota',
	info: 'Informazione',
	abstract: 'Sintesi', summary: 'Sintesi', tldr: 'Sintesi', sintesi: 'Sintesi',
	tip: 'Consiglio', hint: 'Consiglio', consiglio: 'Consiglio',
	important: 'Importante', importante: 'Importante',
	success: 'Fatto', check: 'Fatto', done: 'Fatto',
	question: 'Domanda', help: 'Domanda', faq: 'Domanda', domanda: 'Domanda',
	warning: 'Attenzione', caution: 'Attenzione', attention: 'Attenzione', attenzione: 'Attenzione',
	failure: 'Errore', fail: 'Errore', missing: 'Errore', danger: 'Pericolo', error: 'Errore', bug: 'Problema',
	example: 'Esempio', esempio: 'Esempio',
	quote: 'Citazione', cite: 'Citazione', citazione: 'Citazione',
	todo: 'Da fare',
	quran: 'Passo coranico', ayah: 'Passo coranico', aya: 'Passo coranico',
	hadith: 'Detto profetico', hadit: 'Detto profetico',
	athar: 'Aṯar', fawaid: 'Beneficio', faida: 'Beneficio', fawaaid: 'Beneficio',
	dua: 'Duʿāʾ', duaa: 'Duʿāʾ',
};
/** Famiglie di stile dei riquadri. */
const CALLOUT_FAMILY = {
	info: ['note', 'nota', 'info', 'todo'],
	tip: ['tip', 'hint', 'consiglio', 'success', 'check', 'done', 'abstract', 'summary', 'tldr', 'sintesi', 'example', 'esempio'],
	warn: ['warning', 'caution', 'attention', 'attenzione', 'important', 'importante', 'question', 'help', 'faq', 'domanda'],
	danger: ['failure', 'fail', 'missing', 'danger', 'error', 'bug'],
	quote: ['quote', 'cite', 'citazione'],
	sacred: ['quran', 'ayah', 'aya', 'hadith', 'hadit', 'athar', 'dua', 'duaa', 'fawaid', 'faida', 'fawaaid'],
};
const familyOf = (type) => Object.entries(CALLOUT_FAMILY).find(([, v]) => v.includes(type))?.[0] ?? 'info';

/* ------------------------------------------------------------------ indice */

function walkFiles(dir, out = []) {
	if (!existsSync(dir)) return out;
	for (const name of readdirSync(dir)) {
		if (name.startsWith('.') || name.startsWith('_')) continue;
		const p = join(dir, name);
		if (statSync(p).isDirectory()) walkFiles(p, out);
		else out.push(p);
	}
	return out;
}

/** Note collegabili: nome del file e titolo → indirizzo. Ricalcolato a ogni file (pochi ms). */
function buildIndex(base) {
	const notes = new Map();
	for (const [collection, route] of Object.entries(LINKABLE)) {
		const dir = join(CONTENT, collection);
		for (const file of walkFiles(dir)) {
			if (!/\.mdx?$/i.test(file)) continue;
			const rel = relative(dir, file).split(sep).join('/');
			const src = readFileSync(file, 'utf8');
			const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(src)?.[1] ?? '';
			const slug = /^slug:\s*["']?(.+?)["']?\s*$/m.exec(fm)?.[1];
			const title = /^title:\s*["']?(.+?)["']?\s*$/m.exec(fm)?.[1];
			const draft = /^draft:\s*true\s*$/m.test(fm);
			const href = `${base}/${route}/${slug ?? entryId(rel)}/`;
			const entry = { href, title: title ?? rel.replace(/\.mdx?$/i, '').split('/').pop(), draft };
			const name = rel.replace(/\.mdx?$/i, '');
			for (const key of [name, name.split('/').pop(), title].filter(Boolean)) {
				const k = key.toLowerCase();
				if (!notes.has(k)) notes.set(k, entry);
			}
		}
	}
	const files = new Map();
	for (const [dir, prefix] of [
		[ATTACHMENTS_DIR, '/media/allegati'],
		[PUBLIC_MEDIA, '/media'],
	]) {
		for (const file of walkFiles(dir)) {
			const rel = relative(dir, file).split(sep).join('/');
			const href = `${base}${prefix}/${rel.split('/').map(encodeURIComponent).join('/')}`;
			for (const key of [rel, rel.split('/').pop()]) {
				const k = key.toLowerCase();
				if (!files.has(k)) files.set(k, href);
			}
		}
	}
	return { notes, files };
}

/* ------------------------------------------------------------------- utili */

const h = (tagName, properties = {}, children = []) => ({ type: 'element', tagName, properties, children });
const t = (value) => ({ type: 'text', value });
/** Nodo mdast che diventa un elemento HTML arbitrario. */
const node = (hName, hProperties, children = [], hChildren) => ({
	type: 'obsidian',
	data: { hName, hProperties, ...(hChildren ? { hChildren } : {}) },
	children,
});

function visit(tree, fn, parent = null) {
	if (fn(tree, parent) === false) return;
	if (tree.children) for (let i = 0; i < tree.children.length; i++) visit(tree.children[i], fn, tree);
}

const SKIP = new Set(['code', 'inlineCode', 'html', 'math', 'inlineMath', 'yaml', 'mdxjsEsm', 'mdxFlowExpression', 'mdxTextExpression']);

/* --------------------------------------------------------------- incorporati */

function embed(target, alias, index) {
	const name = target.trim();
	const ext = extname(name).slice(1).toLowerCase();
	const label = alias && !/^\d+(x\d+)?$/.test(alias) ? alias : name.split('/').pop();
	if (!ext || ext === 'md') {
		const note = index.notes.get(name.replace(/\.md$/i, '').toLowerCase());
		if (!note) return node('span', { className: ['wikilink', 'is-missing'] }, [t(label)]);
		return node('a', { href: note.href, className: ['wikilink', 'note-embed'] }, [t(`↪ ${alias || note.title}`)]);
	}
	const href = index.files.get(name.toLowerCase()) ?? index.files.get(name.split('/').pop().toLowerCase());
	if (!href) return node('span', { className: ['wikilink', 'is-missing'], title: 'File non trovato' }, [t(label)]);
	if (IMAGE.includes(ext)) {
		const [w, hgt] = (alias ?? '').split('x');
		const size = /^\d+$/.test(w ?? '') ? { width: w, ...(/^\d+$/.test(hgt ?? '') ? { height: hgt } : {}) } : {};
		return {
			type: 'image',
			url: href,
			alt: alias && !/^\d/.test(alias) ? alias : '',
			data: { hProperties: { loading: 'lazy', decoding: 'async', ...size } },
		};
	}
	const download = h('a', { href, download: '', className: ['embed-download'] }, [t(`Scarica ${label}`)]);
	if (AUDIO.includes(ext))
		return node('figure', { className: ['embed', 'embed-audio'] }, [], [
			h('audio', { controls: true, preload: 'metadata', src: href }, [t(label)]),
			h('figcaption', {}, [download]),
		]);
	if (VIDEO.includes(ext))
		return node('figure', { className: ['embed', 'embed-video'] }, [], [
			h('video', { controls: true, preload: 'metadata', src: href, playsInline: true }, [t(label)]),
			h('figcaption', {}, [download]),
		]);
	if (ext === 'pdf')
		return node('figure', { className: ['embed', 'embed-pdf'] }, [], [
			h('iframe', { src: `${href}#view=FitH`, title: label, loading: 'lazy' }, []),
			h('figcaption', {}, [h('a', { href, target: '_blank', rel: 'noopener' }, [t('Apri')]), t(' · '), download]),
		]);
	return node('a', { href, download: '', className: ['embed-file'] }, [t(`⤓ ${label}`)]);
}

/* ------------------------------------------------------------------- testo */

const INLINE = /(!?)\[\[([^[\]\n|#^]*)(#[^[\]\n|]*)?(?:\|([^[\]\n]*))?\]\]|==([^=\n](?:[^\n]*?[^=\n])?)==/g;

function splitText(value, index) {
	const out = [];
	let last = 0;
	for (const m of value.matchAll(INLINE)) {
		if (m.index > last) out.push(t(value.slice(last, m.index)));
		last = m.index + m[0].length;
		if (m[5] !== undefined) {
			out.push({ type: 'obsidian', data: { hName: 'mark' }, children: [t(m[5])] });
			continue;
		}
		const [, bang, target, heading, alias] = m;
		if (bang) {
			out.push(embed(target, alias, index));
			continue;
		}
		const anchor = heading ? `#${headingSlug(heading.slice(1))}` : '';
		if (!target) {
			out.push(node('a', { href: anchor, className: ['wikilink'] }, [t(alias || heading.slice(1))]));
			continue;
		}
		const note = index.notes.get(target.trim().toLowerCase());
		const text = alias || (heading ? `${target} › ${heading.slice(1)}` : target);
		if (!note || (note.draft && process.env.NODE_ENV === 'production'))
			out.push(node('span', { className: ['wikilink', 'is-missing'], title: 'Nota non ancora pubblicata' }, [t(text)]));
		else out.push(node('a', { href: note.href + anchor, className: ['wikilink'] }, [t(text)]));
	}
	if (last === 0) return null;
	if (last < value.length) out.push(t(value.slice(last)));
	return out;
}

/* ---------------------------------------------------------------- riquadri */

const CALLOUT_RE = /^\[!([\w-]+)\]([+-]?)[ \t]*/;

function callout(bq) {
	const first = bq.children[0];
	if (first?.type !== 'paragraph' || first.children[0]?.type !== 'text') return;
	const m = CALLOUT_RE.exec(first.children[0].value);
	if (!m) return;
	const type = m[1].toLowerCase();
	const fold = m[2];
	first.children[0].value = first.children[0].value.slice(m[0].length);
	// Il titolo è il resto della prima riga; il resto del paragrafo è contenuto.
	const title = [];
	const rest = [];
	let inTitle = true;
	for (const child of first.children) {
		if (!inTitle) rest.push(child);
		else if (child.type === 'text' && child.value.includes('\n')) {
			const i = child.value.indexOf('\n');
			if (i > 0) title.push(t(child.value.slice(0, i)));
			if (child.value.slice(i + 1)) rest.push(t(child.value.slice(i + 1)));
			inTitle = false;
		} else if (child.type === 'break') inTitle = false;
		else title.push(child);
	}
	const hasTitle = title.some((c) => c.type !== 'text' || c.value.trim());
	const body = [...(rest.length ? [{ type: 'paragraph', children: rest }] : []), ...bq.children.slice(1)];
	const titleNode = node(fold ? 'summary' : 'div', { className: ['callout-title'] }, [
		node('span', { className: ['callout-icon'], ariaHidden: 'true' }, []),
		node('span', { className: ['callout-label'] }, hasTitle ? title : [t(CALLOUTS[type] ?? type.charAt(0).toUpperCase() + type.slice(1))]),
	]);
	const props = { className: ['callout', `callout-${familyOf(type)}`], dataCallout: type };
	if (fold === '+') props.open = true;
	Object.assign(bq, node(fold ? 'details' : 'aside', props, [titleNode, node('div', { className: ['callout-content'] }, body)]));
	delete bq.value;
}

/* ----------------------------------------------------------------- plugin */

/** Plugin remark: sintassi di Obsidian. */
export function remarkObsidian({ base = '' } = {}) {
	const b = base.replace(/\/$/, '');
	return (tree) => {
		const index = buildIndex(b);
		visit(tree, (n) => {
			if (SKIP.has(n.type)) return false;
			if (n.type === 'blockquote') callout(n);
		});
		visit(tree, (n, parent) => {
			if (SKIP.has(n.type)) return false;
			if (!n.children) return;
			for (let i = 0; i < n.children.length; i++) {
				const c = n.children[i];
				if (c.type !== 'text') continue;
				c.value = c.value.replace(/%%[\s\S]*?%%/g, '');
				const parts = splitText(c.value, index);
				if (parts) {
					n.children.splice(i, 1, ...parts);
					i += parts.length - 1;
				}
			}
		});
		// Paragrafi rimasti vuoti (es. solo commenti) vengono rimossi.
		visit(tree, (n) => {
			if (!n.children) return;
			n.children = n.children.filter(
				(c) => !(c.type === 'paragraph' && c.children.every((x) => x.type === 'text' && !x.value.trim())),
			);
		});
	};
}

/** Plugin rehype: aggiunge il percorso base agli indirizzi interni (/media/… → /media/…). */
export function rehypeBase({ base = '' } = {}) {
	const b = base.replace(/\/$/, '');
	const fix = (v) =>
		typeof v === 'string' && v.startsWith('/') && !v.startsWith('//') && b && v !== b && !v.startsWith(b + '/') ? b + v : v;
	return (tree) => {
		visit(tree, (n) => {
			if (n.type !== 'element') return;
			for (const k of ['href', 'src', 'poster']) if (k in n.properties) n.properties[k] = fix(n.properties[k]);
			// Allineamento delle colonne delle tabelle: classe invece di style="…" (bloccato dalla CSP).
			const align = n.properties.align ?? /text-align:\s*(left|center|right)/.exec(n.properties.style ?? '')?.[1];
			if (align) {
				delete n.properties.style;
				delete n.properties.align;
				n.properties.className = [...(n.properties.className ?? []), `align-${align}`];
			}
			// Link esterni: nuova scheda, senza trasmettere l'indirizzo di provenienza.
			if (n.tagName === 'a' && /^https?:\/\//.test(n.properties.href ?? '')) {
				n.properties.target = '_blank';
				n.properties.rel = ['noopener', 'noreferrer'];
			}
		});
	};
}

/** Integrazione: serve e pubblica gli allegati di Obsidian (src/content/allegati → /media/allegati). */
export function obsidianAttachments() {
	return {
		name: 'obsidian-attachments',
		hooks: {
			'astro:server:setup': ({ server }) => {
				server.middlewares.use((req, res, next) => {
					const path = decodeURIComponent((req.url ?? '').split('?')[0]);
					const i = path.indexOf('/media/allegati/');
					if (i === -1) return next();
					const file = resolve(ATTACHMENTS_DIR, '.' + path.slice(i + '/media/allegati'.length));
					if (!file.startsWith(ATTACHMENTS_DIR) || !existsSync(file) || statSync(file).isDirectory()) return next();
					createReadStream(file).pipe(res);
				});
			},
			'astro:build:done': ({ dir }) => {
				if (existsSync(ATTACHMENTS_DIR))
					cpSync(ATTACHMENTS_DIR, join(fileURLToPath(dir), 'media', 'allegati'), {
						recursive: true,
						filter: (src) => !src.split(sep).pop().startsWith('.'),
					});
			},
		},
	};
}

/* ---------------------------------------------------------------- glossario */

const GLOSSARY_FILE = join(CONTENT, 'appunti', 'glossario.md');
const glossSlug = (s) =>
	'g-' +
	s
		.normalize('NFD')
		.replace(/[\u0300-\u036f\u02be\u02bf]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

/** Termini del glossario: righe «- **Termine** …» (anche «A / B»). */
function glossaryTerms() {
	if (!existsSync(GLOSSARY_FILE)) return [];
	const out = [];
	for (const m of readFileSync(GLOSSARY_FILE, 'utf8').matchAll(/^- \*\*([^*]+)\*\*/gm)) {
		const id = glossSlug(m[1].split('/')[0].trim());
		for (const w of m[1].split('/')) if (w.trim().length > 2) out.push({ word: w.trim(), id });
	}
	return out.sort((a, b) => b.word.length - a.word.length);
}

const NO_LINK = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'figure', 'figcaption', 'script', 'style']);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Plugin rehype: la prima volta che un termine del glossario compare in un articolo
 * diventa un link discreto alla sua voce. Nel glossario stesso, ogni voce riceve un'ancora.
 */
export function rehypeGlossary({ base = '' } = {}) {
	const terms = glossaryTerms();
	const href = (id) => `${base.replace(/\/$/, '')}/appunti/glossario/#${id}`;
	return (tree, file) => {
		if (!terms.length) return;
		const path = String(file?.path ?? file?.history?.[0] ?? '');
		if (path.replace(/\\/g, '/').endsWith('appunti/glossario.md')) {
			// Ancore sulle voci: <li><strong>Termine</strong> …
			visit(tree, (n) => {
				if (n.type !== 'element' || n.tagName !== 'li') return;
				const first = n.children.find((c) => c.type === 'element' || (c.type === 'text' && c.value.trim()));
				if (first?.tagName === 'strong') {
					const text = first.children.map((c) => c.value ?? '').join('');
					n.properties.id = glossSlug(text.split('/')[0].trim());
				}
			});
			return;
		}
		const seen = new Set();
		const re = new RegExp(`(?<![\\p{L}\\p{M}ʿʾ])(${terms.map((x) => escapeRe(x.word)).join('|')})(?![\\p{L}\\p{M}ʿʾ])`, 'iu');
		const byWord = new Map(terms.map((x) => [x.word.toLowerCase(), x.id]));
		const walk = (n) => {
			if (!n.children) return;
			if (n.type === 'element' && NO_LINK.has(n.tagName)) return;
			if (typeof n.type === 'string' && n.type.startsWith('mdxJsx')) return;
			for (let i = 0; i < n.children.length; i++) {
				const c = n.children[i];
				if (c.type !== 'text') {
					walk(c);
					continue;
				}
				const m = re.exec(c.value);
				if (!m) continue;
				const id = byWord.get(m[1].toLowerCase());
				if (!id || seen.has(id)) continue;
				seen.add(id);
				const before = c.value.slice(0, m.index);
				const after = c.value.slice(m.index + m[1].length);
				const link = h('a', { href: href(id), className: ['gloss'], title: 'Vedi il glossario' }, [t(m[1])]);
				n.children.splice(i, 1, ...(before ? [t(before)] : []), link, ...(after ? [t(after)] : []));
				i += before ? 1 : 0;
			}
		};
		walk(tree);
	};
}
