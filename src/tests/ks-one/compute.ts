import { InputError, type Alternative, type Solution } from '../../core/types';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { pnorm } from '../../core/distributions/normal';
import { pkolmogorov2x, pkolmogorov1x, pkstwo, criticalD } from '../../core/distributions/kolmogorov';
import { decisionHead, decisionTex, rVec } from '../_shared/common';
import { L } from '../../i18n';

export type DistName = 'normal' | 'uniform' | 'exponential';

export interface KsOneInput {
  x: number[];
  dist: DistName;
  params?: number[];      // normal: μ, σ · uniform: a, b · exponential: λ. Boşsa veriden tahmin edilir.
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  labels?: { variable?: string };
}

export function cdfOf(dist: DistName, p: number[]) {
  if (dist === 'normal') return (x: number) => pnorm((x - p[0]) / p[1]);
  if (dist === 'uniform') return (x: number) => (x <= p[0] ? 0 : x >= p[1] ? 1 : (x - p[0]) / (p[1] - p[0]));
  return (x: number) => (x <= 0 ? 0 : 1 - Math.exp(-p[0] * x));
}

export function distLabel(dist: DistName, p: number[]) {
  if (dist === 'normal') return { text: `N(μ = ${fmt(p[0], 4)}, σ = ${fmt(p[1], 4)})`, tex: `N(${tex(p[0], 4)},\\; ${tex(p[1], 4)}^2)`, r: `"pnorm", mean = ${p[0]}, sd = ${p[1]}` };
  if (dist === 'uniform') return { text: L(`Düzgün(a = ${fmt(p[0], 4)}, b = ${fmt(p[1], 4)})`, `Uniform(a = ${fmt(p[0], 4)}, b = ${fmt(p[1], 4)})`), tex: `U(${tex(p[0], 4)},\\; ${tex(p[1], 4)})`, r: `"punif", min = ${p[0]}, max = ${p[1]}` };
  return { text: L(`Üstel(λ = ${fmt(p[0], 4)})`, `Exponential(λ = ${fmt(p[0], 4)})`), tex: L(`\\text{Üstel}(\\lambda = ${tex(p[0], 4)})`, `\\text{Exp}(\\lambda = ${tex(p[0], 4)})`), r: `"pexp", rate = ${p[0]}` };
}

