import { InputError, type Alternative, type Solution } from '../../core/types';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { psmirnov, pkstwo, criticalD } from '../../core/distributions/kolmogorov';
import { decisionHead, decisionTex, rVec } from '../_shared/common';
import { L } from '../../i18n';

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
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const x = [...input.x].sort((a, b) => a - b), y = [...input.y].sort((a, b) => a - b);
  const m = x.length, n = y.length;
  if (m < 2 || n < 2) throw new InputError(L('Her grupta en az 2 gözlem gerekir.', 'Each group needs at least 2 observations.'));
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
  if (ties) warnings.push(L('Eşit değerler var; KS sürekli dağılım varsayar. R bu durumda asimptotik p-değeri verir.', 'There are ties; KS assumes a continuous distribution. R gives an asymptotic p-value in this case.'));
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
      verbal: { 'two.sided': L(`H₀: ${g1} ve ${g2} grupları aynı dağılımdan gelir. H₁: Dağılımlar farklıdır.`, `H₀: ${g1} and ${g2} come from the same distribution. H₁: The distributions differ.`), greater: L(`H₀: Dağılımlar aynıdır. H₁: ${g1} grubunun değerleri daha küçük eğilimlidir (F_X > F_Y).`, `H₀: The distributions are the same. H₁: The values of ${g1} tend to be smaller (F_X > F_Y).`), less: L(`H₀: Dağılımlar aynıdır. H₁: ${g1} grubunun değerleri daha büyük eğilimlidir (F_X < F_Y).`, `H₀: The distributions are the same. H₁: The values of ${g1} tend to be larger (F_X < F_Y).`) }[alternative],
      h0: 'H_0: F_X(x) = F_Y(x)',
      h1: alternative === 'two.sided' ? 'H_1: F_X(x) \\neq F_Y(x)' : alternative === 'greater' ? 'H_1: F_X(x) > F_Y(x)' : 'H_1: F_X(x) < F_Y(x)',
    },
    testChoice: { name: L('İki örneklem Kolmogorov-Smirnov testi', 'Two-sample Kolmogorov-Smirnov test'), reason: L('İki bağımsız grubun dağılımlarının tamamı (konum, yayılım ve şekil) karşılaştırılıyor; normallik varsayımı gerekmiyor.', 'The whole distributions (location, spread and shape) of two independent groups are compared; no normality assumption is needed.') },
    alphaAndN: { alpha, n: m + n, text: `α = ${fmt(alpha)}; m = ${m} (${g1}), n = ${n} (${g2}).` },
    samplingDist: exact
      ? { exact: true, text: L(`H₀ doğruysa iki grubun birleşik sıralamadaki her dizilişi eşit olasılıklıdır; D'nin kesin dağılımı bu dizilişlerden hesaplanır.`, `If H₀ is true every arrangement of the two groups in the combined ordering is equally likely; the exact distribution of D is computed from these arrangements.`), tex: `${Dname} \\in [0, 1]` }
      : { exact: false, text: L('Örneklem büyük olduğundan √(mn/(m+n))·D Kolmogorov dağılımına yakınsar.', 'Since the sample is large, √(mn/(m+n))·D converges to the Kolmogorov distribution.'), tex: `P(D \\ge d) \\approx 1 - K\\!\\left(${tex(eff, 3)}\\, d\\right)` },
    rejection: { text: L('Büyük D, H₀\'ı reddettirir.', 'A large D rejects H₀.'), tex: L(`\\text{Ret bölgesi: } ${Dname} \\ge D_{\\text{tablo}} = ${tex(Dc, 4)}`, `\\text{Rejection region: } ${Dname} \\ge D_{\\text{table}} = ${tex(Dc, 4)}`), critical: L(`D_tablo = ${fmtFixed(Dc, 4)}`, `D_table = ${fmtFixed(Dc, 4)}`) },
    steps: [
      ...(showRows ? [{
        title: L('İki dağılım fonksiyonu', 'The two distribution functions'),
        text: L('Birleşik değerlerin her birinde iki grubun birikimli oranı hesaplanır.', 'At each of the combined values, the cumulative proportion of both groups is computed.'),
        table: {
          headers: ['x', `S(${g1})`, `S(${g2})`, L('Fark', 'Difference')],
          rows: pts.map((t, i) => [fmt(t), fmtFixed(Fx(t), 4), fmtFixed(Fy(t), 4), fmtFixed(diffs[i], 4)]),
          rowClass: pts.map((_, i) => (i === iMax ? 'hl' : undefined)),
        },
      }] : []),
      { title: L('Test istatistiği', 'Test statistic'), tex: `D^+ = ${tex(Dp, 4)}, \\quad D^- = ${tex(Dm, 4)} \\quad\\Rightarrow\\quad ${Dname} = ${tex(D, 4)} \\;\\; (x = ${tex(pts[iMax], 4)})` },
      { title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: `p = P(${Dname} \\ge ${tex(D, 4)}) ${texP(pValue)} \\qquad ${tex(D, 4)} ${D >= Dc ? '\\ge' : '<'} ${tex(Dc, 4)} \\;\\Rightarrow\\; ${decisionTex(reject)}` },
    ],
    statistic: { name: 'D', value: D, tex: `${Dname} = ${tex(D, 4)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} ${g1} ve ${g2} gruplarının dağılımlarının farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. En büyük fark x = ${fmt(pts[iMax], 4)} noktasında: ${fmt(Fx(pts[iMax]), 3)} − ${fmt(Fy(pts[iMax]), 3)}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the distributions of ${g1} and ${g2} differ. The largest difference is at x = ${fmt(pts[iMax], 4)}: ${fmt(Fx(pts[iMax]), 3)} − ${fmt(Fy(pts[iMax]), 3)}.`),
    chart: {
      kind: 'ecdf', xLabel: 'x',
      samples: [{ label: g1, xs: x }, { label: g2, xs: y }],
      dAt: { x: pts[iMax], y1: Fx(pts[iMax]), y2: Fy(pts[iMax]) },
    },
    warnings,
    rCode: [`x <- ${rVec(input.x)}   # ${g1}`, `y <- ${rVec(input.y)}   # ${g2}`, `ks.test(x, y, alternative = "${alternative}", exact = ${exact ? 'TRUE' : 'FALSE'})`].join('\n'),
  };
}
