import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { dbinomAll } from '../../core/distributions/binomial';
import { discreteTest, regionText, regionTex } from '../_shared/discrete';
import { ALT_TEX, decisionHead, decisionTex, effectLabel, normalTest } from '../_shared/common';
import { L } from '../../i18n';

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
  const succ = input.labels?.success?.trim() || L('başarı', 'success');
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (!Number.isInteger(n) || n < 1) throw new InputError(L('n pozitif bir tam sayı olmalı.', 'n must be a positive integer.'));
  if (!Number.isInteger(x) || x < 0 || x > n) throw new InputError(L('Başarı sayısı 0 ile n arasında bir tam sayı olmalı.', 'The number of successes must be an integer between 0 and n.'));
  if (!(p0 > 0 && p0 < 1)) throw new InputError(L('p₀, 0 ile 1 arasında olmalı.', 'p₀ must be between 0 and 1.'));

  const np = n * p0, nq = n * (1 - p0);
  const exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n <= 25 || Math.min(np, nq) < 5;
  const warnings: string[] = [];
  if (!exact && Math.min(np, nq) < 5) warnings.push(L(`n·p₀ = ${fmt(np, 2)} ve n·(1 − p₀) = ${fmt(nq, 2)}; normal yaklaşım için ikisi de en az 5 olmalı. Kesin testi kullanın.`, `n·p₀ = ${fmt(np, 2)} and n·(1 − p₀) = ${fmt(nq, 2)}; both must be at least 5 for the normal approximation. Use the exact test.`));

  const phat = x / n;
  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec, statistic: Solution['statistic'];
  const steps: Step[] = [
    { title: L('Gözlenen oran', 'Observed proportion'), tex: `\\hat p = \\frac{x}{n} = \\frac{${x}}{${n}} = ${tex(phat, 4)} \\qquad n p_0 = ${tex(np, 2)}` },
  ];

  if (exact) {
    const xs = Array.from({ length: n + 1 }, (_, k) => k);
    const ps = dbinomAll(n, p0);
    const dt = discreteTest(xs, ps, x, alternative, alpha);
    pValue = dt.pValue; reject = pValue <= alpha + 1e-12;
    statistic = { name: 'x', value: x, tex: `x = ${x}` };
    critical = regionText(dt.region);
    rejectionText = dt.region.length
      ? L(`Başarı sayısının p-değeri α'yı aşmayan değerleri ret bölgesidir: ${critical}. Kesikli dağılım nedeniyle gerçek anlamlılık düzeyi ${fmt(dt.realSize, 4)}'tür.`, `The rejection region consists of the success counts whose p-value does not exceed α: ${critical}. Because the distribution is discrete, the actual significance level is ${fmt(dt.realSize, 4)}.`)
      : L('Bu n ve α ile ret bölgesi oluşmaz; H₀ hiçbir sonuçla reddedilemez.', 'With this n and α there is no rejection region; no outcome can reject H₀.');
    rejectionTex = dt.region.length ? L(`\\text{Ret bölgesi: } ${regionTex(dt.region)}`, `\\text{Rejection region: } ${regionTex(dt.region)}`) : undefined;
    const inc = xs.filter((_, k) => dt.included[k]);
    if (n <= 30) {
      steps.push({
        title: L('Binom olasılıkları', 'Binomial probabilities'),
        text: alternative === 'two.sided'
          ? L(`Olasılığı P(${x}) = ${fmt(ps[x], 5)} değerinden büyük olmayan sonuçlar p-değerine katılır (vurgulu satırlar).`, `Outcomes whose probability does not exceed P(${x}) = ${fmt(ps[x], 5)} enter the p-value (highlighted rows).`)
          : L(`H₁ yönünde gözlenen kadar ya da daha uç sonuçlar (${alternative === 'greater' ? `X ≥ ${x}` : `X ≤ ${x}`}) p-değerine katılır.`, `Outcomes as extreme as or more extreme than the observed one in the direction of H₁ (${alternative === 'greater' ? `X ≥ ${x}` : `X ≤ ${x}`}) enter the p-value.`),
        table: {
          headers: ['k', 'P(X = k)', L('p\'ye katılır', 'in p')],
          rows: xs.map((k) => [k, fmt(ps[k], 5), dt.included[k] ? '✓' : '']),
          rowClass: xs.map((k) => (k === x ? 'hl' : dt.included[k] ? 'g1' : undefined)),
        },
      });
    }
    steps.push({
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: (alternative === 'greater' ? `p = P(X \\ge ${x})` : alternative === 'less' ? `p = P(X \\le ${x})` : `p = \\sum_{P(k) \\le P(${x})} P(k)`) +
        ` ${texP(pValue)} \\;\\Rightarrow\\; p ${pValue <= alpha ? '\\le' : '>'} \\alpha = ${tex(alpha)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      text: inc.length <= 8 ? L(`Toplanan sonuçlar: ${inc.join(', ')}.`, `Outcomes summed: ${inc.join(', ')}.`) : undefined,
    });
    chart = { kind: 'discrete', xs, ps, reject: dt.reject, observed: x, xLabel: 'x', digits: 0 };
  } else {
    const diff = x - np;
    const cc = input.correct ? Math.sign(diff) * Math.min(0.5, Math.abs(diff)) : 0;
    const sd = Math.sqrt(np * (1 - p0));
    const z = (diff - cc) / sd;
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = L('Binom dağılımına normal yaklaşım kullanılır; z ret bölgesine düşerse H₀ reddedilir.', 'The normal approximation to the binomial is used; H₀ is rejected if z falls in the rejection region.');
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    steps.push({
      title: L('z istatistiği', 'z statistic'),
      tex: `z = \\frac{${cc ? `(${x} ${cc > 0 ? '-' : '+'} ${tex(Math.abs(cc))})` : x} - ${tex(np, 3)}}{\\sqrt{${n} \\cdot ${tex(p0)} \\cdot ${tex(1 - p0)}}} = \\frac{${tex(diff - cc, 3)}}{${tex(sd, 4)}} = ${tex(z, 4)}`,
      text: cc ? L('Süreklilik düzeltmesi farkı sıfıra doğru 0,5 yaklaştırır.', 'The continuity correction moves the difference 0.5 towards zero.') : undefined,
    });
    steps.push({ title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
  }

  const p0t = fmt(p0);
  const relTxt = { 'two.sided': L('farklı olduğunu', 'is different from'), less: L('küçük olduğunu', 'is less than'), greater: L('büyük olduğunu', 'is greater than') }[alternative];
  const interpretation = L(`${decisionHead(alpha, pValue, reject)} "${succ}" oranının p₀ = ${p0t} değerinden ${relTxt} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Gözlenen oran %${fmt(100 * phat, 1)} (${x}/${n}).`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the proportion of "${succ}" ${relTxt} p₀ = ${p0t}. Observed proportion ${fmt(100 * phat, 1)}% (${x}/${n}).`);
  const h = Math.abs(2 * Math.asin(Math.sqrt(phat)) - 2 * Math.asin(Math.sqrt(p0)));

  return {
    hypotheses: {
      verbal: L(`H₀: "${succ}" oranı p₀ = ${p0t} değerine eşittir. H₁: Oran p₀ = ${p0t} değerinden ${{ 'two.sided': 'farklıdır', less: 'küçüktür', greater: 'büyüktür' }[alternative]}.`, `H₀: The proportion of "${succ}" equals p₀ = ${p0t}. H₁: The proportion is ${{ 'two.sided': 'different from', less: 'less than', greater: 'greater than' }[alternative]} p₀ = ${p0t}.`),
      h0: `H_0: p = ${tex(p0)}`,
      h1: `H_1: p ${ALT_TEX[alternative]} ${tex(p0)}`,
    },
    testChoice: {
      name: exact ? L('Binom testi (kesin)', 'Binomial test (exact)') : L('Binom testi (normal yaklaşım)', 'Binomial test (normal approximation)'),
      reason: L('Tek örneklem ve iki kategorili (başarı/başarısızlık) nominal bir değişken var; başarı sayısı H₀ altında binom dağılır.', 'One sample of a two-category (success/failure) nominal variable; under H₀ the number of successes is binomial.') +
        (exact ? '' : L(` n·p₀ = ${fmt(np, 1)} ve n·(1 − p₀) = ${fmt(nq, 1)} yeterince büyük olduğu için normal yaklaşım kullanıldı.`, ` Since n·p₀ = ${fmt(np, 1)} and n·(1 − p₀) = ${fmt(nq, 1)} are large enough, the normal approximation was used.`)),
    },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n} deneme, x = ${x} başarı; p₀ = ${fmt(p0)}.`, `α = ${fmt(alpha)}; n = ${n} trials, x = ${x} successes; p₀ = ${fmt(p0)}.`) },
    samplingDist: exact
      ? { exact: true, text: L('H₀ doğruysa başarı sayısı binom dağılımına uyar.', 'If H₀ is true the number of successes follows a binomial distribution.'), tex: `X \\sim \\text{Binom}(n = ${n},\\; p_0 = ${tex(p0)}), \\qquad E(X) = n p_0 = ${tex(np, 2)}` }
      : { exact: false, text: L('n büyük olduğundan binom dağılımı normal dağılımla yaklaşık ifade edilir.', 'Since n is large, the binomial distribution is approximated by the normal distribution.'), tex: `X \\;\\dot\\sim\\; N\\!\\left(n p_0 = ${tex(np, 2)},\\; n p_0 (1 - p_0) = ${tex(np * (1 - p0), 3)}\\right)` },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'h', value: h, text: L(`Cohen h = ${fmt(h, 3)} (${effectLabel(h, [0.2, 0.5, 0.8])} etki; ölçüt 0,2 / 0,5 / 0,8); p̂ − p₀ = ${fmt(phat - p0, 3)}`, `Cohen's h = ${fmt(h, 3)} (${effectLabel(h, [0.2, 0.5, 0.8])} effect; thresholds 0.2 / 0.5 / 0.8); p̂ − p₀ = ${fmt(phat - p0, 3)}`) },
    chart,
    warnings,
    rCode: exact
      ? `binom.test(${x}, ${n}, p = ${p0}, alternative = "${alternative}")`
      : `prop.test(${x}, ${n}, p = ${p0}, alternative = "${alternative}", correct = ${input.correct ? 'TRUE' : 'FALSE'})\n# Not: prop.test ki-kare = z² raporlar.`,
  };
}
