import { InputError, type Solution, type Step } from '../../core/types';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { shapiroWilk, swCritical } from '../../core/distributions/shapiro';
import { pnorm } from '../../core/distributions/normal';
import { names } from '../_shared/location';
import { cap, decisionHead, decisionTex, mean, rVec } from '../_shared/common';
import { L } from '../../i18n';

export interface SwInput {
  mode: 'one' | 'paired';
  x: number[];
  y?: number[];
  alpha: number;
  labels?: { variable?: string; unit?: string; x?: string; y?: string };
}

export function compute(input: SwInput): Solution {
  const { mode, alpha } = input;
  const N = names(input as any);
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const y = input.y ?? [];
  if (mode === 'paired' && y.length !== input.x.length) throw new InputError(L(`Eşleştirilmiş veride iki sütunun uzunluğu aynı olmalı (${N.xName}: ${input.x.length}, ${N.yName}: ${y.length}).`, `In paired data both columns must have the same length (${N.xName}: ${input.x.length}, ${N.yName}: ${y.length}).`));
  const d = mode === 'paired' ? input.x.map((v, i) => v - y[i]) : input.x;
  const n = d.length;
  if (n < 3) throw new InputError(L('Shapiro-Wilk için en az 3 gözlem gerekir.', 'Shapiro-Wilk needs at least 3 observations.'));
  if (n > 5000) throw new InputError(L('Shapiro-Wilk en fazla 5000 gözlem için tanımlıdır.', 'Shapiro-Wilk is defined for at most 5000 observations.'));
  if (new Set(d).size === 1) throw new InputError(L('Tüm değerler aynı; normallik sınanamaz.', 'All values are equal; normality cannot be tested.'));
  let r: ReturnType<typeof shapiroWilk>;
  try { r = shapiroWilk(d); } catch (e) { throw new InputError((e as Error).message); }
  const reject = r.p <= alpha + 1e-12;
  const Wc = swCritical(n, alpha);
  const xs = [...d].sort((a, b) => a - b);
  const m = mean(d);
  const ss = d.reduce((s, v) => s + (v - m) ** 2, 0);
  const half = Math.floor(n / 2);
  const bTerms = Array.from({ length: half }, (_, i) => r.a[i] * (xs[n - 1 - i] - xs[i]));
  const b = bTerms.reduce((s, v) => s + v, 0);
  const subj = mode === 'paired' ? L(`${N.xName} − ${N.yName} farkları`, `the differences ${N.xName} − ${N.yName}`) : cap(N.varName === L('değişken', 'variable') ? L('veri', 'the data') : N.varName);
  const warnings: string[] = [];
  if (new Set(d).size < n * 0.7) warnings.push(L('Veride çok sayıda eşit değer var; Shapiro-Wilk sürekli veri varsayar, sonuç dikkatle yorumlanmalı.', 'The data contain many ties; Shapiro-Wilk assumes continuous data, so interpret the result with care.'));

  const steps: Step[] = [];
  if (n <= 40) steps.push({
    title: L('Sıralı gözlemler ve katsayılar', 'Ordered observations and coefficients'),
    text: L('Gözlemler küçükten büyüğe sıralanır; uçlardan başlayarak eşleştirilen farklar aᵢ katsayılarıyla çarpılıp toplanır.', 'The observations are sorted from smallest to largest; the differences of pairs taken from both ends are multiplied by the coefficients aᵢ and summed.'),
    table: {
      headers: ['i', 'aᵢ', 'x₍ₙ₊₁₋ᵢ₎', 'x₍ᵢ₎', 'fark', L('aᵢ · fark', 'aᵢ · difference')],
      rows: bTerms.map((t, i) => [i + 1, fmtFixed(r.a[i], 4), fmt(xs[n - 1 - i]), fmt(xs[i]), fmt(xs[n - 1 - i] - xs[i], 4), fmt(t, 4)]),
    },
  });
  steps.push({
    title: L('W istatistiği', 'W statistic'),
    tex: `b = \\sum a_i\\,(x_{(n+1-i)} - x_{(i)}) = ${tex(b, 4)}, \\qquad \\sum (x_i - \\bar x)^2 = ${tex(ss, 4)} \\\\ W = \\frac{b^2}{\\sum (x_i - \\bar x)^2} = \\frac{${tex(b * b, 4)}}{${tex(ss, 4)}} = ${tex(r.W, 4)}`,
  });
  steps.push({
    title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
    tex: L(`p ${texP(r.p)} \\qquad W = ${tex(r.W, 4)} ${r.W <= Wc ? '\\le' : '>'} W_{\\text{tablo}} = ${tex(Wc, 4)} \\;\\Rightarrow\\; ${decisionTex(reject)}`, `p ${texP(r.p)} \\qquad W = ${tex(r.W, 4)} ${r.W <= Wc ? '\\le' : '>'} W_{\\text{table}} = ${tex(Wc, 4)} \;\\Rightarrow\; ${decisionTex(reject)}`),
    text: L('p-değeri Royston (1995) yaklaşımıyla hesaplanır; R shapiro.test ile aynıdır.', 'The p-value is computed with Royston\'s (1995) approximation; it matches R\'s shapiro.test.'),
  });

  const sd = Math.sqrt(ss / (n - 1));
  const curveX = Array.from({ length: 121 }, (_, i) => xs[0] - (xs[n - 1] - xs[0]) * 0.1 + ((xs[n - 1] - xs[0]) * 1.2 * i) / 120);
  let iMax = 0, dMax = -1, yMax1 = 0, yMax2 = 0;
  xs.forEach((v, i) => {
    const F = pnorm((v - m) / sd);
    for (const e of [i / n, (i + 1) / n]) if (Math.abs(e - F) > dMax) { dMax = Math.abs(e - F); iMax = i; yMax1 = F; yMax2 = e; }
  });

  return {
    hypotheses: { verbal: L(`H₀: ${subj} normal dağılımdan gelir. H₁: ${subj} normal dağılımdan gelmez.`, `H₀: ${subj} come from a normal distribution. H₁: ${subj} do not come from a normal distribution.`), h0: 'H_0: X \\sim N(\\mu, \\sigma^2)', h1: 'H_1: X \\not\\sim N(\\mu, \\sigma^2)' },
    testChoice: { name: L('Shapiro-Wilk normallik testi', 'Shapiro-Wilk normality test'), reason: L(`${mode === 'paired' ? 'Eşleştirilmiş t testi öncesinde farkların' : 'Parametrik bir test öncesinde verinin'} normal dağılıp dağılmadığı kontrol ediliyor. Parametreler (μ, σ) veriden tahmin edildiği için KS yerine Shapiro-Wilk uygundur.`, `${mode === 'paired' ? 'Before a paired t test, the differences are' : 'Before a parametric test, the data are'} checked for normality. Since the parameters (μ, σ) are estimated from the data, Shapiro-Wilk is appropriate rather than KS.`) },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n}.` },
    samplingDist: { exact: false, text: L('W\'nin H₀ altındaki dağılımı Royston dönüşümüyle normal dağılıma yaklaştırılır; tablo değerleri bu dağılımdan elde edilir.', 'Under H₀ the distribution of W is approximated by a normal distribution through Royston\'s transformation; the table values come from this distribution.'), tex: `W \\in (0, 1], \\qquad n = ${n}` },
    rejection: { text: L('Küçük W normallikten sapmayı gösterir; test sol kuyrukludur.', 'A small W indicates departure from normality; the test is left-tailed.'), tex: L(`\\text{Ret bölgesi: } W \\le W_{\\text{tablo}} = ${tex(Wc, 4)}`, `\\text{Rejection region: } W \\le W_{\\text{table}} = ${tex(Wc, 4)}`), critical: L(`W_tablo = ${fmtFixed(Wc, 4)}`, `W_table = ${fmtFixed(Wc, 4)}`) },
    steps,
    statistic: { name: 'W', value: r.W, tex: `W = ${tex(r.W, 4)}` },
    pValue: r.p,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, r.p, reject)} ${subj} için normallik varsayımının ${reject ? 'sağlanmadığını gösteren kanıt vardır. Parametrik test yerine parametrik olmayan karşılığı (ör. Wilcoxon, Mann-Whitney, Kruskal-Wallis) tercih edilmelidir' : 'reddedilmesi için yeterli kanıt yoktur. Normallik varsayılarak parametrik test kullanılabilir'}.`, `${decisionHead(alpha, r.p, reject)} For ${subj}, there is ${reject ? 'evidence that normality does not hold. The nonparametric counterpart (e.g. Wilcoxon, Mann-Whitney, Kruskal-Wallis) should be preferred to the parametric test' : 'not enough evidence to reject normality. A parametric test can be used assuming normality'}.`),
    chart: {
      kind: 'ecdf', xLabel: 'x',
      samples: [{ label: L('Örneklem Sₙ(x)', 'Sample Sₙ(x)'), xs }],
      curve: { label: `N(x̄ = ${fmt(m, 3)}, s = ${fmt(sd, 3)})`, xs: curveX, ys: curveX.map((v) => pnorm((v - m) / sd)) },
      dAt: { x: xs[iMax], y1: yMax1, y2: yMax2 },
    },
    warnings,
    rCode: mode === 'paired'
      ? L(`x <- ${rVec(input.x)}\ny <- ${rVec(y)}\nshapiro.test(x - y)\nqqnorm(x - y); qqline(x - y)   # Q-Q grafiği`, `x <- ${rVec(input.x)}\ny <- ${rVec(y)}\nshapiro.test(x - y)\nqqnorm(x - y); qqline(x - y)   # Q-Q plot`)
      : L(`x <- ${rVec(input.x)}\nshapiro.test(x)\nqqnorm(x); qqline(x)   # Q-Q grafiği`, `x <- ${rVec(input.x)}\nshapiro.test(x)\nqqnorm(x); qqline(x)   # Q-Q plot`),
  };
}
