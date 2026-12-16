import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { lchoose } from '../../core/distributions/binomial';
import { decisionHead, decisionTex, normalTest } from '../_shared/common';
import { L } from '../../i18n';

export interface SequenceInput {
  symbols?: string[];       // gözlenme sırasıyla iki tür sembol
  values?: number[];        // ya da sayısal veri + eşik
  cutoff?: 'median' | 'mean' | number;
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  note?: string;            // sayısal veriden dönüştürüldüyse açıklama
  rSetup?: string;          // R'da diziyi kuran satırlar
}

export function runsProb(r: number, n1: number, n2: number): number {
  const denom = lchoose(n1 + n2, n1);
  const C = (a: number, b: number) => (b < 0 || b > a ? -Infinity : lchoose(a, b));
  if (r % 2 === 0) {
    const k = r / 2;
    return 2 * Math.exp(C(n1 - 1, k - 1) + C(n2 - 1, k - 1) - denom);
  }
  const k = (r - 1) / 2;
  return Math.exp(C(n1 - 1, k - 1) + C(n2 - 1, k) - denom) + Math.exp(C(n1 - 1, k) + C(n2 - 1, k - 1) - denom);
}

export function compute(input: SequenceInput): Solution {
  const { alternative, alpha } = input;
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const conv = input.values ? toSymbols(input.values, input.cutoff ?? 'median') : null;
  const symbols = conv ? conv.symbols : (input.symbols ?? []);
  if (symbols.length < 2) throw new InputError(L('Dizi en az iki gözlem içermeli.', 'The sequence must contain at least two observations.'));
  const note = conv?.note ?? input.note;
  const rSetup = conv?.rSetup ?? input.rSetup;
  const kinds = [...new Set(symbols)];
  if (kinds.length !== 2) throw new InputError(L(`Dizide tam olarak iki farklı sembol olmalı (bulunan: ${kinds.length}).`, `The sequence must contain exactly two different symbols (found: ${kinds.length}).`));
  const [A, B] = kinds;
  const n1 = symbols.filter((s) => s === A).length, n2 = symbols.length - n1, n = n1 + n2;
  let r = 1;
  for (let i = 1; i < n; i++) if (symbols[i] !== symbols[i - 1]) r++;

  const exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n1 <= 20 && n2 <= 20;
  const mu = (2 * n1 * n2) / n + 1;
  const sigma2 = (2 * n1 * n2 * (2 * n1 * n2 - n)) / (n * n * (n - 1));
  const sigma = Math.sqrt(sigma2);
  const rMin = 2, rMax = n1 === n2 ? 2 * n1 : 2 * Math.min(n1, n2) + 1;
  const xs = Array.from({ length: rMax - rMin + 1 }, (_, i) => rMin + i);
  const ps = xs.map((v) => runsProb(v, n1, n2));
  const cdf = (v: number) => ps.reduce((s, p, i) => (xs[i] <= v ? s + p : s), 0);
  const sf = (v: number) => ps.reduce((s, p, i) => (xs[i] >= v ? s + p : s), 0);

  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec, statistic: Solution['statistic'];
  const methodSteps: Step[] = [];

  if (exact) {
    const q = alternative === 'two.sided' ? alpha / 2 : alpha;
    pValue = alternative === 'less' ? cdf(r) : alternative === 'greater' ? sf(r) : Math.min(1, 2 * Math.min(cdf(r), sf(r)));
    reject = pValue <= alpha + 1e-12;
    let rL: number | null = null, rU: number | null = null;
    for (const v of xs) if (cdf(v) <= q + 1e-12) rL = v;
    for (const v of [...xs].reverse()) if (sf(v) <= q + 1e-12) rU = v;
    const useL = alternative !== 'greater', useU = alternative !== 'less';
    const parts = [useL && rL !== null ? `r ≤ ${rL}` : '', useU && rU !== null ? `r ≥ ${rU}` : ''].filter(Boolean);
    critical = parts.length ? [useL && rL !== null ? L(`r_alt = ${rL}`, `r_low = ${rL}`) : '', useU && rU !== null ? L(`r_üst = ${rU}`, `r_high = ${rU}`) : ''].filter(Boolean).join(', ') : L('yok', 'none');
    rejectionText = parts.length
      ? L(`Kesin dağılımdan (Swed-Eisenhart tablosu) ${alternative === 'two.sided' ? 'α/2' : 'α'} kuyruk olasılığını aşmayan değerler: ${parts.join(' ya da ')} ise H₀ reddedilir.`, `From the exact distribution (Swed-Eisenhart table), values whose tail probability does not exceed ${alternative === 'two.sided' ? 'α/2' : 'α'}: reject H₀ if ${parts.join(' or ')}.`)
      : L('Bu n₁, n₂ ile ret bölgesi oluşmaz.', 'With these n₁, n₂ there is no rejection region.');
    rejectionTex = parts.length ? L(`\\text{Ret bölgesi: } ${parts.join(' \\;\\text{ya da}\\; ').replace(/≤/g, '\\le').replace(/≥/g, '\\ge')}`, `\\text{Rejection region: } ${parts.join(' \;\\text{or}\; ').replace(/≤/g, '\\le').replace(/≥/g, '\\ge')}`) : undefined;
    statistic = { name: 'r', value: r, tex: `r = ${r}` };
    methodSteps.push({
      title: L('Kesin p-değeri', 'Exact p-value'),
      tex: (alternative === 'less' ? `p = P(R \\le ${r})` : alternative === 'greater' ? `p = P(R \\ge ${r})` : `p = 2\\min\\{P(R \\le ${r}),\\, P(R \\ge ${r})\\}`) + ` ${texP(pValue)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    });
    chart = {
      kind: 'discrete', xs, ps, observed: r, xLabel: 'r', digits: 0,
      reject: xs.map((v) => (useL && rL !== null && v <= rL) || (useU && rU !== null && v >= rU)),
    };
  } else {
    const z = (r - mu) / sigma;
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = L('Standart normal tablodan kritik değer bulunur. Negatif z az dizi (kümelenme), pozitif z çok dizi demektir.', 'The critical value is found from the standard normal table. A negative z means few runs (clustering), a positive z many runs.');
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    methodSteps.push({
      title: L('z istatistiği', 'z statistic'),
      tex: `\\mu_r = \\frac{2 \\cdot ${n1} \\cdot ${n2}}{${n}} + 1 = ${tex(mu, 4)}, \\quad \\sigma_r = ${tex(sigma, 4)} \\\\ z = \\frac{${r} - ${tex(mu, 4)}}{${tex(sigma, 4)}} = ${tex(z, 4)}`,
    });
    methodSteps.push({ title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
  }

  // dizileri görsel olarak grupla
  const groupsTxt: string[] = [];
  let cur = symbols[0], len = 1;
  for (let i = 1; i <= n; i++) {
    if (i < n && symbols[i] === cur) { len++; continue; }
    groupsTxt.push(Array(len).fill(cur).join(' '));
    if (i < n) { cur = symbols[i]; len = 1; }
  }
  const steps: Step[] = [
    ...(note ? [{ title: L('Diziye dönüştürme', 'Conversion to a sequence'), text: note }] : []),
    {
      title: L('Dizilerin sayılması', 'Counting the runs'),
      text: L(`Diziler: ${groupsTxt.map((g) => `[${g}]`).join(' ')}`, `Runs: ${groupsTxt.map((g) => `[${g}]`).join(' ')}`),
      tex: `n_1 = \\#\\text{"${A}"} = ${n1}, \\quad n_2 = \\#\\text{"${B}"} = ${n2}, \\quad r = ${r} \\qquad (E(r) = ${tex(mu, 3)})`,
    },
    ...methodSteps,
  ];

  const dirTxt = r < mu ? L('beklenenden az dizi var (aynı semboller kümelenme eğiliminde)', 'there are fewer runs than expected (identical symbols tend to cluster)') : r > mu ? L('beklenenden fazla dizi var (semboller düzenli biçimde değişiyor)', 'there are more runs than expected (the symbols alternate regularly)') : L('dizi sayısı beklenene eşit', 'the number of runs equals the expected value');
  return {
    hypotheses: {
      verbal: { 'two.sided': L('H₀: Sıralama rastgeledir. H₁: Sıralama rastgele değildir.', 'H₀: The order is random. H₁: The order is not random.'), less: L('H₀: Sıralama rastgeledir. H₁: Beklenenden az dizi vardır (kümelenme/eğilim).', 'H₀: The order is random. H₁: There are fewer runs than expected (clustering/trend).'), greater: L('H₀: Sıralama rastgeledir. H₁: Beklenenden fazla dizi vardır (düzenli değişim).', 'H₀: The order is random. H₁: There are more runs than expected (regular alternation).') }[alternative],
      h0: L('H_0: \\text{Sıralama rastgele}', 'H_0: \\text{Order is random}'),
      h1: alternative === 'two.sided' ? L('H_1: \\text{Rastgele değil}', 'H_1: \\text{Not random}') : alternative === 'less' ? L('H_1: r \\text{ beklenenden küçük}', 'H_1: r \\text{ smaller than expected}') : L('H_1: r \\text{ beklenenden büyük}', 'H_1: r \\text{ larger than expected}'),
    },
    testChoice: { name: L('Diziler (runs) testi', 'Runs test'), reason: L('Tek bir örneklemin gözlenme sırasının rastgele olup olmadığı sınanıyor; gözlemler iki kategoriye ayrılıp ardışık dizi sayısı inceleniyor.', 'It is tested whether the order of observation in a single sample is random; the observations are split into two categories and the number of consecutive runs is examined.') },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n₁ = ${n1} ("${A}"), n₂ = ${n2} ("${B}"), n = ${n}.`, `α = ${fmt(alpha)}; n₁ = ${n1} ("${A}"), n₂ = ${n2} ("${B}"), n = ${n}.`) },
    samplingDist: exact
      ? { exact: true, text: L(`H₀ doğruysa ${n1} adet "${A}" ve ${n2} adet "${B}" sembolünün her dizilişi eşit olasılıklıdır; dizi sayısı r'nin kesin dağılımı bu dizilişlerden elde edilir.`, `If H₀ is true every arrangement of the ${n1} "${A}" and ${n2} "${B}" symbols is equally likely; the exact distribution of the number of runs r is obtained from these arrangements.`), tex: `r \\in \\{${rMin}, \\dots, ${rMax}\\}, \\qquad E(r) = ${tex(mu, 3)}` }
      : { exact: false, text: L('n₁ ve n₂ büyük olduğundan r yaklaşık normal dağılır.', 'Since n₁ and n₂ are large, r is approximately normal.'), tex: `r \\;\\dot\\sim\\; N(\\mu_r = ${tex(mu, 3)},\\; \\sigma_r^2 = ${tex(sigma2, 3)})` },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} Sıralamanın rastgele olmadığını söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Örnekte ${dirTxt}: r = ${r}, beklenen ${fmt(mu, 2)}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the order is not random. In the sample ${dirTxt}: r = ${r}, expected ${fmt(mu, 2)}.`),
    chart,
    warnings: [],
    rCode: [
      rSetup ?? L(`dizi <- c(${symbols.map((s) => `"${s}"`).join(', ')})`, `seq <- c(${symbols.map((s) => `"${s}"`).join(', ')})`),
      L(`x <- as.numeric(dizi == "${A}")`, `x <- as.numeric(seq == "${A}")`),
      L(`randtests::runs.test(x, threshold = 0.5, alternative = "${alternative === 'two.sided' ? 'two.sided' : alternative === 'less' ? 'left.sided' : 'right.sided'}")   # normal yaklaşım`, `randtests::runs.test(x, threshold = 0.5, alternative = "${alternative === 'two.sided' ? 'two.sided' : alternative === 'less' ? 'left.sided' : 'right.sided'}")   # normal approximation`),
    ].join('\n'),
  };
}

