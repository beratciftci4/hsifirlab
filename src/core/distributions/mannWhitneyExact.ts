/**
 * Mann-Whitney U (= R'daki W) istatistiğinin H0 altındaki kesin dağılımı, eşit değer yokken.
 * p_{m,n}(u) = m/(m+n) · p_{m-1,n}(u − n) + n/(m+n) · p_{m,n-1}(u). R'daki dwilcox ile aynı.
 */
const cache = new Map<string, Float64Array>();

export function dwilcoxAll(m: number, n: number): Float64Array {
  const key = `${m},${n}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let res: Float64Array;
  if (m === 0 || n === 0) {
    res = new Float64Array(1);
    res[0] = 1;
  } else {
    const a = dwilcoxAll(m - 1, n); // u − n kaydırmalı
    const b = dwilcoxAll(m, n - 1);
    res = new Float64Array(m * n + 1);
    const wa = m / (m + n), wb = n / (m + n);
    for (let u = 0; u <= m * n; u++) {
      res[u] = (u - n >= 0 && u - n < a.length ? wa * a[u - n] : 0) + (u < b.length ? wb * b[u] : 0);
    }
  }
  cache.set(key, res);
  return res;
}

/** P(U ≤ u); kesirli u (eşit değerlerde) için ⌊u⌋ */
export function pwilcox(u: number, m: number, n: number): number {
  const d = dwilcoxAll(m, n);
  const k = Math.floor(u + 1e-9);
  let s = 0;
  for (let i = 0; i <= Math.min(k, d.length - 1); i++) s += d[i];
  return Math.min(1, s);
}

/** Tablo kuralı: P(U ≤ u) ≤ q koşulunu sağlayan en büyük u */
export function wilcoxCritical(m: number, n: number, q: number): number | null {
  const d = dwilcoxAll(m, n);
  let cum = 0, crit: number | null = null;
  for (let u = 0; u < d.length; u++) {
    cum += d[u];
    if (cum <= q + 1e-12) crit = u;
    else break;
  }
  return crit;
}

export const MW_EXACT_MAX = 50;
