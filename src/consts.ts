// Dati globali del sito. Modifica qui nome, descrizioni e contatti.

export const AUTHOR = 'Abū Waraqah Nawfal al-Maġribī';
export const AUTHOR_AR = 'أبو ورقة نوفل المغربي';

export const SITE_TITLE = AUTHOR;
export const SITE_DESCRIPTION =
	'Articoli e benefici (fawāʾid) sul Qurʾān e sulla Sunna secondo la comprensione dei pii predecessori (al-salaf al-ṣāliḥ).';

export const BASMALA = 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

// Repository GitHub (usato per il pannello di amministrazione e per security.txt).
export const GITHUB_REPO = 'stevemaster478/scriptorium';

// ⚠️ Necessario per l'informativa privacy (GDPR, art. 13): un indirizzo
// e-mail a cui i visitatori possano scrivere per esercitare i loro diritti.
// Lascia vuoto finché non decidi quale indirizzo pubblicare.
export const CONTACT_EMAIL = 'abuwaraqahnawfal@gmail.com';

// Data dell'ultimo aggiornamento delle pagine legali.
export const LEGAL_UPDATED = new Date('2026-12-21');

// Categorie disponibili (devono corrispondere a public/admin/config.yml).
// Traslitterazione secondo DIN 31635.
export const CATEGORIES = {
	aqida: { label: 'ʿAqīda', ar: 'العقيدة' },
	manhag: { label: 'Manhaǧ', ar: 'المنهج' },
	tafsir: { label: 'Tafsīr', ar: 'التفسير' },
	hadith: { label: 'Ḥadīṯ', ar: 'الحديث' },
	fiqh: { label: 'Fiqh', ar: 'الفقه' },
	sira: { label: 'Sīra', ar: 'السيرة' },
	tarih: { label: 'Taʾrīḫ', ar: 'التاريخ' },
	luga: { label: 'Luġa', ar: 'اللغة' },
	fawaid: { label: 'Fawāʾid', ar: 'فوائد' },
	varie: { label: 'Varie', ar: 'متفرقات' },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
