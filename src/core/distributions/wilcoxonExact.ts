import { L } from '../../i18n';
/**
 * Wilcoxon işaret sıralaması istatistiğinin (T+) H0 altındaki kesin dağılımı.
 * H0 altında her sıra 1/2 olasılıkla "+" işaret alır; T+ = işaretli sıraların toplamı.
 * Dinamik programlama: c_n(s) = c_{n-1}(s) + c_{n-1}(s - n). R'daki dsignrank/psignrank ile aynı.
 */

const cache = new Map<number, Float64Array>();

/** P(T+ = s), s = 0..n(n+1)/2 */
export function dsignrankAll(n: number): Float64Array {
  if (!Number.isInteger(n) || n < 1) throw new Error(L('n pozitif tamsayı olmalı', 'n must be a positive integer'));
  const hit = cache.get(n);
  if (hit) return hit;
  const N = (n * (n + 1)) / 2;
  let c = new Float64Array(N + 1);
  c[0] = 1;
  for (let k = 1; k <= n; k++) {
    const next = new Float64Array(N + 1);
    for (let s = 0; s <= N; s++) {
      next[s] = c[s] + (s >= k ? c[s - k] : 0);
    }
    c = next;
  }
  const total = Math.pow(2, n);
  const p = c.map((v) => v / total);
  cache.set(n, p);
  return p;
}

/** P(T+ ≤ t). t kesirli olabilir (eşit değerlerde ortalama sıra): ⌊t⌋ kullanılır. */
export function psignrank(t: number, n: number): number {
  const d = dsignrankAll(n);
  const k = Math.floor(t + 1e-9);
  if (k < 0) return 0;
  let s = 0;
  for (let i = 0; i <= Math.min(k, d.length - 1); i++) s += d[i];
  return Math.min(1, s);
}

/** P(T+ ≥ t) */
export function psignrankUpper(t: number, n: number): number {
  const d = dsignrankAll(n);
  const k = Math.ceil(t - 1e-9);
  let s = 0;
  for (let i = Math.max(0, k); i < d.length; i++) s += d[i];
  return Math.min(1, s);
}

/**
 * Kritik değer (ders kitabı tablo kuralı):
 * P(T ≤ Tc) ≤ q koşulunu sağlayan EN BÜYÜK Tc. Hiçbiri sağlamıyorsa null.
 * q: tek yönlüde α, çift yönlüde α/2.
 */
export function signrankCritical(n: number, q: number): number | null {
  const d = dsignrankAll(n);
  let cum = 0;
  let crit: number | null = null;
  for (let t = 0; t < d.length; t++) {
    cum += d[t];
    if (cum <= q + 1e-12) crit = t;
    else break;
  }
  return crit;
}

/** Tablo/doğrulama için sınır: bunun üstünde kesin dağılım yerine normal yaklaşım. */
export const SIGNRANK_EXACT_MAX_N = 50;
