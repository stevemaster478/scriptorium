// Calcolo astronomico degli orari delle preghiere e della direzione della Qibla.
// Tutto avviene nel browser: la posizione non viene mai inviata a nessuno.

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const sin = (d: number) => Math.sin(rad(d));
const cos = (d: number) => Math.cos(rad(d));
const tan = (d: number) => Math.tan(rad(d));
const asin = (x: number) => deg(Math.asin(x));
const acos = (x: number) => deg(Math.acos(x));
const atan2 = (y: number, x: number) => deg(Math.atan2(y, x));
const fix = (a: number, b: number) => ((a % b) + b) % b;

export type MethodId = 'mwl' | 'umm-al-qura';
export const METHODS: Record<MethodId, { label: string; fajr: number; isha: { angle: number } | { minutes: number } }> = {
	mwl: { label: 'Lega del Mondo Islamico (Fağr 18°, ʿIšāʾ 17°)', fajr: 18, isha: { angle: 17 } },
	'umm-al-qura': { label: 'Umm al-Qurā, Makka (Fağr 18,5°, ʿIšāʾ 90 min dopo il Maġrib)', fajr: 18.5, isha: { minutes: 90 } },
};

export interface PrayerOptions {
	lat: number;
	lng: number;
	/** Fuso orario IANA, es. Europe/Rome */
	tz: string;
	method: MethodId;
	/** 1 = ombra uguale all'oggetto (maggioranza), 2 = il doppio (ḥanafī) */
	asr: 1 | 2;
}

export interface PrayerTimes {
	fajr: Date;
	sunrise: Date;
	dhuhr: Date;
	asr: Date;
	maghrib: Date;
	isha: Date;
	/** Metà della notte (tra Maġrib e Fağr): fine del tempo scelto per l'ʿIšāʾ. */
	midnight: Date;
	/** Inizio dell'ultimo terzo della notte. */
	lastThird: Date;
	/** Inizio del Ḍuḥā: il sole si è alzato «di una lancia» (circa 15 minuti dopo l'alba). */
	duha: Date;
	/** Il sole allo zenit: da qui fino all'inizio dello Ẓuhr la preghiera volontaria è vietata. */
	zenith: Date;
}

function julian(y: number, m: number, d: number) {
	if (m <= 2) {
		y -= 1;
		m += 12;
	}
	const A = Math.floor(y / 100);
	const B = 2 - A + Math.floor(A / 4);
	return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sun(jd: number) {
	const D = jd - 2451545.0;
	const g = fix(357.529 + 0.98560028 * D, 360);
	const q = fix(280.459 + 0.98564736 * D, 360);
	const L = fix(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360);
	const e = 23.439 - 0.00000036 * D;
	const RA = fix(atan2(cos(e) * sin(L), cos(L)) / 15, 24);
	return { decl: asin(sin(e) * sin(L)), eqt: q / 15 - RA };
}

/** Scarto in ore del fuso `tz` rispetto a UTC, nel giorno indicato. */
export function tzOffset(tz: string, date: Date): number {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: tz,
		hourCycle: 'h23',
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
		hour: 'numeric',
		minute: 'numeric',
	}).formatToParts(date);
	const n = (t: string) => Number(parts.find((p) => p.type === t)?.value);
	const asUTC = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'));
	return (asUTC - Math.floor(date.getTime() / 60000) * 60000) / 3600000;
}

/** Calendario del giorno (anno, mese, giorno) nel fuso indicato. */
export function prayerTimes(y: number, m: number, d: number, o: PrayerOptions): PrayerTimes {
	const jd0 = julian(y, m, d) - o.lng / (15 * 24);
	const meth = METHODS[o.method];

	const mid = (t: number) => fix(12 - sun(jd0 + t / 24).eqt, 24);
	const angleTime = (angle: number, t: number, before: boolean) => {
		const { decl } = sun(jd0 + t / 24);
		const T = acos((-sin(angle) - sin(decl) * sin(o.lat)) / (cos(decl) * cos(o.lat))) / 15;
		return mid(t) + (before ? -T : T);
	};
	const asrTime = (t: number) => {
		const { decl } = sun(jd0 + t / 24);
		const angle = -deg(Math.atan(1 / (o.asr + tan(Math.abs(o.lat - decl)))));
		return angleTime(angle, t, false);
	};

	// Due passaggi: il secondo parte dalle stime del primo.
	let t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, isha: 18 };
	for (let i = 0; i < 2; i++) {
		t = {
			fajr: angleTime(meth.fajr, t.fajr, true),
			sunrise: angleTime(HORIZON, t.sunrise, true),
			dhuhr: mid(t.dhuhr),
			asr: asrTime(t.asr),
			sunset: angleTime(HORIZON, t.sunset, false),
			isha: 'angle' in meth.isha ? angleTime(meth.isha.angle, t.isha, false) : t.sunset,
		};
	}
	if ('minutes' in meth.isha) t.isha = t.sunset + meth.isha.minutes / 60;

	// Latitudini alte: solo se il crepuscolo non arriva davvero (il sole non scende
	// abbastanza), si usa una frazione della notte proporzionale all'angolo.
	const night = 24 - (t.sunset - t.sunrise);
	const portion = (a: number) => (a / 60) * night;
	if (!Number.isFinite(t.fajr)) t.fajr = t.sunrise - portion(meth.fajr);
	if ('angle' in meth.isha && !Number.isFinite(t.isha)) t.isha = t.sunset + portion(meth.isha.angle);

	const at = (h: number) => Date.UTC(y, m - 1, d) + (h - o.lng / 15) * 3600000;
	// Margini di prudenza (tamkīn), arrotondando al minuto nella direzione più sicura:
	// la fine del tempo del Fağr (alba) un po' prima, l'inizio delle altre preghiere un po' dopo.
	const later = (ms: number, min: number) => new Date(Math.ceil(ms / MIN) * MIN + min * MIN);
	const earlier = (ms: number, min: number) => new Date(Math.floor(ms / MIN) * MIN - min * MIN);
	// Notte: dal Maġrib al Fağr del giorno dopo (stimato con quello di oggi).
	const nightLen = 24 - t.sunset + t.fajr;
	return {
		fajr: later(at(t.fajr), 0),
		sunrise: earlier(at(t.sunrise), 2),
		dhuhr: later(at(t.dhuhr), 3),
		asr: later(at(t.asr), 2),
		maghrib: later(at(t.sunset), 2),
		isha: later(at(t.isha), 2),
		midnight: earlier(at(t.sunset + nightLen / 2), 0),
		lastThird: later(at(t.sunset + (2 * nightLen) / 3), 0),
		duha: later(at(t.sunrise), 15),
		// Ibn ʿUṯaymīn: circa dieci minuti prima dello Ẓuhr.
		zenith: earlier(at(t.dhuhr), 10),
	};
}

