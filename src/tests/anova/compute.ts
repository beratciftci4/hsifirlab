import { InputError, type Solution, type Step } from '../../core/types';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pf, qf } from '../../core/distributions/continuous';
import { ptukey, qtukey } from '../../core/distributions/tukey';
import { decisionHead, decisionTex, effectLabel, mean, rStr, rVec } from '../_shared/common';
import { assumptionCheck } from '../_shared/assumptions';

export interface AnovaInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  labels?: { variable?: string };
}

export function compute(input: AnovaInput): Solution {
  const { alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const groups = input.groups.filter((g) => g.values.length);
  const k = groups.length;
  if (k < 2) throw new InputError('En az iki grubun verisi girilmeli.');
  if (groups.some((g) => g.values.length < 2)) throw new InputError('Her grupta en az 2 gözlem olmalı.');
  const names = groups.map((g, j) => g.name?.trim() || `Grup ${j + 1}`);
  const varName = input.labels?.variable?.trim() || 'değerler';
  const ns = groups.map((g) => g.values.length);
  const N = ns.reduce((a, b) => a + b, 0);
  const means = groups.map((g) => mean(g.values));
  const grand = mean(groups.flatMap((g) => g.values));
  const ssb = means.reduce((s, m, j) => s + ns[j] * (m - grand) ** 2, 0);
  const ssj = groups.map((g, j) => g.values.reduce((s, v) => s + (v - means[j]) ** 2, 0));
  const ssw = ssj.reduce((a, b) => a + b, 0);
  const sst = ssb + ssw;
  const df1 = k - 1, df2 = N - k;
  if (df2 < 1) throw new InputError('Grup içi serbestlik derecesi en az 1 olmalı.');
  const msb = ssb / df1, msw = ssw / df2;
  if (msw === 0) throw new InputError('Grup içi değişkenlik sıfır; F hesaplanamaz.');
  const F = msb / msw;
  const pValue = Math.max(0, 1 - pf(F, df1, df2));
  const crit = qf(1 - alpha, df1, df2);
  const reject = pValue <= alpha + 1e-12;
  const eta2 = ssb / sst;

  const chk = assumptionCheck(groups.map((g, j) => ({ name: names[j], values: g.values })), { levene: true, alternative: 'Kruskal-Wallis H testi' });
  const steps: Step[] = [
    chk.step,
    {
      title: 'Grup istatistikleri',
      table: {
        headers: ['Grup', 'n', 'Ortalama', 'Σ(y − ȳⱼ)²'],
        rows: [...names.map((nm, j) => [nm, ns[j], fmt(means[j], 4), fmt(ssj[j], 4)]), ['Genel', N, fmt(grand, 4), fmt(ssw, 4)]],
        rowClass: [...names.map((_, j) => `g${(j % 6) + 1}`), 'total'],
      },
    },
    {
      title: 'Kareler toplamları',
      tex: `KT_G = \\sum n_j(\\bar y_j - \\bar y)^2 = ${means.length <= 4 ? means.map((m, j) => `${ns[j]}(${tex(m, 3)} - ${tex(grand, 3)})^2`).join(' + ') + ' = ' : ''}${tex(ssb, 4)} \\\\ KT_H = ${tex(ssw, 4)}, \\qquad KT_T = ${tex(sst, 4)}`,
    },
    {
      title: 'ANOVA tablosu',
      table: {
        headers: ['Kaynak', 'KT', 'sd', 'KO', 'F', 'p'],
        rows: [
          ['Gruplar arası', fmt(ssb, 4), df1, fmt(msb, 4), fmt(F, 4), fmtP(pValue)],
          ['Grup içi (hata)', fmt(ssw, 4), df2, fmt(msw, 4), '', ''],
          ['Toplam', fmt(sst, 4), N - 1, '', '', ''],
        ],
        rowClass: [undefined, undefined, 'total'],
      },
    },
    { title: 'p-değeri ve karşılaştırma', tex: `F = \\frac{KO_G}{KO_H} = \\frac{${tex(msb, 4)}}{${tex(msw, 4)}} = ${tex(F, 4)}, \\quad p ${texP(pValue)} \\qquad F ${F >= crit ? '\\ge' : '<'} F_{${tex(alpha)};\\,${df1},${df2}} = ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}` },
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
      rows.push([`${names[i]} – ${names[j]}`, fmt(means[i] - means[j], 4), fmt(q, 3), fmtP(p), s ? 'Farklı' : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    steps.push({
      title: 'Çoklu karşılaştırma (Tukey HSD)',
      text: (reject ? 'H₀ reddedildiği için grup çiftleri karşılaştırılır.' : 'H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz.') +
        ` Kritik değer q(${fmt(alpha)}; ${k}, ${df2}) = ${fmt(qc, 3)}` + (equalN ? `; HSD = q·√(KO_H/n) = ${fmt(qc * Math.sqrt(msw / ns[0]), 4)} (ortalama farkı bundan büyükse çift farklıdır).` : '.'),
      tex: `q_{ij} = \\frac{|\\bar y_i - \\bar y_j|}{\\sqrt{\\frac{KO_H}{2}\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)}}`,
      table: { headers: ['Çift', 'Fark', 'q', 'p (Tukey)', 'Sonuç'], rows, rowClass },
    });
    if (reject) posthoc = sig.length ? ` Tukey HSD'ye göre farklı olan çiftler: ${sig.join(', ')}.` : ' Tukey HSD testinde hiçbir çift anlamlı çıkmadı.';
  }

  const hi = means.indexOf(Math.max(...means)), lo = means.indexOf(Math.min(...means));
  return {
    hypotheses: {
      verbal: `H₀: ${names.join(', ')} gruplarının ${varName} ortalamaları eşittir. H₁: En az bir grubun ortalaması farklıdır.`,
      h0: `H_0: \\mu_1 = ${k > 2 ? '\\dots = ' : ''}\\mu_${k}`, h1: 'H_1: \\text{En az bir } \\mu_j \\text{ farklıdır}',
    },
    testChoice: { name: 'Tek yönlü ANOVA', reason: `${k} bağımsız grubun ortalamaları karşılaştırılıyor; veri aralıklı/oranlı, gruplar normal ve varyanslar eşit varsayılıyor.` },
    alphaAndN: { alpha, n: N, text: `α = ${fmt(alpha)}; k = ${k}, N = ${N}; sd = (${df1}, ${df2}).` },
    samplingDist: { exact: true, text: 'H₀ doğruysa ve varsayımlar sağlanıyorsa F istatistiği F dağılımına uyar.', tex: `F = \\frac{KO_G}{KO_H} \\sim F_{k-1,\\,N-k} = F_{${df1},\\,${df2}}` },
    rejection: { text: 'Gruplar arası değişkenlik grup içine göre büyüdükçe F büyür; test sağ kuyrukludur.', tex: `\\text{Ret bölgesi: } F \\ge F_{${tex(alpha)};\\,${df1},${df2}} = ${tex(crit, 3)}`, critical: `F_tablo = ${fmt(crit, 3)}` },
    steps,
    statistic: { name: 'F', value: F, tex: `F = ${tex(F, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} Grupların ${varName} ortalamalarından en az birinin farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.` + (reject ? ` En yüksek ortalama ${names[hi]} (${fmt(means[hi], 3)}), en düşük ${names[lo]} (${fmt(means[lo], 3)}).${posthoc}` : ''),
    effectSize: { name: 'η²', value: eta2, text: `η² = KT_G / KT_T = ${fmt(eta2, 3)} (${effectLabel(eta2, [0.01, 0.06, 0.14])} etki; ölçüt 0,01 / 0,06 / 0,14)` },
    chart: { kind: 'continuous', dist: 'f', df: df1, df2, observed: F, critical: crit, alternative: 'upper', xLabel: 'F' },
    warnings: chk.warnings,
    rCode: [
      ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
      `df <- data.frame(deger = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`,
      `                 grup = factor(rep(c(${names.map(rStr).join(', ')}), c(${ns.join(', ')}))))`,
      'summary(aov(deger ~ grup, data = df))',
      'TukeyHSD(aov(deger ~ grup, data = df))',
    ].join('\n'),
  };
}
