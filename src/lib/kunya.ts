// Composizione della firma (kunya) per il modulo delle domande, con resa
// secondo DIN 31635 o in caratteri arabi. Funziona interamente nel browser.

type Entry = [din: string, ar: string, ...variants: string[]];

/** Nomi comuni: forma DIN, forma araba e grafie diffuse (senza segni). */
export const NAMES: Entry[] = [
	['ʿAbd Allāh', 'عبد الله', 'abdullah', 'abdallah', 'abdullahi', 'abdulla', 'abdellah'],
	['ʿAbd al-Raḥmān', 'عبد الرحمن', 'abdurrahman', 'abdulrahman', 'abderrahmane', 'abderrahman', 'abdelrahman', 'abdarrahman', 'abdalrahman'],
	['ʿAbd al-ʿAzīz', 'عبد العزيز', 'abdulaziz', 'abdelaziz', 'abdalaziz'],
	['ʿAbd al-Malik', 'عبد الملك', 'abdulmalik', 'abdelmalik', 'abdelmalek'],
	['ʿAbd al-Karīm', 'عبد الكريم', 'abdulkarim', 'abdelkrim', 'abdelkarim'],
	['ʿAbd al-Ḥamīd', 'عبد الحميد', 'abdulhamid', 'abdelhamid'],
	['ʿAbd al-Qādir', 'عبد القادر', 'abdulqadir', 'abdelkader', 'abdulkadir', 'abdelkadir'],
	['ʿAbd al-Wāḥid', 'عبد الواحد', 'abdulwahid', 'abdelouahed', 'abdelwahid', 'abdulwahed'],
	['ʿAbd al-Bārī', 'عبد الباري', 'abdulbari', 'abdelbari'],
	['ʿAbd al-Ġanī', 'عبد الغني', 'abdulghani', 'abdelghani'],
	['ʿAbd al-Laṭīf', 'عبد اللطيف', 'abdullatif', 'abdellatif'],
	['ʿAbd al-Ḥakīm', 'عبد الحكيم', 'abdulhakim', 'abdelhakim'],
	['ʿAbd al-Salām', 'عبد السلام', 'abdussalam', 'abdessalam', 'abdeslam', 'abdulsalam'],
	['ʿAbd al-Ilāh', 'عبد الإله', 'abdulilah', 'abdelilah'],
	['ʿAbd al-Ḥaqq', 'عبد الحق', 'abdulhaq', 'abdelhak', 'abdulhaqq'],
	['ʿAbd al-Muḥsin', 'عبد المحسن', 'abdulmuhsin', 'abdelmohsen'],
	['Muḥammad', 'محمد', 'muhammad', 'mohammed', 'mohamed', 'mohammad', 'muhammed', 'mohamad', 'mehmed'],
	['Aḥmad', 'أحمد', 'ahmad', 'ahmed'],
	['Maḥmūd', 'محمود', 'mahmud', 'mahmoud'],
	['Muṣṭafā', 'مصطفى', 'mustafa', 'mostafa', 'moustafa', 'mustapha'],
	['ʿUmar', 'عمر', 'umar', 'omar'],
	['ʿUṯmān', 'عثمان', 'uthman', 'othman', 'osman', 'usman', 'otman'],
	['ʿAlī', 'علي', 'ali'],
	['Ibrāhīm', 'إبراهيم', 'ibrahim', 'brahim', 'ebrahim'],
	['Ismāʿīl', 'إسماعيل', 'ismail', 'ismael', 'ismaeel'],
	['Isḥāq', 'إسحاق', 'ishaq', 'ishak'],
	['Yaʿqūb', 'يعقوب', 'yaqub', 'yacoub', 'yakub', 'yaqoob'],
	['Yūsuf', 'يوسف', 'yusuf', 'yousef', 'youssef', 'yusef', 'youssouf', 'yousuf'],
	['Mūsā', 'موسى', 'musa', 'moussa', 'mousa'],
	['Hārūn', 'هارون', 'harun', 'haroun', 'haroon'],
	['ʿĪsā', 'عيسى', 'isa', 'issa'],
	['Yaḥyā', 'يحيى', 'yahya', 'yahia'],
	['Zakariyyā', 'زكريا', 'zakariya', 'zakaria', 'zakariyya', 'zakariyah'],
	['Sulaymān', 'سليمان', 'sulayman', 'sulaiman', 'slimane', 'suleiman', 'soulaimane'],
	['Dāwūd', 'داود', 'dawud', 'daoud', 'dawood', 'daud'],
	['Nūḥ', 'نوح', 'nuh', 'nouh'],
	['Ṣāliḥ', 'صالح', 'salih', 'saleh'],
	['Ṣalāḥ', 'صلاح', 'salah', 'salaheddine'],
	['Ayyūb', 'أيوب', 'ayyub', 'ayoub', 'ayub', 'ayyoub'],
	['Yūnus', 'يونس', 'yunus', 'younes', 'younis', 'yunes', 'younous'],
	['Idrīs', 'إدريس', 'idris', 'driss', 'idriss'],
	['Ilyās', 'إلياس', 'ilyas', 'elias', 'ilias', 'iliass'],
	['Ḥamza', 'حمزة', 'hamza', 'hamzah'],
	['Ḫālid', 'خالد', 'khalid', 'khaled', 'halid'],
	['Bilāl', 'بلال', 'bilal', 'bilel'],
	['Zayd', 'زيد', 'zayd', 'zaid', 'zied'],
	['Saʿd', 'سعد', 'saad', 'sad'],
	['Saʿīd', 'سعيد', 'said', 'saeed', 'saeid', 'saïd'],
	['Anas', 'أنس', 'anas'],
	['Ḥasan', 'حسن', 'hasan', 'hassan'],
	['Ḥusayn', 'حسين', 'husayn', 'hussein', 'husein', 'hossein', 'houssine', 'hussain'],
	['Amīn', 'أمين', 'amin', 'amine'],
	['Samīr', 'سمير', 'samir'],
	['Nawfal', 'نوفل', 'nawfal', 'naufal', 'noufel', 'nofal', 'nawfel'],
	['Muʿāḏ', 'معاذ', 'muadh', 'moad', 'mouad', 'muaz', 'muath', 'moaad'],
	['Ḥuḏayfa', 'حذيفة', 'hudhayfa', 'hudhayfah', 'houdaifa', 'hudaifa', 'hudhaifa', 'houdeifa'],
	['Usāma', 'أسامة', 'usama', 'oussama', 'osama', 'usamah', 'ousama'],
	['Ṭalḥa', 'طلحة', 'talha', 'talhah'],
	['Zubayr', 'زبير', 'zubayr', 'zubair', 'zoubir'],
	['Ǧābir', 'جابر', 'jabir', 'jaber'],
	['ʿAbbās', 'عباس', 'abbas'],
	['Ḥāmid', 'حامد', 'hamid', 'hamed'],
	['Karīm', 'كريم', 'karim', 'karime'],
	['Yāsīn', 'ياسين', 'yasin', 'yassine', 'yassin', 'yaseen'],
	['Ṭāriq', 'طارق', 'tariq', 'tarek', 'tarik'],
	['Hišām', 'هشام', 'hisham', 'hicham', 'hichem'],
	['Riḍwān', 'رضوان', 'ridwan', 'redouane', 'rizwan', 'redwan'],
	['ʿUbayda', 'عبيدة', 'ubayda', 'ubaydah', 'obaida', 'oubaida'],
	['Muṣʿab', 'مصعب', 'musab', 'mosab', 'mussab'],
	['ʿĀṣim', 'عاصم', 'asim', 'assem'],
	['Ǧaʿfar', 'جعفر', 'jafar', 'jaafar', 'jaffar'],
	['Sufyān', 'سفيان', 'sufyan', 'soufiane', 'sofiane', 'sufian'],
	['ʿAmmār', 'عمار', 'ammar'],
	['ʿAmr', 'عمرو', 'amr'],
	['Hāšim', 'هاشم', 'hashim', 'hachem', 'hashem'],
	['Rāšid', 'راشد', 'rashid', 'rachid', 'rached'],
	['Badr', 'بدر', 'badr'],
	['Nāṣir', 'ناصر', 'nasir', 'nasser', 'naser'],
	['Fāris', 'فارس', 'faris', 'fares'],
	['Ayman', 'أيمن', 'ayman', 'aymen'],
	['Mālik', 'مالك', 'malik', 'malek'],
	['ʿIyāḍ', 'عياض', 'iyad', 'iyadh', 'iyaad'],
	['ʿUbayd Allāh', 'عبيد الله', 'ubaydullah', 'obaidullah', 'ubaidullah'],
	['ʿĀʾiša', 'عائشة', 'aisha', 'aicha', 'ayesha', 'aishah', 'aisa'],
	['Fāṭima', 'فاطمة', 'fatima', 'fatma', 'fatimah', 'fatema'],
	['Ḫadīǧa', 'خديجة', 'khadija', 'khadijah', 'khadeeja', 'khadeejah', 'hadija'],
	['Maryam', 'مريم', 'maryam', 'mariam', 'meryem', 'meriem'],
	['Zaynab', 'زينب', 'zaynab', 'zainab', 'zineb', 'zeynab'],
	['Ṣafiyya', 'صفية', 'safiyya', 'safiya', 'safia', 'safiyyah'],
	['Ḥafṣa', 'حفصة', 'hafsa', 'hafsah', 'hafssa'],
	['Asmāʾ', 'أسماء', 'asma', 'asmaa'],
	['Sumayya', 'سمية', 'sumayya', 'soumaya', 'sumaya', 'sumayyah', 'soumia'],
	['Ruqayya', 'رقية', 'ruqayya', 'roqaya', 'ruqaya', 'ruqayyah'],
	['Āmina', 'آمنة', 'amina', 'aminah'],
	['Ḫawla', 'خولة', 'khawla', 'khaoula', 'khawlah'],
	['Ǧuwayriyya', 'جويرية', 'juwayriyya', 'juwayriya', 'juwairiya'],
	['Maymūna', 'ميمونة', 'maymuna', 'maimouna', 'maymunah'],
	['Sawda', 'سودة', 'sawda', 'sauda'],
	['Salmā', 'سلمى', 'salma'],
	['Ḥabība', 'حبيبة', 'habiba', 'habibah'],
	['Nusayba', 'نسيبة', 'nusayba', 'nousseiba', 'nusaybah'],
	['Hāǧar', 'هاجر', 'hajar', 'hagar', 'hadjer'],
	['Sāra', 'سارة', 'sara', 'sarah'],
	['Ḥalīma', 'حليمة', 'halima', 'halimah'],
	['Laylā', 'ليلى', 'layla', 'leila', 'laila', 'leyla'],
	['Yusrā', 'يسرى', 'yusra', 'yousra', 'yosra'],
	['Hind', 'هند', 'hind'],
	['Nūr', 'نور', 'nur', 'nour', 'noor'],
	['Īmān', 'إيمان', 'iman', 'imane', 'eman'],
	['Kawṯar', 'كوثر', 'kawthar', 'kaoutar', 'kawtar', 'kaouthar'],
	['Rīm', 'ريم', 'rim', 'reem'],
	['Umm Kulṯūm', 'أم كلثوم', 'ummkulthum', 'oumkalthoum'],
];

