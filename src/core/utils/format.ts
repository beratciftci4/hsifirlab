// Türkçe sayı biçimi (ondalık virgül) ve TeX'e güvenli dönüşüm.

export function fmt(x: number, digits = 4): string {
  if (!Number.isFinite(x)) return String(x);
  if (Number.isInteger(x)) return x.toLocaleString('tr-TR', { useGrouping: false });
  const r = Number(x.toFixed(digits));
  return r.toLocaleString('tr-TR', { maximumFractionDigits: digits, useGrouping: false });
}

/** p-değeri: çok küçükse "< 0,0001" */
export function fmtP(p: number): string {
  if (p < 0.0001) return '< 0,0001';
  return fmt(p, 4);
}

/** TeX içinde ondalık virgül boşluk üretmesin diye {,} kullanılır. */
export function tex(x: number, digits = 4): string {
  return fmt(x, digits).replace(',', '{,}');
}

export function texP(p: number): string {
  return p < 0.0001 ? '< 0{,}0001' : '= ' + tex(p, 4);
}

/** Sabit ondalıkla (tablo değerleri için: 0,700) */
export function fmtFixed(x: number, digits = 3): string {
  return x.toFixed(digits).replace('.', ',').replace('-', '−');
}
