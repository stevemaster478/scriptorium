// Dati globali del sito. Modifica qui nome, descrizioni e contatti.

export const AUTHOR = 'Abū Waraqah Nawfal al-Maġribī';
export const AUTHOR_AR = 'أبو ورقة نوفل المغربي';

export const SITE_TITLE = AUTHOR;
export const SITE_DESCRIPTION =
	'Articoli e benefici (fawāʾid) sul Qurʾān e sulla Sunna secondo la comprensione dei pii predecessori (al-salaf al-ṣāliḥ).';

export const BASMALA = 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

// Repository GitHub (usato per il pannello di amministrazione e per security.txt).
export const GITHUB_REPO = 'abuwaraqah/abuwaraqah.github.io';

// ⚠️ Necessario per l'informativa privacy (GDPR, art. 13): un indirizzo
// e-mail a cui i visitatori possano scrivere per esercitare i loro diritti.
// Lascia vuoto finché non decidi quale indirizzo pubblicare.
export const CONTACT_EMAIL = 'abuwaraqahnawfal@gmail.com';

// Cartella pubblica di Google Drive con testi e appunti (link di condivisione).
// Lascia vuoto finché non la crei: la sezione Biblioteca mostrerà solo i file del sito.
export const DRIVE_URL = '';

// Sito dei Puristi Sunniti (si apre in una nuova scheda). Vuoto = «sito in preparazione».
export const PURISTI_URL = '';

// Indirizzo del servizio che riceve le domande (vedi worker/README.md).
// Vuoto = il modulo spiega che la raccolta delle domande non è ancora attiva.
export const QUESTIONS_ENDPOINT = '';

// Link social (vuoti = non mostrati). Si aprono in una nuova scheda.
export const SOCIAL: { label: string; url: string }[] = [
	{ label: 'Instagram', url: 'https://www.instagram.com/abuwaraqah.ma' },
	{ label: 'TikTok', url: 'https://www.tiktok.com/@abuwaraqah.ma' },
	{ label: 'X', url: 'https://x.com/AbuWaraqah_ma' },
	{ label: 'Threads', url: 'https://www.threads.com/@abuwaraqah.ma' },
	{ label: 'Facebook', url: 'https://www.facebook.com/share/1Hs4SsjDMg/' },
	{ label: 'Mastodon', url: 'https://mastodon.social/@abuwaraqah' },
	{ label: 'Tumblr', url: 'https://www.tumblr.com/abuwaraqah' },
];

// Data dell'ultimo aggiornamento delle pagine legali.
export const LEGAL_UPDATED = new Date('2026-12-22');

// Categorie disponibili (devono corrispondere a src/admin/config.yml).
// Traslitterazione secondo DIN 31635.
export const CATEGORIES = {
	aqida: { label: 'ʿAqīda', ar: 'العقيدة' },
	manhag: { label: 'Manhaǧ', ar: 'المنهج' },
	tafsir: { label: 'Tafsīr', ar: 'التفسير' },
	hadith: { label: 'Ḥadīṯ', ar: 'الحديث' },
	fiqh: { label: 'Fiqh', ar: 'الفقه' },
	sira: { label: 'Sīra', ar: 'السيرة' },
	tarih: { label: 'Tārīḫ', ar: 'التاريخ' },
	luga: { label: 'Luġa', ar: 'اللغة' },
	fawaid: { label: 'Fawāʾid', ar: 'فوائد' },
	varie: { label: 'Varie', ar: 'متفرقات' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;

// Percorsi di lettura: articoli da leggere in un ordine preciso.
// Negli articoli: `series: basi` e `seriesOrder: 1` (devono corrispondere a src/admin/config.yml).
export const SERIES = {
	basi: {
		title: 'Le basi',
		ar: 'الأصول',
		emoji: '🧱',
		description: 'Per chi inizia: che cos’è l’Islām, chi è Allāh, il Qurʾān, il primo obbligo e il Tawḥīd.',
	},
	ibadat: {
		title: 'Il culto',
		ar: 'العبادات',
		emoji: '🕰️',
		description: 'Le regole di alcuni atti di culto, dalla preghiera della notte al Ḥaǧǧ.',
	},
} as const;

export type SeriesKey = keyof typeof SERIES;

// Tipi di risorse consigliate (devono corrispondere a src/admin/config.yml).
export const RESOURCE_KINDS = {
	siti: { label: 'Siti degli ʿulamāʾ', icon: 'globe' },
	fatawa: { label: 'Fatāwā', icon: 'scale' },
	biblioteche: { label: 'Biblioteche e testi', icon: 'books' },
	hadith: { label: 'Ḥadīṯ', icon: 'scroll' },
	quran: { label: 'Qurʾān', icon: 'book' },
	strumenti: { label: 'Strumenti', icon: 'tool' },
	tullab: { label: 'Ṭullāb al-ʿilm', icon: 'pen' },
	fratelli: { label: 'Siti dei fratelli', icon: 'people' },
} as const;