/** Provenienze (nisba) comuni. */
export const NISBAS: Entry[] = [
	['al-Maġribī', 'المغربي', 'almaghribi', 'maghribi', 'almaghrebi', 'maghrebi', 'marocchino', 'marocchina', 'marocco'],
	['al-Ǧazāʾirī', 'الجزائري', 'aljazairi', 'jazairi', 'djazairi', 'algerino', 'algerina', 'algeria'],
	['al-Tūnisī', 'التونسي', 'attunisi', 'tunisi', 'tounsi', 'tunisino', 'tunisina', 'tunisia'],
	['al-Miṣrī', 'المصري', 'almisri', 'misri', 'masri', 'egiziano', 'egiziana', 'egitto'],
	['al-Lībī', 'الليبي', 'allibi', 'libi', 'libico', 'libica', 'libia'],
	['al-Šāmī', 'الشامي', 'ashshami', 'shami', 'alshami'],
	['al-Sūrī', 'السوري', 'assuri', 'suri', 'siriano', 'siriana', 'siria'],
	['al-ʿIrāqī', 'العراقي', 'aliraqi', 'iraqi', 'iracheno', 'irachena'],
	['al-Yamanī', 'اليمني', 'alyamani', 'yamani', 'yemenita', 'yemen'],
	['al-Urdunī', 'الأردني', 'alurduni', 'urduni', 'giordano', 'giordana'],
	['al-Filasṭīnī', 'الفلسطيني', 'alfilastini', 'filastini', 'palestinese'],
	['al-Īṭālī', 'الإيطالي', 'alitali', 'itali', 'italiano', 'italiana', 'italia'],
	['al-Albānī', 'الألباني', 'alalbani', 'albani', 'albanese'],
	['al-Būsnī', 'البوسني', 'albusni', 'busni', 'bosniaco', 'bosniaca'],
	['al-Faransī', 'الفرنسي', 'alfaransi', 'faransi', 'fransi', 'francese'],
	['al-Isbānī', 'الإسباني', 'alisbani', 'isbani', 'spagnolo', 'spagnola'],
	['al-Almānī', 'الألماني', 'alalmani', 'almani', 'tedesco', 'tedesca'],
	['al-Brīṭānī', 'البريطاني', 'albritani', 'britani', 'inglese', 'britannico'],
	['al-Amrīkī', 'الأمريكي', 'alamriki', 'amriki', 'americano', 'americana'],
	['al-Turkī', 'التركي', 'alturki', 'turki', 'turco', 'turca'],
	['al-Kurdī', 'الكردي', 'alkurdi', 'kurdi', 'curdo', 'curda'],
	['al-Afġānī', 'الأفغاني', 'alafghani', 'afghani', 'afgano', 'afgana'],
	['al-Bākistānī', 'الباكستاني', 'albakistani', 'pakistani', 'pakistano', 'pakistana'],
	['al-Hindī', 'الهندي', 'alhindi', 'hindi', 'indiano', 'indiana'],
	['al-Bangālī', 'البنغالي', 'albangali', 'bangali', 'bengali', 'bengalese'],
	['al-Ṣūmālī', 'الصومالي', 'assumali', 'sumali', 'somali', 'somalo', 'somala'],
	['al-Ḥabašī', 'الحبشي', 'alhabashi', 'habashi', 'etiope', 'eritreo'],
	['al-Sūdānī', 'السوداني', 'assudani', 'sudani', 'sudanese'],
	['al-Mūrītānī', 'الموريتاني', 'almuritani', 'muritani', 'mauritano', 'mauritana'],
	['al-Sinighālī', 'السنغالي', 'assinighali', 'senegali', 'senegalese'],
	['al-Nayǧīrī', 'النيجيري', 'alnayjiri', 'nigeri', 'nigeriano', 'nigeriana'],
	['al-Ġānī', 'الغاني', 'alghani', 'ghanese'],
	['al-Saʿūdī', 'السعودي', 'assaudi', 'saudi', 'saudita'],
];