const MIN = 60000;
/** Altezza del sole all'alba e al tramonto: rifrazione «islamica» di 1° (bordo superiore del disco). */
const HORIZON = 1.0;

export const KAABA = { lat: 21.422487, lng: 39.826206 };

/** Direzione della Qibla in gradi da nord, in senso orario. */
export function qibla(lat: number, lng: number): number {
	const dl = KAABA.lng - lng;
	return fix(atan2(sin(dl), cos(lat) * tan(KAABA.lat) - sin(lat) * cos(dl)), 360);
}

/** Distanza dalla Kaʿba in km. */
export function distanceToKaaba(lat: number, lng: number): number {
	const dLat = rad(KAABA.lat - lat);
	const dLng = rad(KAABA.lng - lng);
	const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dLng / 2) ** 2;
	return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export interface City {
	id: string;
	name: string;
	lat: number;
	lng: number;
	tz: string;
}

const it = (id: string, name: string, lat: number, lng: number): City => ({ id, name, lat, lng, tz: 'Europe/Rome' });
export const CITIES: City[] = [
	it('ancona', 'Ancona', 43.6158, 13.5189),
	it('bari', 'Bari', 41.1171, 16.8719),
	it('bergamo', 'Bergamo', 45.6983, 9.6773),
	it('bologna', 'Bologna', 44.4949, 11.3426),
	it('bolzano', 'Bolzano', 46.4983, 11.3548),
	it('brescia', 'Brescia', 45.5416, 10.2118),
	it('cagliari', 'Cagliari', 39.2238, 9.1217),
	it('catania', 'Catania', 37.5079, 15.083),
	it('firenze', 'Firenze', 43.7696, 11.2558),
	it('genova', 'Genova', 44.4056, 8.9463),
	it('milano', 'Milano', 45.4642, 9.19),
	it('modena', 'Modena', 44.6471, 10.9252),
	it('napoli', 'Napoli', 40.8518, 14.2681),
	it('padova', 'Padova', 45.4064, 11.8768),
	it('palermo', 'Palermo', 38.1157, 13.3615),
	it('parma', 'Parma', 44.8015, 10.3279),
	it('perugia', 'Perugia', 43.1107, 12.3908),
	it('pescara', 'Pescara', 42.4618, 14.2161),
	it('reggio-calabria', 'Reggio Calabria', 38.1105, 15.6613),
	it('reggio-emilia', 'Reggio Emilia', 44.6989, 10.6297),
	it('roma', 'Roma', 41.9028, 12.4964),
	it('torino', 'Torino', 45.0703, 7.6869),
	it('trento', 'Trento', 46.0748, 11.1217),
	it('trieste', 'Trieste', 45.6495, 13.7768),
	it('venezia', 'Venezia', 45.4408, 12.3155),
	it('verona', 'Verona', 45.4384, 10.9916),
	{ id: 'lugano', name: 'Lugano (Svizzera)', lat: 46.0037, lng: 8.9511, tz: 'Europe/Zurich' },
	{ id: 'makka', name: 'Makka', lat: 21.4225, lng: 39.8262, tz: 'Asia/Riyadh' },
	{ id: 'madina', name: 'al-Madīna', lat: 24.4672, lng: 39.6111, tz: 'Asia/Riyadh' },
	{ id: 'casablanca', name: 'Casablanca (Marocco)', lat: 33.5731, lng: -7.5898, tz: 'Africa/Casablanca' },
	{ id: 'tunisi', name: 'Tunisi (Tunisia)', lat: 36.8065, lng: 10.1815, tz: 'Africa/Tunis' },
	{ id: 'il-cairo', name: 'Il Cairo (Egitto)', lat: 30.0444, lng: 31.2357, tz: 'Africa/Cairo' },
];