export function compute(input: KsOneInput): Solution {
  const { alternative, alpha, dist } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const xs = [...input.x].sort((a, b) => a - b);
  const n = xs.length;
  if (n < 3) throw new InputError(L('En az 3 gözlem gerekir.', 'At least 3 observations are needed.'));
  const warnings: string[] = [];

  let p = input.params?.filter((v) => Number.isFinite(v)) ?? [];
  const need = dist === 'exponential' ? 1 : 2;
  const estimated = p.length < need;
  if (estimated) {
    const mean = xs.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(xs.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1));
    p = dist === 'normal' ? [mean, sd] : dist === 'uniform' ? [xs[0], xs[n - 1]] : [1 / mean];
    warnings.push(L('Parametreler veriden tahmin edildi. Bu durumda KS testinin p-değeri ve kritik değerleri geçerli değildir (test çok tutucu olur). Normallik için Lilliefors ya da Shapiro-Wilk testini kullanın.', 'The parameters were estimated from the data. In that case the KS p-value and critical values are not valid (the test becomes very conservative). For normality use the Lilliefors or Shapiro-Wilk test.'));
  }
  if (dist === 'normal' && !(p[1] > 0)) throw new InputError(L('σ pozitif olmalı.', 'σ must be positive.'));
  if (dist === 'uniform' && !(p[1] > p[0])) throw new InputError(L('Düzgün dağılımda b > a olmalı.', 'For the uniform distribution b > a is required.'));
  if (dist === 'exponential' && !(p[0] > 0)) throw new InputError(L('λ pozitif olmalı.', 'λ must be positive.'));
  const F0 = cdfOf(dist, p);
  const dl = distLabel(dist, p);

  const ties = new Set(xs).size < n;
  let exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n < 100 && !ties;
  if (ties) warnings.push(L('Veride eşit değerler var; KS sürekli dağılım varsayar, p-değeri yaklaşıktır.', 'The data contain ties; KS assumes a continuous distribution, so the p-value is approximate.'));
  if (exact && n > 300) { exact = false; }

  const Fx = xs.map(F0);
  const dPlus = xs.map((_, i) => (i + 1) / n - Fx[i]);
  const dMinus = xs.map((_, i) => Fx[i] - i / n);
  const Dp = Math.max(...dPlus), Dm = Math.max(...dMinus);
  const D = alternative === 'two.sided' ? Math.max(Dp, Dm) : alternative === 'greater' ? Dp : Dm;
  const iMax = alternative === 'less' || (alternative === 'two.sided' && Dm > Dp) ? dMinus.indexOf(Dm) : dPlus.indexOf(Dp);
  const useMinus = alternative === 'less' || (alternative === 'two.sided' && Dm > Dp);

  const pOf = (d: number) => alternative === 'two.sided'
    ? (exact ? 1 - pkolmogorov2x(d, n) : 1 - pkstwo(Math.sqrt(n) * d))
    : (exact ? 1 - pkolmogorov1x(d, n) : Math.exp(-2 * n * d * d));
  const pValue = Math.min(1, Math.max(0, pOf(D)));
  const reject = pValue <= alpha + 1e-12;
  const Dc = criticalD(pOf, alpha);
  const Dname = alternative === 'two.sided' ? 'D' : alternative === 'greater' ? 'D^+' : 'D^-';

  const curveX = Array.from({ length: 121 }, (_, i) => xs[0] - (xs[n - 1] - xs[0]) * 0.06 + ((xs[n - 1] - xs[0]) * 1.12 * i) / 120);

  return {
    hypotheses: {
      verbal: { 'two.sided': L(`H₀: Veri ${dl.text} dağılımından gelir. H₁: Veri bu dağılımdan gelmez.`, `H₀: The data come from the ${dl.text} distribution. H₁: The data do not come from this distribution.`), greater: L(`H₀: Veri ${dl.text} dağılımından gelir. H₁: Değerler bu dağılıma göre daha küçük eğilimlidir (S_n > F₀).`, `H₀: The data come from the ${dl.text} distribution. H₁: The values tend to be smaller than under this distribution (S_n > F₀).`), less: L(`H₀: Veri ${dl.text} dağılımından gelir. H₁: Değerler bu dağılıma göre daha büyük eğilimlidir (S_n < F₀).`, `H₀: The data come from the ${dl.text} distribution. H₁: The values tend to be larger than under this distribution (S_n < F₀).`) }[alternative],
      h0: `H_0: F(x) = F_0(x) = ${dl.tex}`,
      h1: alternative === 'two.sided' ? 'H_1: F(x) \\neq F_0(x)' : alternative === 'greater' ? 'H_1: F(x) > F_0(x)' : 'H_1: F(x) < F_0(x)',
    },
    testChoice: { name: L('Kolmogorov-Smirnov tek örneklem testi', 'One-sample Kolmogorov-Smirnov test'), reason: L(`Sürekli bir değişkenin ${dl.text} dağılımına uyup uymadığı sınanıyor. Parametreler belli olduğunda KS testi sınıflama gerektirmediği için ki-kare uyum testinden üstündür.`, `It is tested whether a continuous variable follows the ${dl.text} distribution. When the parameters are known the KS test needs no grouping and is better than the chi-square goodness-of-fit test.`) },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n}; F₀ = ${dl.text}.`, `α = ${fmt(alpha)}; n = ${n}; F₀ = ${dl.text}.`) },
    samplingDist: exact
      ? { exact: true, text: L(`H₀ doğruysa ${Dname.replace('^', '')} istatistiğinin dağılımı F₀'dan bağımsızdır ve n = ${n} için kesin olarak hesaplanır (kitaplardaki kritik D tablosu).`, `If H₀ is true the distribution of ${Dname.replace('^', '')} does not depend on F₀ and is computed exactly for n = ${n} (the critical D table in textbooks).`), tex: `${Dname} \\in [0, 1]` }
      : { exact: false, text: L('n büyük olduğundan √n·D Kolmogorov dağılımına yakınsar.', 'Since n is large, √n·D converges to the Kolmogorov distribution.'), tex: alternative === 'two.sided' ? `P(D \\ge d) \\approx 1 - K(\\sqrt{n}\\,d)` : `P(D^{\\pm} \\ge d) \\approx e^{-2 n d^2}` },
    rejection: {
      text: L(`Büyük ${Dname.replace('^', '')} H₀'ı reddettirir. Kritik değer, P(${Dname.replace('^', '')} ≥ D_tablo) = α eşitliğinden bulunur.`, `A large ${Dname.replace('^', '')} rejects H₀. The critical value is found from P(${Dname.replace('^', '')} ≥ D_table) = α.`),
      tex: L(`\\text{Ret bölgesi: } ${Dname} \\ge D_{\\text{tablo}} = ${tex(Dc, 4)}`, `\\text{Rejection region: } ${Dname} \\ge D_{\\text{table}} = ${tex(Dc, 4)}`),
      critical: L(`D_tablo = ${fmtFixed(Dc, 4)}`, `D_table = ${fmtFixed(Dc, 4)}`),
    },
    steps: [
      ...(n <= 40 ? [{
        title: L('Birikimli olasılıklar ve farklar', 'Cumulative probabilities and differences'),
        text: L('Gözlemler sıralanır; her x₍ᵢ₎ için F₀ değeri ile basamağın üst (i/n) ve alt ((i − 1)/n) uçları karşılaştırılır.', 'The observations are sorted; for each x₍ᵢ₎ the value of F₀ is compared with the top (i/n) and bottom ((i − 1)/n) of the step.'),
        table: {
          headers: ['i', 'x₍ᵢ₎', 'F₀(x₍ᵢ₎)', 'i/n', '(i−1)/n', 'i/n − F₀', 'F₀ − (i−1)/n'],
          rows: xs.map((v, i) => [i + 1, fmt(v), fmtFixed(Fx[i], 4), fmtFixed((i + 1) / n, 4), fmtFixed(i / n, 4), fmtFixed(dPlus[i], 4), fmtFixed(dMinus[i], 4)]),
          rowClass: xs.map((_, i) => (i === iMax ? 'hl' : undefined)),
        },
      }] : []),
      {
        title: L('Test istatistiği', 'Test statistic'),
        tex: `D^+ = ${tex(Dp, 4)}, \\qquad D^- = ${tex(Dm, 4)} \\qquad\\Rightarrow\\qquad ${Dname} = ${tex(D, 4)} \\;\\; (x = ${tex(xs[iMax], 4)})`,
      },
      {
        title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
        tex: L(`p = P(${Dname} \\ge ${tex(D, 4)}) ${texP(pValue)} \\qquad ${Dname} = ${tex(D, 4)} ${D >= Dc ? '\\ge' : '<'} D_{\\text{tablo}} = ${tex(Dc, 4)} \\;\\Rightarrow\\; ${decisionTex(reject)}`, `p = P(${Dname} \\ge ${tex(D, 4)}) ${texP(pValue)} \\qquad ${Dname} = ${tex(D, 4)} ${D >= Dc ? '\\ge' : '<'} D_{\\text{table}} = ${tex(Dc, 4)} \;\\Rightarrow\; ${decisionTex(reject)}`),
      },
    ],
    statistic: { name: 'D', value: D, tex: `${Dname} = ${tex(D, 4)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} Verinin ${dl.text} dağılımından gelmediğini söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. En büyük fark x = ${fmt(xs[iMax], 4)} noktasında (${fmt(D, 4)}).`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the data do not come from the ${dl.text} distribution. The largest difference is at x = ${fmt(xs[iMax], 4)} (${fmt(D, 4)}).`),
    chart: {
      kind: 'ecdf', xLabel: 'x',
      samples: [{ label: L('Örneklem Sₙ(x)', 'Sample Sₙ(x)'), xs }],
      curve: { label: `F₀: ${dl.text}`, xs: curveX, ys: curveX.map(F0) },
      dAt: { x: xs[iMax], y1: Fx[iMax], y2: useMinus ? iMax / n : (iMax + 1) / n },
    },
    warnings,
    rCode: [`x <- ${rVec(input.x)}`, `ks.test(x, ${dl.r}, alternative = "${alternative}", exact = ${exact ? 'TRUE' : 'FALSE'})`].join('\n'),
  };
}
