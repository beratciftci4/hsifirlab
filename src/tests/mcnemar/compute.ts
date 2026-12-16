import { InputError, type Solution, type Step, type ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { dbinomAll } from '../../core/distributions/binomial';
import { type ContingencyInput, prepareTable, tableWithTotals, rTable } from '../_shared/contingency';
import { discreteTest, regionText, regionTex } from '../_shared/discrete';
import { decisionHead, decisionTex } from '../_shared/common';
import { L } from '../../i18n';

export type McNemarInput = ContingencyInput & { method?: 'auto' | 'exact' | 'normal' };

export function compute(input: McNemarInput): Solution {
  const P = prepareTable(input);
  if (P.r !== 2 || P.c !== 2) throw new InputError(L('McNemar testi 2 × 2 tablo gerektirir.', 'The McNemar test needs a 2 × 2 table.'));
  const { t, n, rowNames, colNames, rowVar, colVar } = P;
  const { alpha } = input;
  const [[a, b], [c, d]] = t;
  const m = b + c;
  if (m === 0) throw new InputError(L('b + c = 0: hiçbir birim değişmemiş; test uygulanamaz.', 'b + c = 0: no unit changed; the test cannot be applied.'));
  const exact = input.method === 'exact' ? true : input.method === 'normal' ? false : m < 25;
  const p1 = (a + b) / n, p2 = (a + c) / n;

  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec, statistic: Solution['statistic'];
  const steps: Step[] = [
    { title: L('Gözlenen tablo', 'Observed table'), table: tableWithTotals(P, (i, j) => fmt(t[i][j])), text: L(`Değişmeyenler: a = ${a}, d = ${d}. Değişenler: b = ${b} (${rowNames[0]} → ${colNames[1]}), c = ${c} (${rowNames[1]} → ${colNames[0]}).`, `No change: a = ${a}, d = ${d}. Changed: b = ${b} (${rowNames[0]} → ${colNames[1]}), c = ${c} (${rowNames[1]} → ${colNames[0]}).`) },
  ];
  let samplingText: string, samplingTex: string;

  if (exact) {
    const xs = Array.from({ length: m + 1 }, (_, k) => k);
    const ps = dbinomAll(m, 0.5);
    const dt = discreteTest(xs, ps, b, 'two.sided', alpha);
    pValue = dt.pValue; reject = pValue <= alpha + 1e-12;
    statistic = { name: 'b', value: b, tex: `b = ${b}` };
    critical = regionText(dt.region, 'b');
    rejectionText = dt.region.length ? L(`Binom(${m}; 0,5) dağılımında p-değeri α'yı aşmayan b değerleri: ${critical}. Gerçek anlamlılık düzeyi ${fmt(dt.realSize, 4)}.`, `Values of b whose p-value does not exceed α in the Binom(${m}; 0.5) distribution: ${critical}. Actual significance level ${fmt(dt.realSize, 4)}.`) : L('Bu b + c ile ret bölgesi oluşmaz.', 'With this b + c there is no rejection region.');
    rejectionTex = dt.region.length ? L(`\\text{Ret bölgesi: } ${regionTex(dt.region, 'b')}`, `\\text{Rejection region: } ${regionTex(dt.region, 'b')}`) : undefined;
    steps.push({ title: L('Kesin p-değeri', 'Exact p-value'), tex: L(`p = 2 \\cdot P(X \\le ${Math.min(b, c)}) ${texP(pValue)}, \\quad X \\sim \\text{Binom}(${m};\\, 0{,}5) \\;\\Rightarrow\\; ${decisionTex(reject)}`, `p = 2 \\cdot P(X \\le ${Math.min(b, c)}) ${texP(pValue)}, \\quad X \\sim \\text{Binom}(${m};\\, 0.5) \;\\Rightarrow\; ${decisionTex(reject)}`) });
    chart = { kind: 'discrete', xs, ps, reject: dt.reject, observed: b, xLabel: 'b', digits: 0 };
    samplingText = L(`H₀ doğruysa değişen ${m} birimin her biri iki yöne eşit olasılıkla değişir; b binom dağılımına uyar.`, `If H₀ is true each of the ${m} units that changed is equally likely to change in either direction; b is binomial.`);
    samplingTex = L(`b \\sim \\text{Binom}(b + c = ${m},\\; 0{,}5)`, `b \\sim \\text{Binom}(b + c = ${m},\; 0.5)`);
  } else {
    const corr = input.correct ? 1 : 0;
    const chi2 = (Math.max(0, Math.abs(b - c) - corr)) ** 2 / m;
    pValue = pchisqUpper(chi2, 1); reject = pValue <= alpha + 1e-12;
    const crit = qchisqUpper(alpha, 1);
    statistic = { name: 'χ²', value: chi2, tex: `\\chi^2 = ${tex(chi2, 3)}` };
    critical = L(`χ²_tablo = ${fmt(crit, 3)}`, `χ²_table = ${fmt(crit, 3)}`);
    rejectionText = L('Test sağ kuyrukludur.', 'The test is right-tailed.');
    rejectionTex = L(`\\text{Ret bölgesi: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,1} = ${tex(crit, 3)}`, `\\text{Rejection region: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,1} = ${tex(crit, 3)}`);
    steps.push({ title: L('Test istatistiği', 'Test statistic'), tex: `\\chi^2 = \\frac{(|${b} - ${c}|${corr ? ' - 1' : ''})^2}{${b} + ${c}} = ${tex(chi2, 4)}` });
    steps.push({ title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: `p = P(\\chi^2_1 \\ge ${tex(chi2, 4)}) ${texP(pValue)} \\qquad ${tex(chi2, 3)} ${chi2 >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}` });
    chart = { kind: 'continuous', dist: 'chisq', df: 1, observed: chi2, critical: crit, alternative: 'upper', xLabel: 'χ²' };
    samplingText = L('H₀ doğruysa ve b + c yeterince büyükse istatistik yaklaşık χ²(1) dağılır.', 'If H₀ is true and b + c is large enough, the statistic is approximately χ²(1).');
    samplingTex = '\\chi^2 \\;\\dot\\sim\\; \\chi^2_1';
  }

  return {
    hypotheses: {
      verbal: L(`H₀: "${colNames[0]}" oranı ${rowVar} ve ${colVar} ölçümlerinde aynıdır (değişim iki yönde eşit olasılıklıdır). H₁: Oranlar farklıdır.`, `H₀: The proportion of "${colNames[0]}" is the same in the ${rowVar} and ${colVar} measurements (changes in both directions are equally likely). H₁: The proportions differ.`),
      h0: 'H_0: p_b = p_c', h1: 'H_1: p_b \\neq p_c',
    },
    testChoice: {
      name: exact ? L('McNemar testi (kesin)', 'McNemar test (exact)') : L(`McNemar testi (ki-kare${input.correct ? ', düzeltmeli' : ''})`, `McNemar test (chi-square${input.correct ? ', corrected' : ''})`),
      reason: L(`Aynı ${n} birim iki kez ölçülmüş ve değişken iki kategorili; bağımlı örneklemde oran değişimi sınanıyor. ${exact ? `b + c = ${m} küçük olduğu için kesin binom testi kullanıldı.` : `b + c = ${m} yeterince büyük.`}`, `The same ${n} units were measured twice on a two-category variable; the change in proportion in dependent samples is tested. ${exact ? `Since b + c = ${m} is small, the exact binomial test was used.` : `b + c = ${m} is large enough.`}`),
    },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n} birim; değişen birim sayısı b + c = ${m}.`, `α = ${fmt(alpha)}; n = ${n} units; number of units that changed b + c = ${m}.`) },
    samplingDist: { exact, text: samplingText, tex: samplingTex },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} "${colNames[0]}" oranının iki ölçüm arasında değiştiğini söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Oran ${rowVar} ölçümünde %${fmt(100 * p1, 1)}, ${colVar} ölçümünde %${fmt(100 * p2, 1)}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the proportion of "${colNames[0]}" changed between the two measurements. The proportion is ${fmt(100 * p1, 1)}% in the ${rowVar} measurement and ${fmt(100 * p2, 1)}% in the ${colVar} measurement.`),
    effectSize: { name: 'OR', value: c ? b / c : Infinity, text: L(`Uyumsuz çiftler odds oranı b / c = ${c ? fmt(b / c, 3) : '∞'}; oran farkı ${fmt(p2 - p1, 3)}`, `Discordant-pairs odds ratio b / c = ${c ? fmt(b / c, 3) : '∞'}; difference in proportions ${fmt(p2 - p1, 3)}`) },
    chart,
    warnings: [],
    rCode: [rTable(P), exact ? L(`binom.test(${b}, ${m}, 0.5)   # kesin McNemar`, `binom.test(${b}, ${m}, 0.5)   # exact McNemar`) : L(`mcnemar.test(tablo, correct = ${input.correct ? 'TRUE' : 'FALSE'})`, `mcnemar.test(table, correct = ${input.correct ? 'TRUE' : 'FALSE'})`)].join('\n'),
  };
}