const key = (s: string) =>
	s
		.normalize('NFKD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z]/g, '');

const isArabic = (s: string) => /[\u0600-\u06ff]/.test(s);
const stripHarakat = (s: string) => s.replace(/[\u064b-\u065f\u0670\u0640]/g, '');

function lookup(list: Entry[], input: string): Entry | undefined {
	if (isArabic(input)) {
		const a = stripHarakat(input).replace(/\s+/g, ' ').trim();
		return list.find(([, ar]) => stripHarakat(ar) === a || stripHarakat(ar).replace(/^ال/, '') === a);
	}
	const k = key(input);
	if (!k) return undefined;
	return list.find(([din, , ...v]) => key(din) === k || v.includes(k) || v.includes(k.replace(/^(al|el|an|ad|as|ash|az|at|ar)/, '')));
}

/* ---- Resa approssimativa per i nomi non presenti negli elenchi ---- */

function latinToDin(s: string): string {
	let r = s
		.toLowerCase()
		.replace(/['’`]/g, 'ʿ')
		.replace(/sh/g, 'š')
		.replace(/kh/g, 'ḫ')
		.replace(/th/g, 'ṯ')
		.replace(/dh/g, 'ḏ')
		.replace(/gh/g, 'ġ')
		.replace(/dj|j/g, 'ǧ')
		.replace(/aa/g, 'ā')
		.replace(/ee|ii/g, 'ī')
		.replace(/oo|uu|ou/g, 'ū')
		.replace(/o/g, 'u')
		.replace(/e/g, 'i');
	r = r.replace(/(^|[\s-])(ʿ?)(\p{L})/gu, (_, sp, ain, c) => sp + ain + c.toUpperCase());
	return r.replace(/(^|\s)Al-/g, '$1al-');
}

const AR_CONS: Record<string, string> = {
	ا: 'ā', أ: 'ʾ', إ: 'ʾ', آ: 'ʾā', ء: 'ʾ', ؤ: 'ʾ', ئ: 'ʾ', ب: 'b', ت: 't', ث: 'ṯ', ج: 'ǧ', ح: 'ḥ', خ: 'ḫ', د: 'd', ذ: 'ḏ', ر: 'r',
	ز: 'z', س: 's', ش: 'š', ص: 'ṣ', ض: 'ḍ', ط: 'ṭ', ظ: 'ẓ', ع: 'ʿ', غ: 'ġ', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n',
	ه: 'h', ة: 'a', و: 'w', ي: 'y', ى: 'ā',
};

function arabicToDin(s: string): string {
	const words = stripHarakat(s).trim().split(/\s+/);
	return words
		.map((w) => {
			let art = '';
			if (w.startsWith('ال') && w.length > 2) {
				art = 'al-';
				w = w.slice(2);
			}
			let out = '';
			[...w].forEach((ch, i) => {
				const prev = out.slice(-1);
				if (ch === 'ي' && i > 0 && i < w.length - 1 && !/[aāīū]/.test(prev)) out += 'ī';
				else if (ch === 'و' && i > 0 && i < w.length - 1 && !/[aāīū]/.test(prev)) out += 'ū';
				else if (ch === 'ي' && i === w.length - 1) out += 'ī';
				else if ((ch === 'أ' || ch === 'إ' || ch === 'ا') && i === 0) out += ch === 'إ' ? 'i' : 'a';
				else out += AR_CONS[ch] ?? ch;
			});
			const word = out.charAt(0).toUpperCase() + out.slice(1);
			return art ? art + word : word;
		})
		.join(' ');
}

const LAT_AR: [RegExp, string][] = [
	[/sh/g, 'ش'], [/kh/g, 'خ'], [/th/g, 'ث'], [/dh/g, 'ذ'], [/gh/g, 'غ'], [/aa|ā/g, 'ا'], [/ee|ii|ī/g, 'ي'], [/oo|uu|ū|ou/g, 'و'],
	[/b/g, 'ب'], [/t/g, 'ت'], [/j|ǧ/g, 'ج'], [/ḥ/g, 'ح'], [/ḫ/g, 'خ'], [/d/g, 'د'], [/r/g, 'ر'], [/z/g, 'ز'], [/s/g, 'س'],
	[/š/g, 'ش'], [/ṣ/g, 'ص'], [/ḍ/g, 'ض'], [/ṭ/g, 'ط'], [/ẓ/g, 'ظ'], [/['’ʿ`]/g, 'ع'], [/f/g, 'ف'], [/q/g, 'ق'], [/k|c/g, 'ك'],
	[/l/g, 'ل'], [/m/g, 'م'], [/n/g, 'ن'], [/h/g, 'ه'], [/w|v/g, 'و'], [/y/g, 'ي'], [/p/g, 'ب'], [/g/g, 'غ'], [/x/g, 'كس'],
];

function latinToArabic(s: string): string {
	return s
		.toLowerCase()
		.split(/\s+/)
		.map((w) => {
			let art = '';
			const m = /^(al|el)-?(.+)$/.exec(w);
			if (m) {
				art = 'ال';
				w = m[2];
			}
			let r = w.replace(/^[aeiou]/, 'ا');
			for (const [re, ar] of LAT_AR) r = r.replace(re, ar);
			r = r.replace(/i$/, 'ي').replace(/a$/, 'ة').replace(/[aeiou]/g, '');
			return art + r.replace(/-/g, '');
		})
		.join(' ');
}

export interface Rendering {
	din: string;
	ar: string;
	/** true se una parte non è stata trovata negli elenchi (resa approssimativa). */
	approx: boolean;
}

export function renderPart(list: Entry[], input: string): Rendering {
	const s = input.trim();
	if (!s) return { din: '', ar: '', approx: false };
	const hit = lookup(list, s);
	if (hit) return { din: hit[0], ar: hit[1], approx: false };
	return isArabic(s)
		? { din: arabicToDin(s), ar: s, approx: true }
		: { din: latinToDin(s), ar: latinToArabic(s), approx: true };
}

/** «Abū» + nome + provenienza → firma completa. */
export function composeKunya(prefix: 'abu' | 'umm', name: string, nisba = ''): Rendering {
	const n = renderPart(NAMES, name);
	const ns = renderPart(NISBAS, nisba);
	if (!n.din) return { din: '', ar: '', approx: false };
	const p = prefix === 'umm' ? { din: 'Umm', ar: 'أم' } : { din: 'Abū', ar: 'أبو' };
	return {
		din: [p.din, n.din, ns.din].filter(Boolean).join(' '),
		ar: [p.ar, n.ar, ns.ar].filter(Boolean).join(' '),
		approx: n.approx || ns.approx,
	};
}

/* ---- Firma scritta liberamente: «Abu Abdillah al-Maghribi», «أم مريم»… ---- */

const LINKS: [din: string, ar: string, ...variants: string[]][] = [
	['Abū', 'أبو', 'abu', 'abou', 'abo', 'aboo', 'abi', 'aba', 'ابو', 'أبو', 'أبي', 'ابي'],
	['Umm', 'أم', 'umm', 'um', 'oum', 'oumm', 'om', 'ام', 'أم'],
	['ibn', 'بن', 'ibn', 'bin', 'ben', 'ebn', 'بن', 'ابن', 'إبن'],
	['bint', 'بنت', 'bint', 'bent', 'بنت'],
];

const linkOf = (t: string) => {
	const k = isArabic(t) ? stripHarakat(t) : key(t);
	return LINKS.find(([, , ...v]) => v.includes(k));
};

/**
 * Trascrive una firma scritta come si vuole (lettere latine o arabe):
 * riconosce Abū/Umm/ibn/bint, i nomi e le provenienze più diffusi (anche di
 * più parole, es. «abd allah»), e rende il resto in modo approssimativo.
 */
export function transcribeSignature(text: string): Rendering {
	const toks = text.replace(/[,;.]+/g, ' ').trim().split(/\s+/).filter(Boolean).slice(0, 8);
	const din: string[] = [];
	const ar: string[] = [];
	let approx = false;
	for (let i = 0; i < toks.length; ) {
		const l = linkOf(toks[i]);
		if (l) {
			din.push(din.length ? l[0] : l[0].charAt(0).toUpperCase() + l[0].slice(1));
			ar.push(l[1]);
			i++;
			continue;
		}
		let hit: Entry | undefined;
		let used = 1;
		for (let n = Math.min(3, toks.length - i); n >= 1 && !hit; n--) {
			const chunk = toks.slice(i, i + n).join(' ');
			hit = lookup(NAMES, chunk) ?? lookup(NISBAS, chunk);
			// «Abdillah», «Abdirrahman»: forma al genitivo dopo Abū/Umm.
			if (!hit && !isArabic(chunk)) hit = lookup(NAMES, chunk.replace(/^abdi/i, 'abdu'));
			if (hit) used = n;
		}
		if (hit) {
			din.push(hit[0]);
			ar.push(hit[1]);
		} else {
			const r = isArabic(toks[i])
				? { din: arabicToDin(toks[i]), ar: toks[i] }
				: { din: latinToDin(toks[i]), ar: latinToArabic(toks[i]) };
			din.push(r.din);
			ar.push(r.ar);
			approx = true;
		}
		i += used;
	}
	return { din: din.join(' '), ar: ar.join(' '), approx };
}
