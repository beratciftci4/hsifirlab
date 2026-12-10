/**
 * Kendall tau: eşit değer yokken uyumlu çift sayısı T'nin H0 altındaki kesin dağılımı.
 * T'nin dağılımı permütasyonlardaki ters çevrim (inversion) sayısının dağılımıdır (Mahonian sayıları).
 * R'daki cor.test(method = "kendall") n < 50 için aynı dağılımı kullanır.
 */
const cache = new Map<number, Float64Array>();

export const KENDALL_EXACT_MAX = 50;

/** P(T = t), t = 0..n(n−1)/2 */
export function dkendallAll(n: number): Float64Array {
  const hit = cache.get(n);
  if (hit) return hit;
  const M = (n * (n - 1)) / 2;
  let c = new Float64Array(M + 1);
  c[0] = 1;
  for (let k = 2; k <= n; k++) {
    // yeni eleman 0..k−1 ters çevrim ekler; değerleri olasılık olarak tutmak için k'ya bölünür
    const next = new Float64Array(M + 1);
    let window = 0;
    for (let s = 0; s <= M; s++) {
      window += c[s];
      if (s - k >= 0) window -= c[s - k];
      next[s] = window / k;
    }
    c = next;
  }
  cache.set(n, c);
  return c;
}

export function pkendallLower(t: number, n: number): number {
  const d = dkendallAll(n);
  let s = 0;
  for (let i = 0; i <= Math.min(Math.floor(t + 1e-9), d.length - 1); i++) s += d[i];
  return Math.min(1, s);
}
export function pkendallUpper(t: number, n: number): number {
  const d = dkendallAll(n);
  let s = 0;
  for (let i = Math.max(0, Math.ceil(t - 1e-9)); i < d.length; i++) s += d[i];
  return Math.min(1, s);
}
