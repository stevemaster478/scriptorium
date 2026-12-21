import { statSync } from 'node:fs';
import { join } from 'node:path';

export type MediaKind = 'image' | 'video' | 'audio' | 'pdf' | 'text' | 'document' | 'archive' | 'other';

const KINDS: Record<Exclude<MediaKind, 'other'>, string[]> = {
	image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg', 'bmp', 'ico'],
	video: ['mp4', 'webm', 'ogv', 'mov', 'm4v'],
	audio: ['mp3', 'ogg', 'oga', 'opus', 'wav', 'm4a', 'aac', 'flac', 'weba'],
	pdf: ['pdf'],
	text: ['txt', 'md', 'csv', 'json', 'xml'],
	document: ['doc', 'docx', 'odt', 'rtf', 'xls', 'xlsx', 'ods', 'ppt', 'pptx', 'odp', 'epub'],
	archive: ['zip', 'rar', '7z', 'tar', 'gz'],
};

const MIME: Record<string, string> = {
	mp4: 'video/mp4',
	m4v: 'video/mp4',
	webm: 'video/webm',
	ogv: 'video/ogg',
	mov: 'video/quicktime',
	mp3: 'audio/mpeg',
	ogg: 'audio/ogg',
	oga: 'audio/ogg',
	opus: 'audio/ogg',
	wav: 'audio/wav',
	m4a: 'audio/mp4',
	aac: 'audio/aac',
	flac: 'audio/flac',
	weba: 'audio/webm',
};

export const KIND_LABEL: Record<MediaKind, string> = {
	image: 'Immagine',
	video: 'Video',
	audio: 'Audio',
	pdf: 'PDF',
	text: 'Testo',
	document: 'Documento',
	archive: 'Archivio',
	other: 'File',
};

export function extension(file: string): string {
	return file.split('?')[0].split('.').pop()?.toLowerCase() ?? '';
}

export function kindOf(file: string): MediaKind {
	const ext = extension(file);
	for (const [kind, exts] of Object.entries(KINDS)) if (exts.includes(ext)) return kind as MediaKind;
	return 'other';
}

export function mimeOf(file: string): string | undefined {
	return MIME[extension(file)];
}

export function fileName(file: string): string {
	return decodeURIComponent(file.split('/').pop() ?? file);
}

/** Dimensione leggibile di un file in public/ (calcolata in fase di build). */
export function fileSize(file: string): string | undefined {
	if (!file.startsWith('/')) return undefined;
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	const local = decodeURIComponent(base && file.startsWith(base + '/') ? file.slice(base.length) : file);
	// Gli allegati di Obsidian stanno in src/content/allegati, gli altri in public/.
	const path = local.startsWith('/media/allegati/')
		? join(process.cwd(), 'src', 'content', 'allegati', local.slice('/media/allegati/'.length))
		: join(process.cwd(), 'public', local);
	try {
		const bytes = statSync(path).size;
		const units = ['B', 'KB', 'MB', 'GB'];
		let n = bytes;
		let i = 0;
		while (n >= 1024 && i < units.length - 1) {
			n /= 1024;
			i++;
		}
		return `${n.toLocaleString('it-IT', { maximumFractionDigits: i ? 1 : 0 })} ${units[i]}`;
	} catch {
		return undefined;
	}
}
