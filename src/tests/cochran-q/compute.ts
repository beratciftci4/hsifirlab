import { InputError, type Solution, type Step } from '../../core/types';
import { pbinom } from '../../core/distributions/binomial';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { type BlocksInput, prepareBlocks, rMatrix } from '../_shared/blocks';
import { decisionHead, decisionTex } from '../_shared/common';

export type CochranInput = BlocksInput;

export function compute(input: CochranInput): Solution {
  const { data, b, k, treatments, blocks } = prepareBlocks(input);
  const { alpha } = input;
  if (data.flat().some((v) => v !== 0 && v !== 1)) throw new InputError('Cochran Q için hücreler yalnızca 0 ya da 1 olmalı.');
  const C = Array.from({ length: k }, (_, j) => data.reduce((s, r) => s + r[j], 0));
  const R = data.map((r) => r.reduce((a, c) => a + c, 0));
  const N = C.reduce((a, c) => a + c, 0);
  const sumC2 = C.reduce((s, c) => s + c * c, 0);
  const sumR2 = R.reduce((s, r) => s + r * r, 0);
  const den = k * N - sumR2;
  if (den === 0) throw new InputError('Tüm bloklar her koşulda aynı yanıtı vermiş; test uygulanamaz.');
  const Q = ((k - 1) * (k * sumC2 - N * N)) / den;
  const df = k - 1;
  const pValue = pchisqUpper(Q, df);
  const crit = qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;
  const informative = R.filter((r) => r > 0 && r < k).length;
  const warnings: string[] = [];
  if (informative * k < 24) warnings.push(`Bilgi taşıyan (hepsi 0 ya da hepsi 1 olmayan) blok sayısı ${informative}; χ² yaklaşımı için b · k ≥ 24 önerilir. Sonucu dikkatle yorumlayın.`);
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
      rows.push([`${treatments[i]} – ${treatments[j]}`, b10, b01, fmtP(p), fmtP(padj), s ? 'Farklı' : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    extraSteps.push({
      title: `Çoklu karşılaştırma (ikili kesin McNemar, Bonferroni, m = ${m})`,
      text: reject ? 'H₀ reddedildiği için koşul çiftleri karşılaştırılır. b: 1→0, c: 0→1 değişen blok sayısı.' : 'H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz.',
      table: { headers: ['Çift', 'b', 'c', 'p', 'p (Bonferroni)', 'Sonuç'], rows, rowClass },
    });
    if (reject) posthoc = sig.length ? ` İkili karşılaştırmalarda farklı olan çiftler: ${sig.join(', ')}.` : ' Bonferroni düzeltmeli ikili karşılaştırmalarda hiçbir çift anlamlı çıkmadı.';
  }

  return {
    hypotheses: {
      verbal: `H₀: "1" oranı ${treatments.join(', ')} koşullarında eşittir. H₁: En az bir koşulun oranı farklıdır.`,
      h0: `H_0: p_1 = ${k > 2 ? '\\dots = ' : ''}p_${k}`, h1: 'H_1: \\text{En az bir } p_j \\text{ farklıdır}',
    },
    testChoice: { name: 'Cochran Q testi', reason: `Aynı ${b} blok ${k} koşulda iki kategorili (0/1) bir yanıtla ölçülmüş; koşullar arasında oran farkı sınanıyor.` },
    alphaAndN: { alpha, n: b, text: `α = ${fmt(alpha)}; b = ${b} blok, k = ${k} koşul; bilgi taşıyan blok sayısı ${informative}.` },
    samplingDist: { exact: false, text: 'H₀ doğruysa Q yaklaşık ki-kare dağılımına uyar.', tex: `Q \\;\\dot\\sim\\; \\chi^2_{k-1} = \\chi^2_{${df}}` },
    rejection: { text: 'Test sağ kuyrukludur.', tex: `\\text{Ret bölgesi: } Q \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, critical: `χ²_tablo = ${fmt(crit, 3)}` },
    steps: [
      {
        title: 'Satır ve sütun toplamları',
        table: {
          headers: ['Blok', ...treatments, 'Rᵢ', 'Rᵢ²'],
          rows: [...data.map((r, i) => [blocks[i], ...r, R[i], R[i] ** 2]), ['Cⱼ', ...C, N, sumR2]],
          rowClass: [...data.map((_, i) => (R[i] === 0 || R[i] === k ? 'muted' : undefined)), 'total'],
        },
        text: 'Üstü çizili bloklar (hepsi 0 ya da hepsi 1) Q\'yu değiştirmez.',
      },
      {
        title: 'Test istatistiği',
        tex: `\\sum C_j^2 = ${C.join('^2 + ')}^2 = ${sumC2}, \\qquad N = ${N}, \\qquad \\sum R_i^2 = ${sumR2} \\\\ Q = \\frac{(${k} - 1)\\left[${k} \\cdot ${sumC2} - ${N}^2\\right]}{${k} \\cdot ${N} - ${sumR2}} = \\frac{${(k - 1) * (k * sumC2 - N * N)}}{${den}} = ${tex(Q, 4)}`,
      },
      {
        title: 'p-değeri ve karşılaştırma',
        tex: `p = P(\\chi^2_{${df}} \\ge ${tex(Q, 4)}) ${texP(pValue)} \\qquad Q = ${tex(Q, 3)} ${Q >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      },
      ...extraSteps,
    ],
    statistic: { name: 'Q', value: Q, tex: `Q = ${tex(Q, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} Koşullar arasında "1" oranının farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Oranlar: ${treatments.map((t, j) => `${t} %${fmt(100 * props[j], 1)}`).join(', ')}.` +
      (reject ? ` En yüksek oran ${treatments[hi]}, en düşük ${treatments[lo]} koşulunda.${posthoc}` : ''),
    chart: { kind: 'continuous', dist: 'chisq', df, observed: Q, critical: crit, alternative: 'upper', xLabel: 'Q' },
    warnings,
    rCode: [
      rMatrix(data, blocks, treatments),
      'k <- ncol(veri); C <- colSums(veri); R <- rowSums(veri); N <- sum(veri)',
      'Q <- (k - 1) * (k * sum(C^2) - N^2) / (k * N - sum(R^2))',
      'c(Q = Q, p = pchisq(Q, df = k - 1, lower.tail = FALSE))',
      '# ya da: DescTools::CochranQTest(veri)',
    ].join('\n'),
  };
}
