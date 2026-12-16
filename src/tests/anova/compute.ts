import { InputError, type Solution, type Step } from '../../core/types';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pf, qf } from '../../core/distributions/continuous';
import { ptukey, qtukey } from '../../core/distributions/tukey';
import { decisionHead, decisionTex, effectLabel, mean, rStr, rVec } from '../_shared/common';
import { assumptionCheck } from '../_shared/assumptions';
import { L } from '../../i18n';

export interface AnovaInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  labels?: { variable?: string };
}

export function compute(input: AnovaInput): Solution {
  const { alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const groups = input.groups.filter((g) => g.values.length);
  const k = groups.length;
  if (k < 2) throw new InputError(L('En az iki grubun verisi girilmeli.', 'Enter data for at least two groups.'));
  if (groups.some((g) => g.values.length < 2)) throw new InputError(L('Her grupta en az 2 gözlem olmalı.', 'Each group needs at least 2 observations.'));
  const names = groups.map((g, j) => g.name?.trim() || L(`Grup ${j + 1}`, `Group ${j + 1}`));
  const varName = input.labels?.variable?.trim() || L('değerler', 'values');
  const ns = groups.map((g) => g.values.length);
  const N = ns.reduce((a, b) => a + b, 0);
  const means = groups.map((g) => mean(g.values));
  const grand = mean(groups.flatMap((g) => g.values));
  const ssb = means.reduce((s, m, j) => s + ns[j] * (m - grand) ** 2, 0);
  const ssj = groups.map((g, j) => g.values.reduce((s, v) => s + (v - means[j]) ** 2, 0));
  const ssw = ssj.reduce((a, b) => a + b, 0);
  const sst = ssb + ssw;
  const df1 = k - 1, df2 = N - k;
  if (df2 < 1) throw new InputError(L('Grup içi serbestlik derecesi en az 1 olmalı.', 'The within-group degrees of freedom must be at least 1.'));
  const msb = ssb / df1, msw = ssw / df2;
  if (msw === 0) throw new InputError(L('Grup içi değişkenlik sıfır; F hesaplanamaz.', 'The within-group variability is zero; F cannot be computed.'));
  const F = msb / msw;
  const pValue = Math.max(0, 1 - pf(F, df1, df2));
  const crit = qf(1 - alpha, df1, df2);
  const reject = pValue <= alpha + 1e-12;
  const eta2 = ssb / sst;

  const chk = assumptionCheck(groups.map((g, j) => ({ name: names[j], values: g.values })), { levene: true, alternative: L('Kruskal-Wallis H testi', 'Kruskal-Wallis H test') });
  const steps: Step[] = [
    chk.step,
    {
      title: L('Grup istatistikleri', 'Group statistics'),
      table: {
        headers: [L('Grup', 'Group'), 'n', L('Ortalama', 'Mean'), 'Σ(y − ȳⱼ)²'],
        rows: [...names.map((nm, j) => [nm, ns[j], fmt(means[j], 4), fmt(ssj[j], 4)]), [L('Genel', 'Overall'), N, fmt(grand, 4), fmt(ssw, 4)]],
        rowClass: [...names.map((_, j) => `g${(j % 6) + 1}`), 'total'],
      },
    },
    {
      title: L('Kareler toplamları', 'Sums of squares'),
      tex: `KT_G = \\sum n_j(\\bar y_j - \\bar y)^2 = ${means.length <= 4 ? means.map((m, j) => `${ns[j]}(${tex(m, 3)} - ${tex(grand, 3)})^2`).join(' + ') + ' = ' : ''}${tex(ssb, 4)} \\\\ KT_H = ${tex(ssw, 4)}, \\qquad KT_T = ${tex(sst, 4)}`,
    },
    {
      title: L('ANOVA tablosu', 'ANOVA table'),
      table: {
        headers: [L('Kaynak', 'Source'), L('KT', 'SS'), L('sd', 'df'), L('KO', 'MS'), 'F', 'p'],
        rows: [
          [L('Gruplar arası', 'Between groups'), fmt(ssb, 4), df1, fmt(msb, 4), fmt(F, 4), fmtP(pValue)],
          [L('Grup içi (hata)', 'Within groups (error)'), fmt(ssw, 4), df2, fmt(msw, 4), '', ''],
          [L('Toplam', 'Total'), fmt(sst, 4), N - 1, '', '', ''],
        ],
        rowClass: [undefined, undefined, 'total'],
      },
    },
    { title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: `F = \\frac{KO_G}{KO_H} = \\frac{${tex(msb, 4)}}{${tex(msw, 4)}} = ${tex(F, 4)}, \\quad p ${texP(pValue)} \\qquad F ${F >= crit ? '\\ge' : '<'} F_{${tex(alpha)};\\,${df1},${df2}} = ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}` },
  ];

  let posthoc = '';
  if (k >= 3) {
    const qc = qtukey(1 - alpha, k, df2);
    const equalN = ns.every((n) => n === ns[0]);
    const rows: (string | number)[][] = [], rowClass: (string | undefined)[] = [], sig: string[] = [];
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const se = Math.sqrt((msw / 2) * (1 / ns[i] + 1 / ns[j]));
      const q = Math.abs(means[i] - means[j]) / se;
      const p = Math.max(0, 1 - ptukey(q, k, df2));
      const s = p <= alpha;
      if (s) sig.push(`${names[i]} – ${names[j]}`);
      rows.push([`${names[i]} – ${names[j]}`, fmt(means[i] - means[j], 4), fmt(q, 3), fmtP(p), s ? L('Farklı', 'Different') : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    steps.push({
      title: L('Çoklu karşılaştırma (Tukey HSD)', 'Multiple comparisons (Tukey HSD)'),
      text: (reject ? L('H₀ reddedildiği için grup çiftleri karşılaştırılır.', 'Since H₀ was rejected, the pairs of groups are compared.') : L('H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz.', 'Since H₀ was not rejected, the multiple comparisons are not interpreted.')) +
        L(` Kritik değer q(${fmt(alpha)}; ${k}, ${df2}) = ${fmt(qc, 3)}`, ` Critical value q(${fmt(alpha)}; ${k}, ${df2}) = ${fmt(qc, 3)}`) + (equalN ? L(`; HSD = q·√(KO_H/n) = ${fmt(qc * Math.sqrt(msw / ns[0]), 4)} (ortalama farkı bundan büyükse çift farklıdır).`, `; HSD = q·√(MS_E/n) = ${fmt(qc * Math.sqrt(msw / ns[0]), 4)} (a pair differs if its mean difference exceeds this).`) : '.'),
      tex: `q_{ij} = \\frac{|\\bar y_i - \\bar y_j|}{\\sqrt{\\frac{KO_H}{2}\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)}}`,
      table: { headers: [L('Çift', 'Pair'), L('Fark', 'Difference'), 'q', 'p (Tukey)', L('Sonuç', 'Result')], rows, rowClass },
    });
    if (reject) posthoc = sig.length ? L(` Tukey HSD'ye göre farklı olan çiftler: ${sig.join(', ')}.`, ` According to Tukey HSD the differing pairs are: ${sig.join(', ')}.`) : L(' Tukey HSD testinde hiçbir çift anlamlı çıkmadı.', ' No pair is significant in the Tukey HSD test.');
  }

  const hi = means.indexOf(Math.max(...means)), lo = means.indexOf(Math.min(...means));
  return {
    hypotheses: {
      verbal: L(`H₀: ${names.join(', ')} gruplarının ${varName} ortalamaları eşittir. H₁: En az bir grubun ortalaması farklıdır.`, `H₀: The mean ${varName} of the groups ${names.join(', ')} are equal. H₁: At least one group mean differs.`),
      h0: `H_0: \\mu_1 = ${k > 2 ? '\\dots = ' : ''}\\mu_${k}`, h1: L('H_1: \\text{En az bir } \\mu_j \\text{ farklıdır}', 'H_1: \\text{At least one } \\mu_j \\text{ differs}'),
    },
    testChoice: { name: L('Tek yönlü ANOVA', 'One-way ANOVA'), reason: L(`${k} bağımsız grubun ortalamaları karşılaştırılıyor; veri aralıklı/oranlı, gruplar normal ve varyanslar eşit varsayılıyor.`, `The means of ${k} independent groups are compared; the data are interval/ratio, the groups are assumed normal and the variances equal.`) },
    alphaAndN: { alpha, n: N, text: L(`α = ${fmt(alpha)}; k = ${k}, N = ${N}; sd = (${df1}, ${df2}).`, `α = ${fmt(alpha)}; k = ${k}, N = ${N}; df = (${df1}, ${df2}).`) },
    samplingDist: { exact: true, text: L('H₀ doğruysa ve varsayımlar sağlanıyorsa F istatistiği F dağılımına uyar.', 'If H₀ is true and the assumptions hold, the F statistic follows an F distribution.'), tex: `F = \\frac{KO_G}{KO_H} \\sim F_{k-1,\\,N-k} = F_{${df1},\\,${df2}}` },
    rejection: { text: L('Gruplar arası değişkenlik grup içine göre büyüdükçe F büyür; test sağ kuyrukludur.', 'F grows as the between-group variability grows relative to the within-group variability; the test is right-tailed.'), tex: L(`\\text{Ret bölgesi: } F \\ge F_{${tex(alpha)};\\,${df1},${df2}} = ${tex(crit, 3)}`, `\\text{Rejection region: } F \\ge F_{${tex(alpha)};\\,${df1},${df2}} = ${tex(crit, 3)}`), critical: L(`F_tablo = ${fmt(crit, 3)}`, `F_table = ${fmt(crit, 3)}`) },
    steps,
    statistic: { name: 'F', value: F, tex: `F = ${tex(F, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} Grupların ${varName} ortalamalarından en az birinin farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that at least one of the group means of ${varName} differs.`) + (reject ? L(` En yüksek ortalama ${names[hi]} (${fmt(means[hi], 3)}), en düşük ${names[lo]} (${fmt(means[lo], 3)}).${posthoc}`, ` Highest mean: ${names[hi]} (${fmt(means[hi], 3)}), lowest: ${names[lo]} (${fmt(means[lo], 3)}).${posthoc}`) : ''),
    effectSize: { name: 'η²', value: eta2, text: L(`η² = KT_G / KT_T = ${fmt(eta2, 3)} (${effectLabel(eta2, [0.01, 0.06, 0.14])} etki; ölçüt 0,01 / 0,06 / 0,14)`, `η² = SS_B / SS_T = ${fmt(eta2, 3)} (${effectLabel(eta2, [0.01, 0.06, 0.14])} effect; thresholds 0.01 / 0.06 / 0.14)`) },
    chart: { kind: 'continuous', dist: 'f', df: df1, df2, observed: F, critical: crit, alternative: 'upper', xLabel: 'F' },
    warnings: chk.warnings,
    rCode: [
      ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
      L(`df <- data.frame(deger = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`, `df <- data.frame(value = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`),
      L(`                 grup = factor(rep(c(${names.map(rStr).join(', ')}), c(${ns.join(', ')}))))`, `                 group = factor(rep(c(${names.map(rStr).join(', ')}), c(${ns.join(', ')}))))`),
      L('summary(aov(deger ~ grup, data = df))', 'summary(aov(value ~ group, data = df))'),
      L('TukeyHSD(aov(deger ~ grup, data = df))', 'TukeyHSD(aov(value ~ group, data = df))'),
    ].join('\n'),
  };
}
