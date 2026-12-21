// Slug leggibili e stabili, condivisi da contenuti, link di Obsidian e pagine.
// «Cos'è l'Islām» → «cos-e-l-islam»; i caratteri arabi vengono mantenuti.

/** @param {string} s */
export function slugify(s) {
	return String(s)
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/[ʿʾʻʼ'’`]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

/**
 * Id di una voce a partire dal percorso del file (relativo alla cartella della raccolta).
 * @param {string} path es. "sotto/Il mio appunto.md"
 */
export function entryId(path) {
	return path
		.replace(/\\/g, '/')
		.replace(/\.(md|mdx|ya?ml|json)$/i, '')
		.split('/')
		.map(slugify)
		.filter(Boolean)
		.join('/')
		.replace(/(^|\/)index$/, '');
}

/** Ancora di un titolo, come quella generata da Astro (github-slugger). */
export function headingSlug(s) {
	return String(s)
		.trim()
		.toLowerCase()
		.replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
		.replace(/ /g, '-');
}
