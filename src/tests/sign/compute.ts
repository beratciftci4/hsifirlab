import type { Solution, Step, ChartSpec } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pnorm, qnorm } from '../../core/distributions/normal';
import { dbinomAll, pbinom, binomCritical } from '../../core/distributions/binomial';
import { L } from '../../i18n';
import {
  type LocationInput, prepareDiffs, hypotheses, interpretation, baseColumns, rDiffLines,
} from '../_shared/location';

export type SignInput = LocationInput;
export const SMALL_SAMPLE_MAX = 25;

export function compute(input: SignInput): Solution {
  const { mode, alternative, alpha } = input;
  const { dAll, d, nZero, n } = prepareDiffs(input);

  const Splus = d.filter((v) => v > 0).length;
  const Sminus = d.filter((v) => v < 0).length;

  const warnings: string[] = [];
  let exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n <= SMALL_SAMPLE_MAX;
  if (exact && n > 1000) {
    exact = false;
    warnings.push(L('n çok büyük olduğu için normal yaklaşım kullanıldı.', 'n is very large, so the normal approximation was used.'));
  }
  if (nZero > 0) warnings.push(L(`${nZero} adet sıfır fark (eşitlik) atıldı; analiz n = ${n} ile yapıldı.`, `${nZero} zero differences (ties) were dropped; the analysis uses n = ${n}.`));

  // Kitaptaki test istatistiği: H1 doğruysa küçük çıkması beklenen sayım
  let k: number, kName: string;
  if (alternative === 'two.sided') { k = Math.min(Splus, Sminus); kName = Splus <= Sminus ? 'S^+' : 'S^-'; }
  else if (alternative === 'greater') { k = Sminus; kName = 'S^-'; }
  else { k = Splus; kName = 'S^+'; }

  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  const { verbal, h0, h1 } = hypotheses(input);

  let pValue: number, reject: boolean, criticalText: string, rejectionText: string;
  let rejectionTex: string | undefined;
  let chart: ChartSpec;
  let statTex: string, statName: string, statValue: number;
  const methodSteps: Step[] = [];

  if (exact) {
    const kc = binomCritical(n, 0.5, q);
    const tail = pbinom(k, n, 0.5);
    pValue = alternative === 'two.sided' ? Math.min(1, 2 * tail) : tail;
    reject = pValue <= alpha + 1e-12;
    statTex = `k = ${kName} = ${k}`; statName = 'k'; statValue = k;

    if (kc === null) {
      criticalText = 'yok';
      rejectionText = L(`n = ${n} için P(S ≤ 0) = (1/2)ⁿ = ${fmt(Math.pow(0.5, n), 5)} > ${alternative === 'two.sided' ? 'α/2' : 'α'} olduğundan bu α düzeyinde ret bölgesi oluşmaz; H₀ hiçbir veriyle reddedilemez. Daha büyük örneklem gerekir.`, `For n = ${n}, P(S ≤ 0) = (1/2)ⁿ = ${fmt(Math.pow(0.5, n), 5)} > ${alternative === 'two.sided' ? 'α/2' : 'α'}, so there is no rejection region at this α; H₀ cannot be rejected with any data. A larger sample is needed.`);
    } else {
      const real = pbinom(kc, n, 0.5) * (alternative === 'two.sided' ? 2 : 1);
      criticalText = L(`k_tablo = ${kc}`, `k_table = ${kc}`);
      rejectionText = L(`Binom tablosu kuralı: P(S ≤ k_tablo) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} koşulunu sağlayan en büyük değer k_tablo = ${kc}. k ≤ ${kc} ise H₀ reddedilir. Kesikli dağılım nedeniyle gerçek anlamlılık düzeyi ${fmt(real, 4)}'tür.`, `Binomial table rule: the largest value satisfying P(S ≤ k_table) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} is k_table = ${kc}. Reject H₀ if k ≤ ${kc}. Because the distribution is discrete, the actual significance level is ${fmt(real, 4)}.`);
      rejectionTex = L(`\\text{Ret bölgesi: } k \\le k_{\\text{tablo}} = ${kc} \\qquad (P(S \\le ${kc}) = ${tex(pbinom(kc, n, 0.5), 4)} \\le ${alternative === 'two.sided' ? '\\alpha/2' : '\\alpha'} = ${tex(q)})`, `\\text{Rejection region: } k \\le k_{\\text{table}} = ${kc} \\qquad (P(S \\le ${kc}) = ${tex(pbinom(kc, n, 0.5), 4)} \\le ${alternative === 'two.sided' ? '\\alpha/2' : '\\alpha'} = ${tex(q)})`);
    }

    // p-değerini binom terimleriyle göster (sınavdaki gibi)
    if (n <= 50) {
      const combos = Array.from({ length: k + 1 }, (_, i) => choose(n, i));
      const sum = combos.reduce((a, b) => a + b, 0);
      const den = fmt(Math.pow(2, n));
      const termTex = k <= 4
        ? Array.from({ length: k + 1 }, (_, i) => `\\binom{${n}}{${i}}`).join(' + ')
        : `\\sum_{i=0}^{${k}} \\binom{${n}}{i}`;
      const middle = k >= 1 && k <= 4 ? ` = \\frac{${combos.join(' + ')}}{${den}}` : '';
      methodSteps.push({
        title: L('Kesin (binom) olasılık', 'Exact (binomial) probability'),
        tex: `P(S \\le ${k}) = \\frac{${termTex}}{2^{${n}}}${middle} = \\frac{${sum}}{${den}} = ${tex(tail, 5)}`,
      });
    } else {
      methodSteps.push({
        title: L('Kesin (binom) olasılık', 'Exact (binomial) probability'),
        tex: `P(S \\le ${k}) = \\sum_{i=0}^{${k}} \\binom{${n}}{i} \\left(\\tfrac{1}{2}\\right)^{${n}} = ${tex(tail, 5)}`,
      });
    }
    methodSteps.push({
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: (alternative === 'two.sided' ? `p = 2 \\cdot ${tex(tail, 5)} ${texP(pValue)}` : `p = P(S \\le ${k}) ${texP(pValue)}`) +
        (kc === null
          ? L(` \\;\\Rightarrow\\; \\text{ret bölgesi yok, } H_0 \\text{ reddedilemez}`, ` \;\\Rightarrow\; \\text{no rejection region, } H_0 \\text{ not rejected}`)
          : L(` \\qquad k = ${k} ${k <= kc ? '\\le' : '>'} k_{\\text{tablo}} = ${kc} \\;\\Rightarrow\\; ${reject ? 'H_0 \\text{ reddedilir}' : 'H_0 \\text{ reddedilemez}'}`, ` \\qquad k = ${k} ${k <= kc ? '\\le' : '>'} k_{\\text{table}} = ${kc} \;\\Rightarrow\; ${reject ? '\\text{Reject } H_0' : '\\text{Fail to reject } H_0'}`)),
    });

    const xs = Array.from({ length: n + 1 }, (_, i) => i);
    chart = {
      kind: 'discrete', xs, ps: dbinomAll(n, 0.5), observed: Splus, xLabel: 'S⁺',
      reject: xs.map((s) => kc !== null && (alternative === 'two.sided' ? s <= kc || s >= n - kc : alternative === 'less' ? s <= kc : s >= n - kc)),
    };
  } else {
    const mu = n / 2, sigma = Math.sqrt(n) / 2;
    const diff = Splus - mu;
    // R prop.test ile aynı: düzeltme farkı sıfıra doğru çeker, en fazla 0,5
    const cc = input.correct ? Math.sign(diff) * Math.min(0.5, Math.abs(diff)) : 0;
    const z = (diff - cc) / sigma;
    pValue = alternative === 'two.sided' ? 2 * Math.min(pnorm(z), 1 - pnorm(z)) : alternative === 'greater' ? 1 - pnorm(z) : pnorm(z);
    pValue = Math.min(1, pValue);
    reject = pValue <= alpha + 1e-12;
    const zc = qnorm(1 - q);
    statTex = `z = ${tex(z)}`; statName = 'z'; statValue = z;
    criticalText = alternative === 'two.sided' ? `±z = ±${fmt(zc, 3)}` : alternative === 'greater' ? `z = ${fmt(zc, 3)}` : `z = −${fmt(zc, 3)}`;
    rejectionText = L('Binom dağılımına normal yaklaşım kullanılır; z ret bölgesine düşerse H₀ reddedilir.', 'The normal approximation to the binomial is used; H₀ is rejected if z falls in the rejection region.');
    rejectionTex = alternative === 'two.sided' ? `|z| \\ge z_{\\alpha/2} = ${tex(zc, 3)}` : alternative === 'greater' ? `z \\ge z_{\\alpha} = ${tex(zc, 3)}` : `z \\le -z_{\\alpha} = -${tex(zc, 3)}`;

    methodSteps.push({
      title: L('Beklenen değer ve standart sapma', 'Expected value and standard deviation'),
      tex: `\\mu = \\frac{n}{2} = ${tex(mu)} \\qquad \\sigma = \\frac{\\sqrt{n}}{2} = \\frac{\\sqrt{${n}}}{2} = ${tex(sigma)}`,
    });
    methodSteps.push({
      title: L('z istatistiği', 'z statistic'),
      tex: cc !== 0
        ? `z = \\frac{S^+ - \\mu ${cc > 0 ? '-' : '+'} ${tex(Math.abs(cc))}}{\\sigma} = \\frac{${Splus} - ${tex(mu)} ${cc > 0 ? '-' : '+'} ${tex(Math.abs(cc))}}{${tex(sigma)}} = ${tex(z)}`
        : `z = \\frac{S^+ - \\mu}{\\sigma} = \\frac{${Splus} - ${tex(mu)}}{${tex(sigma)}} = ${tex(z)}`,
      text: L('z, işareti H₁ yönünü gösterecek şekilde S⁺ üzerinden hesaplandı (R ile aynı). Kitaptaki (k + 0,5 − n/2)/(√n/2) formülü aynı |z|\'yi verir.', 'z was computed from S⁺ so that its sign shows the direction of H₁ (as in R). The textbook formula (k + 0.5 − n/2)/(√n/2) gives the same |z|.') +
        (cc !== 0 ? L(' Süreklilik düzeltmesi farkı n/2\'ye doğru çeker.', ' The continuity correction pulls the difference towards n/2.') : ''),
    });
    methodSteps.push({
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: (alternative === 'two.sided' ? `p = 2\\,P(Z \\ge |${tex(z)}|) ${texP(pValue)}` : alternative === 'greater' ? `p = P(Z \\ge ${tex(z)}) ${texP(pValue)}` : `p = P(Z \\le ${tex(z)}) ${texP(pValue)}`) +
        L(` \\;\\Rightarrow\\; ${reject ? 'H_0 \\text{ reddedilir}' : 'H_0 \\text{ reddedilemez}'}`, ` \;\\Rightarrow\; ${reject ? '\\text{Reject } H_0' : '\\text{Fail to reject } H_0'}`),
    });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: zc, alternative, xLabel: 'z' };
  }

  // İşaret tablosu
  const cols = baseColumns(input);
  const rows = dAll.map((_, i) => [...cols.row(i), fmt(d[i]), d[i] === 0 ? L('atıldı', 'dropped') : d[i] > 0 ? '+' : '−']);
  const rowClass = d.map((v) => (v === 0 ? 'muted' : v > 0 ? 'pos' : 'neg'));

  const steps: Step[] = [
    {
      title: L('Farklar ve işaretler', 'Differences and signs'),
      text: L('Her gözlem için farkın yalnızca işareti alınır; sıfır farklar atılır.', 'Only the sign of the difference is used for each observation; zero differences are dropped.'),
      table: { headers: [...cols.headers, L('İşaret', 'Sign')], rows, rowClass },
    },
    {
      title: L('İşaret sayıları', 'Sign counts'),
      tex: `S^+ = ${Splus}, \\qquad S^- = ${Sminus}, \\qquad n = S^+ + S^- = ${n}`,
    },
    {
      title: L('Test istatistiği', 'Test statistic'),
      tex: `k = ${alternative === 'two.sided' ? '\\min(S^+, S^-) = ' : ''}${kName} = ${k}`,
      text: alternative === 'two.sided'
        ? L('Çift yönlü testte küçük olan sayım kullanılır.', 'In a two-sided test the smaller count is used.')
        : alternative === 'greater'
          ? L('H₁: medyan büyük ise + işaretler baskın olur; bu durumda S⁻ küçük çıkar, test istatistiği S⁻\'dir.', 'If H₁ says the median is larger, + signs dominate; then S⁻ is small and the test statistic is S⁻.')
          : L('H₁: medyan küçük ise − işaretler baskın olur; bu durumda S⁺ küçük çıkar, test istatistiği S⁺\'dır.', 'If H₁ says the median is smaller, − signs dominate; then S⁺ is small and the test statistic is S⁺.'),
    },
    ...methodSteps,
  ];

  const g = Math.abs(Splus / n - 0.5);
  const gLabel = g < 0.05 ? L('önemsiz', 'negligible') : g < 0.15 ? L('küçük', 'small') : g < 0.25 ? L('orta', 'medium') : L('büyük', 'large');

  const rLines = rDiffLines(input);
  rLines.push(exact
    ? `binom.test(sum(d > 0), sum(d != 0), p = 0.5, alternative = "${alternative}")`
    : `prop.test(sum(d > 0), sum(d != 0), p = 0.5, alternative = "${alternative}", correct = ${input.correct ? 'TRUE' : 'FALSE'})`);
  rLines.push(exact ? L('# Not: R istatistik olarak S+ ("number of successes") raporlar.', '# Note: R reports S+ ("number of successes") as the statistic.') : L('# Not: prop.test ki-kare = z² raporlar.', '# Note: prop.test reports chi-square = z².'));

  return {
    hypotheses: { verbal, h0, h1 },
    testChoice: {
      name: L('İşaret Testi', 'Sign Test'),
      reason: (mode === 'one'
        ? L('Tek örneklemde medyan bir değere karşı sınanıyor. ', 'The median of one sample is tested against a value. ')
        : L('Aynı birimlerden alınan eşleştirilmiş iki ölçüm var (bağımlı örneklem). ', 'There are two paired measurements on the same units (dependent samples). ')) +
        L('Veri en az sıralayıcı ölçekte ve normallik ya da simetri varsayılamadığı için yalnızca farkların işaretini kullanan işaret testi seçildi. Varsayımı en az olan konum testidir; dağılım simetrikse Wilcoxon testi daha güçlüdür.', 'The data are at least ordinal and neither normality nor symmetry can be assumed, so the sign test, which uses only the signs of the differences, was chosen. It is the location test with the fewest assumptions; if the distribution is symmetric the Wilcoxon test is more powerful.'),
    },
    alphaAndN: {
      alpha, n,
      text: L(`α = ${fmt(alpha)}; gözlem sayısı ${dAll.length}${nZero ? `, sıfır fark ${nZero}` : ''} ⇒ n = ${n}. Bu bir ${n <= SMALL_SAMPLE_MAX ? `küçük örneklem (n ≤ ${SMALL_SAMPLE_MAX})` : `büyük örneklem (n > ${SMALL_SAMPLE_MAX})`}.`, `α = ${fmt(alpha)}; ${dAll.length} observations${nZero ? `, ${nZero} zero differences` : ''} ⇒ n = ${n}. This is a ${n <= SMALL_SAMPLE_MAX ? `small sample (n ≤ ${SMALL_SAMPLE_MAX})` : `large sample (n > ${SMALL_SAMPLE_MAX})`}.`),
    },
    samplingDist: exact
      ? {
          exact: true,
          text: L(`H₀ doğruysa her farkın + olma olasılığı 1/2'dir. Bu yüzden + işaret sayısı S⁺ (ve S⁻) binom dağılımına uyar. Ders kitabındaki binom tablosu (p = 0,5) bu dağılımdır.`, `If H₀ is true each difference is + with probability 1/2. So the number of + signs S⁺ (and S⁻) is binomial. The binomial table in the textbook (p = 0.5) is this distribution.`),
          tex: L(`S^+ \\sim \\text{Binom}(n = ${n},\\; p = 0{,}5), \\qquad E(S^+) = ${tex(n / 2)}`, `S^+ \\sim \\text{Binom}(n = ${n},\; p = 0.5), \\qquad E(S^+) = ${tex(n / 2)}`),
        }
      : {
          exact: false,
          text: L('n büyük olduğundan (ya da normal yaklaşım seçildiğinden) binom dağılımı normal dağılımla yaklaşık olarak ifade edilir.', 'Since n is large (or the normal approximation was chosen), the binomial distribution is approximated by the normal distribution.'),
          tex: `S^+ \\;\\dot\\sim\\; N\\!\\left(\\mu = \\tfrac{n}{2} = ${tex(n / 2)},\\; \\sigma^2 = \\tfrac{n}{4} = ${tex(n / 4)}\\right) \\quad\\Rightarrow\\quad z \\sim N(0,1)`,
        },
    rejection: { text: rejectionText, tex: rejectionTex, critical: criticalText },
    steps,
    statistic: { name: statName, value: statValue, tex: statTex },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: interpretation(input, pValue, reject, Splus > Sminus),
    effectSize: { name: 'g', value: g, text: L(`Cohen g = |S⁺/n − 0,5| = ${fmt(g, 3)} (${gLabel} etki; ölçüt 0,05 / 0,15 / 0,25)`, `Cohen's g = |S⁺/n − 0.5| = ${fmt(g, 3)} (${gLabel} effect; thresholds 0.05 / 0.15 / 0.25)`) },
    chart,
    warnings,
    rCode: rLines.join('\n'),
  };
}

/** Tam sayı kombinasyon (n ≤ 50'de çift duyarlıkta kesin) */
function choose(n: number, k: number): number {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}
