import { InputError, type Alternative, type Solution } from '../../core/types';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { pnorm } from '../../core/distributions/normal';
import { pkolmogorov2x, pkolmogorov1x, pkstwo, criticalD } from '../../core/distributions/kolmogorov';
import { decisionHead, decisionTex, rVec } from '../_shared/common';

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
  if (dist === 'uniform') return { text: `Düzgün(a = ${fmt(p[0], 4)}, b = ${fmt(p[1], 4)})`, tex: `U(${tex(p[0], 4)},\\; ${tex(p[1], 4)})`, r: `"punif", min = ${p[0]}, max = ${p[1]}` };
  return { text: `Üstel(λ = ${fmt(p[0], 4)})`, tex: `\\text{Üstel}(\\lambda = ${tex(p[0], 4)})`, r: `"pexp", rate = ${p[0]}` };
}

export function compute(input: KsOneInput): Solution {
  const { alternative, alpha, dist } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const xs = [...input.x].sort((a, b) => a - b);
  const n = xs.length;
  if (n < 3) throw new InputError('En az 3 gözlem gerekir.');
  const warnings: string[] = [];

  let p = input.params?.filter((v) => Number.isFinite(v)) ?? [];
  const need = dist === 'exponential' ? 1 : 2;
  const estimated = p.length < need;
  if (estimated) {
    const mean = xs.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(xs.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1));
    p = dist === 'normal' ? [mean, sd] : dist === 'uniform' ? [xs[0], xs[n - 1]] : [1 / mean];
    warnings.push('Parametreler veriden tahmin edildi. Bu durumda KS testinin p-değeri ve kritik değerleri geçerli değildir (test çok tutucu olur). Normallik için Lilliefors ya da Shapiro-Wilk testini kullanın.');
  }
  if (dist === 'normal' && !(p[1] > 0)) throw new InputError('σ pozitif olmalı.');
  if (dist === 'uniform' && !(p[1] > p[0])) throw new InputError('Düzgün dağılımda b > a olmalı.');
  if (dist === 'exponential' && !(p[0] > 0)) throw new InputError('λ pozitif olmalı.');
  const F0 = cdfOf(dist, p);
  const dl = distLabel(dist, p);

  const ties = new Set(xs).size < n;
  let exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n < 100 && !ties;
  if (ties) warnings.push('Veride eşit değerler var; KS sürekli dağılım varsayar, p-değeri yaklaşıktır.');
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
      verbal: { 'two.sided': `H₀: Veri ${dl.text} dağılımından gelir. H₁: Veri bu dağılımdan gelmez.`, greater: `H₀: Veri ${dl.text} dağılımından gelir. H₁: Değerler bu dağılıma göre daha küçük eğilimlidir (S_n > F₀).`, less: `H₀: Veri ${dl.text} dağılımından gelir. H₁: Değerler bu dağılıma göre daha büyük eğilimlidir (S_n < F₀).` }[alternative],
      h0: `H_0: F(x) = F_0(x) = ${dl.tex}`,
      h1: alternative === 'two.sided' ? 'H_1: F(x) \\neq F_0(x)' : alternative === 'greater' ? 'H_1: F(x) > F_0(x)' : 'H_1: F(x) < F_0(x)',
    },
    testChoice: { name: 'Kolmogorov-Smirnov tek örneklem testi', reason: `Sürekli bir değişkenin ${dl.text} dağılımına uyup uymadığı sınanıyor. Parametreler belli olduğunda KS testi sınıflama gerektirmediği için ki-kare uyum testinden üstündür.` },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n}; F₀ = ${dl.text}.` },
    samplingDist: exact
      ? { exact: true, text: `H₀ doğruysa ${Dname.replace('^', '')} istatistiğinin dağılımı F₀'dan bağımsızdır ve n = ${n} için kesin olarak hesaplanır (kitaplardaki kritik D tablosu).`, tex: `${Dname} \\in [0, 1]` }
      : { exact: false, text: 'n büyük olduğundan √n·D Kolmogorov dağılımına yakınsar.', tex: alternative === 'two.sided' ? `P(D \\ge d) \\approx 1 - K(\\sqrt{n}\\,d)` : `P(D^{\\pm} \\ge d) \\approx e^{-2 n d^2}` },
    rejection: {
      text: `Büyük ${Dname.replace('^', '')} H₀'ı reddettirir. Kritik değer, P(${Dname.replace('^', '')} ≥ D_tablo) = α eşitliğinden bulunur.`,
      tex: `\\text{Ret bölgesi: } ${Dname} \\ge D_{\\text{tablo}} = ${tex(Dc, 4)}`,
      critical: `D_tablo = ${fmtFixed(Dc, 4)}`,
    },
    steps: [
      ...(n <= 40 ? [{
        title: 'Birikimli olasılıklar ve farklar',
        text: 'Gözlemler sıralanır; her x₍ᵢ₎ için F₀ değeri ile basamağın üst (i/n) ve alt ((i − 1)/n) uçları karşılaştırılır.',
        table: {
          headers: ['i', 'x₍ᵢ₎', 'F₀(x₍ᵢ₎)', 'i/n', '(i−1)/n', 'i/n − F₀', 'F₀ − (i−1)/n'],
          rows: xs.map((v, i) => [i + 1, fmt(v), fmtFixed(Fx[i], 4), fmtFixed((i + 1) / n, 4), fmtFixed(i / n, 4), fmtFixed(dPlus[i], 4), fmtFixed(dMinus[i], 4)]),
          rowClass: xs.map((_, i) => (i === iMax ? 'hl' : undefined)),
        },
      }] : []),
      {
        title: 'Test istatistiği',
        tex: `D^+ = ${tex(Dp, 4)}, \\qquad D^- = ${tex(Dm, 4)} \\qquad\\Rightarrow\\qquad ${Dname} = ${tex(D, 4)} \\;\\; (x = ${tex(xs[iMax], 4)})`,
      },
      {
        title: 'p-değeri ve karşılaştırma',
        tex: `p = P(${Dname} \\ge ${tex(D, 4)}) ${texP(pValue)} \\qquad ${Dname} = ${tex(D, 4)} ${D >= Dc ? '\\ge' : '<'} D_{\\text{tablo}} = ${tex(Dc, 4)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      },
    ],
    statistic: { name: 'D', value: D, tex: `${Dname} = ${tex(D, 4)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} Verinin ${dl.text} dağılımından gelmediğini söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. En büyük fark x = ${fmt(xs[iMax], 4)} noktasında (${fmt(D, 4)}).`,
    chart: {
      kind: 'ecdf', xLabel: 'x',
      samples: [{ label: 'Örneklem Sₙ(x)', xs }],
      curve: { label: `F₀: ${dl.text}`, xs: curveX, ys: curveX.map(F0) },
      dAt: { x: xs[iMax], y1: Fx[iMax], y2: useMinus ? iMax / n : (iMax + 1) / n },
    },
    warnings,
    rCode: [`x <- ${rVec(input.x)}`, `ks.test(x, ${dl.r}, alternative = "${alternative}", exact = ${exact ? 'TRUE' : 'FALSE'})`].join('\n'),
  };
}
