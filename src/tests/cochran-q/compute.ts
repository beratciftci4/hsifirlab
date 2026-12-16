import { InputError, type Solution, type Step } from '../../core/types';
import { pbinom } from '../../core/distributions/binomial';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { type BlocksInput, prepareBlocks, rMatrix } from '../_shared/blocks';
import { decisionHead, decisionTex } from '../_shared/common';
import { L } from '../../i18n';

export type CochranInput = BlocksInput;

export function compute(input: CochranInput): Solution {
  const { data, b, k, treatments, blocks } = prepareBlocks(input);
  const { alpha } = input;
  if (data.flat().some((v) => v !== 0 && v !== 1)) throw new InputError(L('Cochran Q için hücreler yalnızca 0 ya da 1 olmalı.', 'For Cochran\'s Q the cells must contain only 0 or 1.'));
  const C = Array.from({ length: k }, (_, j) => data.reduce((s, r) => s + r[j], 0));
  const R = data.map((r) => r.reduce((a, c) => a + c, 0));
  const N = C.reduce((a, c) => a + c, 0);
  const sumC2 = C.reduce((s, c) => s + c * c, 0);
  const sumR2 = R.reduce((s, r) => s + r * r, 0);
  const den = k * N - sumR2;
  if (den === 0) throw new InputError(L('Tüm bloklar her koşulda aynı yanıtı vermiş; test uygulanamaz.', 'All blocks gave the same response under every condition; the test cannot be applied.'));
  const Q = ((k - 1) * (k * sumC2 - N * N)) / den;
  const df = k - 1;
  const pValue = pchisqUpper(Q, df);
  const crit = qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;
  const informative = R.filter((r) => r > 0 && r < k).length;
  const warnings: string[] = [];
  if (informative * k < 24) warnings.push(L(`Bilgi taşıyan (hepsi 0 ya da hepsi 1 olmayan) blok sayısı ${informative}; χ² yaklaşımı için b · k ≥ 24 önerilir. Sonucu dikkatle yorumlayın.`, `The number of informative blocks (not all 0 or all 1) is ${informative}; b · k ≥ 24 is recommended for the χ² approximation. Interpret the result with care.`));
  const props = C.map((c) => c / b);
  const hi = props.indexOf(Math.max(...props)), lo = props.indexOf(Math.min(...props));

  let posthoc = '';
  const extraSteps: Step[] = [];
  if (k >= 3) {
    const m = (k * (k - 1)) / 2;
    const rows: (string | number)[][] = [], rowClass: (string | undefined)[] = [], sig: string[] = [];
    for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) {
      const b10 = data.filter((r) => r[i] === 1 && r[j] === 0).length, b01 = data.filter((r) => r[i] === 0 && r[j] === 1).length;
      const nn = b10 + b01;
      const p = nn === 0 ? 1 : Math.min(1, 2 * pbinom(Math.min(b10, b01), nn, 0.5));
      const padj = Math.min(1, m * p);
      const s = padj <= alpha;
      if (s) sig.push(`${treatments[i]} – ${treatments[j]}`);
      rows.push([`${treatments[i]} – ${treatments[j]}`, b10, b01, fmtP(p), fmtP(padj), s ? L('Farklı', 'Different') : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    extraSteps.push({
      title: L(`Çoklu karşılaştırma (ikili kesin McNemar, Bonferroni, m = ${m})`, `Multiple comparisons (pairwise exact McNemar, Bonferroni, m = ${m})`),
      text: reject ? L('H₀ reddedildiği için koşul çiftleri karşılaştırılır. b: 1→0, c: 0→1 değişen blok sayısı.', 'Since H₀ was rejected, the pairs of conditions are compared. b: number of blocks changing 1→0, c: 0→1.') : L('H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz.', 'Since H₀ was not rejected, the multiple comparisons are not interpreted.'),
      table: { headers: [L('Çift', 'Pair'), 'b', 'c', 'p', 'p (Bonferroni)', L('Sonuç', 'Result')], rows, rowClass },
    });
    if (reject) posthoc = sig.length ? L(` İkili karşılaştırmalarda farklı olan çiftler: ${sig.join(', ')}.`, ` In the pairwise comparisons the differing pairs are: ${sig.join(', ')}.`) : L(' Bonferroni düzeltmeli ikili karşılaştırmalarda hiçbir çift anlamlı çıkmadı.', ' No pair is significant in the Bonferroni-corrected pairwise comparisons.');
  }

  return {
    hypotheses: {
      verbal: L(`H₀: "1" oranı ${treatments.join(', ')} koşullarında eşittir. H₁: En az bir koşulun oranı farklıdır.`, `H₀: The proportion of "1" is equal under the conditions ${treatments.join(', ')}. H₁: At least one condition's proportion differs.`),
      h0: `H_0: p_1 = ${k > 2 ? '\\dots = ' : ''}p_${k}`, h1: L('H_1: \\text{En az bir } p_j \\text{ farklıdır}', 'H_1: \\text{At least one } p_j \\text{ differs}'),
    },
    testChoice: { name: L('Cochran Q testi', 'Cochran\'s Q test'), reason: L(`Aynı ${b} blok ${k} koşulda iki kategorili (0/1) bir yanıtla ölçülmüş; koşullar arasında oran farkı sınanıyor.`, `The same ${b} blocks were measured under ${k} conditions with a two-category (0/1) response; the difference in proportions between conditions is tested.`) },
    alphaAndN: { alpha, n: b, text: L(`α = ${fmt(alpha)}; b = ${b} blok, k = ${k} koşul; bilgi taşıyan blok sayısı ${informative}.`, `α = ${fmt(alpha)}; b = ${b} blocks, k = ${k} conditions; number of informative blocks ${informative}.`) },
    samplingDist: { exact: false, text: L('H₀ doğruysa Q yaklaşık ki-kare dağılımına uyar.', 'If H₀ is true Q approximately follows a chi-square distribution.'), tex: `Q \\;\\dot\\sim\\; \\chi^2_{k-1} = \\chi^2_{${df}}` },
    rejection: { text: L('Test sağ kuyrukludur.', 'The test is right-tailed.'), tex: L(`\\text{Ret bölgesi: } Q \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, `\\text{Rejection region: } Q \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`), critical: L(`χ²_tablo = ${fmt(crit, 3)}`, `χ²_table = ${fmt(crit, 3)}`) },
    steps: [
      {
        title: L('Satır ve sütun toplamları', 'Row and column totals'),
        table: {
          headers: [L('Blok', 'Block'), ...treatments, 'Rᵢ', 'Rᵢ²'],
          rows: [...data.map((r, i) => [blocks[i], ...r, R[i], R[i] ** 2]), ['Cⱼ', ...C, N, sumR2]],
          rowClass: [...data.map((_, i) => (R[i] === 0 || R[i] === k ? 'muted' : undefined)), 'total'],
        },
        text: L('Üstü çizili bloklar (hepsi 0 ya da hepsi 1) Q\'yu değiştirmez.', 'Struck-through blocks (all 0 or all 1) do not change Q.'),
      },
      {
        title: L('Test istatistiği', 'Test statistic'),
        tex: `\\sum C_j^2 = ${C.join('^2 + ')}^2 = ${sumC2}, \\qquad N = ${N}, \\qquad \\sum R_i^2 = ${sumR2} \\\\ Q = \\frac{(${k} - 1)\\left[${k} \\cdot ${sumC2} - ${N}^2\\right]}{${k} \\cdot ${N} - ${sumR2}} = \\frac{${(k - 1) * (k * sumC2 - N * N)}}{${den}} = ${tex(Q, 4)}`,
      },
      {
        title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
        tex: `p = P(\\chi^2_{${df}} \\ge ${tex(Q, 4)}) ${texP(pValue)} \\qquad Q = ${tex(Q, 3)} ${Q >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      },
      ...extraSteps,
    ],
    statistic: { name: 'Q', value: Q, tex: `Q = ${tex(Q, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} Koşullar arasında "1" oranının farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Oranlar: ${treatments.map((t, j) => `${t} %${fmt(100 * props[j], 1)}`).join(', ')}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the proportion of "1" differs between conditions. Proportions: ${treatments.map((t, j) => `${t} ${fmt(100 * props[j], 1)}%`).join(', ')}.`) +
      (reject ? L(` En yüksek oran ${treatments[hi]}, en düşük ${treatments[lo]} koşulunda.${posthoc}`, ` Highest proportion: ${treatments[hi]}, lowest: ${treatments[lo]}.${posthoc}`) : ''),
    chart: { kind: 'continuous', dist: 'chisq', df, observed: Q, critical: crit, alternative: 'upper', xLabel: 'Q' },
    warnings,
    rCode: [
      rMatrix(data, blocks, treatments),
      L('k <- ncol(veri); C <- colSums(veri); R <- rowSums(veri); N <- sum(veri)', 'k <- ncol(data); C <- colSums(data); R <- rowSums(data); N <- sum(data)'),
      L('Q <- (k - 1) * (k * sum(C^2) - N^2) / (k * N - sum(R^2))', 'Q <- (k - 1) * (k * sum(C^2) - N^2) / (k * N - sum(R^2))'),
      'c(Q = Q, p = pchisq(Q, df = k - 1, lower.tail = FALSE))',
      L('# ya da: DescTools::CochranQTest(veri)', '# or: DescTools::CochranQTest(data)'),
    ].join('\n'),
  };
}
