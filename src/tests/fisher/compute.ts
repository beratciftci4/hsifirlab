import { InputError, type Solution, type Step } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { fisherSupport } from '../../core/distributions/hypergeometric';
import { type ContingencyInput, prepareTable, tableWithTotals, rTable } from '../_shared/contingency';
import { decisionHead, decisionTex } from '../_shared/common';
import { L } from '../../i18n';

export type FisherInput = ContingencyInput;

const REL = 1 + 1e-7; // R fisher.test ile aynı tolerans

export function compute(input: FisherInput): Solution {
  const P = prepareTable(input);
  if (P.r !== 2 || P.c !== 2) throw new InputError(L('Fisher kesin testi burada yalnızca 2 × 2 tablolar için hesaplanır. Daha büyük tablolar için ki-kare testini kullanın.', 'Fisher\'s exact test is computed here only for 2 × 2 tables. Use the chi-square test for larger tables.'));
  const { t, rowSum, colSum, n, rowNames, colNames, rowVar, colVar } = P;
  const alternative = input.alternative ?? 'two.sided';
  const { alpha } = input;
  const [[a, b], [c, d]] = t;
  const [R1, R2] = rowSum, [C1] = colSum;

  const { xs, ps } = fisherSupport(R1, R2, C1);
  const pOf = (x: number) => ps[xs.indexOf(x)];
  const pObs = pOf(a);

  // Bir tablo değeri x için p-değeri (ret bölgesini kurmak için de kullanılır)
  const pFor = (x: number) => {
    if (alternative === 'less') return ps.reduce((s, p, k) => (xs[k] <= x ? s + p : s), 0);
    if (alternative === 'greater') return ps.reduce((s, p, k) => (xs[k] >= x ? s + p : s), 0);
    const px = pOf(x);
    return Math.min(1, ps.reduce((s, p) => (p <= px * REL ? s + p : s), 0));
  };
  const included = xs.map((x) => {
    if (alternative === 'less') return x <= a;
    if (alternative === 'greater') return x >= a;
    return pOf(x) <= pObs * REL;
  });
  const pValue = Math.min(1, pFor(a));
  const reject = pValue <= alpha + 1e-12;
  const region = xs.filter((x) => pFor(x) <= alpha + 1e-12);
  const realSize = region.reduce((s, x) => s + pOf(x), 0);

  const ORhat = b * c === 0 ? (a * d === 0 ? NaN : Infinity) : (a * d) / (b * c);
  const p1 = a / R1, p2 = c / R2;

  const regionText = region.length
    ? `a ∈ {${region.join(', ')}}`
    : L('yok', 'none');

  const steps: Step[] = [
    { title: L('Gözlenen tablo ve marjinal toplamlar', 'Observed table and margins'), table: tableWithTotals(P, (i, j) => fmt(t[i][j])),
      text: L(`a = ${a}, b = ${b}, c = ${c}, d = ${d}. Marjinaller sabitken a değeri ${xs[0]} ile ${xs[xs.length - 1]} arasında değişebilir; a belirlenince tablonun geri kalanı da belirlenir.`, `a = ${a}, b = ${b}, c = ${c}, d = ${d}. With the margins fixed, a can range from ${xs[0]} to ${xs[xs.length - 1]}; once a is set, the rest of the table is determined.`) },
    {
      title: L('Gözlenen tablonun olasılığı', 'Probability of the observed table'),
      tex: `P(a = ${a}) = \\frac{\\binom{${R1}}{${a}}\\binom{${R2}}{${c}}}{\\binom{${n}}{${C1}}} = ${tex(pObs, 6)}`,
    },
    {
      title: L('Mümkün tüm tablolar', 'All possible tables'),
      text: alternative === 'two.sided'
        ? L(`Olasılığı gözlenen tablonunkinden (${fmt(pObs, 5)}) büyük olmayan tablolar p-değerine katılır (vurgulu satırlar).`, `Tables whose probability does not exceed that of the observed table (${fmt(pObs, 5)}) enter the p-value (highlighted rows).`)
        : L(`H₁ yönünde gözlenen kadar ya da daha uç tablolar (${alternative === 'greater' ? `a ≥ ${a}` : `a ≤ ${a}`}) p-değerine katılır (vurgulu satırlar).`, `Tables as extreme as or more extreme than the observed one in the direction of H₁ (${alternative === 'greater' ? `a ≥ ${a}` : `a ≤ ${a}`}) enter the p-value (highlighted rows).`),
      table: {
        headers: ['a', 'b', 'c', 'd', 'P(a)', L('p\'ye katılır', 'in p')],
        rows: xs.map((x, k) => [x, R1 - x, C1 - x, R2 - C1 + x, fmt(ps[k], 5), included[k] ? '✓' : '']),
        rowClass: xs.map((x, k) => (x === a ? 'hl' : included[k] ? 'g1' : undefined)),
      },
    },
    {
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: `p = \\sum P(x) = ${xs.filter((_, k) => included[k]).length <= 6 ? xs.map((_, k) => k).filter((k) => included[k]).map((k) => tex(ps[k], 5)).join(' + ') + ' = ' : ''}${tex(pValue, 5)} \\;\\Rightarrow\\; p ${pValue <= alpha ? '\\le' : '>'} \\alpha = ${tex(alpha)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    },
  ];

  const oddsText = Number.isFinite(ORhat) ? fmt(ORhat, 3) : Number.isNaN(ORhat) ? L('tanımsız', 'undefined') : '∞';
  const core = {
    'two.sided': L(`${rowVar} ile ${colVar} arasında ilişki olduğunu`, `there is an association between ${rowVar} and ${colVar}`),
    greater: L(`"${rowNames[0]}" satırında "${colNames[0]}" oranının "${rowNames[1]}" satırınkinden büyük olduğunu`, `the proportion of "${colNames[0]}" is larger in row "${rowNames[0]}" than in row "${rowNames[1]}"`),
    less: L(`"${rowNames[0]}" satırında "${colNames[0]}" oranının "${rowNames[1]}" satırınkinden küçük olduğunu`, `the proportion of "${colNames[0]}" is smaller in row "${rowNames[0]}" than in row "${rowNames[1]}"`),
  }[alternative];
  const interpretation = L(`${decisionHead(alpha, pValue, reject)} ${core.charAt(0).toUpperCase() + core.slice(1)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. "${colNames[0]}" oranları: ${rowNames[0]} %${fmt(100 * p1, 1)}, ${rowNames[1]} %${fmt(100 * p2, 1)}; örneklem odds oranı ${oddsText}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that ${core}. Proportions of "${colNames[0]}": ${rowNames[0]} ${fmt(100 * p1, 1)}%, ${rowNames[1]} ${fmt(100 * p2, 1)}%; sample odds ratio ${oddsText}.`);

  const rCode = [
    rTable(P),
    L(`fisher.test(tablo, alternative = "${alternative}")`, `fisher.test(table, alternative = "${alternative}")`),
    L('# Not: R\'ın odds oranı koşullu MLE\'dir; ad/bc\'den biraz farklıdır.', '# Note: R\'s odds ratio is the conditional MLE; it differs slightly from ad/bc.'),
  ].join('\n');

  const relTex = { 'two.sided': '\\neq', less: '<', greater: '>' }[alternative];
  return {
    hypotheses: {
      verbal: {
        'two.sided': L(`H₀: ${rowVar} ile ${colVar} bağımsızdır; "${colNames[0]}" oranı iki satırda eşittir. H₁: Değişkenler bağımlıdır; oranlar farklıdır.`, `H₀: ${rowVar} and ${colVar} are independent; the proportion of "${colNames[0]}" is equal in both rows. H₁: The variables are dependent; the proportions differ.`),
        greater: L(`H₀: "${colNames[0]}" oranı iki satırda eşittir. H₁: "${colNames[0]}" oranı ${rowNames[0]} satırında daha büyüktür.`, `H₀: The proportion of "${colNames[0]}" is equal in both rows. H₁: The proportion of "${colNames[0]}" is larger in row ${rowNames[0]}.`),
        less: L(`H₀: "${colNames[0]}" oranı iki satırda eşittir. H₁: "${colNames[0]}" oranı ${rowNames[0]} satırında daha küçüktür.`, `H₀: The proportion of "${colNames[0]}" is equal in both rows. H₁: The proportion of "${colNames[0]}" is smaller in row ${rowNames[0]}.`),
      }[alternative],
      h0: 'H_0: OR = 1 \\;\\; (p_1 = p_2)',
      h1: `H_1: OR ${relTex} 1 \\;\\; (p_1 ${relTex} p_2)`,
    },
    testChoice: {
      name: L('Fisher Kesin Testi', 'Fisher\'s Exact Test'),
      reason: L(`İki grup ve iki kategorili nominal bir değişken var (2 × 2 tablo). En küçük beklenen frekans ${fmt(Math.min(...[0, 1].flatMap((i) => [0, 1].map((j) => (rowSum[i] * colSum[j]) / n))), 2)}${n < 20 ? ` ve n = ${n} küçük` : ''}; ki-kare yaklaşımı yerine marjinaller sabitken kesin olasılık veren Fisher testi kullanıldı.`, `There are two groups and a two-category nominal variable (2 × 2 table). The smallest expected frequency is ${fmt(Math.min(...[0, 1].flatMap((i) => [0, 1].map((j) => (rowSum[i] * colSum[j]) / n))), 2)}${n < 20 ? ` and n = ${n} is small` : ''}; instead of the chi-square approximation, Fisher's test, which gives exact probabilities with fixed margins, was used.`),
    },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n}; R₁ = ${R1}, R₂ = ${R2}, C₁ = ${C1}, C₂ = ${colSum[1]}.`, `α = ${fmt(alpha)}; n = ${n}; R₁ = ${R1}, R₂ = ${R2}, C₁ = ${C1}, C₂ = ${colSum[1]}.`) },
    samplingDist: {
      exact: true,
      text: L(`H₀ doğruysa ve marjinal toplamlar sabitse a hücresi hipergeometrik dağılıma uyar: ${n} birimden ${C1} tanesi "${colNames[0]}" sütununa düşerken bunların kaçının ${rowNames[0]} satırından geldiği sayılır.`, `If H₀ is true and the margins are fixed, cell a follows a hypergeometric distribution: of the ${n} units, ${C1} fall in column "${colNames[0]}", and we count how many of them come from row ${rowNames[0]}.`),
      tex: L(`a \\sim \\text{Hipergeometrik}(n = ${n},\\; R_1 = ${R1},\\; C_1 = ${C1}), \\qquad a \\in \\{${xs[0]}, \\dots, ${xs[xs.length - 1]}\\}`, `a \\sim \\text{Hypergeometric}(n = ${n},\; R_1 = ${R1},\; C_1 = ${C1}), \\qquad a \\in \\{${xs[0]}, \\dots, ${xs[xs.length - 1]}\\}`),
    },
    rejection: {
      text: region.length
        ? L(`α = ${fmt(alpha)} düzeyinde p-değeri α'yı aşmayan a değerleri ret bölgesini oluşturur: ${regionText}. Kesikli dağılım nedeniyle gerçek anlamlılık düzeyi ${fmt(realSize, 4)}'tür.`, `At α = ${fmt(alpha)} the values of a whose p-value does not exceed α form the rejection region: ${regionText}. Because the distribution is discrete, the actual significance level is ${fmt(realSize, 4)}.`)
        : L(`Bu marjinallerle α = ${fmt(alpha)} düzeyinde ret bölgesi oluşmaz; H₀ hiçbir tabloyla reddedilemez.`, `With these margins there is no rejection region at α = ${fmt(alpha)}; no table can reject H₀.`),
      tex: region.length ? L(`\\text{Ret bölgesi: } a \\in \\{${region.join(', ')}\\}`, `\\text{Rejection region: } a \\in \\{${region.join(', ')}\\}`) : undefined,
      critical: regionText,
    },
    steps,
    statistic: { name: 'a', value: a, tex: `a = ${a}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'OR', value: ORhat, text: L(`Örneklem odds oranı ad / bc = ${oddsText}; oran farkı p₁ − p₂ = ${fmt(p1 - p2, 3)}`, `Sample odds ratio ad / bc = ${oddsText}; difference in proportions p₁ − p₂ = ${fmt(p1 - p2, 3)}`) },
    chart: { kind: 'discrete', xs, ps, reject: xs.map((x) => region.includes(x)), observed: a, xLabel: 'a', digits: 0 },
    warnings: [],
    rCode,
  };
}
