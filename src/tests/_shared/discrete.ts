import type { Alternative } from '../../core/types';
import { L } from '../../i18n';

const REL = 1 + 1e-7; // R binom.test / fisher.test toleransı

/**
 * Kesikli bir dağılımda (xs artan, ps olasılıklar) R tarzı p-değeri:
 * less: P(X ≤ x), greater: P(X ≥ x), two.sided: olasılığı P(x)'ten büyük olmayan noktaların toplamı.
 * Ayrıca ret bölgesini (p ≤ α olan noktalar) ve gözlenen değer için p'ye katılan noktaları verir.
 */
export function discreteTest(xs: number[], ps: number[], observed: number, alternative: Alternative, alpha: number) {
  const pAt = (x: number) => ps[xs.indexOf(x)] ?? 0;
  const pFor = (x: number) => {
    if (alternative === 'less') return Math.min(1, ps.reduce((s, p, k) => (xs[k] <= x ? s + p : s), 0));
    if (alternative === 'greater') return Math.min(1, ps.reduce((s, p, k) => (xs[k] >= x ? s + p : s), 0));
    const px = pAt(x);
    return Math.min(1, ps.reduce((s, p) => (p <= px * REL ? s + p : s), 0));
  };
  const included = xs.map((x) =>
    alternative === 'less' ? x <= observed : alternative === 'greater' ? x >= observed : pAt(x) <= pAt(observed) * REL,
  );
  const pValue = pFor(observed);
  const reject = xs.map((x) => pFor(x) <= alpha + 1e-12);
  const realSize = ps.reduce((s, p, k) => (reject[k] ? s + p : s), 0);
  return { pValue, included, reject, realSize, region: xs.filter((_, k) => reject[k]) };
}

/** {0,1,2} ∪ {8,9,10} biçiminde ardışık blokları yazar */
export function regionText(region: number[], sym = 'x'): string {
  if (!region.length) return L('yok', 'none');
  const blocks: number[][] = [];
  for (const v of region) {
    const last = blocks[blocks.length - 1];
    if (last && v === last[last.length - 1] + 1) last.push(v);
    else blocks.push([v]);
  }
  const fmtB = (b: number[]) => (b.length > 3 ? `${b[0]}, …, ${b[b.length - 1]}` : b.join(', '));
  return `${sym} ∈ ${blocks.map((b) => `{${fmtB(b)}}`).join(' ∪ ')}`;
}

/** regionText'in TeX karşılığı */
export function regionTex(region: number[], sym = 'x'): string {
  return regionText(region, sym).replace('∈', '\\in').replace(/∪/g, '\\cup').replace(/…/g, '\\dots').replace(/\{/g, '\\{').replace(/\}/g, '\\}');
}
