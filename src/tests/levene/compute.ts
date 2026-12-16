import { InputError, type Solution } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { qf } from '../../core/distributions/continuous';
import { levene, median } from '../_shared/assumptions';
import { decisionHead, decisionTex, rStr, rVec, variance } from '../_shared/common';
import { L } from '../../i18n';

export interface LeveneInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  labels?: { variable?: string };
}

export function compute(input: LeveneInput): Solution {
  const { alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const groups = input.groups.filter((g) => g.values.length);
  if (groups.length < 2) throw new InputError(L('En az iki grubun verisi girilmeli.', 'Enter data for at least two groups.'));
  if (groups.some((g) => g.values.length < 2)) throw new InputError(L('Her grupta en az 2 gözlem olmalı.', 'Each group needs at least 2 observations.'));
  const names = groups.map((g, j) => g.name?.trim() || L(`Grup ${j + 1}`, `Group ${j + 1}`));
  const varName = input.labels?.variable?.trim() || L('değerler', 'values');
  const r = levene(groups.map((g) => g.values));
  const k = groups.length, N = groups.reduce((s, g) => s + g.values.length, 0);
  const crit = qf(1 - alpha, r.df1, r.df2);
  const reject = r.p <= alpha + 1e-12;
  const sds = groups.map((g) => Math.sqrt(variance(g.values)));
  return {
    hypotheses: { verbal: L(`H₀: ${names.join(', ')} gruplarının ${varName} varyansları eşittir. H₁: En az bir grubun varyansı farklıdır.`, `H₀: The variances of ${varName} in the groups ${names.join(', ')} are equal. H₁: At least one group's variance differs.`), h0: `H_0: \\sigma_1^2 = ${k > 2 ? '\\dots = ' : ''}\\sigma_${k}^2`, h1: L('H_1: \\text{En az bir } \\sigma_j^2 \\text{ farklıdır}', 'H_1: \\text{At least one } \\sigma_j^2 \\text{ differs}') },
    testChoice: { name: L('Levene testi (Brown-Forsythe, medyan merkezli)', 'Levene test (Brown-Forsythe, median-centred)'), reason: L(`${k} bağımsız grubun varyanslarının eşitliği sınanıyor. Medyan merkezli Levene testi normallikten sapmaya dayanıklı olduğu için F testine tercih edildi.`, `The equality of the variances of ${k} independent groups is tested. The median-centred Levene test was preferred to the F test because it is robust to non-normality.`) },
    alphaAndN: { alpha, n: N, text: L(`α = ${fmt(alpha)}; k = ${k}, N = ${N}; sd = (${r.df1}, ${r.df2}).`, `α = ${fmt(alpha)}; k = ${k}, N = ${N}; df = (${r.df1}, ${r.df2}).`) },
    samplingDist: { exact: false, text: L('H₀ doğruysa W istatistiği yaklaşık F dağılımına uyar.', 'If H₀ is true the W statistic approximately follows an F distribution.'), tex: `W \\;\\dot\\sim\\; F_{k-1,\\,N-k} = F_{${r.df1},\\,${r.df2}}` },
    rejection: { text: L('Gruplardaki sapmaların ortalamaları birbirinden uzaklaştıkça W büyür; test sağ kuyrukludur.', 'W grows as the mean deviations of the groups move apart; the test is right-tailed.'), tex: L(`\\text{Ret bölgesi: } W \\ge F_{${tex(alpha)};\\,${r.df1},${r.df2}} = ${tex(crit, 3)}`, `\\text{Rejection region: } W \\ge F_{${tex(alpha)};\\,${r.df1},${r.df2}} = ${tex(crit, 3)}`), critical: L(`F_tablo = ${fmt(crit, 3)}`, `F_table = ${fmt(crit, 3)}`) },
    steps: [
      {
        title: L('Medyanlar ve mutlak sapmalar', 'Medians and absolute deviations'),
        text: L('Her gözlemin kendi grubunun medyanından mutlak sapması hesaplanır: z = |y − medyan|.', 'The absolute deviation of each observation from its own group median is computed: z = |y − median|.'),
        table: {
          headers: [L('Grup', 'Group'), 'n', L('Medyan', 'Median'), L('Std. sapma', 'Std. deviation'), L('z̄ⱼ (ort. mutlak sapma)', 'z̄ⱼ (mean abs. deviation)')],
          rows: names.map((nm, j) => [nm, groups[j].values.length, fmt(median(groups[j].values), 4), fmt(sds[j], 4), fmt(r.means[j], 4)]),
          rowClass: names.map((_, j) => `g${(j % 6) + 1}`),
        },
      },
      {
        title: L('Test istatistiği', 'Test statistic'),
        tex: `W = \\frac{KT_G(z) / (k-1)}{KT_H(z) / (N-k)} = \\frac{${tex(r.ssb, 4)} / ${r.df1}}{${tex(r.ssw, 4)} / ${r.df2}} = ${tex(r.F, 4)}`,
      },
      { title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: `p ${texP(r.p)} \\qquad W ${r.F >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}` },
    ],
    statistic: { name: 'W', value: r.F, tex: `W = ${tex(r.F, 3)}` },
    pValue: r.p,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, r.p, reject)} Grupların varyanslarının farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır. Bağımsız t testinde Welch formülü, ANOVA yerine Welch ANOVA ya da Kruskal-Wallis tercih edilmelidir' : 'yoktur; varyans homojenliği varsayılabilir'}.`, `${decisionHead(alpha, r.p, reject)} There is ${reject ? 'enough evidence to say that the group variances differ. Use Welch\'s formula in the independent t test, and Welch\'s ANOVA or Kruskal-Wallis instead of ANOVA' : 'not enough evidence to say that the group variances differ; homogeneity of variance can be assumed'}.`),
    chart: { kind: 'continuous', dist: 'f', df: r.df1, df2: r.df2, observed: r.F, critical: crit, alternative: 'upper', xLabel: 'W' },
    warnings: [],
    rCode: [
      ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
      L(`df <- data.frame(deger = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`, `df <- data.frame(value = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`),
      L(`                 grup = factor(rep(c(${names.map(rStr).join(', ')}), c(${groups.map((g) => g.values.length).join(', ')}))))`, `                 group = factor(rep(c(${names.map(rStr).join(', ')}), c(${groups.map((g) => g.values.length).join(', ')}))))`),
      L('car::leveneTest(deger ~ grup, data = df)   # medyan merkezli (varsayılan)', 'car::leveneTest(value ~ group, data = df)   # median-centred (default)'),
    ].join('\n'),
  };
}
