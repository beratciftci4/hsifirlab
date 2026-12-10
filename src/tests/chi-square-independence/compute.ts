import type { Solution, Step } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { type ContingencyInput, prepareTable, tableWithTotals, rTable } from '../_shared/contingency';
import { decisionHead, decisionTex, effectLabel } from '../_shared/common';

export type ChiSquareInput = ContingencyInput;

export function compute(input: ChiSquareInput): Solution {
  const P = prepareTable(input);
  const { t, r, c, rowSum, colSum, n, rowNames, colNames, rowVar, colVar } = P;
  const { alpha } = input;
  const design = input.design ?? 'independence';
  const is2x2 = r === 2 && c === 2;
  const yates = is2x2 && input.correct;

  const E = t.map((_, i) => colSum.map((cs) => (rowSum[i] * cs) / n));
  // R chisq.test ile aynı: YATES = min(0,5; |O − E|)
  const yc = yates ? Math.min(0.5, ...t.flatMap((row, i) => row.map((o, j) => Math.abs(o - E[i][j])))) : 0;
  const contrib = t.map((row, i) => row.map((o, j) => (Math.abs(o - E[i][j]) - yc) ** 2 / E[i][j]));
  const chi2 = contrib.flat().reduce((a, b) => a + b, 0);
  const df = (r - 1) * (c - 1);
  const pValue = pchisqUpper(chi2, df);
  const crit = qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;

  // Uyarılar
  const warnings: string[] = [];
  const cells = r * c;
  const small = E.flat().filter((e) => e < 5).length;
  const tiny = E.flat().filter((e) => e < 1).length;
  if (small / cells > 0.2 || tiny > 0) {
    warnings.push(
      `Beklenen frekansların ${small} tanesi (%${fmt((100 * small) / cells, 1)}) 5'ten küçük${tiny ? `, ${tiny} tanesi 1'den küçük` : ''}. χ² yaklaşımı güvenilir olmayabilir. ` +
      (is2x2 ? 'Fisher kesin testini kullanın.' : 'Anlamlı biçimde birleştirilebilecek kategorileri birleştirin.'),
    );
  }
  if (is2x2 && !yates) warnings.push('2 × 2 tabloda Yates düzeltmesi kapalı; ders kitapları ve R varsayılan olarak düzeltmeyi uygular.');

  // Etki büyüklüğü (düzeltmesiz χ² ile)
  const chi2Raw = t.flatMap((row, i) => row.map((o, j) => (o - E[i][j]) ** 2 / E[i][j])).reduce((a, b) => a + b, 0);
  const m = Math.min(r, c);
  const C = Math.sqrt(chi2Raw / (chi2Raw + n));
  const Cmax = Math.sqrt((m - 1) / m);
  const V = Math.sqrt(chi2Raw / (n * (m - 1)));

  const f = (x: number) => fmt(x, 3);
  const ex = { i: 0, j: 0 };
  const steps: Step[] = [
    { title: 'Gözlenen frekanslar (O)', table: tableWithTotals(P, (i, j) => fmt(t[i][j])) },
    {
      title: 'Beklenen frekanslar (E)',
      text: 'Her hücre için E = (satır toplamı × sütun toplamı) / n. Örnek:',
      tex: `E_{11} = \\frac{R_1 \\cdot C_1}{n} = \\frac{${rowSum[ex.i]} \\cdot ${colSum[ex.j]}}{${n}} = ${tex(E[0][0], 3)}`,
      table: tableWithTotals(P, (i, j) => f(E[i][j])),
    },
    {
      title: yates ? 'Hücre katkıları (|O − E| − 0,5)² / E' : 'Hücre katkıları (O − E)² / E',
      table: (() => {
        const td = tableWithTotals(P, (i, j) => fmt(contrib[i][j], 4), false);
        return td;
      })(),
      text: yates ? `Yates düzeltmesi: her |O − E| farkından ${fmt(yc)} çıkarılır.` : undefined,
    },
    {
      title: 'Test istatistiği',
      tex: `\\chi^2${yates ? '_Y' : ''} = \\sum \\frac{${yates ? '(|O - E| - 0{,}5)^2' : '(O - E)^2'}}{E} = ${contrib.flat().length <= 6 ? contrib.flat().map((v) => tex(v, 4)).join(' + ') + ' = ' : ''}${tex(chi2, 4)}`,
    },
    {
      title: 'p-değeri ve karşılaştırma',
      tex: `p = P(\\chi^2_{${df}} \\ge ${tex(chi2, 4)}) ${texP(pValue)} \\qquad \\chi^2 = ${tex(chi2, 3)} ${chi2 >= crit ? '\\ge' : '<'} \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    },
    {
      title: 'İlişkinin gücü',
      tex: `C = \\sqrt{\\frac{${tex(chi2Raw, 3)}}{${tex(chi2Raw, 3)} + ${n}}} = ${tex(C, 3)} \\quad (C_{\\max} = ${tex(Cmax, 3)}) \\qquad V = \\sqrt{\\frac{${tex(chi2Raw, 3)}}{${n} \\cdot ${m - 1}}} = ${tex(V, 3)}`,
      text: `Etki büyüklükleri düzeltmesiz χ² = ${fmt(chi2Raw, 3)} ile hesaplanır. C / C_max = ${fmt(C / Cmax, 3)}.`,
    },
  ];

  // En büyük katkı veren hücre (yorum için)
  let best = { i: 0, j: 0, v: -1 };
  contrib.forEach((row, i) => row.forEach((v, j) => { if (v > best.v) best = { i, j, v }; }));
  const dir = t[best.i][best.j] > E[best.i][best.j] ? 'beklenenden fazla' : 'beklenenden az';
  const core = design === 'independence'
    ? `${rowVar} ile ${colVar} arasında bir ilişki olduğunu (değişkenlerin bağımsız olmadığını)`
    : `grupların ${colVar} dağılımlarının farklı olduğunu`;
  let interpretation = `${decisionHead(alpha, pValue, reject)} ${core.charAt(0).toUpperCase() + core.slice(1)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`;
  if (reject)
    interpretation += ` En büyük katkı "${rowNames[best.i]} – ${colNames[best.j]}" hücresinden geliyor: gözlenen ${t[best.i][best.j]}, beklenen ${fmt(E[best.i][best.j], 2)} (${dir}). İlişkinin gücü Cramér V = ${fmt(V, 3)} (${effectLabel(V, m === 2 ? [0.1, 0.3, 0.5] : m === 3 ? [0.07, 0.21, 0.35] : [0.06, 0.17, 0.29])}).`;

  const rCode = [
    rTable(P),
    `chisq.test(tablo, correct = ${input.correct ? 'TRUE' : 'FALSE'})${is2x2 ? '' : '   # r × c tabloda düzeltme zaten uygulanmaz'}`,
    'chisq.test(tablo)$expected   # beklenen frekanslar',
  ].join('\n');

  const hyp = design === 'independence'
    ? {
        verbal: `H₀: ${rowVar} ile ${colVar} bağımsızdır. H₁: ${rowVar} ile ${colVar} bağımlıdır (aralarında ilişki vardır).`,
        h0: 'H_0: p_{ij} = p_{i\\cdot}\\, p_{\\cdot j}',
        h1: 'H_1: \\exists\\, i,j:\\; p_{ij} \\neq p_{i\\cdot}\\, p_{\\cdot j}',
      }
    : {
        verbal: `H₀: ${rowNames.join(', ')} gruplarının ${colVar} dağılımları aynıdır (homojendir). H₁: En az bir grubun dağılımı farklıdır.`,
        h0: `H_0: p_{1j} = p_{2j} ${r > 2 ? '= \\dots ' : ''}= p_{${r}j} \\;\\; \\forall j`,
        h1: 'H_1: \\text{en az bir } j \\text{ için eşitlik bozulur}',
      };

  return {
    hypotheses: hyp,
    testChoice: {
      name: `Ki-kare ${design === 'independence' ? 'bağımsızlık' : 'homojenlik'} testi${yates ? ' (Yates düzeltmeli)' : ''}`,
      reason: (design === 'independence'
        ? 'Tek bir örneklemde iki kategorik değişken birlikte gözlenmiş; değişkenlerin bağımsızlığı sınanıyor. '
        : `${r} bağımsız grubun kategorik bir değişkene göre dağılımları karşılaştırılıyor. `) +
        `Veri ${r} × ${c} kontenjans tablosunda frekans olarak verildiği için ki-kare testi uygundur.` +
        (is2x2 ? ' 2 × 2 tabloda χ² dağılımına uyumu iyileştirmek için Yates süreklilik düzeltmesi kullanılır.' : ''),
    },
    alphaAndN: {
      alpha, n,
      text: `α = ${fmt(alpha)}; n = ${n}; tablo ${r} × ${c}. Beklenen frekansların en küçüğü ${fmt(Math.min(...E.flat()), 2)}.`,
    },
    samplingDist: {
      exact: false,
      text: `H₀ doğruysa ve beklenen frekanslar yeterince büyükse test istatistiği yaklaşık olarak ki-kare dağılımına uyar.`,
      tex: `\\chi^2 \\;\\dot\\sim\\; \\chi^2_{sd}, \\qquad sd = (r - 1)(c - 1) = (${r} - 1)(${c} - 1) = ${df}`,
    },
    rejection: {
      text: 'Ki-kare testi sağ kuyrukludur: gözlenen ve beklenen frekanslar arasındaki fark büyüdükçe χ² büyür.',
      tex: `\\text{Ret bölgesi: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`,
      critical: `χ²_tablo = ${fmt(crit, 3)}`,
    },
    steps,
    statistic: { name: 'χ²', value: chi2, tex: `\\chi^2 = ${tex(chi2, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'V', value: V, text: `Cramér V = ${fmt(V, 3)}, kontenjans katsayısı C = ${fmt(C, 3)} (C_max = ${fmt(Cmax, 3)})` },
    chart: { kind: 'continuous', dist: 'chisq', df, observed: chi2, critical: crit, alternative: 'upper', xLabel: 'χ²' },
    warnings,
    rCode,
  };
}
