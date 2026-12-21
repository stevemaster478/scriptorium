// Indice delle fonti: passi coranici e detti profetici citati negli articoli.
import type { Post } from './posts';

export interface QuranRef {
	sura: string;
	ref: string;
	surah: number;
	ayah: number;
	posts: Post[];
}
export interface HadithRef {
	collection: string;
	number: number;
	posts: Post[];
}

// Raccolte riconosciute, nell'ordine in cui compaiono nell'indice.
export const COLLECTIONS: [RegExp, string][] = [
	[/(?:Ṣaḥīḥ )?al-Buḫārī/, 'Ṣaḥīḥ al-Buḫārī'],
	[/(?:Ṣaḥīḥ )?Muslim/, 'Ṣaḥīḥ Muslim'],
	[/Abū Dāwūd/, 'Sunan Abī Dāwūd'],
	[/al-Tirmiḏī/, 'Ǧāmiʿ al-Tirmiḏī'],
	[/al-Nasāʾī/, 'Sunan al-Nasāʾī'],
	[/Ibn Māǧa/, 'Sunan Ibn Māǧa'],
	[/Ibn Abī ʿĀṣim/, 'al-Sunna di Ibn Abī ʿĀṣim'],
	[/al-Ṭabarānī/, 'al-Muʿǧam al-Kabīr di al-Ṭabarānī'],
];

const QURAN_TAG = /<Quran\b[^>]*?\bsura="([^"]+)"[^>]*?\bref="([^"]+)"/g;
const HADITH_SRC = /<Hadith\b[^>]*?\bsource="([^"]+)"/g;
// Citazione araba nel testo seguita dal riferimento: <A>…</A> (Muslim, n. 1297)
const INLINE_REF = /<A>[^<]*<\/A>\s*\(([^)]+)\)/g;
const SURA_REF = /((?:Sūrat )?(?:al-|Āl )?[\p{L}ʿʾ'’-]+)\s+(\d{1,3}):(\d{1,3})/u;
const HADITH_NUM = /([^,;()—]+?),?\s+n\.\s*(\d+)/g;

export function collectSources(posts: Post[]) {
	const quran = new Map<string, QuranRef>();
	const hadith = new Map<string, HadithRef>();
	const addQ = (sura: string, ref: string, post: Post) => {
		const [s, a] = ref.split(/[:–-]/).map(Number);
		if (!s || !a) return;
		const key = `${s}:${a}`;
		const cur = quran.get(key) ?? { sura: sura.replace(/^Sūrat /, ''), ref, surah: s, ayah: a, posts: [] };
		if (!cur.posts.includes(post)) cur.posts.push(post);
		quran.set(key, cur);
	};
	const addH = (text: string, post: Post) => {
		for (const m of text.matchAll(HADITH_NUM)) {
			const col = COLLECTIONS.find(([re]) => re.test(m[1]))?.[1];
			if (!col) continue;
			const key = `${col}#${m[2]}`;
			const cur = hadith.get(key) ?? { collection: col, number: Number(m[2]), posts: [] };
			if (!cur.posts.includes(post)) cur.posts.push(post);
			hadith.set(key, cur);
		}
	};
	for (const post of posts) {
		const body = post.body ?? '';
		for (const m of body.matchAll(QURAN_TAG)) addQ(m[1], m[2], post);
		for (const m of body.matchAll(HADITH_SRC)) addH(m[1], post);
		for (const m of body.matchAll(INLINE_REF)) {
			const q = SURA_REF.exec(m[1]);
			if (q && !/n\.\s*\d/.test(m[1])) addQ(q[1], `${q[2]}:${q[3]}`, post);
			else addH(m[1], post);
		}
	}
	const order = COLLECTIONS.map(([, n]) => n);
	return {
		quran: [...quran.values()].sort((a, b) => a.surah - b.surah || a.ayah - b.ayah),
		hadith: [...hadith.values()].sort(
			(a, b) => order.indexOf(a.collection) - order.indexOf(b.collection) || a.number - b.number,
		),
	};
}
