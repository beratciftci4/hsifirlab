/**
 * Shapiro-Wilk W testi: Royston (1995) AS R94 algoritması.
 * R'daki shapiro.test ve SciPy'deki stats.shapiro ile aynı yöntem (3 ≤ n ≤ 5000).
 */
import { pnorm, qnorm } from './normal';
import { L } from '../../i18n';

function poly(cc: number[], x: number): number {
  let ret = cc[0];
  if (cc.length > 1) {
    let p = x * cc[cc.length - 1];
    for (let j = cc.length - 2; j > 0; j--) p = (p + cc[j]) * x;
    ret += p;
  }
  return ret;
}

export function shapiroWilk(data: number[]): { W: number; p: number; a: number[] } {
  const x = [...data].sort((u, v) => u - v);
  const n = x.length;
  if (n < 3) throw new Error(L('Shapiro-Wilk için en az 3 gözlem gerekir.', 'Shapiro-Wilk needs at least 3 observations.'));
  if (n > 5000) throw new Error(L('Shapiro-Wilk en fazla 5000 gözlem için tanımlıdır.', 'Shapiro-Wilk is defined for at most 5000 observations.'));
  const nn2 = Math.floor(n / 2);
  const a = new Array<number>(nn2 + 1).fill(0); // 1 tabanlı
  const g = [-2.273, 0.459];
  const c1 = [0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056];
  const c2 = [0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633];
  const c3 = [0.544, -0.39978, 0.025054, -6.714e-4];
  const c4 = [1.3822, -0.77857, 0.062767, -0.0020322];
  const c5 = [-1.5861, -0.31082, -0.083751, 0.0038915];
  const c6 = [-0.4803, -0.082676, 0.0030302];

  if (n === 3) {
    a[1] = Math.SQRT1_2;
  } else {
    const an25 = n + 0.25;
    const m = new Array<number>(nn2 + 1).fill(0);
    let summ2 = 0;
    for (let i = 1; i <= nn2; i++) {
      m[i] = qnorm((i - 0.375) / an25);
      summ2 += m[i] * m[i];
    }
    summ2 *= 2;
    const ssumm2 = Math.sqrt(summ2);
    const rsn = 1 / Math.sqrt(n);
    const a1 = poly(c1, rsn) - m[1] / ssumm2;
    let i1: number, fac: number;
    if (n > 5) {
      i1 = 3;
      const a2 = -m[2] / ssumm2 + poly(c2, rsn);
      fac = Math.sqrt((summ2 - 2 * m[1] * m[1] - 2 * m[2] * m[2]) / (1 - 2 * a1 * a1 - 2 * a2 * a2));
      a[2] = a2;
    } else {
      i1 = 2;
      fac = Math.sqrt((summ2 - 2 * m[1] * m[1]) / (1 - 2 * a1 * a1));
    }
    a[1] = a1;
    for (let i = i1; i <= nn2; i++) a[i] = -m[i] / fac;
  }

  const range = x[n - 1] - x[0];
  if (range < 1e-19) throw new Error(L('Tüm değerler aynı; Shapiro-Wilk hesaplanamaz.', 'All values are equal; Shapiro-Wilk cannot be computed.'));
  // W: a katsayıları ile sıralı gözlemlerin ilişkisi (Royston'ın sayısal olarak kararlı formu)
  let sx = 0, sa = 0;
  for (let i = 1; i <= n; i++) {
    const j = n - i + 1;
    sx += x[i - 1] / range;
    if (i !== j) sa += Math.sign(i - j) * a[Math.min(i, j)];
  }
  sa /= n; sx /= n;
  let ssa = 0, ssx = 0, sax = 0;
  for (let i = 1; i <= n; i++) {
    const j = n - i + 1;
    const asa = i !== j ? Math.sign(i - j) * a[Math.min(i, j)] - sa : -sa;
    const xsx = x[i - 1] / range - sx;
    ssa += asa * asa; ssx += xsx * xsx; sax += asa * xsx;
  }
  const ssassx = Math.sqrt(ssa * ssx);
  const w1 = ((ssassx - sax) * (ssassx + sax)) / (ssa * ssx);
  const W = 1 - w1;

  return { W, p: swPValue(W, n), a: a.slice(1) };
}

/** Royston dönüşümüyle W → p (yalnızca W ve n'ye bağlı; kritik W bulmak için de kullanılır) */
export function swPValue(W: number, n: number): number {
  const g = [-2.273, 0.459];
  const c3 = [0.544, -0.39978, 0.025054, -6.714e-4];
  const c4 = [1.3822, -0.77857, 0.062767, -0.0020322];
  const c5 = [-1.5861, -0.31082, -0.083751, 0.0038915];
  const c6 = [-0.4803, -0.082676, 0.0030302];
  const w1 = 1 - W;
  let p: number;
  if (n === 3) {
    const pi6 = 1.90985931710274, stqr = 1.0471975511966;
    p = Math.max(0, pi6 * (Math.asin(Math.sqrt(W)) - stqr));
  } else {
    let y = Math.log(w1);
    const xx = Math.log(n);
    let mean: number, sd: number;
    if (n <= 11) {
      const gamma = poly(g, n);
      if (y >= gamma) return 1e-99;
      y = -Math.log(gamma - y);
      mean = poly(c3, n);
      sd = Math.exp(poly(c4, n));
    } else {
      mean = poly(c5, xx);
      sd = Math.exp(poly(c6, xx));
    }
    p = 1 - pnorm((y - mean) / sd);
  }
  return Math.min(1, Math.max(0, p));
}

/** α düzeyinde kritik W: W ≤ W_kritik ise normallik reddedilir */
export function swCritical(n: number, alpha: number): number {
  let lo = 0.3, hi = 0.99999;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (swPValue(mid, n) < alpha) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
