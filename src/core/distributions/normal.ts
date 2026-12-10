import jStatModule from 'jstat';

// jStat CommonJS olarak gelir; hem varsayılan hem .jStat biçimini destekle.
const jStat: any = (jStatModule as any).jStat ?? jStatModule;

/** Standart normal birikimli dağılım Φ(z) */
export function pnorm(z: number): number {
  return jStat.normal.cdf(z, 0, 1);
}

/** Standart normal yüzdelik: P(Z ≤ z) = p */
export function qnorm(p: number): number {
  return jStat.normal.inv(p, 0, 1);
}

export function dnorm(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

export { jStat };
