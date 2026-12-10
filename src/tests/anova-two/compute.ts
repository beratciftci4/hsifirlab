import { InputError, type Solution, type Step } from '../../core/types';
import { fmt, fmtP, tex, texP } from '../../core/utils/format';
import { pf, qf } from '../../core/distributions/continuous';
import { decisionHead, decisionTex, rStr, pText } from '../_shared/common';

export interface TwoWayInput {
  aNames: string[];
  bNames: string[];
  cells: number[][][];         // cells[i][j] = A'nın i., B'nin j. düzeyindeki gözlemler
  alpha: number;
  method: 'AB' | 'A' | 'B';
  labels?: { a?: string; b?: string; variable?: string };
}

const sum = (v: number[]) => v.reduce((s, x) => s + x, 0);
const avg = (v: number[]) => sum(v) / v.length;

export function compute(input: TwoWayInput): Solution {
  const { cells, alpha } = input;
  const A = input.labels?.a?.trim() || 'A', B = input.labels?.b?.trim() || 'B';
  const varName = input.labels?.variable?.trim() || 'değer';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const a = cells.length, b = cells[0]?.length ?? 0;
  if (a < 2 || b < 2) throw new InputError('Her iki faktörün de en az 2 düzeyi olmalı.');
  if (cells.some((row) => row.length !== b)) throw new InputError('Tüm satırlarda aynı sayıda hücre olmalı.');
  const r = cells[0][0].length;
  if (r < 1) throw new InputError('Boş hücre var; her hücreye en az bir gözlem girin.');
  for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
    if (cells[i][j].length === 0) throw new InputError(`Boş hücre: ${input.aNames[i] ?? i + 1} × ${input.bNames[j] ?? j + 1}.`);
    if (cells[i][j].length !== r) throw new InputError(`Tasarım dengeli olmalı: her hücrede aynı sayıda gözlem gerekir (ilk hücrede ${r}, ${input.aNames[i] ?? i + 1} × ${input.bNames[j] ?? j + 1} hücresinde ${cells[i][j].length}).`);
  }
  const aN = Array.from({ length: a }, (_, i) => input.aNames[i]?.trim() || `${A}${i + 1}`);
  const bN = Array.from({ length: b }, (_, j) => input.bNames[j]?.trim() || `${B}${j + 1}`);
  const N = a * b * r;
  const all = cells.flat(2);
  const gm = avg(all);
  const cm = cells.map((row) => row.map(avg));
  const am = cells.map((row) => avg(row.flat()));
  const bm = Array.from({ length: b }, (_, j) => avg(cells.map((row) => row[j]).flat()));
  const ssA = b * r * sum(am.map((m) => (m - gm) ** 2));
  const ssB = a * r * sum(bm.map((m) => (m - gm) ** 2));
  const ssCells = r * sum(cm.flat().map((m) => (m - gm) ** 2));
  const ssT = sum(all.map((y) => (y - gm) ** 2));
  const rep = r >= 2;
  const ssAB = rep ? ssCells - ssA - ssB : 0;
  const ssE = rep ? ssT - ssCells : ssT - ssA - ssB;
  const dfA = a - 1, dfB = b - 1, dfAB = rep ? (a - 1) * (b - 1) : 0, dfE = rep ? a * b * (r - 1) : (a - 1) * (b - 1);
  if (ssE <= 1e-12 * (ssT || 1)) throw new InputError('Hata kareler toplamı sıfır: hücre içinde hiç değişkenlik yok.');
  const msE = ssE / dfE;
  const eff = (ss: number, df: number) => { const F = ss / df / msE; return { ss, df, ms: ss / df, F, p: 1 - pf(F, df, dfE), crit: qf(1 - alpha, df, dfE) }; };
  const eA = eff(ssA, dfA), eB = eff(ssB, dfB), eAB = rep ? eff(ssAB, dfAB) : null;

  let focus = input.method;
  const warnings: string[] = [];
  if (focus === 'AB' && !eAB) { focus = 'A'; warnings.push('Her hücrede tek gözlem var (r = 1): etkileşim sınanamaz; etkileşimsiz model kuruldu ve odak A ana etkisine alındı.'); }
  if (eAB && eAB.p <= alpha && focus !== 'AB') warnings.push('A × B etkileşimi anlamlı: ana etkileri yorumlarken dikkatli olun, faktörlerin etkisi birbirinin düzeyine bağlı.');
  const E = focus === 'AB' ? eAB! : focus === 'A' ? eA : eB;
  const reject = E.p <= alpha + 1e-12;
  const fName = focus === 'AB' ? 'F_{AB}' : `F_${focus}`;
  const focusTxt = focus === 'AB' ? `${A} × ${B} etkileşimi` : focus === 'A' ? `${A} faktörünün ana etkisi` : `${B} faktörünün ana etkisi`;

  const steps: Step[] = [
    {
      title: 'Hücre ve marjinal ortalamalar',
      table: {
        headers: [`${A} \\ ${B}`, ...bN, `${A} ortalaması`],
        rows: [...aN.map((nm, i) => [nm, ...cm[i].map((m) => fmt(m, 4)), fmt(am[i], 4)]), [`${B} ortalaması`, ...bm.map((m) => fmt(m, 4)), fmt(gm, 4)]],
        rowClass: [...aN.map((_, i) => `g${(i % 6) + 1}`), 'total'],
      },
      text: `a = ${a}, b = ${b}, hücre başına r = ${r}, N = ${N}; genel ortalama ȳ = ${fmt(gm, 4)}.`,
    },
    {
      title: 'Kareler toplamları',
      tex: [
        `KT_A = br\\sum_i (\\bar y_{i\\cdot\\cdot} - \\bar y)^2 = ${b}\\cdot${r}\\cdot ${tex(ssA / (b * r), 4)} = ${tex(ssA, 4)}`,
        `KT_B = ar\\sum_j (\\bar y_{\\cdot j\\cdot} - \\bar y)^2 = ${a}\\cdot${r}\\cdot ${tex(ssB / (a * r), 4)} = ${tex(ssB, 4)}`,
        rep ? `KT_{AB} = r\\sum_{i,j}(\\bar y_{ij\\cdot} - \\bar y)^2 - KT_A - KT_B = ${tex(ssCells, 4)} - ${tex(ssA, 4)} - ${tex(ssB, 4)} = ${tex(ssAB, 4)}` : '',
        rep ? `KT_H = \\sum (y_{ijk} - \\bar y_{ij\\cdot})^2 = ${tex(ssE, 4)}, \\qquad KT_T = ${tex(ssT, 4)}` : `KT_H = KT_T - KT_A - KT_B = ${tex(ssT, 4)} - ${tex(ssA, 4)} - ${tex(ssB, 4)} = ${tex(ssE, 4)}`,
      ].filter(Boolean).join(' \\\\ '),
    },
    {
      title: 'ANOVA tablosu',
      table: {
        headers: ['Kaynak', 'KT', 'sd', 'KO', 'F', `F tablo (α = ${fmt(alpha)})`, 'p', 'Karar'],
        rows: [
          [A, fmt(ssA, 4), dfA, fmt(eA.ms, 4), fmt(eA.F, 4), fmt(eA.crit, 3), fmtP(eA.p), eA.p <= alpha ? 'H₀ red' : 'H₀ red edilemez'],
          [B, fmt(ssB, 4), dfB, fmt(eB.ms, 4), fmt(eB.F, 4), fmt(eB.crit, 3), fmtP(eB.p), eB.p <= alpha ? 'H₀ red' : 'H₀ red edilemez'],
          ...(eAB ? [[`${A} × ${B}`, fmt(ssAB, 4), dfAB, fmt(eAB.ms, 4), fmt(eAB.F, 4), fmt(eAB.crit, 3), fmtP(eAB.p), eAB.p <= alpha ? 'H₀ red' : 'H₀ red edilemez']] : []),
          ['Hata', fmt(ssE, 4), dfE, fmt(msE, 4), '', '', '', ''],
          ['Toplam', fmt(ssT, 4), N - 1, '', '', '', '', ''],
        ],
        rowClass: [focus === 'A' ? 'hl' : '', focus === 'B' ? 'hl' : '', ...(eAB ? [focus === 'AB' ? 'hl' : ''] : []), '', 'total'],
      },
    },
    {
      title: `Odak hipotez: ${focusTxt}`,
      tex: `${fName} = \\frac{KO}{KO_H} = \\frac{${tex(E.ms, 4)}}{${tex(msE, 4)}} = ${tex(E.F, 4)}, \\qquad p ${texP(E.p)} \\\\ ${fName} ${E.F >= E.crit ? '\\ge' : '<'} F_{${tex(alpha)};\\,${E.df},${dfE}} = ${tex(E.crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    },
    {
      title: 'Etkileşim grafiği',
      text: rep ? 'Çizgiler paralelse etkileşim yoktur; kesişen ya da açılan çizgiler etkileşime işaret eder.' : 'Tekrarsız tasarımda çizgilerin paralellikten sapması hata terimine yansır.',
      lines: { xLabels: bN, xTitle: B, series: aN.map((nm, i) => ({ label: nm, ys: cm[i] })) },
    },
  ];

  const sig = (e: { p: number } | null) => (e ? e.p <= alpha : false);
  const parts = [
    `${A}: ${sig(eA) ? 'anlamlı' : 'anlamlı değil'} (${pText(eA.p)})`,
    `${B}: ${sig(eB) ? 'anlamlı' : 'anlamlı değil'} (${pText(eB.p)})`,
    ...(eAB ? [`${A} × ${B}: ${sig(eAB) ? 'anlamlı' : 'anlamlı değil'} (${pText(eAB.p)})`] : []),
  ];
  const hiA = aN[am.indexOf(Math.max(...am))], hiB = bN[bm.indexOf(Math.max(...bm))];
  return {
    hypotheses: {
      verbal: `Odak: ${focusTxt}. ` + (focus === 'AB' ? `H₀: ${A} ile ${B} arasında etkileşim yoktur (bir faktörün etkisi diğerinin düzeyine bağlı değildir). H₁: Etkileşim vardır.` : `H₀: ${focus === 'A' ? A : B} düzeylerinin ${varName} ortalamaları eşittir. H₁: En az bir düzeyin ortalaması farklıdır.`),
      h0: focus === 'AB' ? 'H_0: (\\alpha\\beta)_{ij} = 0 \\;\\; \\forall\\, i, j' : focus === 'A' ? 'H_0: \\alpha_1 = \\dots = \\alpha_a = 0' : 'H_0: \\beta_1 = \\dots = \\beta_b = 0',
      h1: focus === 'AB' ? 'H_1: \\text{En az bir } (\\alpha\\beta)_{ij} \\neq 0' : focus === 'A' ? 'H_1: \\text{En az bir } \\alpha_i \\neq 0' : 'H_1: \\text{En az bir } \\beta_j \\neq 0',
    },
    testChoice: { name: rep ? 'İki yönlü ANOVA (etkileşimli, tekrarlı)' : 'İki yönlü ANOVA (tekrarsız, etkileşimsiz)', reason: `Sayısal ${varName}, iki faktör (${A}: ${a} düzey, ${B}: ${b} düzey) altında karşılaştırılıyor; ${rep ? `her hücrede ${r} gözlem olduğundan etkileşim de sınanabilir` : 'her hücrede tek gözlem olduğundan yalnızca ana etkiler sınanır'}.` },
    alphaAndN: { alpha, n: N, text: `α = ${fmt(alpha)}; a = ${a}, b = ${b}, r = ${r}, N = ${N}; hata sd = ${dfE}.` },
    samplingDist: { exact: true, text: 'Varsayımlar sağlanıyor ve ilgili H₀ doğruysa her F istatistiği, pay ve payda serbestlik dereceli F dağılımına uyar.', tex: `${fName} \\;\\sim\\; F_{${E.df},\\,${dfE}}` },
    rejection: { text: 'F testleri sağ kuyrukludur.', tex: `\\text{Ret bölgesi: } ${fName} \\ge F_{${tex(alpha)};\\,${E.df},${dfE}} = ${tex(E.crit, 3)}`, critical: `F_tablo = ${fmt(E.crit, 3)}` },
    steps,
    statistic: { name: focus === 'AB' ? 'F(A×B)' : `F(${focus})`, value: E.F, tex: `${fName} = ${tex(E.F, 3)}` },
    pValue: E.p,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, E.p, reject)} ${focusTxt} ${reject ? 'anlamlıdır' : 'anlamlı bulunmadı'}. Tüm etkiler: ${parts.join('; ')}. ${eAB && sig(eAB) ? 'Etkileşim anlamlı olduğu için sonuçlar hücre ortalamaları üzerinden yorumlanmalıdır.' : `En yüksek ortalamalar: ${A} için ${hiA}, ${B} için ${hiB}.`}`,
    effectSize: { name: 'kısmi η²', value: E.ss / (E.ss + ssE), text: `Kısmi η² = KT / (KT + KT_H) = ${fmt(E.ss / (E.ss + ssE), 3)}` },
    chart: { kind: 'continuous', dist: 'f', df: E.df, df2: dfE, observed: E.F, critical: E.crit, alternative: 'upper', xLabel: fName.replace(/[{}_]/g, '') },
    warnings,
    rCode: [
      `deger <- c(${cells.map((row) => row.map((c) => c.join(', ')).join(', ')).join(',\n           ')})`,
      `A <- factor(rep(c(${aN.map(rStr).join(', ')}), each = ${b * r}))   # ${A}`,
      `B <- factor(rep(rep(c(${bN.map(rStr).join(', ')}), each = ${r}), times = ${a}))   # ${B}`,
      `summary(aov(deger ~ ${rep ? 'A * B' : 'A + B'}))`,
      'interaction.plot(B, A, deger)',
    ].join('\n'),
  };
}
