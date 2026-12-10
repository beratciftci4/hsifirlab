import { InputError, type Solution, type Step, type ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { dbinomAll } from '../../core/distributions/binomial';
import { type ContingencyInput, prepareTable, tableWithTotals, rTable } from '../_shared/contingency';
import { discreteTest, regionText, regionTex } from '../_shared/discrete';
import { decisionHead, decisionTex } from '../_shared/common';

export type McNemarInput = ContingencyInput & { method?: 'auto' | 'exact' | 'normal' };

export function compute(input: McNemarInput): Solution {
  const P = prepareTable(input);
  if (P.r !== 2 || P.c !== 2) throw new InputError('McNemar testi 2 × 2 tablo gerektirir.');
  const { t, n, rowNames, colNames, rowVar, colVar } = P;
  const { alpha } = input;
  const [[a, b], [c, d]] = t;
  const m = b + c;
  if (m === 0) throw new InputError('b + c = 0: hiçbir birim değişmemiş; test uygulanamaz.');
  const exact = input.method === 'exact' ? true : input.method === 'normal' ? false : m < 25;
  const p1 = (a + b) / n, p2 = (a + c) / n;

  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec, statistic: Solution['statistic'];
  const steps: Step[] = [
    { title: 'Gözlenen tablo', table: tableWithTotals(P, (i, j) => fmt(t[i][j])), text: `Değişmeyenler: a = ${a}, d = ${d}. Değişenler: b = ${b} (${rowNames[0]} → ${colNames[1]}), c = ${c} (${rowNames[1]} → ${colNames[0]}).` },
  ];
  let samplingText: string, samplingTex: string;

  if (exact) {
    const xs = Array.from({ length: m + 1 }, (_, k) => k);
    const ps = dbinomAll(m, 0.5);
    const dt = discreteTest(xs, ps, b, 'two.sided', alpha);
    pValue = dt.pValue; reject = pValue <= alpha + 1e-12;
    statistic = { name: 'b', value: b, tex: `b = ${b}` };
    critical = regionText(dt.region, 'b');
    rejectionText = dt.region.length ? `Binom(${m}; 0,5) dağılımında p-değeri α'yı aşmayan b değerleri: ${critical}. Gerçek anlamlılık düzeyi ${fmt(dt.realSize, 4)}.` : 'Bu b + c ile ret bölgesi oluşmaz.';
    rejectionTex = dt.region.length ? `\\text{Ret bölgesi: } ${regionTex(dt.region, 'b')}` : undefined;
    steps.push({ title: 'Kesin p-değeri', tex: `p = 2 \\cdot P(X \\le ${Math.min(b, c)}) ${texP(pValue)}, \\quad X \\sim \\text{Binom}(${m};\\, 0{,}5) \\;\\Rightarrow\\; ${decisionTex(reject)}` });
    chart = { kind: 'discrete', xs, ps, reject: dt.reject, observed: b, xLabel: 'b', digits: 0 };
    samplingText = `H₀ doğruysa değişen ${m} birimin her biri iki yöne eşit olasılıkla değişir; b binom dağılımına uyar.`;
    samplingTex = `b \\sim \\text{Binom}(b + c = ${m},\\; 0{,}5)`;
  } else {
    const corr = input.correct ? 1 : 0;
    const chi2 = (Math.max(0, Math.abs(b - c) - corr)) ** 2 / m;
    pValue = pchisqUpper(chi2, 1); reject = pValue <= alpha + 1e-12;
    const crit = qchisqUpper(alpha, 1);
    statistic = { name: 'χ²', value: chi2, tex: `\\chi^2 = ${tex(chi2, 3)}` };
    critical = `χ²_tablo = ${fmt(crit, 3)}`;
    rejectionText = 'Test sağ kuyrukludur.';
    rejectionTex = `\\text{Ret bölgesi: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,1} = ${tex(crit, 3)}`;
    steps.push({ title: 'Test istatistiği', tex: `\\chi^2 = \\frac{(|${b} - ${c}|${corr ? ' - 1' : ''})^2}{${b} + ${c}} = ${tex(chi2, 4)}` });
    steps.push({ title: 'p-değeri ve karşılaştırma', tex: `p = P(\\chi^2_1 \\ge ${tex(chi2, 4)}) ${texP(pValue)} \\qquad ${tex(chi2, 3)} ${chi2 >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}` });
    chart = { kind: 'continuous', dist: 'chisq', df: 1, observed: chi2, critical: crit, alternative: 'upper', xLabel: 'χ²' };
    samplingText = 'H₀ doğruysa ve b + c yeterince büyükse istatistik yaklaşık χ²(1) dağılır.';
    samplingTex = '\\chi^2 \\;\\dot\\sim\\; \\chi^2_1';
  }

  return {
    hypotheses: {
      verbal: `H₀: "${colNames[0]}" oranı ${rowVar} ve ${colVar} ölçümlerinde aynıdır (değişim iki yönde eşit olasılıklıdır). H₁: Oranlar farklıdır.`,
      h0: 'H_0: p_b = p_c', h1: 'H_1: p_b \\neq p_c',
    },
    testChoice: {
      name: exact ? 'McNemar testi (kesin)' : `McNemar testi (ki-kare${input.correct ? ', düzeltmeli' : ''})`,
      reason: `Aynı ${n} birim iki kez ölçülmüş ve değişken iki kategorili; bağımlı örneklemde oran değişimi sınanıyor. ${exact ? `b + c = ${m} küçük olduğu için kesin binom testi kullanıldı.` : `b + c = ${m} yeterince büyük.`}`,
    },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n} birim; değişen birim sayısı b + c = ${m}.` },
    samplingDist: { exact, text: samplingText, tex: samplingTex },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} "${colNames[0]}" oranının iki ölçüm arasında değiştiğini söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Oran ${rowVar} ölçümünde %${fmt(100 * p1, 1)}, ${colVar} ölçümünde %${fmt(100 * p2, 1)}.`,
    effectSize: { name: 'OR', value: c ? b / c : Infinity, text: `Uyumsuz çiftler odds oranı b / c = ${c ? fmt(b / c, 3) : '∞'}; oran farkı ${fmt(p2 - p1, 3)}` },
    chart,
    warnings: [],
    rCode: [rTable(P), exact ? `binom.test(${b}, ${m}, 0.5)   # kesin McNemar` : `mcnemar.test(tablo, correct = ${input.correct ? 'TRUE' : 'FALSE'})`].join('\n'),
  };
}
