import { InputError, type Solution } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { qf } from '../../core/distributions/continuous';
import { levene, median } from '../_shared/assumptions';
import { decisionHead, decisionTex, rStr, rVec, variance } from '../_shared/common';

export interface LeveneInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  labels?: { variable?: string };
}

export function compute(input: LeveneInput): Solution {
  const { alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const groups = input.groups.filter((g) => g.values.length);
  if (groups.length < 2) throw new InputError('En az iki grubun verisi girilmeli.');
  if (groups.some((g) => g.values.length < 2)) throw new InputError('Her grupta en az 2 gözlem olmalı.');
  const names = groups.map((g, j) => g.name?.trim() || `Grup ${j + 1}`);
  const varName = input.labels?.variable?.trim() || 'değerler';
  const r = levene(groups.map((g) => g.values));
  const k = groups.length, N = groups.reduce((s, g) => s + g.values.length, 0);
  const crit = qf(1 - alpha, r.df1, r.df2);
  const reject = r.p <= alpha + 1e-12;
  const sds = groups.map((g) => Math.sqrt(variance(g.values)));
  return {
    hypotheses: { verbal: `H₀: ${names.join(', ')} gruplarının ${varName} varyansları eşittir. H₁: En az bir grubun varyansı farklıdır.`, h0: `H_0: \\sigma_1^2 = ${k > 2 ? '\\dots = ' : ''}\\sigma_${k}^2`, h1: 'H_1: \\text{En az bir } \\sigma_j^2 \\text{ farklıdır}' },
    testChoice: { name: 'Levene testi (Brown-Forsythe, medyan merkezli)', reason: `${k} bağımsız grubun varyanslarının eşitliği sınanıyor. Medyan merkezli Levene testi normallikten sapmaya dayanıklı olduğu için F testine tercih edildi.` },
    alphaAndN: { alpha, n: N, text: `α = ${fmt(alpha)}; k = ${k}, N = ${N}; sd = (${r.df1}, ${r.df2}).` },
    samplingDist: { exact: false, text: 'H₀ doğruysa W istatistiği yaklaşık F dağılımına uyar.', tex: `W \\;\\dot\\sim\\; F_{k-1,\\,N-k} = F_{${r.df1},\\,${r.df2}}` },
    rejection: { text: 'Gruplardaki sapmaların ortalamaları birbirinden uzaklaştıkça W büyür; test sağ kuyrukludur.', tex: `\\text{Ret bölgesi: } W \\ge F_{${tex(alpha)};\\,${r.df1},${r.df2}} = ${tex(crit, 3)}`, critical: `F_tablo = ${fmt(crit, 3)}` },
    steps: [
      {
        title: 'Medyanlar ve mutlak sapmalar',
        text: 'Her gözlemin kendi grubunun medyanından mutlak sapması hesaplanır: z = |y − medyan|.',
        table: {
          headers: ['Grup', 'n', 'Medyan', 'Std. sapma', 'z̄ⱼ (ort. mutlak sapma)'],
          rows: names.map((nm, j) => [nm, groups[j].values.length, fmt(median(groups[j].values), 4), fmt(sds[j], 4), fmt(r.means[j], 4)]),
          rowClass: names.map((_, j) => `g${(j % 6) + 1}`),
        },
      },
      {
        title: 'Test istatistiği',
        tex: `W = \\frac{KT_G(z) / (k-1)}{KT_H(z) / (N-k)} = \\frac{${tex(r.ssb, 4)} / ${r.df1}}{${tex(r.ssw, 4)} / ${r.df2}} = ${tex(r.F, 4)}`,
      },
      { title: 'p-değeri ve karşılaştırma', tex: `p ${texP(r.p)} \\qquad W ${r.F >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}` },
    ],
    statistic: { name: 'W', value: r.F, tex: `W = ${tex(r.F, 3)}` },
    pValue: r.p,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, r.p, reject)} Grupların varyanslarının farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır. Bağımsız t testinde Welch formülü, ANOVA yerine Welch ANOVA ya da Kruskal-Wallis tercih edilmelidir' : 'yoktur; varyans homojenliği varsayılabilir'}.`,
    chart: { kind: 'continuous', dist: 'f', df: r.df1, df2: r.df2, observed: r.F, critical: crit, alternative: 'upper', xLabel: 'W' },
    warnings: [],
    rCode: [
      ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
      `df <- data.frame(deger = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`,
      `                 grup = factor(rep(c(${names.map(rStr).join(', ')}), c(${groups.map((g) => g.values.length).join(', ')}))))`,
      'car::leveneTest(deger ~ grup, data = df)   # medyan merkezli (varsayılan)',
    ].join('\n'),
  };
}
