import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { lchoose } from '../../core/distributions/binomial';
import { decisionHead, decisionTex, normalTest } from '../_shared/common';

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
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const conv = input.values ? toSymbols(input.values, input.cutoff ?? 'median') : null;
  const symbols = conv ? conv.symbols : (input.symbols ?? []);
  if (symbols.length < 2) throw new InputError('Dizi en az iki gözlem içermeli.');
  const note = conv?.note ?? input.note;
  const rSetup = conv?.rSetup ?? input.rSetup;
  const kinds = [...new Set(symbols)];
  if (kinds.length !== 2) throw new InputError(`Dizide tam olarak iki farklı sembol olmalı (bulunan: ${kinds.length}).`);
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
    critical = parts.length ? [useL && rL !== null ? `r_alt = ${rL}` : '', useU && rU !== null ? `r_üst = ${rU}` : ''].filter(Boolean).join(', ') : 'yok';
    rejectionText = parts.length
      ? `Kesin dağılımdan (Swed-Eisenhart tablosu) ${alternative === 'two.sided' ? 'α/2' : 'α'} kuyruk olasılığını aşmayan değerler: ${parts.join(' ya da ')} ise H₀ reddedilir.`
      : 'Bu n₁, n₂ ile ret bölgesi oluşmaz.';
    rejectionTex = parts.length ? `\\text{Ret bölgesi: } ${parts.join(' \\;\\text{ya da}\\; ').replace(/≤/g, '\\le').replace(/≥/g, '\\ge')}` : undefined;
    statistic = { name: 'r', value: r, tex: `r = ${r}` };
    methodSteps.push({
      title: 'Kesin p-değeri',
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
    rejectionText = 'Standart normal tablodan kritik değer bulunur. Negatif z az dizi (kümelenme), pozitif z çok dizi demektir.';
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    methodSteps.push({
      title: 'z istatistiği',
      tex: `\\mu_r = \\frac{2 \\cdot ${n1} \\cdot ${n2}}{${n}} + 1 = ${tex(mu, 4)}, \\quad \\sigma_r = ${tex(sigma, 4)} \\\\ z = \\frac{${r} - ${tex(mu, 4)}}{${tex(sigma, 4)}} = ${tex(z, 4)}`,
    });
    methodSteps.push({ title: 'p-değeri ve karşılaştırma', tex: nt.pTex });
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
    ...(note ? [{ title: 'Diziye dönüştürme', text: note }] : []),
    {
      title: 'Dizilerin sayılması',
      text: `Diziler: ${groupsTxt.map((g) => `[${g}]`).join(' ')}`,
      tex: `n_1 = \\#\\text{"${A}"} = ${n1}, \\quad n_2 = \\#\\text{"${B}"} = ${n2}, \\quad r = ${r} \\qquad (E(r) = ${tex(mu, 3)})`,
    },
    ...methodSteps,
  ];

  const dirTxt = r < mu ? 'beklenenden az dizi var (aynı semboller kümelenme eğiliminde)' : r > mu ? 'beklenenden fazla dizi var (semboller düzenli biçimde değişiyor)' : 'dizi sayısı beklenene eşit';
  return {
    hypotheses: {
      verbal: { 'two.sided': 'H₀: Sıralama rastgeledir. H₁: Sıralama rastgele değildir.', less: 'H₀: Sıralama rastgeledir. H₁: Beklenenden az dizi vardır (kümelenme/eğilim).', greater: 'H₀: Sıralama rastgeledir. H₁: Beklenenden fazla dizi vardır (düzenli değişim).' }[alternative],
      h0: 'H_0: \\text{Sıralama rastgele}',
      h1: alternative === 'two.sided' ? 'H_1: \\text{Rastgele değil}' : alternative === 'less' ? 'H_1: r \\text{ beklenenden küçük}' : 'H_1: r \\text{ beklenenden büyük}',
    },
    testChoice: { name: 'Diziler (runs) testi', reason: 'Tek bir örneklemin gözlenme sırasının rastgele olup olmadığı sınanıyor; gözlemler iki kategoriye ayrılıp ardışık dizi sayısı inceleniyor.' },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n₁ = ${n1} ("${A}"), n₂ = ${n2} ("${B}"), n = ${n}.` },
    samplingDist: exact
      ? { exact: true, text: `H₀ doğruysa ${n1} adet "${A}" ve ${n2} adet "${B}" sembolünün her dizilişi eşit olasılıklıdır; dizi sayısı r'nin kesin dağılımı bu dizilişlerden elde edilir.`, tex: `r \\in \\{${rMin}, \\dots, ${rMax}\\}, \\qquad E(r) = ${tex(mu, 3)}` }
      : { exact: false, text: 'n₁ ve n₂ büyük olduğundan r yaklaşık normal dağılır.', tex: `r \\;\\dot\\sim\\; N(\\mu_r = ${tex(mu, 3)},\\; \\sigma_r^2 = ${tex(sigma2, 3)})` },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} Sıralamanın rastgele olmadığını söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Örnekte ${dirTxt}: r = ${r}, beklenen ${fmt(mu, 2)}.`,
    chart,
    warnings: [],
    rCode: [
      rSetup ?? `dizi <- c(${symbols.map((s) => `"${s}"`).join(', ')})`,
      `x <- as.numeric(dizi == "${A}")`,
      `randtests::runs.test(x, threshold = 0.5, alternative = "${alternative === 'two.sided' ? 'two.sided' : alternative === 'less' ? 'left.sided' : 'right.sided'}")   # normal yaklaşım`,
    ].join('\n'),
  };
}

function toSymbols(values: number[], cutoff: 'median' | 'mean' | number) {
  if (values.length < 2) throw new InputError('Dizi en az iki gözlem içermeli.');
  const sorted = [...values].sort((a, b) => a - b), m = sorted.length >> 1;
  const t = cutoff === 'median' ? (sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2)
    : cutoff === 'mean' ? values.reduce((a, b) => a + b, 0) / values.length : cutoff;
  const kept = values.filter((v) => v !== t);
  const dropped = values.length - kept.length;
  const symbols = kept.map((v) => (v > t ? '+' : '−'));
  const name = cutoff === 'median' ? 'medyan' : cutoff === 'mean' ? 'ortalama' : 'eşik';
  return {
    symbols,
    note: `Eşik (${name}) = ${fmt(t, 4)}. Eşikten büyük değerler "+", küçük değerler "−" olarak kodlandı${dropped ? `; eşiğe eşit ${dropped} değer atıldı` : ''}. Dizi: ${symbols.join(' ')}`,
    rSetup: `x <- c(${values.join(', ')})\nesik <- ${cutoff === 'median' ? 'median(x)' : cutoff === 'mean' ? 'mean(x)' : t}\ndizi <- ifelse(x[x != esik] > esik, "+", "−")`,
  };
}
