import { lchoose } from './binomial';

/** Hipergeometrik: 2×2 tabloda marjlar sabitken sol üst hücrenin (a) dağılımı */
export function fisherSupport(r1: number, r2: number, c1: number) {
  const lo = Math.max(0, c1 - r2), hi = Math.min(r1, c1);
  const n = r1 + r2;
  const xs: number[] = [], ps: number[] = [];
  for (let a = lo; a <= hi; a++) {
    xs.push(a);
    ps.push(Math.exp(lchoose(r1, a) + lchoose(r2, c1 - a) - lchoose(n, c1)));
  }
  return { xs, ps };
}
