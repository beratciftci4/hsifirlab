import { InputError, type Solution, type Step } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { pnorm } from '../../core/distributions/normal';
import { kruskalExact, upperTail, upperCritical, binDist } from '../../core/distributions/rankExact';
import type { ChartSpec } from '../../core/types';
import { decisionHead, decisionTex, effectLabel, rStr, rVec } from '../_shared/common';

export interface KSampleInput {
  groups: { name?: string; values: number[] }[];
  alpha: number;
  method?: 'auto' | 'exact' | 'chisq';
  labels?: { variable?: string };
}

export function compute(input: KSampleInput): Solution {
  const { alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const groups = input.groups.filter((g) => g.values.length > 0);
  const k = groups.length;
  if (k < 2) throw new InputError('En az iki grubun verisi girilmeli.');
  const names = groups.map((g, j) => g.name?.trim() || `Grup ${j + 1}`);
  const varName = input.labels?.variable?.trim() || 'değerler';
  const ns = groups.map((g) => g.values.length);
  const N = ns.reduce((a, b) => a + b, 0);
  if (N < 3) throw new InputError('Toplam gözlem sayısı çok az.');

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
    warnings.push('k = 3 ve tüm grupların n ≤ 5: ders kitaplarında bu durum için kesin H tablosu kullanılır. Yöntem olarak "kesin dağılım" seçebilirsin.');
  if (wantExact && !exact) warnings.push('Düzen sayısı çok büyük olduğu için kesin dağılım yerine ki-kare yaklaşımı kullanıldı.');
  if (k === 2) warnings.push('İki grup için Kruskal-Wallis, Mann-Whitney U testinin normal yaklaşımına (düzeltmesiz, çift yönlü) denktir; iki grupta Mann-Whitney tercih edilir.');
  if (ties.length) warnings.push(`Eşit değerler var; H, C = ${fmt(C, 5)} ile düzeltildi.`);

  const order = all.map((a, i) => ({ ...a, r: ranks[i] })).sort((a, b) => a.v - b.v);
  const steps: Step[] = [
    {
      title: 'Birleşik sıralama',
      text: `${k} gruptaki ${N} gözlem tek listede küçükten büyüğe sıralanır${ties.length ? ', eşit değerlere ortalama sıra verilir' : ''}.`,
      table: {
        headers: ['Değer', 'Grup', 'Sıra'],
        rows: order.map((o) => [fmt(o.v), names[o.g], fmt(o.r)]),
        rowClass: order.map((o) => `g${(o.g % 6) + 1}`),
      },
    },
    {
      title: 'Grupların sıra toplamları',
      table: {
        headers: ['Grup', 'n_j', 'R_j', 'R̄_j (sıra ort.)', 'R_j² / n_j'],
        rows: [
          ...names.map((nm, j) => [nm, ns[j], fmt(R[j]), fmt(Rbar[j], 3), fmt((R[j] * R[j]) / ns[j], 3)]),
          ['Toplam', N, fmt(R.reduce((a, b) => a + b, 0)), '', fmt(sumTerm, 3)],
        ],
        rowClass: [...names.map((_, j) => `g${(j % 6) + 1}`), 'total'],
      },
      tex: `\\text{Kontrol: } \\sum R_j = ${tex(R.reduce((a, b) => a + b, 0))} = \\frac{${N}(${N}+1)}{2} \\;\\checkmark`,
    },
    {
      title: 'H istatistiği',
      tex: `H = \\frac{12}{${N}(${N}+1)} \\cdot ${tex(sumTerm, 3)} - 3(${N}+1) = ${tex(H, 4)}` +
        (ties.length ? ` \\\\ C = 1 - \\frac{${tieSum}}{${N}^3 - ${N}} = ${tex(C, 5)} \\qquad H' = \\frac{H}{C} = ${tex(Hc, 4)}` : ''),
      text: ties.length ? `Eşit değer grupları (t): ${ties.join(', ')} → Σ(t³ − t) = ${tieSum}` : undefined,
    },
    {
      title: 'p-değeri ve karşılaştırma',
      tex: exact
        ? `p = P(H \\ge ${tex(Hc, 4)}) ${texP(pValue)} \\qquad ${exactCrit === null ? '\\text{ret bölgesi yok}' : `H = ${tex(Hc, 3)} ${Hc >= crit - 1e-7 ? '\\ge' : '<'} H_{\\text{tablo}} = ${tex(crit, 3)}`} \\;\\Rightarrow\\; ${decisionTex(reject)}`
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
      rowsD.push([`${names[i]} – ${names[j]}`, fmt(Rbar[i] - Rbar[j], 3), fmt(z, 3), fmtP(p), fmtP(padj), s ? 'Farklı' : '—']);
      rowClass.push(s ? 'hl' : undefined);
    }
    steps.push({
      title: `Çoklu karşılaştırma: Dunn testi (Bonferroni, m = ${m})`,
      text: reject
        ? 'H₀ reddedildiği için hangi grup çiftlerinin farklı olduğu incelenir.'
        : 'H₀ reddedilmediği için çoklu karşılaştırma yorumlanmaz; tablo yalnızca bilgi içindir.',
      table: { headers: ['Çift', 'R̄_i − R̄_j', 'z', 'p', 'p (Bonferroni)', 'Sonuç'], rows: rowsD, rowClass },
    });
    if (reject) dunnSummary = sig.length
      ? ` Dunn testine göre farklı olan çiftler: ${sig.join(', ')}.`
      : ' Dunn testinde Bonferroni düzeltmesinden sonra hiçbir çift anlamlı çıkmadı (genel test anlamlı olsa da ikili farklar zayıf).';
  }

  const hi = Rbar.indexOf(Math.max(...Rbar)), lo = Rbar.indexOf(Math.min(...Rbar));
  const interpretation =
    `${decisionHead(alpha, pValue, reject)} ${names.join(', ')} gruplarının ${varName} bakımından en az birinin diğerlerinden farklı olduğunu söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.` +
    (reject ? ` En yüksek sıra ortalaması ${names[hi]} (${fmt(Rbar[hi], 2)}), en düşük ${names[lo]} (${fmt(Rbar[lo], 2)}) grubunda.${dunnSummary}` : '');

  const eps2 = Hc / (N - 1);
  const rCode = [
    ...groups.map((g, j) => `g${j + 1} <- ${rVec(g.values)}   # ${names[j]}`),
    `kruskal.test(list(${names.map((nm, j) => `${/^[A-Za-z.][\w.]*$/.test(nm) ? nm : rStr(nm)} = g${j + 1}`).join(', ')}))`,
    '',
    '# Dunn testi (FSA paketi):',
    `df <- data.frame(deger = c(${groups.map((_, j) => `g${j + 1}`).join(', ')}),`,
    `                 grup = factor(rep(c(${names.map(rStr).join(', ')}), c(${ns.join(', ')}))))`,
    'FSA::dunnTest(deger ~ grup, data = df, method = "bonferroni")',
  ].join('\n');

  return {
    hypotheses: {
      verbal: `H₀: ${names.join(', ')} gruplarının ${varName} medyanları eşittir. H₁: En az bir grubun medyanı diğerlerinden farklıdır.`,
      h0: `H_0: M_1 = M_2 = ${k > 2 ? '\\dots = ' : ''}M_${k}`,
      h1: 'H_1: \\text{En az bir } M_j \\text{ farklıdır}',
    },
    testChoice: {
      name: 'Kruskal-Wallis H Testi',
      reason: `${k} bağımsız grup var ve veri en az sıralayıcı ölçekte. Normallik ya da varyans homojenliği varsayılamadığı için tek yönlü ANOVA yerine, gözlemlerin birleşik sıralarını kullanan Kruskal-Wallis testi seçildi.`,
    },
    alphaAndN: { alpha, n: N, text: `α = ${fmt(alpha)}; k = ${k} grup; ${names.map((nm, j) => `n(${nm}) = ${ns[j]}`).join(', ')}; N = ${N}.` },
    samplingDist: exact
      ? { exact: true, text: `H₀ doğruysa ${N} sıranın gruplara her ataması eşit olasılıklıdır; H'nin kesin dağılımı tüm atamalardan hesaplandı (kitaptaki kesin H tablosu).`, tex: `H \\in [0, ${tex(dist!.values[dist!.values.length - 1], 3)}]` }
      : {
          exact: false,
          text: 'H₀ doğruysa ve gruplar çok küçük değilse H istatistiği yaklaşık olarak k − 1 serbestlik dereceli ki-kare dağılımına uyar.',
          tex: `H \\;\\dot\\sim\\; \\chi^2_{k-1} = \\chi^2_{${df}}`,
        },
    rejection: exact
      ? {
          text: exactCrit === null ? 'Bu grup büyüklükleriyle α düzeyinde ret bölgesi oluşmaz.' : `Kesin dağılımda P(H ≥ H_tablo) ≤ α koşulunu sağlayan en küçük değer H_tablo = ${fmt(crit, 3)}.`,
          tex: exactCrit === null ? undefined : `\\text{Ret bölgesi: } H \\ge H_{\\text{tablo}} = ${tex(crit, 3)}`,
          critical: exactCrit === null ? 'yok' : `H_tablo = ${fmt(crit, 3)}`,
        }
      : {
          text: 'Gruplar arasındaki sıra farkı büyüdükçe H büyür; test sağ kuyrukludur.',
          tex: `\\text{Ret bölgesi: } H \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`,
          critical: `χ²_tablo = ${fmt(crit, 3)}`,
        },
    steps,
    statistic: { name: 'H', value: Hc, tex: `H${ties.length ? "'" : ''} = ${tex(Hc, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'ε²', value: eps2, text: `ε² = H / (N − 1) = ${fmt(eps2, 3)} (${effectLabel(eps2, [0.01, 0.08, 0.26])} etki; ölçüt 0,01 / 0,08 / 0,26)` },
    chart: exact ? exactChart(dist!, Hc, crit) : { kind: 'continuous', dist: 'chisq', df, observed: Hc, critical: crit, alternative: 'upper', xLabel: 'H' },
    warnings,
    rCode,
  };
}

function exactChart(d: { values: number[]; probs: number[] }, obs: number, crit: number): ChartSpec {
  const b = binDist(d);
  return { kind: 'discrete', xs: b.values, ps: b.probs, reject: b.values.map((v) => v >= crit - 1e-7), observed: obs, xLabel: 'H', digits: 2 };
}
