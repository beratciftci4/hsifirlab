import type { Solution, Step } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { ptukey, qtukey } from '../../core/distributions/tukey';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { friedmanExact, upperTail, upperCritical, binDist } from '../../core/distributions/rankExact';
import type { ChartSpec } from '../../core/types';
import { type BlocksInput, prepareBlocks, rMatrix } from '../_shared/blocks';
import { decisionHead, decisionTex, effectLabel } from '../_shared/common';

export type FriedmanInput = BlocksInput;

export function compute(input: FriedmanInput): Solution {
  const { data, b, k, treatments, blocks } = prepareBlocks(input);
  const { alpha } = input;
  const varName = input.labels?.variable?.trim() || 'ölçümler';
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
  if (wantExact && !exact) warnings.push('Durum sayısı çok büyük olduğu için kesin dağılım yerine ki-kare yaklaşımı kullanıldı.');
  if (small && !exact)
    warnings.push(`k = ${k}, b = ${b}: ders kitaplarında bu durum için kesin Friedman tablosu kullanılır. Yöntem olarak "kesin dağılım" seçebilirsin.`);
  if (tieSum > 0) warnings.push('Blok içinde eşit değerler var; istatistik eşit değer düzeltmesiyle hesaplandı.');

  const hi = R.indexOf(Math.max(...R)), lo = R.indexOf(Math.min(...R));
  const steps: Step[] = [
    {
      title: 'Blok içi sıralar',
      text: `Her blok (satır) kendi içinde küçükten büyüğe sıralanır${tieSum ? ', eşitlere ortalama sıra verilir' : ''}. Hücrelerde: değer (sıra).`,
      table: {
        headers: ['Blok', ...treatments],
        rows: [
          ...data.map((row, i) => [blocks[i], ...row.map((v, j) => `${fmt(v)} (${fmt(ranks[i][j])})`)]),
          ['Rⱼ', ...R.map((r) => fmt(r))],
        ],
        rowClass: [...data.map(() => undefined), 'total'],
      },
    },
    {
      title: 'Test istatistiği',
      tex: `\\sum R_j = ${tex(R.reduce((a, c) => a + c, 0))} = \\frac{${b} \\cdot ${k}(${k}+1)}{2} \\;\\checkmark \\\\ ` +
        (tieSum
          ? `F_r = \\frac{12 \\cdot ${tex(ssR, 3)}}{${b} \\cdot ${k}(${k}+1) - \\frac{${tieSum}}{${k - 1}}} = ${tex(Fr, 4)}`
          : `F_r = \\frac{12}{${b} \\cdot ${k}(${k}+1)} \\left(${R.map((r) => tex(r) + '^2').join(' + ')}\\right) - 3 \\cdot ${b}(${k}+1) = ${tex(FrSimple, 4)}`),
    },
    {
      title: 'p-değeri ve karşılaştırma',
      tex: exact
        ? `p = P(F_r \\ge ${tex(Fr, 4)}) ${texP(pValue)} \\qquad ${exactCrit === null ? '\\text{ret bölgesi yok}' : `F_r = ${tex(Fr, 3)} ${Fr >= crit - 1e-7 ? '\\ge' : '<'} F_{r,\\text{tablo}} = ${tex(crit, 3)}`} \\;\\Rightarrow\\; ${decisionTex(reject)}`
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
      rows.push([`${treatments[i]} – ${treatments[j]}`, fmt(diff, 3), fmt(z, 3), fmtP(p), s ? 'Farklı' : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    steps.push({
      title: 'Çoklu karşılaştırma (Nemenyi)',
      text: (reject ? 'H₀ reddedildiği için koşul çiftleri karşılaştırılır.' : 'H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz.') +
        ` Ortalama sıralar arasındaki fark kritik farkı (CD = ${fmt(cd, 3)}) aşarsa çift farklıdır.`,
      tex: `CD = \\frac{q_{\\alpha;\\,k,\\,\\infty}}{\\sqrt{2}} \\sqrt{\\frac{k(k+1)}{6b}} = ${tex(cd, 3)}`,
      table: { headers: ['Çift', 'R̄ᵢ − R̄ⱼ', 'z', 'p (Nemenyi)', 'Sonuç'], rows, rowClass },
    });
    if (reject) posthoc = sig.length ? ` Nemenyi testine göre farklı olan çiftler: ${sig.join(', ')}.` : ' Nemenyi testinde hiçbir çift anlamlı çıkmadı.';
  }

  return {
    hypotheses: {
      verbal: `H₀: ${treatments.join(', ')} koşullarında ${varName} medyanları eşittir. H₁: En az bir koşulun medyanı farklıdır.`,
      h0: `H_0: M_1 = ${k > 2 ? '\\dots = ' : ''}M_${k}`, h1: 'H_1: \\text{En az bir } M_j \\text{ farklıdır}',
    },
    testChoice: {
      name: 'Friedman testi',
      reason: `Aynı ${b} blok (denek) ${k} koşulda ölçülmüş (bağımlı k örneklem) ve normallik varsayılamıyor. Tekrarlı ölçümler ANOVA yerine blok içi sıraları kullanan Friedman testi seçildi.`,
    },
    alphaAndN: { alpha, n: b * k, text: `α = ${fmt(alpha)}; b = ${b} blok, k = ${k} koşul.` },
    samplingDist: exact
      ? { exact: true, text: `H₀ doğruysa her blokta ${k} sıranın ${k}! düzeni eşit olasılıklıdır; F_r'nin kesin dağılımı tüm ${k}!^${b} sıralamadan hesaplandı (kitaptaki kesin Friedman tablosu).`, tex: `F_r \\in [0, ${tex(dist!.values[dist!.values.length - 1], 3)}]` }
      : { exact: false, text: 'H₀ doğruysa her blokta sıraların her dizilişi eşit olasılıklıdır; b büyüdükçe F_r yaklaşık ki-kare dağılır.', tex: `F_r \\;\\dot\\sim\\; \\chi^2_{k-1} = \\chi^2_{${df}}` },
    rejection: exact
      ? { text: exactCrit === null ? 'Bu b ve k ile α düzeyinde ret bölgesi oluşmaz.' : `Kesin dağılımda P(F_r ≥ F_tablo) ≤ α koşulunu sağlayan en küçük değer ${fmt(crit, 3)}.`, tex: exactCrit === null ? undefined : `\\text{Ret bölgesi: } F_r \\ge ${tex(crit, 3)}`, critical: exactCrit === null ? 'yok' : `F_tablo = ${fmt(crit, 3)}` }
      : { text: 'Koşulların sıra toplamları birbirinden uzaklaştıkça F_r büyür; test sağ kuyrukludur.', tex: `\\text{Ret bölgesi: } F_r \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, critical: `χ²_tablo = ${fmt(crit, 3)}` },
    steps,
    statistic: { name: 'F_r', value: Fr, tex: `F_r = ${tex(Fr, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} Koşullar arasında ${varName} bakımından fark olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.` +
      (reject ? ` En yüksek sıra toplamı ${treatments[hi]} (${fmt(R[hi])}), en düşük ${treatments[lo]} (${fmt(R[lo])}).${posthoc}` : ''),
    effectSize: { name: 'W', value: W, text: `Kendall W = ${fmt(W, 3)} (${effectLabel(W, [0.1, 0.3, 0.5])} etki)` },
    chart: exact ? exactChart(dist!, Fr, crit) : { kind: 'continuous', dist: 'chisq', df, observed: Fr, critical: crit, alternative: 'upper', xLabel: 'F_r' },
    warnings,
    rCode: [rMatrix(data, blocks, treatments), 'friedman.test(veri)', ...(k >= 3 ? ['PMCMRplus::frdAllPairsNemenyiTest(veri)   # Nemenyi çoklu karşılaştırma'] : [])].join('\n'),
  };
}

function exactChart(d: { values: number[]; probs: number[] }, obs: number, crit: number): ChartSpec {
  const bd = binDist(d);
  return { kind: 'discrete', xs: bd.values, ps: bd.probs, reject: bd.values.map((v) => v >= crit - 1e-7), observed: obs, xLabel: 'F_r', digits: 2 };
}
