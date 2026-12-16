// Testler arası ortak küçük yardımcılar
import type { Alternative } from '../../core/types';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pnorm, qnorm } from '../../core/distributions/normal';
import { pt, qt } from '../../core/distributions/continuous';
import { L } from '../../i18n';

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
  return L(`p ${p < 0.0001 ? '< 0,0001' : '= ' + fmtP(p)}`, `p ${p < 0.0001 ? '< 0.0001' : '= ' + fmtP(p)}`);
}

export function decisionHead(alpha: number, p: number, reject: boolean) {
  return L(`α = ${fmt(alpha)} düzeyinde H₀ ${reject ? 'reddedilir' : 'reddedilemez'} (${pText(p)}).`, `At α = ${fmt(alpha)}, H₀ is ${reject ? 'rejected' : 'not rejected'} (${pText(p)}).`);
}

export function decisionTex(reject: boolean) {
  return reject ? L('H_0 \\text{ reddedilir}', '\\text{Reject } H_0') : L('H_0 \\text{ reddedilemez}', '\\text{Fail to reject } H_0');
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
  return r < cuts[0] ? L('önemsiz', 'negligible') : r < cuts[1] ? L('küçük', 'small') : r < cuts[2] ? L('orta', 'medium') : L('büyük', 'large');
}

/** t dağılımı: p-değeri, kritik değer ve gösterimler */
export function tTest(t: number, df: number, alternative: Alternative, alpha: number) {
  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  const tc = qt(1 - q, df);
  let p = alternative === 'two.sided' ? 2 * Math.min(pt(t, df), 1 - pt(t, df)) : alternative === 'greater' ? 1 - pt(t, df) : pt(t, df);
  p = Math.min(1, Math.max(0, p));
  const reject = p <= alpha + 1e-12;
  const dfT = Number.isInteger(df) ? String(df) : tex(df, 2);
  const critical = alternative === 'two.sided' ? `±t = ±${fmt(tc, 3)}` : alternative === 'greater' ? `t = ${fmt(tc, 3)}` : `t = −${fmt(tc, 3)}`;
  const rejectionTex = alternative === 'two.sided'
    ? `|t| \\ge t_{\\alpha/2;\\,${dfT}} = ${tex(tc, 3)}`
    : alternative === 'greater' ? `t \\ge t_{\\alpha;\\,${dfT}} = ${tex(tc, 3)}` : `t \\le -t_{\\alpha;\\,${dfT}} = -${tex(tc, 3)}`;
  const pTex = (alternative === 'two.sided'
    ? `p = 2\\,P(t_{${dfT}} \\ge |${tex(t, 3)}|)`
    : alternative === 'greater' ? `p = P(t_{${dfT}} \\ge ${tex(t, 3)})` : `p = P(t_{${dfT}} \\le ${tex(t, 3)})`) +
    ` ${texP(p)} \\;\\Rightarrow\\; ${decisionTex(reject)}`;
  return { p, tc, reject, critical, rejectionTex, pTex };
}

export function mean(v: number[]) { return v.reduce((a, b) => a + b, 0) / v.length; }
export function variance(v: number[]) { const m = mean(v); return v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1); }
