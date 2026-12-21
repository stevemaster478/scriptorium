// Adegua alla norma DIN 31635 le parole arabe presenti nelle traduzioni
// inglesi di al-Hilālī & Muḥsin Ḫān (che usano «â î û» e grafie inglesi).
// Es.: «Islâm of the Muhâjirûn … Al-Madinah» → «Islām of the Muhāǧirūn … al-Madīna».

// Parole frequenti: grafia Hilālī-Ḫān (senza accenti, minuscola) → DIN.
const WORDS: Record<string, string> = {
	allah: 'Allāh', islam: 'Islām', quran: 'Qurʾān', "qur'an": 'Qurʾān', sunnah: 'Sunna', sunna: 'Sunna',
	muhammad: 'Muḥammad', ahmad: 'Aḥmad', makkah: 'Makka', mecca: 'Makka', madinah: 'Madīna', medina: 'Madīna',
	muhajirun: 'Muhāǧirūn', muhajirin: 'Muhāǧirīn', ansar: 'Anṣār', salat: 'Ṣalāt', salah: 'Ṣalāt', zakat: 'Zakāt',
	sawm: 'Ṣawm', hajj: 'Ḥaǧǧ', umrah: 'ʿUmra', "'umrah": 'ʿUmra', kabah: 'Kaʿba', "ka'bah": 'Kaʿba', jihad: 'Ǧihād',
	tawhid: 'Tawḥīd', shirk: 'Širk', kufr: 'Kufr', iman: 'Īmān', ihsan: 'Iḥsān', taqwa: 'Taqwā', muttaqun: 'Muttaqūn',
	muttaqin: 'Muttaqīn', muminun: 'Muʾminūn', "mu'minun": 'Muʾminūn', "mu'minin": 'Muʾminīn', muslimun: 'Muslimūn',
	kafirun: 'Kāfirūn', kafirin: 'Kāfirīn', mushrikun: 'Mušrikūn', mushrikin: 'Mušrikīn', munafiqun: 'Munāfiqūn',
	jannah: 'Ǧanna', jahannam: 'Ǧahannam', shaitan: 'Šayṭān', shaytan: 'Šayṭān', shayatin: 'Šayāṭīn', iblis: 'Iblīs',
	jinn: 'Ǧinn', malaikah: 'Malāʾika', rasul: 'Rasūl', nabi: 'Nabī', surah: 'Sūra', ayah: 'Āya', ayat: 'Āyāt',
	hadith: 'Ḥadīṯ', ibrahim: 'Ibrāhīm', ismail: 'Ismāʿīl', "isma'il": 'Ismāʿīl', ishaq: 'Isḥāq', yaqub: 'Yaʿqūb',
	"ya'qub": 'Yaʿqūb', yusuf: 'Yūsuf', musa: 'Mūsā', harun: 'Hārūn', isa: 'ʿĪsā', "'isa": 'ʿĪsā', maryam: 'Maryam',
	nuh: 'Nūḥ', hud: 'Hūd', salih: 'Ṣāliḥ', shuaib: 'Šuʿayb', "shu'aib": 'Šuʿayb', lut: 'Lūṭ', dawud: 'Dāwūd',
	sulaiman: 'Sulaymān', yunus: 'Yūnus', ayyub: 'Ayyūb', yahya: 'Yaḥyā', zakariya: 'Zakariyyā', idris: 'Idrīs',
	firaun: 'Firʿawn', "fir'aun": 'Firʿawn', haman: 'Hāmān', qarun: 'Qārūn', yathrib: 'Yaṯrib', badr: 'Badr',
	uhud: 'Uḥud', tawrat: 'Tawrāt', injil: 'Inǧīl', zabur: 'Zabūr', ramadan: 'Ramaḍān', rabb: 'Rabb',
	rahman: 'Raḥmān', rahim: 'Raḥīm', dawabb: 'Dawābb', ibadah: 'ʿIbāda', "'ibadah": 'ʿIbāda', fitnah: 'Fitna',
	"bid'ah": 'Bidʿa', shariah: 'Šarīʿa', "shari'ah": 'Šarīʿa', ummah: 'Umma', deen: 'Dīn', din: 'Dīn',
	sabr: 'Ṣabr', dua: 'Duʿāʾ', "du'a": 'Duʿāʾ', dhikr: 'Ḏikr', mushaf: 'Muṣḥaf', masjid: 'Masǧid', haram: 'Ḥarām',
	halal: 'Ḥalāl', sadaqah: 'Ṣadaqa', fidyah: 'Fidya', hady: 'Hady', ihram: 'Iḥrām', arafat: 'ʿArafāt', "'arafat": 'ʿArafāt', safa: 'Ṣafā', marwah: 'Marwa',
	hijrah: 'Hiǧra', sahabah: 'Ṣaḥāba', taghut: 'Ṭāġūt', tawaf: 'Ṭawāf', witr: 'Witr', fajr: 'Faǧr', zuhr: 'Ẓuhr',
	asr: 'ʿAṣr', "'asr": 'ʿAṣr', maghrib: 'Maġrib', isha: 'ʿIšāʾ', "'isha'": 'ʿIšāʾ', khalifah: 'Ḫalīfa', kitab: 'Kitāb',
	firdaus: 'Firdaws', kursi: 'Kursī', arsh: 'ʿArš', "'arsh": 'ʿArš', mizan: 'Mīzān', sirat: 'Ṣirāṭ', hawd: 'Ḥawḍ',
};

const strip = (s: string) =>
	s
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/’/g, "'")
		.toLowerCase();

const circumflex = (w: string) =>
	w.replace(/[âîûÂÎÛ]/g, (c) => ({ â: 'ā', î: 'ī', û: 'ū', Â: 'Ā', Î: 'Ī', Û: 'Ū' })[c]!);

// Parole convertite anche se scritte senza accenti (es. «Allah» nei detti profetici).
const ALWAYS = new Set(['allah', 'islam', 'quran', "qur'an", 'makkah', 'madinah', 'muhammad', 'sunnah', 'jannah', 'shaitan', 'iblis', 'hajj', 'tawhid', 'shirk', 'ramadan', 'jahannam', 'umrah', "ka'bah", 'sadaqah', 'fidyah', 'ihram', 'muhajirun', 'ansar']);

function word(w: string, inArticle = false): string {
	const poss = /['’]s$/.exec(w)?.[0] ?? '';
	const core = poss ? w.slice(0, -2) : w;
	const k = strip(core).replace(/‘/g, "'").replace(/^['ʿ]/, '');
	const accented = /[âîûÂÎÛ]/.test(core);
	const hit = WORDS[k] ?? WORDS[k.replace(/'/g, '')];
	let out: string;
	if (hit && (accented || inArticle || ALWAYS.has(k))) {
		out = core[0] === core[0].toLowerCase() && /^\p{L}/u.test(hit) ? hit[0].toLowerCase() + hit.slice(1) : hit;
	} else out = (accented ? circumflex(core) : core).replace(/^‘/, 'ʿ').replace(/(\p{L})‘(\p{L})/gu, '$1ʿ$2');
	return out + poss;
}

/** Applica DIN 31635 alle parole arabe di un testo inglese. Idempotente. */
export function dinify(text: string): string {
	return text.replace(
		/\b(?:Al|Ar|As|Ash|At|Ad|Adh|Az|An|Ath)-([\p{L}'’‘]+)|(?<!\p{L})(['’‘]?\p{L}[\p{L}'’‘]*)/gu,
		(_, art, w) => (art !== undefined ? `al-${word(art, true)}` : word(w)),
	);
}
