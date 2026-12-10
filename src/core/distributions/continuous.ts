import { jStat } from './normal';

// Ki-kare ve t dağılımları (jStat sarmalayıcıları)

/** P(χ²_df ≥ x) */
export function pchisqUpper(x: number, df: number): number {
  if (x <= 0) return 1;
  return Math.max(0, 1 - jStat.chisquare.cdf(x, df));
}
/** χ²_{α, df}: P(χ² ≥ c) = α */
export function qchisqUpper(alpha: number, df: number): number {
  return jStat.chisquare.inv(1 - alpha, df);
}
export function dchisq(x: number, df: number): number {
  return x <= 0 ? 0 : jStat.chisquare.pdf(x, df);
}

export function pt(t: number, df: number): number {
  return jStat.studentt.cdf(t, df);
}
export function qt(p: number, df: number): number {
  return jStat.studentt.inv(p, df);
}
export function dt(t: number, df: number): number {
  return jStat.studentt.pdf(t, df);
}

/** F dağılımı */
export function pf(x: number, d1: number, d2: number): number {
  return x <= 0 ? 0 : jStat.centralF.cdf(x, d1, d2);
}
export function qf(p: number, d1: number, d2: number): number {
  return jStat.centralF.inv(p, d1, d2);
}
export function df_(x: number, d1: number, d2: number): number {
  return x <= 0 ? 0 : jStat.centralF.pdf(x, d1, d2);
}
