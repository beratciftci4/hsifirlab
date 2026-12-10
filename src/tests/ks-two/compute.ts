import { InputError, type Alternative, type Solution } from '../../core/types';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { psmirnov, pkstwo, criticalD } from '../../core/distributions/kolmogorov';
import { decisionHead, decisionTex, rVec } from '../_shared/common';

export interface KsTwoInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  labels?: { x?: string; y?: string; variable?: string };
}

export function compute(input: KsTwoInput): Solution {
  const { alternative, alpha } = input;
  const g1 = input.labels?.x?.trim() || 'X', g2 = input.labels?.y?.trim() || 'Y';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const x = [...input.x].sort((a, b) => a - b), y = [...input.y].sort((a, b) => a - b);
  const m = x.length, n = y.length;
  if (m < 2 || n < 2) throw new InputError('Her grupta en az 2 gözlem gerekir.');
  const pts = [...new Set([...x, ...y])].sort((a, b) => a - b);
  const ties = pts.length < m + n;
  const Fx = (t: number) => x.filter((v) => v <= t).length / m;
  const Fy = (t: number) => y.filter((v) => v <= t).length / n;
  const diffs = pts.map((t) => Fx(t) - Fy(t));
  const Dp = Math.max(0, ...diffs), Dm = Math.max(0, ...diffs.map((d) => -d));
  const D = alternative === 'two.sided' ? Math.max(Dp, Dm) : alternative === 'greater' ? Dp : Dm;
  const iMax = alternative === 'two.sided' ? diffs.map(Math.abs).indexOf(D) : alternative === 'greater' ? diffs.indexOf(Dp) : diffs.indexOf(-Dm);

  const warnings: string[] = [];
  let exact = input.method === 'exact' ? true : input.method === 'normal' ? false : m * n < 10000 && !ties;
  if (ties) warnings.push('Eşit değerler var; KS sürekli dağılım varsayar. R bu durumda asimptotik p-değeri verir.');
  if (exact && m * n > 250000) exact = false;

  const eff = Math.sqrt((m * n) / (m + n));
  const pOf = (d: number) => alternative === 'two.sided'
    ? (exact ? 1 - psmirnov(d, m, n, true) : 1 - pkstwo(eff * d))
    : (exact ? (alternative === 'greater' ? 1 - psmirnov(d, m, n, false) : 1 - psmirnov(d, n, m, false)) : Math.exp(-2 * eff * eff * d * d));
  const pValue = Math.min(1, Math.max(0, pOf(D)));
  const reject = pValue <= alpha + 1e-12;
  const Dc = criticalD(pOf, alpha);
  const Dname = alternative === 'two.sided' ? 'D' : alternative === 'greater' ? 'D^+' : 'D^-';
  const showRows = pts.length <= 40;

  return {
    hypotheses: {
      verbal: { 'two.sided': `H₀: ${g1} ve ${g2} grupları aynı dağılımdan gelir. H₁: Dağılımlar farklıdır.`, greater: `H₀: Dağılımlar aynıdır. H₁: ${g1} grubunun değerleri daha küçük eğilimlidir (F_X > F_Y).`, less: `H₀: Dağılımlar aynıdır. H₁: ${g1} grubunun değerleri daha büyük eğilimlidir (F_X < F_Y).` }[alternative],
      h0: 'H_0: F_X(x) = F_Y(x)',
      h1: alternative === 'two.sided' ? 'H_1: F_X(x) \\neq F_Y(x)' : alternative === 'greater' ? 'H_1: F_X(x) > F_Y(x)' : 'H_1: F_X(x) < F_Y(x)',
    },
    testChoice: { name: 'İki örneklem Kolmogorov-Smirnov testi', reason: 'İki bağımsız grubun dağılımlarının tamamı (konum, yayılım ve şekil) karşılaştırılıyor; normallik varsayımı gerekmiyor.' },
    alphaAndN: { alpha, n: m + n, text: `α = ${fmt(alpha)}; m = ${m} (${g1}), n = ${n} (${g2}).` },
    samplingDist: exact
      ? { exact: true, text: `H₀ doğruysa iki grubun birleşik sıralamadaki her dizilişi eşit olasılıklıdır; D'nin kesin dağılımı bu dizilişlerden hesaplanır.`, tex: `${Dname} \\in [0, 1]` }
      : { exact: false, text: 'Örneklem büyük olduğundan √(mn/(m+n))·D Kolmogorov dağılımına yakınsar.', tex: `P(D \\ge d) \\approx 1 - K\\!\\left(${tex(eff, 3)}\\, d\\right)` },
    rejection: { text: 'Büyük D, H₀\'ı reddettirir.', tex: `\\text{Ret bölgesi: } ${Dname} \\ge D_{\\text{tablo}} = ${tex(Dc, 4)}`, critical: `D_tablo = ${fmtFixed(Dc, 4)}` },
    steps: [
      ...(showRows ? [{
        title: 'İki dağılım fonksiyonu',
        text: 'Birleşik değerlerin her birinde iki grubun birikimli oranı hesaplanır.',
        table: {
          headers: ['x', `S(${g1})`, `S(${g2})`, 'Fark'],
          rows: pts.map((t, i) => [fmt(t), fmtFixed(Fx(t), 4), fmtFixed(Fy(t), 4), fmtFixed(diffs[i], 4)]),
          rowClass: pts.map((_, i) => (i === iMax ? 'hl' : undefined)),
        },
      }] : []),
      { title: 'Test istatistiği', tex: `D^+ = ${tex(Dp, 4)}, \\quad D^- = ${tex(Dm, 4)} \\quad\\Rightarrow\\quad ${Dname} = ${tex(D, 4)} \\;\\; (x = ${tex(pts[iMax], 4)})` },
      { title: 'p-değeri ve karşılaştırma', tex: `p = P(${Dname} \\ge ${tex(D, 4)}) ${texP(pValue)} \\qquad ${tex(D, 4)} ${D >= Dc ? '\\ge' : '<'} ${tex(Dc, 4)} \\;\\Rightarrow\\; ${decisionTex(reject)}` },
    ],
    statistic: { name: 'D', value: D, tex: `${Dname} = ${tex(D, 4)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} ${g1} ve ${g2} gruplarının dağılımlarının farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. En büyük fark x = ${fmt(pts[iMax], 4)} noktasında: ${fmt(Fx(pts[iMax]), 3)} − ${fmt(Fy(pts[iMax]), 3)}.`,
    chart: {
      kind: 'ecdf', xLabel: 'x',
      samples: [{ label: g1, xs: x }, { label: g2, xs: y }],
      dAt: { x: pts[iMax], y1: Fx(pts[iMax]), y2: Fy(pts[iMax]) },
    },
    warnings,
    rCode: [`x <- ${rVec(input.x)}   # ${g1}`, `y <- ${rVec(input.y)}   # ${g2}`, `ks.test(x, y, alternative = "${alternative}", exact = ${exact ? 'TRUE' : 'FALSE'})`].join('\n'),
  };
}