function toSymbols(values: number[], cutoff: 'median' | 'mean' | number) {
  if (values.length < 2) throw new InputError(L('Dizi en az iki gözlem içermeli.', 'The sequence must contain at least two observations.'));
  const sorted = [...values].sort((a, b) => a - b), m = sorted.length >> 1;
  const t = cutoff === 'median' ? (sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2)
    : cutoff === 'mean' ? values.reduce((a, b) => a + b, 0) / values.length : cutoff;
  const kept = values.filter((v) => v !== t);
  const dropped = values.length - kept.length;
  const symbols = kept.map((v) => (v > t ? '+' : '−'));
  const name = cutoff === 'median' ? 'medyan' : cutoff === 'mean' ? 'ortalama' : L('eşik', 'cut-off');
  return {
    symbols,
    note: L(`Eşik (${name}) = ${fmt(t, 4)}. Eşikten büyük değerler "+", küçük değerler "−" olarak kodlandı${dropped ? `; eşiğe eşit ${dropped} değer atıldı` : ''}. Dizi: ${symbols.join(' ')}`, `Cut-off (${name}) = ${fmt(t, 4)}. Values above the cut-off were coded "+", values below "−"${dropped ? `; ${dropped} values equal to the cut-off were dropped` : ''}. Sequence: ${symbols.join(' ')}`),
    rSetup: `x <- c(${values.join(', ')})\nesik <- ${cutoff === 'median' ? 'median(x)' : cutoff === 'mean' ? 'mean(x)' : t}\ndizi <- ifelse(x[x != esik] > esik, "+", "−")`,
  };
}
