import { InputError, type Solution, type Step } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { pnorm } from '../../core/distributions/normal';
import { kruskalExact, upperTail, upperCritical, binDist } from '../../core/distributions/rankExact';
import type { ChartSpec } from '../../core/types';
import { decisionHead, decisionTex, effectLabel, rStr, rVec } from '../_shared/common';
import { L } from '../../i18n';

export interface KSampleInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  method?: 'auto' | 'exact' | 'chisq';
  labels?: { variable?: string };
}

export function compute(input: KSampleInput): Solution {
  const { alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const groups = input.groups.filter((g) => g.values.length > 0);
  const k = groups.length;
  if (k < 2) throw new InputError(L('En az iki grubun verisi girilmeli.', 'Enter data for at least two groups.'));
  const names = groups.map((g, j) => g.name?.trim() || L(`Grup ${j + 1}`, `Group ${j + 1}`));
  const varName = input.labels?.variable?.trim() || L('değerler', 'values');
  const ns = groups.map((g) => g.values.length);
  const N = ns.reduce((a, b) => a + b, 0);
  if (N < 3) throw new InputError(L('Toplam gözlem sayısı çok az.', 'Too few observations in total.'));

  const all = groups.flatMap((g, j) => g.values.map((v) => ({ v, g: j })));
  const ranks = rankAverage(all.map((a) => a.v));
  const R = Array(k).fill(0);
  all.forEach((a, i) => (R[a.g] += ranks[i]));
  const Rbar = R.map((r, j) => r / ns[j]);
  const ties = tieGroups(all.map((a) => a.v));
  const tieSum = ties.reduce((s, t) => s + (t ** 3 - t), 0);

  const sumTerm = R.reduce((s, r, j) => s + (r * r) / ns[j], 0);
  const H = (12 / (N * (N + 1))) * sumTerm - 3 * (N + 1);
  const C = 1 - tieSum / (N ** 3 - N);
  const Hc = H / C;
  const df = k - 1;
  const small = k === 3 && ns.every((n) => n <= 5);
  const wantExact = input.method === 'exact' || ((input.method ?? 'auto') === 'auto' && small);
  const dist = wantExact ? kruskalExact(all.map((_, i) => ranks[i]), ns, C) : null;
  const exact = dist !== null;
  const exactCrit = dist ? upperCritical(dist, alpha) : null;
  const pValue = dist ? upperTail(dist, Hc) : pchisqUpper(Hc, df);
  const crit = dist ? (exactCrit ?? Infinity) : qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;

  const warnings: string[] = [];
  if (small && !exact)
    warnings.push(L('k = 3 ve tüm grupların n ≤ 5: ders kitaplarında bu durum için kesin H tablosu kullanılır. Yöntem olarak "kesin dağılım" seçebilirsin.', 'k = 3 and all groups have n ≤ 5: textbooks use the exact H table in this case. You can choose "exact distribution" as the method.'));
  if (wantExact && !exact) warnings.push(L('Düzen sayısı çok büyük olduğu için kesin dağılım yerine ki-kare yaklaşımı kullanıldı.', 'The number of arrangements is too large, so the chi-square approximation was used instead of the exact distribution.'));
  if (k === 2) warnings.push(L('İki grup için Kruskal-Wallis, Mann-Whitney U testinin normal yaklaşımına (düzeltmesiz, çift yönlü) denktir; iki grupta Mann-Whitney tercih edilir.', 'For two groups Kruskal-Wallis is equivalent to the normal approximation of the Mann-Whitney U test (uncorrected, two-sided); with two groups Mann-Whitney is preferred.'));
  if (ties.length) warnings.push(L(`Eşit değerler var; H, C = ${fmt(C, 5)} ile düzeltildi.`, `There are ties; H was corrected with C = ${fmt(C, 5)}.`));

  const order = all.map((a, i) => ({ ...a, r: ranks[i] })).sort((a, b) => a.v - b.v);
  const steps: Step[] = [
    {
      title: L('Birleşik sıralama', 'Combined ranking'),
      text: L(`${k} gruptaki ${N} gözlem tek listede küçükten büyüğe sıralanır${ties.length ? ', eşit değerlere ortalama sıra verilir' : ''}.`, `The ${N} observations of the ${k} groups are ranked together from smallest to largest${ties.length ? ', with average ranks for ties' : ''}.`),
      table: {
        headers: [L('Değer', 'Value'), L('Grup', 'Group'), L('Sıra', 'Rank')],
        rows: order.map((o) => [fmt(o.v), names[o.g], fmt(o.r)]),
        rowClass: order.map((o) => `g${(o.g % 6) + 1}`),
      },
    },
    {
      title: L('Grupların sıra toplamları', 'Rank sums of the groups'),
      table: {
        headers: [L('Grup', 'Group'), 'n_j', 'R_j', L('R̄_j (sıra ort.)', 'R̄_j (mean rank)'), 'R_j² / n_j'],
        rows: [
          ...names.map((nm, j) => [nm, ns[j], fmt(R[j]), fmt(Rbar[j], 3), fmt((R[j] * R[j]) / ns[j], 3)]),
          [L('Toplam', 'Total'), N, fmt(R.reduce((a, b) => a + b, 0)), '', fmt(sumTerm, 3)],
        ],
        rowClass: [...names.map((_, j) => `g${(j % 6) + 1}`), 'total'],
      },
      tex: L(`\\text{Kontrol: } \\sum R_j = ${tex(R.reduce((a, b) => a + b, 0))} = \\frac{${N}(${N}+1)}{2} \\;\\checkmark`, `\\text{Check: } \\sum R_j = ${tex(R.reduce((a, b) => a + b, 0))} = \\frac{${N}(${N}+1)}{2} \;\\checkmark`),
    },
    {
      title: L('H istatistiği', 'H statistic'),
      tex: `H = \\frac{12}{${N}(${N}+1)} \\cdot ${tex(sumTerm, 3)} - 3(${N}+1) = ${tex(H, 4)}` +
        (ties.length ? ` \\\\ C = 1 - \\frac{${tieSum}}{${N}^3 - ${N}} = ${tex(C, 5)} \\qquad H' = \\frac{H}{C} = ${tex(Hc, 4)}` : ''),
      text: ties.length ? L(`Eşit değer grupları (t): ${ties.join(', ')} → Σ(t³ − t) = ${tieSum}`, `Tie groups (t): ${ties.join(', ')} → Σ(t³ − t) = ${tieSum}`) : undefined,
    },
    {
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: exact
        ? L(`p = P(H \\ge ${tex(Hc, 4)}) ${texP(pValue)} \\qquad ${exactCrit === null ? '\\text{ret bölgesi yok}' : `H = ${tex(Hc, 3)} ${Hc >= crit - 1e-7 ? '\\ge' : '<'} H_{\\text{tablo}} = ${tex(crit, 3)}`} \\;\\Rightarrow\\; ${decisionTex(reject)}`, `p = P(H \\ge ${tex(Hc, 4)}) ${texP(pValue)} \\qquad ${exactCrit === null ? '\\text{no rejection region}' : `H = ${tex(Hc, 3)} ${Hc >= crit - 1e-7 ? '\\ge' : '<'} H_{\\text{table}} = ${tex(crit, 3)}`} \;\\Rightarrow\; ${decisionTex(reject)}`)
        : `p = P(\\chi^2_{${df}} \\ge ${tex(Hc, 4)}) ${texP(pValue)} \\qquad H${ties.length ? "'" : ''} = ${tex(Hc, 3)} ${Hc >= crit ? '\\ge' : '<'} \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    },
  ];

  // Dunn çoklu karşılaştırma
  let dunnSummary = '';
  if (k >= 3) {
    const m = (k * (k - 1)) / 2;
    const base = (N * (N + 1)) / 12 - tieSum / (12 * (N - 1));
    const rowsD: (string | number)[][] = [];
    const rowClass: (string | undefined)[] = [];
    const sig: string[] = [];
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const z = (Rbar[i] - Rbar[j]) / Math.sqrt(base * (1 / ns[i] + 1 / ns[j]));
      const p = 2 * (1 - pnorm(Math.abs(z)));
      const padj = Math.min(1, p * m);
      const s = padj <= alpha;
      if (s) sig.push(`${names[i]} – ${names[j]}`);
      rowsD.push([`${names[i]} – ${names[j]}`, fmt(Rbar[i] - Rbar[j], 3), fmt(z, 3), fmtP(p), fmtP(padj), s ? L('Farklı', 'Different') : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    steps.push({
      title: L(`Çoklu karşılaştırma: Dunn testi (Bonferroni, m = ${m})`, `Multiple comparisons: Dunn test (Bonferroni, m = ${m})`),
      text: reject
        ? L('H₀ reddedildiği için hangi grup çiftlerinin farklı olduğu incelenir.', 'Since H₀ was rejected, the pairs of groups that differ are examined.')
        : L('H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz; tablo yalnızca bilgi içindir.', 'Since H₀ was not rejected, the multiple comparisons are not interpreted; the table is for information only.'),
      table: { headers: [L('Çift', 'Pair'), 'R̄_i − R̄_j', 'z', 'p', 'p (Bonferroni)', L('Sonuç', 'Result')], rows: rowsD, rowClass },
    });
    if (reject) dunnSummary = sig.length
      ? L(` Dunn testine göre farklı olan çiftler: ${sig.join(', ')}.`, ` According to the Dunn test the differing pairs are: ${sig.join(', ')}.`)
      : L(' Dunn testinde Bonferroni düzeltmesinden sonra hiçbir çift anlamlı çıkmadı (genel test anlamlı olsa da ikili farklar zayıf).', ' After the Bonferroni correction no pair is significant in the Dunn test (the overall test is significant but the pairwise differences are weak).');
  }

  const hi = Rbar.indexOf(Math.max(...Rbar)), lo = Rbar.indexOf(Math.min(...Rbar));
  const interpretation =
    L(`${decisionHead(alpha, pValue, reject)} ${names.join(', ')} gruplarının ${varName} bakımından en az birinin diğerlerinden farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that at least one of the groups ${names.join(', ')} differs from the others in ${varName}.`) +
    (reject ? L(` En yüksek sıra ortalaması ${names[hi]} (${fmt(Rbar[hi], 2)}), en düşük ${names[lo]} (${fmt(Rbar[lo], 2)}) grubunda.${dunnSummary}`, ` The highest mean rank is in ${names[hi]} (${fmt(Rbar[hi], 2)}), the lowest in ${names[lo]} (${fmt(Rbar[lo], 2)}).${dunnSummary}`) : '');

  const eps2 = Hc / (N - 1);
  const rCode = [
    ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
    `kruskal.test(list(${names.map((nm, j) => `${/^[A-Za-z.][\w.]*$/.test(nm) ? nm : rStr(nm)} = g${j + 1}`).join(', ')}))`,
    '',
    L('# Dunn testi (FSA paketi):', '# Dunn test (FSA package):'),
    L(`df <- data.frame(deger = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`, `df <- data.frame(value = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`),
    L(`                 grup = factor(rep(c(${names.map(rStr).join(', ')}), c(${ns.join(', ')}))))`, `                 group = factor(rep(c(${names.map(rStr).join(', ')}), c(${ns.join(', ')}))))`),
    L('FSA::dunnTest(deger ~ grup, data = df, method = "bonferroni")', 'FSA::dunnTest(value ~ group, data = df, method = "bonferroni")'),
  ].join('\n');

  return {
    hypotheses: {
      verbal: L(`H₀: ${names.join(', ')} gruplarının ${varName} medyanları eşittir. H₁: En az bir grubun medyanı diğerlerinden farklıdır.`, `H₀: The medians of ${varName} in the groups ${names.join(', ')} are equal. H₁: At least one group's median differs from the others.`),
      h0: `H_0: M_1 = M_2 = ${k > 2 ? '\\dots = ' : ''}M_${k}`,
      h1: L('H_1: \\text{En az bir } M_j \\text{ farklıdır}', 'H_1: \\text{At least one } M_j \\text{ differs}'),
    },
    testChoice: {
      name: L('Kruskal-Wallis H Testi', 'Kruskal-Wallis H Test'),
      reason: L(`${k} bağımsız grup var ve veri en az sıralayıcı ölçekte. Normallik ya da varyans homojenliği varsayılamadığı için tek yönlü ANOVA yerine, gözlemlerin birleşik sıralarını kullanan Kruskal-Wallis testi seçildi.`, `There are ${k} independent groups and the data are at least ordinal. Since normality or homogeneity of variances cannot be assumed, instead of one-way ANOVA the Kruskal-Wallis test, which uses the combined ranks, was chosen.`),
    },
    alphaAndN: { alpha, n: N, text: L(`α = ${fmt(alpha)}; k = ${k} grup; ${names.map((nm, j) => `n(${nm}) = ${ns[j]}`).join(', ')}; N = ${N}.`, `α = ${fmt(alpha)}; k = ${k} groups; ${names.map((nm, j) => `n(${nm}) = ${ns[j]}`).join(', ')}; N = ${N}.`) },
    samplingDist: exact
      ? { exact: true, text: L(`H₀ doğruysa ${N} sıranın gruplara her ataması eşit olasılıklıdır; H'nin kesin dağılımı tüm atamalardan hesaplandı (kitaptaki kesin H tablosu).`, `If H₀ is true every assignment of the ${N} ranks to the groups is equally likely; the exact distribution of H was computed from all assignments (the exact H table in the textbook).`), tex: `H \\in [0, ${tex(dist!.values[dist!.values.length - 1], 3)}]` }
      : {
          exact: false,
          text: L('H₀ doğruysa ve gruplar çok küçük değilse H istatistiği yaklaşık olarak k − 1 serbestlik dereceli ki-kare dağılımına uyar.', 'If H₀ is true and the groups are not too small, H approximately follows a chi-square distribution with k − 1 degrees of freedom.'),
          tex: `H \\;\\dot\\sim\\; \\chi^2_{k-1} = \\chi^2_{${df}}`,
        },
    rejection: exact
      ? {
          text: exactCrit === null ? L('Bu grup büyüklükleriyle α düzeyinde ret bölgesi oluşmaz.', 'With these group sizes there is no rejection region at level α.') : L(`Kesin dağılımda P(H ≥ H_tablo) ≤ α koşulunu sağlayan en küçük değer H_tablo = ${fmt(crit, 3)}.`, `In the exact distribution the smallest value satisfying P(H ≥ H_table) ≤ α is H_table = ${fmt(crit, 3)}.`),
          tex: exactCrit === null ? undefined : L(`\\text{Ret bölgesi: } H \\ge H_{\\text{tablo}} = ${tex(crit, 3)}`, `\\text{Rejection region: } H \\ge H_{\\text{table}} = ${tex(crit, 3)}`),
          critical: exactCrit === null ? L('yok', 'none') : L(`H_tablo = ${fmt(crit, 3)}`, `H_table = ${fmt(crit, 3)}`),
        }
      : {
          text: L('Gruplar arasındaki sıra farkı büyüdükçe H büyür; test sağ kuyrukludur.', 'H grows as the rank differences between groups grow; the test is right-tailed.'),
          tex: L(`\\text{Ret bölgesi: } H \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, `\\text{Rejection region: } H \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`),
          critical: L(`χ²_tablo = ${fmt(crit, 3)}`, `χ²_table = ${fmt(crit, 3)}`),
        },
    steps,
    statistic: { name: 'H', value: Hc, tex: `H${ties.length ? "'" : ''} = ${tex(Hc, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'ε²', value: eps2, text: L(`ε² = H / (N − 1) = ${fmt(eps2, 3)} (${effectLabel(eps2, [0.01, 0.08, 0.26])} etki; ölçüt 0,01 / 0,08 / 0,26)`, `ε² = H / (N − 1) = ${fmt(eps2, 3)} (${effectLabel(eps2, [0.01, 0.08, 0.26])} effect; thresholds 0.01 / 0.08 / 0.26)`) },
    chart: exact ? exactChart(dist!, Hc, crit) : { kind: 'continuous', dist: 'chisq', df, observed: Hc, critical: crit, alternative: 'upper', xLabel: 'H' },
    warnings,
    rCode,
  };
}

function exactChart(d: { values: number[]; probs: number[] }, obs: number, crit: number): ChartSpec {
  const b = binDist(d);
  return { kind: 'discrete', xs: b.values, ps: b.probs, reject: b.values.map((v) => v >= crit - 1e-7), observed: obs, xLabel: 'H', digits: 2 };
}
