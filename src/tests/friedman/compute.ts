import type { Solution, Step } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { ptukey, qtukey } from '../../core/distributions/tukey';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { friedmanExact, upperTail, upperCritical, binDist } from '../../core/distributions/rankExact';
import type { ChartSpec } from '../../core/types';
import { type BlocksInput, prepareBlocks, rMatrix } from '../_shared/blocks';
import { decisionHead, decisionTex, effectLabel } from '../_shared/common';
import { L } from '../../i18n';

export type FriedmanInput = BlocksInput;

export function compute(input: FriedmanInput): Solution {
  const { data, b, k, treatments, blocks } = prepareBlocks(input);
  const { alpha } = input;
  const varName = input.labels?.variable?.trim() || L('ölçümler', 'measurements');
  const ranks = data.map((row) => rankAverage(row));
  const R = Array.from({ length: k }, (_, j) => ranks.reduce((s, r) => s + r[j], 0));
  const tieSum = data.reduce((s, row) => s + tieGroups(row).reduce((a, t) => a + (t ** 3 - t), 0), 0);
  const center = (b * (k + 1)) / 2;
  const ssR = R.reduce((s, r) => s + (r - center) ** 2, 0);
  const Fr = (12 * ssR) / (b * k * (k + 1) - tieSum / (k - 1));
  const FrSimple = (12 / (b * k * (k + 1))) * R.reduce((s, r) => s + r * r, 0) - 3 * b * (k + 1);
  const df = k - 1;
  const small = (k === 3 && b <= 9) || (k === 4 && b <= 4);
  const wantExact = input.method === 'exact' || ((input.method ?? 'auto') === 'auto' && small);
  const denom = b * k * (k + 1) - tieSum / (k - 1);
  const statOf = (Rs: number[]) => (12 * Rs.reduce((s, r) => s + (r - center) ** 2, 0)) / denom;
  const dist = wantExact ? friedmanExact(ranks, statOf) : null;
  const exact = dist !== null;
  const exactCrit = dist ? upperCritical(dist, alpha) : null;
  const pValue = dist ? upperTail(dist, Fr) : pchisqUpper(Fr, df);
  const crit = dist ? (exactCrit ?? Infinity) : qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;
  const W = Fr / (b * (k - 1));

  const warnings: string[] = [];
  if (wantExact && !exact) warnings.push(L('Durum sayısı çok büyük olduğu için kesin dağılım yerine ki-kare yaklaşımı kullanıldı.', 'The number of states is too large, so the chi-square approximation was used instead of the exact distribution.'));
  if (small && !exact)
    warnings.push(L(`k = ${k}, b = ${b}: ders kitaplarında bu durum için kesin Friedman tablosu kullanılır. Yöntem olarak "kesin dağılım" seçebilirsin.`, `k = ${k}, b = ${b}: textbooks use the exact Friedman table in this case. You can choose "exact distribution" as the method.`));
  if (tieSum > 0) warnings.push(L('Blok içinde eşit değerler var; istatistik eşit değer düzeltmesiyle hesaplandı.', 'There are ties within blocks; the statistic was computed with the tie correction.'));

  const hi = R.indexOf(Math.max(...R)), lo = R.indexOf(Math.min(...R));
  const steps: Step[] = [
    {
      title: L('Blok içi sıralar', 'Within-block ranks'),
      text: L(`Her blok (satır) kendi içinde küçükten büyüğe sıralanır${tieSum ? ', eşitlere ortalama sıra verilir' : ''}. Hücrelerde: değer (sıra).`, `Each block (row) is ranked within itself from smallest to largest${tieSum ? ', with average ranks for ties' : ''}. Cells show: value (rank).`),
      table: {
        headers: [L('Blok', 'Block'), ...treatments],
        rows: [
          ...data.map((row, i) => [blocks[i], ...row.map((v, j) => `${fmt(v)} (${fmt(ranks[i][j])})`)]),
          ['Rⱼ', ...R.map((r) => fmt(r))],
        ],
        rowClass: [...data.map(() => undefined), 'total'],
      },
    },
    {
      title: L('Test istatistiği', 'Test statistic'),
      tex: `\\sum R_j = ${tex(R.reduce((a, c) => a + c, 0))} = \\frac{${b} \\cdot ${k}(${k}+1)}{2} \\;\\checkmark \\\\ ` +
        (tieSum
          ? `F_r = \\frac{12 \\cdot ${tex(ssR, 3)}}{${b} \\cdot ${k}(${k}+1) - \\frac{${tieSum}}{${k - 1}}} = ${tex(Fr, 4)}`
          : `F_r = \\frac{12}{${b} \\cdot ${k}(${k}+1)} \\left(${R.map((r) => tex(r) + '^2').join(' + ')}\\right) - 3 \\cdot ${b}(${k}+1) = ${tex(FrSimple, 4)}`),
    },
    {
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: exact
        ? L(`p = P(F_r \\ge ${tex(Fr, 4)}) ${texP(pValue)} \\qquad ${exactCrit === null ? '\\text{ret bölgesi yok}' : `F_r = ${tex(Fr, 3)} ${Fr >= crit - 1e-7 ? '\\ge' : '<'} F_{r,\\text{tablo}} = ${tex(crit, 3)}`} \\;\\Rightarrow\\; ${decisionTex(reject)}`, `p = P(F_r \\ge ${tex(Fr, 4)}) ${texP(pValue)} \\qquad ${exactCrit === null ? '\\text{no rejection region}' : `F_r = ${tex(Fr, 3)} ${Fr >= crit - 1e-7 ? '\\ge' : '<'} F_{r,\\text{table}} = ${tex(crit, 3)}`} \;\\Rightarrow\; ${decisionTex(reject)}`)
        : `p = P(\\chi^2_{${df}} \\ge ${tex(Fr, 4)}) ${texP(pValue)} \\qquad F_r = ${tex(Fr, 3)} ${Fr >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    },
  ];

  let posthoc = '';
  if (k >= 3) {
    const se = Math.sqrt((k * (k + 1)) / (6 * b));
    const cd = (qtukey(1 - alpha, k, Infinity) / Math.SQRT2) * se;
    const rows: (string | number)[][] = [], rowClass: (string | undefined)[] = [], sig: string[] = [];
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const diff = (R[i] - R[j]) / b;
      const z = Math.abs(diff) / se;
      const p = Math.max(0, 1 - ptukey(z * Math.SQRT2, k, Infinity));
      const s = p <= alpha;
      if (s) sig.push(`${treatments[i]} – ${treatments[j]}`);
      rows.push([`${treatments[i]} – ${treatments[j]}`, fmt(diff, 3), fmt(z, 3), fmtP(p), s ? L('Farklı', 'Different') : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    steps.push({
      title: L('Çoklu karşılaştırma (Nemenyi)', 'Multiple comparisons (Nemenyi)'),
      text: (reject ? L('H₀ reddedildiği için koşul çiftleri karşılaştırılır.', 'Since H₀ was rejected, the pairs of conditions are compared.') : L('H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz.', 'Since H₀ was not rejected, the multiple comparisons are not interpreted.')) +
        L(` Ortalama sıralar arasındaki fark kritik farkı (CD = ${fmt(cd, 3)}) aşarsa çift farklıdır.`, ` A pair differs if the difference between mean ranks exceeds the critical difference (CD = ${fmt(cd, 3)}).`),
      tex: `CD = \\frac{q_{\\alpha;\\,k,\\,\\infty}}{\\sqrt{2}} \\sqrt{\\frac{k(k+1)}{6b}} = ${tex(cd, 3)}`,
      table: { headers: [L('Çift', 'Pair'), 'R̄ᵢ − R̄ⱼ', 'z', 'p (Nemenyi)', L('Sonuç', 'Result')], rows, rowClass },
    });
    if (reject) posthoc = sig.length ? L(` Nemenyi testine göre farklı olan çiftler: ${sig.join(', ')}.`, ` According to the Nemenyi test the differing pairs are: ${sig.join(', ')}.`) : L(' Nemenyi testinde hiçbir çift anlamlı çıkmadı.', ' No pair is significant in the Nemenyi test.');
  }

  return {
    hypotheses: {
      verbal: L(`H₀: ${treatments.join(', ')} koşullarında ${varName} medyanları eşittir. H₁: En az bir koşulun medyanı farklıdır.`, `H₀: The medians of ${varName} are equal under the conditions ${treatments.join(', ')}. H₁: At least one condition's median differs.`),
      h0: `H_0: M_1 = ${k > 2 ? '\\dots = ' : ''}M_${k}`, h1: L('H_1: \\text{En az bir } M_j \\text{ farklıdır}', 'H_1: \\text{At least one } M_j \\text{ differs}'),
    },
    testChoice: {
      name: L('Friedman testi', 'Friedman test'),
      reason: L(`Aynı ${b} blok (denek) ${k} koşulda ölçülmüş (bağımlı k örneklem) ve normallik varsayılamıyor. Tekrarlı ölçümler ANOVA yerine blok içi sıraları kullanan Friedman testi seçildi.`, `The same ${b} blocks (subjects) were measured under ${k} conditions (k dependent samples) and normality cannot be assumed. Instead of repeated-measures ANOVA, the Friedman test, which uses within-block ranks, was chosen.`),
    },
    alphaAndN: { alpha, n: b * k, text: L(`α = ${fmt(alpha)}; b = ${b} blok, k = ${k} koşul.`, `α = ${fmt(alpha)}; b = ${b} blocks, k = ${k} conditions.`) },
    samplingDist: exact
      ? { exact: true, text: L(`H₀ doğruysa her blokta ${k} sıranın ${k}! düzeni eşit olasılıklıdır; F_r'nin kesin dağılımı tüm ${k}!^${b} sıralamadan hesaplandı (kitaptaki kesin Friedman tablosu).`, `If H₀ is true the ${k}! orderings of the ${k} ranks in each block are equally likely; the exact distribution of F_r was computed from all ${k}!^${b} rankings (the exact Friedman table in the textbook).`), tex: `F_r \\in [0, ${tex(dist!.values[dist!.values.length - 1], 3)}]` }
      : { exact: false, text: L('H₀ doğruysa her blokta sıraların her dizilişi eşit olasılıklıdır; b büyüdükçe F_r yaklaşık ki-kare dağılır.', 'If H₀ is true every arrangement of ranks within each block is equally likely; as b grows F_r is approximately chi-square.'), tex: `F_r \\;\\dot\\sim\\; \\chi^2_{k-1} = \\chi^2_{${df}}` },
    rejection: exact
      ? { text: exactCrit === null ? L('Bu b ve k ile α düzeyinde ret bölgesi oluşmaz.', 'With this b and k there is no rejection region at level α.') : L(`Kesin dağılımda P(F_r ≥ F_tablo) ≤ α koşulunu sağlayan en küçük değer ${fmt(crit, 3)}.`, `In the exact distribution the smallest value satisfying P(F_r ≥ F_table) ≤ α is ${fmt(crit, 3)}.`), tex: exactCrit === null ? undefined : L(`\\text{Ret bölgesi: } F_r \\ge ${tex(crit, 3)}`, `\\text{Rejection region: } F_r \\ge ${tex(crit, 3)}`), critical: exactCrit === null ? L('yok', 'none') : L(`F_tablo = ${fmt(crit, 3)}`, `F_table = ${fmt(crit, 3)}`) }
      : { text: L('Koşulların sıra toplamları birbirinden uzaklaştıkça F_r büyür; test sağ kuyrukludur.', 'F_r grows as the rank sums of the conditions move apart; the test is right-tailed.'), tex: L(`\\text{Ret bölgesi: } F_r \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, `\\text{Rejection region: } F_r \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`), critical: L(`χ²_tablo = ${fmt(crit, 3)}`, `χ²_table = ${fmt(crit, 3)}`) },
    steps,
    statistic: { name: 'F_r', value: Fr, tex: `F_r = ${tex(Fr, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} Koşullar arasında ${varName} bakımından fark olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the conditions differ in ${varName}.`) +
      (reject ? L(` En yüksek sıra toplamı ${treatments[hi]} (${fmt(R[hi])}), en düşük ${treatments[lo]} (${fmt(R[lo])}).${posthoc}`, ` Highest rank sum: ${treatments[hi]} (${fmt(R[hi])}), lowest: ${treatments[lo]} (${fmt(R[lo])}).${posthoc}`) : ''),
    effectSize: { name: 'W', value: W, text: L(`Kendall W = ${fmt(W, 3)} (${effectLabel(W, [0.1, 0.3, 0.5])} etki)`, `Kendall's W = ${fmt(W, 3)} (${effectLabel(W, [0.1, 0.3, 0.5])} effect)`) },
    chart: exact ? exactChart(dist!, Fr, crit) : { kind: 'continuous', dist: 'chisq', df, observed: Fr, critical: crit, alternative: 'upper', xLabel: 'F_r' },
    warnings,
    rCode: [rMatrix(data, blocks, treatments), L('friedman.test(veri)', 'friedman.test(data)'), ...(k >= 3 ? [L('PMCMRplus::frdAllPairsNemenyiTest(veri)   # Nemenyi çoklu karşılaştırma', 'PMCMRplus::frdAllPairsNemenyiTest(data)   # Nemenyi multiple comparisons')] : [])].join('\n'),
  };
}

function exactChart(d: { values: number[]; probs: number[] }, obs: number, crit: number): ChartSpec {
  const bd = binDist(d);
  return { kind: 'discrete', xs: bd.values, ps: bd.probs, reject: bd.values.map((v) => v >= crit - 1e-7), observed: obs, xLabel: 'F_r', digits: 2 };
}
