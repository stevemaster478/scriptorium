import { getCollection, type CollectionEntry } from 'astro:content';

export type Note = CollectionEntry<'appunti'>;

/** Nome del file senza estensione (in Obsidian è il titolo della nota). */
export function noteName(note: Note): string {
	return (note.filePath ?? note.id).replace(/\\/g, '/').split('/').pop()!.replace(/\.md$/i, '');
}

export function noteTitle(note: Note): string {
	return note.data.title ?? noteName(note);
}

/** Cartella della nota dentro appunti/ (le cartelle di Obsidian diventano raccolte). */
export function noteFolder(note: Note): string | undefined {
	const parts = (note.filePath ?? '').replace(/\\/g, '/').split('/appunti/')[1]?.split('/') ?? [];
	return parts.length > 1 ? parts.slice(0, -1).join(' › ') : undefined;
}

/** Breve estratto del testo, senza sintassi Markdown/Obsidian. */
export function excerpt(body = '', n = 180): string {
	const text = body
		.replace(/^---[\s\S]*?---/, '')
		.replace(/%%[\s\S]*?%%/g, '')
		.replace(/```[\s\S]*?```/g, '')
		.replace(/!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g, '')
		.replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/^>\s*\[![^\]]*\][+-]?/gm, '')
		.replace(/[#>*_`=~|-]+/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	return text.length > n ? text.slice(0, n).replace(/\s\S*$/, '') + '…' : text;
}

export async function getNotes(): Promise<Note[]> {
	const notes = await getCollection('appunti', ({ data }) => import.meta.env.DEV || !data.draft);
	return notes.sort(
		(a, b) =>
			(b.data.updated ?? b.data.date ?? new Date(0)).valueOf() - (a.data.updated ?? a.data.date ?? new Date(0)).valueOf() ||
			noteTitle(a).localeCompare(noteTitle(b), 'it'),
	);
}

/** Note e articoli che contengono un [[link]] verso questa nota (come i «backlink» di Obsidian). */
export function backlinks<T extends { id: string; body?: string }>(note: Note, candidates: T[]): T[] {
	const names = [noteName(note), note.data.title].filter(Boolean).map((s) => s!.toLowerCase());
	return candidates.filter((c) => {
		if (c.id === note.id && 'collection' in c && (c as { collection: string }).collection === 'appunti') return false;
		const body = (c.body ?? '').toLowerCase();
		return names.some((n) => body.includes(`[[${n}]]`) || body.includes(`[[${n}|`) || body.includes(`[[${n}#`));
	});
}
