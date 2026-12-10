import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { dbinomAll } from '../../core/distributions/binomial';
import { discreteTest, regionText, regionTex } from '../_shared/discrete';
import { ALT_TEX, decisionHead, decisionTex, effectLabel, normalTest } from '../_shared/common';

export interface ProportionInput {
  x: number;   // başarı sayısı
  n: number;   // deneme sayısı
  p0: number;
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  correct: boolean;
  labels?: { success?: string };
}

export function compute(input: ProportionInput): Solution {
  const { x, n, p0, alternative, alpha } = input;
  const succ = input.labels?.success?.trim() || 'başarı';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  if (!Number.isInteger(n) || n < 1) throw new InputError('n pozitif bir tam sayı olmalı.');
  if (!Number.isInteger(x) || x < 0 || x > n) throw new InputError('Başarı sayısı 0 ile n arasında bir tam sayı olmalı.');
  if (!(p0 > 0 && p0 < 1)) throw new InputError('p₀, 0 ile 1 arasında olmalı.');

  const np = n * p0, nq = n * (1 - p0);
  const exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n <= 25 || Math.min(np, nq) < 5;
  const warnings: string[] = [];
  if (!exact && Math.min(np, nq) < 5) warnings.push(`n·p₀ = ${fmt(np, 2)} ve n·(1 − p₀) = ${fmt(nq, 2)}; normal yaklaşım için ikisi de en az 5 olmalı. Kesin testi kullanın.`);

  const phat = x / n;
  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec, statistic: Solution['statistic'];
  const steps: Step[] = [
    { title: 'Gözlenen oran', tex: `\\hat p = \\frac{x}{n} = \\frac{${x}}{${n}} = ${tex(phat, 4)} \\qquad n p_0 = ${tex(np, 2)}` },
  ];

  if (exact) {
    const xs = Array.from({ length: n + 1 }, (_, k) => k);
    const ps = dbinomAll(n, p0);
    const dt = discreteTest(xs, ps, x, alternative, alpha);
    pValue = dt.pValue; reject = pValue <= alpha + 1e-12;
    statistic = { name: 'x', value: x, tex: `x = ${x}` };
    critical = regionText(dt.region);
    rejectionText = dt.region.length
      ? `Başarı sayısının p-değeri α'yı aşmayan değerleri ret bölgesidir: ${critical}. Kesikli dağılım nedeniyle gerçek anlamlılık düzeyi ${fmt(dt.realSize, 4)}'tür.`
      : 'Bu n ve α ile ret bölgesi oluşmaz; H₀ hiçbir sonuçla reddedilemez.';
    rejectionTex = dt.region.length ? `\\text{Ret bölgesi: } ${regionTex(dt.region)}` : undefined;
    const inc = xs.filter((_, k) => dt.included[k]);
    if (n <= 30) {
      steps.push({
        title: 'Binom olasılıkları',
        text: alternative === 'two.sided'
          ? `Olasılığı P(${x}) = ${fmt(ps[x], 5)} değerinden büyük olmayan sonuçlar p-değerine katılır (vurgulu satırlar).`
          : `H₁ yönünde gözlenen kadar ya da daha uç sonuçlar (${alternative === 'greater' ? `X ≥ ${x}` : `X ≤ ${x}`}) p-değerine katılır.`,
        table: {
          headers: ['k', 'P(X = k)', 'p\'ye katılır'],
          rows: xs.map((k) => [k, fmt(ps[k], 5), dt.included[k] ? '✓' : '']),
          rowClass: xs.map((k) => (k === x ? 'hl' : dt.included[k] ? 'g1' : undefined)),
        },
      });
    }
    steps.push({
      title: 'p-değeri ve karşılaştırma',
      tex: (alternative === 'greater' ? `p = P(X \\ge ${x})` : alternative === 'less' ? `p = P(X \\le ${x})` : `p = \\sum_{P(k) \\le P(${x})} P(k)`) +
        ` ${texP(pValue)} \\;\\Rightarrow\\; p ${pValue <= alpha ? '\\le' : '>'} \\alpha = ${tex(alpha)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      text: inc.length <= 8 ? `Toplanan sonuçlar: ${inc.join(', ')}.` : undefined,
    });
    chart = { kind: 'discrete', xs, ps, reject: dt.reject, observed: x, xLabel: 'x', digits: 0 };
  } else {
    const diff = x - np;
    const cc = input.correct ? Math.sign(diff) * Math.min(0.5, Math.abs(diff)) : 0;
    const sd = Math.sqrt(np * (1 - p0));
    const z = (diff - cc) / sd;
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = 'Binom dağılımına normal yaklaşım kullanılır; z ret bölgesine düşerse H₀ reddedilir.';
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    steps.push({
      title: 'z istatistiği',
      tex: `z = \\frac{${cc ? `(${x} ${cc > 0 ? '-' : '+'} ${tex(Math.abs(cc))})` : x} - ${tex(np, 3)}}{\\sqrt{${n} \\cdot ${tex(p0)} \\cdot ${tex(1 - p0)}}} = \\frac{${tex(diff - cc, 3)}}{${tex(sd, 4)}} = ${tex(z, 4)}`,
      text: cc ? 'Süreklilik düzeltmesi farkı sıfıra doğru 0,5 yaklaştırır.' : undefined,
    });
    steps.push({ title: 'p-değeri ve karşılaştırma', tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
  }

  const p0t = fmt(p0);
  const relTxt = { 'two.sided': 'farklı olduğunu', less: 'küçük olduğunu', greater: 'büyük olduğunu' }[alternative];
  const interpretation = `${decisionHead(alpha, pValue, reject)} "${succ}" oranının p₀ = ${p0t} değerinden ${relTxt} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Gözlenen oran %${fmt(100 * phat, 1)} (${x}/${n}).`;
  const h = Math.abs(2 * Math.asin(Math.sqrt(phat)) - 2 * Math.asin(Math.sqrt(p0)));

  return {
    hypotheses: {
      verbal: `H₀: "${succ}" oranı p₀ = ${p0t} değerine eşittir. H₁: Oran p₀ = ${p0t} değerinden ${{ 'two.sided': 'farklıdır', less: 'küçüktür', greater: 'büyüktür' }[alternative]}.`,
      h0: `H_0: p = ${tex(p0)}`,
      h1: `H_1: p ${ALT_TEX[alternative]} ${tex(p0)}`,
    },
    testChoice: {
      name: exact ? 'Binom testi (kesin)' : 'Binom testi (normal yaklaşım)',
      reason: 'Tek örneklem ve iki kategorili (başarı/başarısızlık) nominal bir değişken var; başarı sayısı H₀ altında binom dağılır.' +
        (exact ? '' : ` n·p₀ = ${fmt(np, 1)} ve n·(1 − p₀) = ${fmt(nq, 1)} yeterince büyük olduğu için normal yaklaşım kullanıldı.`),
    },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n} deneme, x = ${x} başarı; p₀ = ${fmt(p0)}.` },
    samplingDist: exact
      ? { exact: true, text: 'H₀ doğruysa başarı sayısı binom dağılımına uyar.', tex: `X \\sim \\text{Binom}(n = ${n},\\; p_0 = ${tex(p0)}), \\qquad E(X) = n p_0 = ${tex(np, 2)}` }
      : { exact: false, text: 'n büyük olduğundan binom dağılımı normal dağılımla yaklaşık ifade edilir.', tex: `X \\;\\dot\\sim\\; N\\!\\left(n p_0 = ${tex(np, 2)},\\; n p_0 (1 - p_0) = ${tex(np * (1 - p0), 3)}\\right)` },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'h', value: h, text: `Cohen h = ${fmt(h, 3)} (${effectLabel(h, [0.2, 0.5, 0.8])} etki; ölçüt 0,2 / 0,5 / 0,8); p̂ − p₀ = ${fmt(phat - p0, 3)}` },
    chart,
    warnings,
    rCode: exact
      ? `binom.test(${x}, ${n}, p = ${p0}, alternative = "${alternative}")`
      : `prop.test(${x}, ${n}, p = ${p0}, alternative = "${alternative}", correct = ${input.correct ? 'TRUE' : 'FALSE'})\n# Not: prop.test ki-kare = z² raporlar.`,
  };
}
