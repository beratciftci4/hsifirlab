import { InputError, type Alternative, type Solution, type Step } from '../../core/types';
import { fmt, tex } from '../../core/utils/format';
import { qnorm } from '../../core/distributions/normal';
import { ALT_TEX, decisionHead, mean, rVec, tTest } from '../_shared/common';
import { assumptionCheck } from '../_shared/assumptions';
import { L } from '../../i18n';

export interface PearsonInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  labels?: { x?: string; y?: string };
}

export function compute(input: PearsonInput): Solution {
  const { x, y, alternative, alpha } = input;
  const xName = input.labels?.x?.trim() || 'X', yName = input.labels?.y?.trim() || 'Y';
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (x.length !== y.length) throw new InputError(L(`İki değişkenin gözlem sayısı aynı olmalı (${xName}: ${x.length}, ${yName}: ${y.length}).`, `Both variables must have the same number of observations (${xName}: ${x.length}, ${yName}: ${y.length}).`));
  const n = x.length;
  if (n < 3) throw new InputError(L('En az 3 gözlem çifti gerekir.', 'At least 3 observation pairs are needed.'));
  const mx = mean(x), my = mean(y);
  const dx = x.map((v) => v - mx), dy = y.map((v) => v - my);
  const sxy = dx.reduce((s, v, i) => s + v * dy[i], 0);
  const sxx = dx.reduce((s, v) => s + v * v, 0), syy = dy.reduce((s, v) => s + v * v, 0);
  if (sxx === 0 || syy === 0) throw new InputError(L('Değişkenlerden biri sabit; korelasyon hesaplanamaz.', 'One of the variables is constant; the correlation cannot be computed.'));
  const r = sxy / Math.sqrt(sxx * syy);
  const df = n - 2;
  const t = Math.abs(r) >= 1 ? Math.sign(r) * 1e12 : r * Math.sqrt(df / (1 - r * r));
  const res = tTest(t, df, alternative, alpha);
  let ci: number[] | null = null;
  if (n > 3 && Math.abs(r) < 1) {
    const z = Math.atanh(r), h = qnorm(1 - alpha / 2) / Math.sqrt(n - 3);
    ci = [Math.tanh(z - h), Math.tanh(z + h)];
  }

  const chk = assumptionCheck([{ name: xName, values: x }, { name: yName, values: y }], { alternative: L('Spearman ya da Kendall korelasyonu', 'Spearman or Kendall correlation') });
  const steps: Step[] = [
    { title: L('Saçılım grafiği', 'Scatter plot'), text: L('Noktaların doğrusal bir eğilim izleyip izlemediğine ve aykırı değer olup olmadığına bakılır.', 'Check whether the points follow a linear trend and whether there are outliers.'), scatter: { x, y, line: { b0: my - (sxy / sxx) * mx, b1: sxy / sxx, label: L('En küçük kareler doğrusu', 'Least squares line') }, xLabel: xName, yLabel: yName } },
    chk.step,
  ];
  if (n <= 30) steps.push({
    title: L('Sapmalar ve çarpımlar', 'Deviations and products'),
    table: {
      headers: ['i', xName, yName, 'x − x̄', 'y − ȳ', '(x − x̄)(y − ȳ)'],
      rows: [...x.map((v, i) => [i + 1, fmt(v), fmt(y[i]), fmt(dx[i], 3), fmt(dy[i], 3), fmt(dx[i] * dy[i], 3)]), [L('Toplam', 'Total'), fmt(x.reduce((a, b) => a + b, 0)), fmt(y.reduce((a, b) => a + b, 0)), '0', '0', fmt(sxy, 3)]],
      rowClass: [...x.map(() => undefined), 'total'],
    },
  });
  steps.push({
    title: L('Korelasyon katsayısı', 'Correlation coefficient'),
    tex: `\\bar x = ${tex(mx, 4)}, \\; \\bar y = ${tex(my, 4)} \\qquad S_{xy} = ${tex(sxy, 4)}, \\; S_{xx} = ${tex(sxx, 4)}, \\; S_{yy} = ${tex(syy, 4)} \\\\ r = \\frac{${tex(sxy, 4)}}{\\sqrt{${tex(sxx, 4)} \\cdot ${tex(syy, 4)}}} = ${tex(r, 4)}`,
  });
  steps.push({ title: L('t istatistiği', 't statistic'), tex: `t = r\\sqrt{\\frac{n-2}{1-r^2}} = ${tex(r, 4)}\\sqrt{\\frac{${df}}{1 - ${tex(r, 4)}^2}} = ${tex(t, 4)}` });
  steps.push({ title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: res.pTex });
  if (ci) steps.push({ title: L(`ρ için %${fmt(100 * (1 - alpha))} güven aralığı (Fisher z)`, `${fmt(100 * (1 - alpha))}% confidence interval for ρ (Fisher z)`), tex: `[${tex(ci[0], 4)};\\; ${tex(ci[1], 4)}]` });

  const strength = Math.abs(r) < 0.1 ? L('ihmal edilebilir', 'negligible') : Math.abs(r) < 0.3 ? L('zayıf', 'weak') : Math.abs(r) < 0.7 ? L('orta', 'medium') : L('güçlü', 'strong');
  return {
    hypotheses: {
      verbal: L(`H₀: ${xName} ile ${yName} arasında doğrusal ilişki yoktur. H₁: ${{ 'two.sided': 'Doğrusal ilişki vardır', greater: 'Pozitif doğrusal ilişki vardır', less: 'Negatif doğrusal ilişki vardır' }[alternative]}.`, `H₀: There is no linear relationship between ${xName} and ${yName}. H₁: ${{ 'two.sided': 'There is a linear relationship', greater: 'There is a positive linear relationship', less: 'There is a negative linear relationship' }[alternative]}.`),
      h0: 'H_0: \\rho = 0', h1: `H_1: \\rho ${ALT_TEX[alternative]} 0`,
    },
    testChoice: { name: L('Pearson korelasyon testi', 'Pearson correlation test'), reason: L('İki sayısal değişken arasındaki doğrusal ilişki inceleniyor; iki değişkenli normallik ve doğrusallık varsayılıyor.', 'The linear relationship between two numeric variables is examined; bivariate normality and linearity are assumed.') },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n} gözlem çifti; sd = n − 2 = ${df}.`, `α = ${fmt(alpha)}; n = ${n} observation pairs; df = n − 2 = ${df}.`) },
    samplingDist: { exact: true, text: L(`H₀ doğruysa t istatistiği ${df} serbestlik dereceli t dağılımına uyar.`, `If H₀ is true the t statistic follows a t distribution with ${df} degrees of freedom.`), tex: `t = r\\sqrt{\\frac{n-2}{1-r^2}} \\sim t_{${df}}` },
    rejection: { text: L('t tablosundan kritik değer bulunur.', 'The critical value is found from the t table.'), tex: res.rejectionTex, critical: res.critical },
    steps,
    statistic: { name: 't', value: t, tex: `t = ${tex(t, 3)}` },
    pValue: res.p,
    decision: res.reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, res.p, res.reject)} ${xName} ile ${yName} arasında ${{ 'two.sided': 'doğrusal bir ilişki', greater: 'pozitif doğrusal bir ilişki', less: 'negatif doğrusal bir ilişki' }[alternative]} olduğunu söylemek için yeterli kanıt ${res.reject ? 'vardır' : 'yoktur'}. İlişki ${strength}, ${r >= 0 ? 'pozitif' : 'negatif'}: r = ${fmt(r, 3)}; r² = ${fmt(r * r, 3)} (${yName} değişkenliğinin %${fmt(100 * r * r, 1)}'i ${xName} ile doğrusal olarak açıklanıyor).`, `${decisionHead(alpha, res.p, res.reject)} There is ${res.reject ? 'enough' : 'not enough'} evidence to say that there is ${{ 'two.sided': 'a linear relationship', greater: 'a positive linear relationship', less: 'a negative linear relationship' }[alternative]} between ${xName} and ${yName}. The relationship is ${strength} and ${r >= 0 ? 'positive' : 'negative'}: r = ${fmt(r, 3)}; r² = ${fmt(r * r, 3)} (${fmt(100 * r * r, 1)}% of the variability in ${yName} is explained linearly by ${xName}).`),
    effectSize: { name: 'r', value: r, text: L(`r = ${fmt(r, 3)} (${strength}); belirtme katsayısı r² = ${fmt(r * r, 3)}`, `r = ${fmt(r, 3)} (${strength}); coefficient of determination r² = ${fmt(r * r, 3)}`) },
    chart: { kind: 'continuous', dist: 't', df, observed: t, critical: res.tc, alternative, xLabel: 't' },
    warnings: chk.warnings,
    rCode: [`x <- ${rVec(x)}   # ${xName}`, `y <- ${rVec(y)}   # ${yName}`, `cor.test(x, y, method = "pearson", alternative = "${alternative}", conf.level = ${1 - alpha})`].join('\n'),
  };
}
