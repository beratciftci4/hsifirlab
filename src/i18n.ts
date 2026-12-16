// Dil seçimi: sayfa açılırken bir kez okunur; dil değişince sayfa yeniden yüklenir.
// Böylece modül düzeyindeki metinler (test bilgi kartları vb.) de doğru dilde oluşur.
export type Lang = 'tr' | 'en';
const KEY = 'hsifir-lang';

function detect(): Lang {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'tr') return q;
    const s = localStorage.getItem(KEY);
    if (s === 'en' || s === 'tr') return s;
  } catch { /* depolama kapalı olabilir */ }
  try { if (typeof navigator !== 'undefined' && !navigator.language?.toLowerCase().startsWith('tr')) return 'en'; } catch {}
  return 'tr';
}

export const LANG: Lang = typeof window === 'undefined' ? 'tr' : detect();
export const EN = LANG === 'en';

/** Türkçe / İngilizce metin seçimi */
export function L<T>(tr: T, en: T): T {
  return EN ? en : tr;
}

export function setLang(l: Lang) {
  try { localStorage.setItem(KEY, l); } catch {}
  try {
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    location.replace(u.toString());
    location.reload();
  } catch { location.reload(); }
}
