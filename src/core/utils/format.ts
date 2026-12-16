// Sayı biçimi: Türkçede ondalık virgül, İngilizcede nokta; TeX'e güvenli dönüşüm.
import { EN } from '../../i18n';

const LOC = EN ? 'en-US' : 'tr-TR';
const DEC = EN ? '.' : ',';
const TEXDEC = EN ? '.' : '{,}';

export function fmt(x: number, digits = 4): string {
  if (!Number.isFinite(x)) return String(x);
  if (Number.isInteger(x)) return x.toLocaleString(LOC, { useGrouping: false });
  const r = Number(x.toFixed(digits));
  return r.toLocaleString(LOC, { maximumFractionDigits: digits, useGrouping: false });
}

/** p-değeri: çok küçükse "< 0,0001" */
export function fmtP(p: number): string {
  if (p < 0.0001) return `< 0${DEC}0001`;
  return fmt(p, 4);
}

/** TeX içinde ondalık virgül boşluk üretmesin diye {,} kullanılır. */
export function tex(x: number, digits = 4): string {
  return fmt(x, digits).replace(',', '{,}');
}

export function texP(p: number): string {
  return p < 0.0001 ? `< 0${TEXDEC}0001` : '= ' + tex(p, 4);
}

/** Sabit ondalıkla (tablo değerleri için: 0,700) */
export function fmtFixed(x: number, digits = 3): string {
  return x.toFixed(digits).replace('.', DEC).replace('-', '−');
}
