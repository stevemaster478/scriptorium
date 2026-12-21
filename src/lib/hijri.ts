// Data dell'Egira (calendario Umm al-Qurā), con i nomi dei mesi secondo DIN 31635.
export const HIJRI_MONTHS = [
	'Muḥarram',
	'Ṣafar',
	'Rabīʿ al-Awwal',
	'Rabīʿ al-Āḫir',
	'Ǧumādā al-Ūlā',
	'Ǧumādā al-Āḫira',
	'Raǧab',
	'Šaʿbān',
	'Ramaḍān',
	'Šawwāl',
	'Ḏū ʾl-Qaʿda',
	'Ḏū ʾl-Ḥiǧǧa',
];

export function hijriParts(date: Date): { day: number; month: number; year: number } | undefined {
	try {
		const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
			day: 'numeric',
			month: 'numeric',
			year: 'numeric',
			timeZone: 'Europe/Rome',
		}).formatToParts(date);
		const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
		const res = { day: get('day'), month: get('month'), year: get('year') };
		return Number.isFinite(res.day + res.month + res.year) ? res : undefined;
	} catch {
		return undefined;
	}
}

/** Es. «1 Raǧab 1448 h» */
export function formatHijri(date: Date): string {
	const p = hijriParts(date);
	return p ? `${p.day} ${HIJRI_MONTHS[p.month - 1]} ${p.year} h` : '';
}
