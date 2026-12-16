import type { Solution, Step } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { type ContingencyInput, prepareTable, tableWithTotals, rTable } from '../_shared/contingency';
import { decisionHead, decisionTex, effectLabel } from '../_shared/common';
import { L } from '../../i18n';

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
      L(`Beklenen frekansların ${small} tanesi (%${fmt((100 * small) / cells, 1)}) 5'ten küçük${tiny ? `, ${tiny} tanesi 1'den küçük` : ''}. χ² yaklaşımı güvenilir olmayabilir. `, `${small} of the expected frequencies (${fmt((100 * small) / cells, 1)}%) are below 5${tiny ? `, ${tiny} below 1` : ''}. The χ² approximation may not be reliable. `) +
      (is2x2 ? L('Fisher kesin testini kullanın.', 'Use Fisher\'s exact test.') : L('Anlamlı biçimde birleştirilebilecek kategorileri birleştirin.', 'Merge categories that can be meaningfully combined.')),
    );
  }
  if (is2x2 && !yates) warnings.push(L('2 × 2 tabloda Yates düzeltmesi kapalı; ders kitapları ve R varsayılan olarak düzeltmeyi uygular.', 'The Yates correction is off for a 2 × 2 table; textbooks and R apply it by default.'));

  // Etki büyüklüğü (düzeltmesiz χ² ile)
  const chi2Raw = t.flatMap((row, i) => row.map((o, j) => (o - E[i][j]) ** 2 / E[i][j])).reduce((a, b) => a + b, 0);
  const m = Math.min(r, c);
  const C = Math.sqrt(chi2Raw / (chi2Raw + n));
  const Cmax = Math.sqrt((m - 1) / m);
  const V = Math.sqrt(chi2Raw / (n * (m - 1)));

  const f = (x: number) => fmt(x, 3);
  const ex = { i: 0, j: 0 };
  const steps: Step[] = [
    { title: L('Gözlenen frekanslar (O)', 'Observed frequencies (O)'), table: tableWithTotals(P, (i, j) => fmt(t[i][j])) },
    {
      title: L('Beklenen frekanslar (E)', 'Expected frequencies (E)'),
      text: L('Her hücre için E = (satır toplamı × sütun toplamı) / n. Örnek:', 'For each cell E = (row total × column total) / n. Example:'),
      tex: `E_{11} = \\frac{R_1 \\cdot C_1}{n} = \\frac{${rowSum[ex.i]} \\cdot ${colSum[ex.j]}}{${n}} = ${tex(E[0][0], 3)}`,
      table: tableWithTotals(P, (i, j) => f(E[i][j])),
    },
    {
      title: yates ? L('Hücre katkıları (|O − E| − 0,5)² / E', 'Cell contributions (|O − E| − 0.5)² / E') : L('Hücre katkıları (O − E)² / E', 'Cell contributions (O − E)² / E'),
      table: (() => {
        const td = tableWithTotals(P, (i, j) => fmt(contrib[i][j], 4), false);
        return td;
      })(),
      text: yates ? L(`Yates düzeltmesi: her |O − E| farkından ${fmt(yc)} çıkarılır.`, `Yates correction: ${fmt(yc)} is subtracted from each |O − E|.`) : undefined,
    },
    {
      title: L('Test istatistiği', 'Test statistic'),
      tex: `\\chi^2${yates ? '_Y' : ''} = \\sum \\frac{${yates ? L('(|O - E| - 0{,}5)^2', '(|O - E| - 0.5)^2') : '(O - E)^2'}}{E} = ${contrib.flat().length <= 6 ? contrib.flat().map((v) => tex(v, 4)).join(' + ') + ' = ' : ''}${tex(chi2, 4)}`,
    },
    {
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: `p = P(\\chi^2_{${df}} \\ge ${tex(chi2, 4)}) ${texP(pValue)} \\qquad \\chi^2 = ${tex(chi2, 3)} ${chi2 >= crit ? '\\ge' : '<'} \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    },
    {
      title: L('İlişkinin gücü', 'Strength of association'),
      tex: `C = \\sqrt{\\frac{${tex(chi2Raw, 3)}}{${tex(chi2Raw, 3)} + ${n}}} = ${tex(C, 3)} \\quad (C_{\\max} = ${tex(Cmax, 3)}) \\qquad V = \\sqrt{\\frac{${tex(chi2Raw, 3)}}{${n} \\cdot ${m - 1}}} = ${tex(V, 3)}`,
      text: L(`Etki büyüklükleri düzeltmesiz χ² = ${fmt(chi2Raw, 3)} ile hesaplanır. C / C_max = ${fmt(C / Cmax, 3)}.`, `Effect sizes are computed from the uncorrected χ² = ${fmt(chi2Raw, 3)}. C / C_max = ${fmt(C / Cmax, 3)}.`),
    },
  ];

  // En büyük katkı veren hücre (yorum için)
  let best = { i: 0, j: 0, v: -1 };
  contrib.forEach((row, i) => row.forEach((v, j) => { if (v > best.v) best = { i, j, v }; }));
  const dir = t[best.i][best.j] > E[best.i][best.j] ? L('beklenenden fazla', 'more than expected') : L('beklenenden az', 'fewer than expected');
  const core = design === 'independence'
    ? L(`${rowVar} ile ${colVar} arasında bir ilişki olduğunu (değişkenlerin bağımsız olmadığını)`, `there is an association between ${rowVar} and ${colVar} (the variables are not independent)`)
    : L(`grupların ${colVar} dağılımlarının farklı olduğunu`, `the groups' distributions of ${colVar} differ`);
  let interpretation = L(`${decisionHead(alpha, pValue, reject)} ${core.charAt(0).toUpperCase() + core.slice(1)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that ${core}.`);
  if (reject)
    interpretation += L(` En büyük katkı "${rowNames[best.i]} – ${colNames[best.j]}" hücresinden geliyor: gözlenen ${t[best.i][best.j]}, beklenen ${fmt(E[best.i][best.j], 2)} (${dir}). İlişkinin gücü Cramér V = ${fmt(V, 3)} (${effectLabel(V, m === 2 ? [0.1, 0.3, 0.5] : m === 3 ? [0.07, 0.21, 0.35] : [0.06, 0.17, 0.29])}).`, ` The largest contribution comes from cell "${rowNames[best.i]} – ${colNames[best.j]}": observed ${t[best.i][best.j]}, expected ${fmt(E[best.i][best.j], 2)} (${dir}). Strength of association Cramér's V = ${fmt(V, 3)} (${effectLabel(V, m === 2 ? [0.1, 0.3, 0.5] : m === 3 ? [0.07, 0.21, 0.35] : [0.06, 0.17, 0.29])}).`);

  const rCode = [
    rTable(P),
    L(`chisq.test(tablo, correct = ${input.correct ? 'TRUE' : 'FALSE'})${is2x2 ? '' : '   # r × c tabloda düzeltme zaten uygulanmaz'}`, `chisq.test(table, correct = ${input.correct ? 'TRUE' : 'FALSE'})${is2x2 ? '' : '   # no correction is applied to r × c tables anyway'}`),
    L('chisq.test(tablo)$expected   # beklenen frekanslar', 'chisq.test(table)$expected   # expected frequencies'),
  ].join('\n');

  const hyp = design === 'independence'
    ? {
        verbal: L(`H₀: ${rowVar} ile ${colVar} bağımsızdır. H₁: ${rowVar} ile ${colVar} bağımlıdır (aralarında ilişki vardır).`, `H₀: ${rowVar} and ${colVar} are independent. H₁: ${rowVar} and ${colVar} are dependent (associated).`),
        h0: 'H_0: p_{ij} = p_{i\\cdot}\\, p_{\\cdot j}',
        h1: 'H_1: \\exists\\, i,j:\\; p_{ij} \\neq p_{i\\cdot}\\, p_{\\cdot j}',
      }
    : {
        verbal: L(`H₀: ${rowNames.join(', ')} gruplarının ${colVar} dağılımları aynıdır (homojendir). H₁: En az bir grubun dağılımı farklıdır.`, `H₀: The groups ${rowNames.join(', ')} have the same distribution of ${colVar} (homogeneous). H₁: At least one group's distribution differs.`),
        h0: `H_0: p_{1j} = p_{2j} ${r > 2 ? '= \\dots ' : ''}= p_{${r}j} \\;\\; \\forall j`,
        h1: L('H_1: \\text{en az bir } j \\text{ için eşitlik bozulur}', 'H_1: \\text{equality fails for at least one } j'),
      };

  return {
    hypotheses: hyp,
    testChoice: {
      name: L(`Ki-kare ${design === 'independence' ? 'bağımsızlık' : 'homojenlik'} testi${yates ? ' (Yates düzeltmeli)' : ''}`, `Chi-square test of ${design === 'independence' ? 'independence' : 'homogeneity'}${yates ? ' (Yates-corrected)' : ''}`),
      reason: (design === 'independence'
        ? L('Tek bir örneklemde iki kategorik değişken birlikte gözlenmiş; değişkenlerin bağımsızlığı sınanıyor. ', 'Two categorical variables were observed together in one sample; their independence is tested. ')
        : L(`${r} bağımsız grubun kategorik bir değişkene göre dağılımları karşılaştırılıyor. `, `The distributions of ${r} independent groups over a categorical variable are compared. `)) +
        L(`Veri ${r} × ${c} kontenjans tablosunda frekans olarak verildiği için ki-kare testi uygundur.`, `Since the data are frequencies in an ${r} × ${c} contingency table, the chi-square test is appropriate.`) +
        (is2x2 ? L(' 2 × 2 tabloda χ² dağılımına uyumu iyileştirmek için Yates süreklilik düzeltmesi kullanılır.', ' For a 2 × 2 table the Yates continuity correction is used to improve the fit to the χ² distribution.') : ''),
    },
    alphaAndN: {
      alpha, n,
      text: L(`α = ${fmt(alpha)}; n = ${n}; tablo ${r} × ${c}. Beklenen frekansların en küçüğü ${fmt(Math.min(...E.flat()), 2)}.`, `α = ${fmt(alpha)}; n = ${n}; ${r} × ${c} table. The smallest expected frequency is ${fmt(Math.min(...E.flat()), 2)}.`),
    },
    samplingDist: {
      exact: false,
      text: L(`H₀ doğruysa ve beklenen frekanslar yeterince büyükse test istatistiği yaklaşık olarak ki-kare dağılımına uyar.`, `If H₀ is true and the expected frequencies are large enough, the test statistic approximately follows a chi-square distribution.`),
      tex: `\\chi^2 \\;\\dot\\sim\\; \\chi^2_{sd}, \\qquad sd = (r - 1)(c - 1) = (${r} - 1)(${c} - 1) = ${df}`,
    },
    rejection: {
      text: L('Ki-kare testi sağ kuyrukludur: gözlenen ve beklenen frekanslar arasındaki fark büyüdükçe χ² büyür.', 'The chi-square test is right-tailed: χ² grows as the difference between observed and expected frequencies grows.'),
      tex: L(`\\text{Ret bölgesi: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, `\\text{Rejection region: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`),
      critical: L(`χ²_tablo = ${fmt(crit, 3)}`, `χ²_table = ${fmt(crit, 3)}`),
    },
    steps,
    statistic: { name: 'χ²', value: chi2, tex: `\\chi^2 = ${tex(chi2, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'V', value: V, text: L(`Cramér V = ${fmt(V, 3)}, kontenjans katsayısı C = ${fmt(C, 3)} (C_max = ${fmt(Cmax, 3)})`, `Cramér's V = ${fmt(V, 3)}, contingency coefficient C = ${fmt(C, 3)} (C_max = ${fmt(Cmax, 3)})`) },
    chart: { kind: 'continuous', dist: 'chisq', df, observed: chi2, critical: crit, alternative: 'upper', xLabel: 'χ²' },
    warnings,
    rCode,
  };
}
