// Testler arası ortak küçük yardımcılar
import type { Alternative } from '../../core/types';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pnorm, qnorm } from '../../core/distributions/normal';

export function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function rVec(v: number[]) {
  return `c(${v.map((n) => String(n)).join(', ')})`;
}

export function rStr(s: string) {
  return `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

export function pText(p: number) {
  return `p ${p < 0.0001 ? '< 0,0001' : '= ' + fmtP(p)}`;
}

export function decisionHead(alpha: number, p: number, reject: boolean) {
  return `α = ${fmt(alpha)} düzeyinde H₀ ${reject ? 'reddedilir' : 'reddedilemez'} (${pText(p)}).`;
}

export function decisionTex(reject: boolean) {
  return reject ? 'H_0 \\text{ reddedilir}' : 'H_0 \\text{ reddedilemez}';
}

/** Normal yaklaşım: p-değeri, kritik değer ve gösterimler */
export function normalTest(z: number, alternative: Alternative, alpha: number) {
  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  const zc = qnorm(1 - q);
  let p = alternative === 'two.sided' ? 2 * Math.min(pnorm(z), 1 - pnorm(z)) : alternative === 'greater' ? 1 - pnorm(z) : pnorm(z);
  p = Math.min(1, p);
  const reject = p <= alpha + 1e-12;
  const critical = alternative === 'two.sided' ? `±z = ±${fmt(zc, 3)}` : alternative === 'greater' ? `z = ${fmt(zc, 3)}` : `z = −${fmt(zc, 3)}`;
  const rejectionTex = alternative === 'two.sided'
    ? `|z| \\ge z_{\\alpha/2} = ${tex(zc, 3)}`
    : alternative === 'greater' ? `z \\ge z_{\\alpha} = ${tex(zc, 3)}` : `z \\le -z_{\\alpha} = -${tex(zc, 3)}`;
  const pTex = (alternative === 'two.sided'
    ? `p = 2\\,P(Z \\ge |${tex(z)}|) ${texP(p)}`
    : alternative === 'greater' ? `p = P(Z \\ge ${tex(z)}) ${texP(p)}` : `p = P(Z \\le ${tex(z)}) ${texP(p)}`) +
    ` \\;\\Rightarrow\\; ${decisionTex(reject)}`;
  return { p, zc, reject, critical, rejectionTex, pTex };
}

export const ALT_TEX: Record<Alternative, string> = { 'two.sided': '\\neq', less: '<', greater: '>' };

export function effectLabel(r: number, cuts: [number, number, number]) {
  return r < cuts[0] ? 'önemsiz' : r < cuts[1] ? 'küçük' : r < cuts[2] ? 'orta' : 'büyük';
}
