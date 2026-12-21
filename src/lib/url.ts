// Costruisce un URL interno tenendo conto del percorso base (GitHub Pages).
export function url(path = ''): string {
	if (/^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('mailto:')) return path;
	const base = import.meta.env.BASE_URL.replace(/\/$/, '');
	if (base && (path === base || path.startsWith(base + '/'))) return path;
	return `${base}/${path.replace(/^\//, '')}`;
}

export function formatDate(date: Date): string {
	return date.toLocaleDateString('it-IT', { year: 'numeric', month: 'long', day: 'numeric' });
}
