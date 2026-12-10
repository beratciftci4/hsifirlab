/**
 * Binom dağılımı: işaret testi, binom testi ve McNemar'ın kesin hali için.
 * Olasılıklar log-gamma ile hesaplanır; büyük n'de taşma olmaz.
 */

function lgamma(x: number): number {
  // Lanczos yaklaşımı (g = 7), çift duyarlıkta ~15 basamak
  const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

export function lchoose(n: number, k: number): number {
  return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1);
}

/** P(X = k), X ~ Bin(n, p) */
export function dbinom(k: number, n: number, p: number): number {
  if (k < 0 || k > n || !Number.isInteger(k)) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
}

export function dbinomAll(n: number, p: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => dbinom(k, n, p));
}

/** P(X ≤ k) */
export function pbinom(k: number, n: number, p: number): number {
  const kk = Math.floor(k + 1e-9);
  if (kk < 0) return 0;
  if (kk >= n) return 1;
  let s = 0;
  for (let i = 0; i <= kk; i++) s += dbinom(i, n, p);
  return Math.min(1, s);
}

/** P(X ≥ k) */
export function pbinomUpper(k: number, n: number, p: number): number {
  const kk = Math.ceil(k - 1e-9);
  if (kk <= 0) return 1;
  let s = 0;
  for (let i = kk; i <= n; i++) s += dbinom(i, n, p);
  return Math.min(1, s);
}

/** Tablo kuralı: P(X ≤ k) ≤ q koşulunu sağlayan en büyük k (yoksa null) */
export function binomCritical(n: number, p: number, q: number): number | null {
  let cum = 0;
  let crit: number | null = null;
  for (let k = 0; k <= n; k++) {
    cum += dbinom(k, n, p);
    if (cum <= q + 1e-12) crit = k;
    else break;
  }
  return crit;
}
