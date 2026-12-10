import { lchoose } from './binomial';

/**
 * Kolmogorov-Smirnov dağılımları. R'daki ks.test ile aynı algoritmalar:
 * - pkolmogorov2x: tek örneklem, çift yönlü kesin P(D_n < d) (Marsaglia, Tsang & Wang 2003)
 * - pkolmogorov1x: tek örneklem, tek yönlü kesin P(D⁺_n < d) (Birnbaum & Tingey)
 * - pkstwo: asimptotik Kolmogorov dağılımı P(K ≤ x)
 * - psmirnov: iki örneklem kesin P(D < q)
 */

export function pkolmogorov2x(d: number, n: number): number {
  if (d <= 0) return 0;
  if (d >= 1) return 1;
  const k = Math.floor(n * d) + 1;
  const m = 2 * k - 1;
  const h = k - n * d;
  const H = new Float64Array(m * m);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) H[i * m + j] = i - j + 1 < 0 ? 0 : 1;
  for (let i = 0; i < m; i++) {
    H[i * m] -= Math.pow(h, i + 1);
    H[(m - 1) * m + i] -= Math.pow(h, m - i);
  }
  H[(m - 1) * m] += 2 * h - 1 > 0 ? Math.pow(2 * h - 1, m) : 0;
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    if (i - j + 1 > 0) for (let g = 1; g <= i - j + 1; g++) H[i * m + j] /= g;
  }
  const { M: Q, e: eQ } = mPower(H, 0, m, n);
  let s = Q[(k - 1) * m + k - 1];
  let e = eQ;
  for (let i = 1; i <= n; i++) {
    s = (s * i) / n;
    if (s < 1e-140) { s *= 1e140; e -= 140; }
  }
  return Math.min(1, Math.max(0, s * Math.pow(10, e)));
}

function mMultiply(A: Float64Array, B: Float64Array, m: number): Float64Array {
  const C = new Float64Array(m * m);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    let s = 0;
    for (let k = 0; k < m; k++) s += A[i * m + k] * B[k * m + j];
    C[i * m + j] = s;
  }
  return C;
}

function mPower(A: Float64Array, eA: number, m: number, n: number): { M: Float64Array; e: number } {
  if (n === 1) return { M: A.slice(), e: eA };
  const half = mPower(A, eA, m, Math.floor(n / 2));
  let B = mMultiply(half.M, half.M, m);
  let eB = 2 * half.e;
  if (n % 2 === 1) { B = mMultiply(A, B, m); eB = eA + eB; }
  if (B[Math.floor(m / 2) * m + Math.floor(m / 2)] > 1e140) {
    for (let i = 0; i < m * m; i++) B[i] *= 1e-140;
    eB += 140;
  }
  return { M: B, e: eB };
}

/** P(D⁺_n < d) */
export function pkolmogorov1x(d: number, n: number): number {
  if (d <= 0) return 0;
  if (d >= 1) return 1;
  let s = 0;
  for (let j = 0; j <= Math.floor(n * (1 - d)); j++) {
    s += Math.exp(lchoose(n, j) + (n - j) * Math.log(1 - d - j / n) + (j - 1) * Math.log(d + j / n));
  }
  return 1 - d * s;
}

/** Asimptotik Kolmogorov: P(K ≤ x) */
export function pkstwo(x: number, tol = 1e-12): number {
  if (x <= 0) return 0;
  if (x < 1) {
    const z = -(Math.PI * Math.PI) / 8 / (x * x);
    const w = Math.log(x);
    let s = 0;
    for (let k = 1; k < 1000; k += 2) s += Math.exp(k * k * z - w);
    return s / 0.398942280401432677939946059934;
  }
  const z = -2 * x * x;
  let s = -1, k = 1, old = 0, nw = 1;
  while (Math.abs(old - nw) > tol) {
    old = nw;
    nw += 2 * s * Math.exp(z * k * k);
    s *= -1;
    k++;
  }
  return nw;
}

/** İki örneklem kesin: P(D < q). twoSided=false ise D⁺ = max(F_x − F_y) */
export function psmirnov(q: number, m: number, n: number, twoSided: boolean): number {
  const mn = m * n;
  const qq = (0.5 + Math.floor(q * mn - 1e-7)) / mn;
  const u = new Float64Array(n + 1);
  const bad = (i: number, j: number) => (twoSided ? Math.abs(i / m - j / n) : i / m - j / n) > qq;
  for (let j = 0; j <= n; j++) u[j] = bad(0, j) ? 0 : 1;
  for (let i = 1; i <= m; i++) {
    const w = i / (i + n);
    u[0] = bad(i, 0) ? 0 : w * u[0];
    for (let j = 1; j <= n; j++) u[j] = bad(i, j) ? 0 : w * u[j] + u[j - 1];
  }
  return Math.min(1, Math.max(0, u[n]));
}

/** Monoton azalan p(d) fonksiyonunda p(d) ≤ α olan en küçük d (ikiye bölme) */
export function criticalD(pOf: (d: number) => number, alpha: number): number {
  let lo = 0, hi = 1;
  for (let it = 0; it < 60; it++) {
    const mid = (lo + hi) / 2;
    if (pOf(mid) <= alpha) hi = mid; else lo = mid;
  }
  return hi;
}
