import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { pt, qt } from '../../core/distributions/continuous';
import { spearmanDist, pspearmanLower, pspearmanUpper, SPEARMAN_EXACT_MAX } from '../../core/distributions/spearmanExact';
import { ALT_TEX, decisionHead, decisionTex, normalTest, rVec } from '../_shared/common';
import { L } from '../../i18n';

export interface BivariateInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 't' | 'z';
  labels?: { x?: string; y?: string };
}

function pearson(a: number[], b: number[]) {
  const n = a.length;
  const ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n;
  let sab = 0, saa = 0, sbb = 0;
  for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
  return sab / Math.sqrt(saa * sbb);
}

export function compute(input: BivariateInput): Solution {
  const { x, y, alternative, alpha } = input;
  const xName = input.labels?.x?.trim() || 'X';
  const yName = input.labels?.y?.trim() || 'Y';
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (x.length !== y.length) throw new InputError(L(`İki değişkenin gözlem sayısı aynı olmalı (${xName}: ${x.length}, ${yName}: ${y.length}).`, `Both variables must have the same number of observations (${xName}: ${x.length}, ${yName}: ${y.length}).`));
  const n = x.length;
  if (n < 3) throw new InputError(L('En az 3 gözlem çifti gerekir.', 'At least 3 observation pairs are needed.'));

  const rx = rankAverage(x), ry = rankAverage(y);
  const tx = tieGroups(x), ty = tieGroups(y);
  const hasTies = tx.length > 0 || ty.length > 0;
  const d = rx.map((r, i) => r - ry[i]);
  const S = d.reduce((s, v) => s + v * v, 0);
  if (new Set(x).size === 1 || new Set(y).size === 1) throw new InputError(L('Değişkenlerden biri sabit; korelasyon hesaplanamaz.', 'One of the variables is constant; the correlation cannot be computed.'));
  const rs = pearson(rx, ry);
  const rsFormula = 1 - (6 * S) / (n * (n * n - 1));

  const warnings: string[] = [];
  let method = input.method;
  if (method === 'auto') method = n <= SPEARMAN_EXACT_MAX && !hasTies ? 'exact' : 't';
  if (method === 'exact' && n > SPEARMAN_EXACT_MAX) {
    method = 't';
    warnings.push(L(`Kesin dağılım n ≤ ${SPEARMAN_EXACT_MAX} için hesaplanır; t yaklaşımı kullanıldı.`, `The exact distribution is computed for n ≤ ${SPEARMAN_EXACT_MAX}; the t approximation was used.`));
  }
  if (method === 'exact' && hasTies) warnings.push(L('Eşit değerler var; kesin dağılım eşitlik olmadığı varsayımıyla kullanıldı (yaklaşık). R bu durumda t yaklaşımına geçer.', 'There are ties; the exact distribution was used assuming no ties (approximate). R switches to the t approximation in this case.'));
  if (hasTies) warnings.push(L(`Eşit değerler var; rₛ sıraların Pearson korelasyonu olarak hesaplandı (= ${fmt(rs, 4)}). 1 − 6Σd²/(n(n² − 1)) formülü ${fmt(rsFormula, 4)} verir.`, `There are ties; rₛ was computed as the Pearson correlation of the ranks (= ${fmt(rs, 4)}). The formula 1 − 6Σd²/(n(n² − 1)) gives ${fmt(rsFormula, 4)}.`));

  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  const N3 = n ** 3 - n;
  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec;
  let statistic: Solution['statistic'];
  const methodSteps: Step[] = [];
  let samplingText: string, samplingTex: string;

  if (method === 'exact') {
    const Suse = Math.round(S * 1e6) / 1e6;
    const lower = pspearmanLower(Suse, n), upper = pspearmanUpper(Suse, n);
    pValue = alternative === 'greater' ? lower : alternative === 'less' ? upper : Math.min(1, 2 * Math.min(lower, upper));
    reject = pValue <= alpha + 1e-12;
    // kritik rₛ: P(S ≤ S_c) ≤ q olan en büyük S_c
    const dist = spearmanDist(n);
    let cum = 0, Sc: number | null = null;
    for (const [s, p] of dist) { cum += p; if (cum <= q + 1e-12) Sc = s; else break; }
    const rc = Sc === null ? null : 1 - (6 * Sc) / N3;
    statistic = { name: 'rₛ', value: rs, tex: `r_s = ${tex(rs, 4)}` };
    if (rc === null) {
      critical = 'yok';
      rejectionText = L(`n = ${n} için bu α düzeyinde ret bölgesi oluşmaz; daha büyük örneklem gerekir.`, `For n = ${n} there is no rejection region at this α; a larger sample is needed.`);
    } else {
      critical = alternative === 'two.sided' ? L(`±r_tablo = ±${fmtFixed(rc)}`, `±r_table = ±${fmtFixed(rc)}`) : alternative === 'greater' ? L(`r_tablo = ${fmtFixed(rc)}`, `r_table = ${fmtFixed(rc)}`) : L(`r_tablo = −${fmtFixed(rc)}`, `r_table = −${fmtFixed(rc)}`);
      rejectionText = L(`Kesin dağılımdan, P(rₛ ≥ r_tablo) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} koşulunu sağlayan en küçük değer r_tablo = ${fmt(rc, 3)} bulunur (kitaplardaki kritik rₛ tablosu).`, `From the exact distribution, the smallest value satisfying P(rₛ ≥ r_table) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} is r_table = ${fmt(rc, 3)} (the critical rₛ table in textbooks).`);
      rejectionTex = alternative === 'two.sided' ? `|r_s| \\ge ${tex(rc, 3)}` : alternative === 'greater' ? `r_s \\ge ${tex(rc, 3)}` : `r_s \\le -${tex(rc, 3)}`;
    }
    methodSteps.push({
      title: L('Kesin p-değeri', 'Exact p-value'),
      tex: alternative === 'greater'
        ? `p = P(S \\le ${tex(S)}) ${texP(pValue)}`
        : alternative === 'less'
          ? `p = P(S \\ge ${tex(S)}) ${texP(pValue)}`
          : `p = 2 \\cdot \\min\\{P(S \\le ${tex(S)}),\\, P(S \\ge ${tex(S)})\\} ${texP(pValue)}`,
      text: L(`S = Σd² küçükse pozitif, büyükse negatif ilişki vardır. Olasılıklar n = ${n} için ${n}! = ${fmt([...Array(n)].reduce((a, _, i) => a * (i + 1), 1))} permütasyonun tümünden hesaplandı.`, `A small S = Σd² indicates a positive and a large one a negative relationship. The probabilities were computed from all ${n}! = ${fmt([...Array(n)].reduce((a, _, i) => a * (i + 1), 1))} permutations for n = ${n}.`),
    });
    methodSteps.push({
      title: L('Karşılaştırma', 'Comparison'),
      tex: rc === null
        ? L(`\\text{Ret bölgesi yok} \\Rightarrow ${decisionTex(false)}`, `\\text{No rejection region} \\Rightarrow ${decisionTex(false)}`)
        : (alternative === 'two.sided'
            ? L(`|r_s| = ${tex(Math.abs(rs), 3)} ${Math.abs(rs) >= rc - 1e-9 ? '\\ge' : '<'} r_{\\text{tablo}} = ${tex(rc, 3)}`, `|r_s| = ${tex(Math.abs(rs), 3)} ${Math.abs(rs) >= rc - 1e-9 ? '\\ge' : '<'} r_{\\text{table}} = ${tex(rc, 3)}`)
            : alternative === 'greater'
              ? L(`r_s = ${tex(rs, 3)} ${rs >= rc - 1e-9 ? '\\ge' : '<'} r_{\\text{tablo}} = ${tex(rc, 3)}`, `r_s = ${tex(rs, 3)} ${rs >= rc - 1e-9 ? '\\ge' : '<'} r_{\\text{table}} = ${tex(rc, 3)}`)
              : L(`r_s = ${tex(rs, 3)} ${rs <= -rc + 1e-9 ? '\\le' : '>'} -r_{\\text{tablo}} = -${tex(rc, 3)}`, `r_s = ${tex(rs, 3)} ${rs <= -rc + 1e-9 ? '\\le' : '>'} -r_{\\text{table}} = -${tex(rc, 3)}`)) +
          ` \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    });
    const xs = [...dist.keys()].map((s) => 1 - (6 * s) / N3).reverse();
    const ps = [...dist.values()].reverse();
    chart = {
      kind: 'discrete', xs, ps, observed: rs, xLabel: 'rₛ', digits: 2,
      reject: xs.map((r) => rc !== null && (alternative === 'two.sided' ? Math.abs(r) >= rc - 1e-9 : alternative === 'greater' ? r >= rc - 1e-9 : r <= -rc + 1e-9)),
    };
    samplingText = L(`H₀ doğruysa Y sıralarının X sıralarına göre ${n}! düzeninin hepsi eşit olasılıklıdır; rₛ'nin kesin dağılımı bu permütasyonlardan elde edilir.`, `If H₀ is true all ${n}! orderings of the Y ranks relative to the X ranks are equally likely; the exact distribution of rₛ is obtained from these permutations.`);
    samplingTex = `r_s \\in [-1, 1], \\qquad E(r_s) = 0`;
  } else if (method === 't') {
    const df = n - 2;
    const t = Math.abs(rs) >= 1 ? Math.sign(rs) * 1e12 : rs * Math.sqrt(df / (1 - rs * rs));
    let p = alternative === 'two.sided' ? 2 * Math.min(pt(t, df), 1 - pt(t, df)) : alternative === 'greater' ? 1 - pt(t, df) : pt(t, df);
    pValue = Math.min(1, p);
    reject = pValue <= alpha + 1e-12;
    const tc = qt(1 - q, df);
    statistic = { name: 't', value: t, tex: Math.abs(rs) >= 1 ? `t \\to ${rs < 0 ? '-' : ''}\\infty` : `t = ${tex(t, 3)}` };
    critical = alternative === 'two.sided' ? `±t = ±${fmt(tc, 3)}` : alternative === 'greater' ? `t = ${fmt(tc, 3)}` : `t = −${fmt(tc, 3)}`;
    rejectionText = L(`t dağılımı (sd = ${df}) tablosundan kritik değer bulunur.`, `The critical value is found from the t distribution table (df = ${df}).`);
    rejectionTex = alternative === 'two.sided' ? `|t| \\ge t_{\\alpha/2;\\,${df}} = ${tex(tc, 3)}` : alternative === 'greater' ? `t \\ge t_{\\alpha;\\,${df}} = ${tex(tc, 3)}` : `t \\le -t_{\\alpha;\\,${df}} = -${tex(tc, 3)}`;
    methodSteps.push({
      title: L('t istatistiği', 't statistic'),
      tex: `t = r_s \\sqrt{\\frac{n-2}{1-r_s^2}} = ${tex(rs, 4)} \\sqrt{\\frac{${df}}{1 - ${tex(rs, 4)}^2}} = ${tex(t, 4)}`,
    });
    methodSteps.push({
      title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
      tex: (alternative === 'two.sided' ? `p = 2\\,P(t_{${df}} \\ge |${tex(t, 3)}|)` : alternative === 'greater' ? `p = P(t_{${df}} \\ge ${tex(t, 3)})` : `p = P(t_{${df}} \\le ${tex(t, 3)})`) + ` ${texP(pValue)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    });
    chart = { kind: 'continuous', dist: 't', df, observed: t, critical: tc, alternative, xLabel: 't' };
    samplingText = L(`H₀ doğruysa t istatistiği yaklaşık olarak n − 2 = ${df} serbestlik dereceli t dağılımına uyar.`, `If H₀ is true the t statistic approximately follows a t distribution with n − 2 = ${df} degrees of freedom.`);
    samplingTex = `t = r_s\\sqrt{\\frac{n-2}{1-r_s^2}} \\;\\dot\\sim\\; t_{${df}}`;
  } else {
    const z = rs * Math.sqrt(n - 1);
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = L('Standart normal tablodan kritik değer bulunur (büyük örneklem yaklaşımı).', 'The critical value is found from the standard normal table (large-sample approximation).');
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    methodSteps.push({ title: L('z istatistiği', 'z statistic'), tex: `z = r_s \\sqrt{n - 1} = ${tex(rs, 4)} \\sqrt{${n - 1}} = ${tex(z, 4)}` });
    methodSteps.push({ title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
    samplingText = L('n büyük olduğunda rₛ yaklaşık N(0, 1/(n − 1)) dağılır; z = rₛ√(n − 1) standart normal dağılıma uyar.', 'For large n, rₛ is approximately N(0, 1/(n − 1)); z = rₛ√(n − 1) follows the standard normal distribution.');
    samplingTex = `z = r_s\\sqrt{n - 1} \\;\\dot\\sim\\; N(0, 1)`;
  }

  const steps: Step[] = [
    {
      title: L('Sıralar ve sıra farkları', 'Ranks and rank differences'),
      text: L(`${xName} ve ${yName} ayrı ayrı küçükten büyüğe sıralanır${hasTies ? ' (eşitlere ortalama sıra)' : ''}; her çift için d = R(X) − R(Y).`, `${xName} and ${yName} are ranked separately from smallest to largest${hasTies ? ' (average ranks for ties)' : ''}; for each pair d = R(X) − R(Y).`),
      table: {
        headers: ['i', xName, `R(${xName})`, yName, `R(${yName})`, 'd', 'd²'],
        rows: x.map((_, i) => [i + 1, fmt(x[i]), fmt(rx[i]), fmt(y[i]), fmt(ry[i]), fmt(d[i]), fmt(d[i] * d[i])]),
        rowClass: d.map((v) => (v === 0 ? undefined : v > 0 ? 'pos' : 'neg')),
      },
    },
    {
      title: L('Spearman katsayısı', 'Spearman coefficient'),
      tex: `\\sum d_i = ${tex(d.reduce((a, b) => a + b, 0) + 0)} \\;\\checkmark, \\qquad S = \\sum d_i^2 = ${tex(S)} \\\\ ` +
        (hasTies
          ? `r_s = \\operatorname{Pearson}(R_X, R_Y) = ${tex(rs, 4)} \\qquad (1 - \\tfrac{6 \\cdot ${tex(S)}}{${n}(${n}^2 - 1)} = ${tex(rsFormula, 4)})`
          : `r_s = 1 - \\frac{6 \\cdot ${tex(S)}}{${n}(${n}^2 - 1)} = 1 - \\frac{${tex(6 * S)}}{${n * (n * n - 1)}} = ${tex(rs, 4)}`),
    },
    ...methodSteps,
  ];

  const strength = Math.abs(rs) < 0.1 ? L('ihmal edilebilir', 'negligible') : Math.abs(rs) < 0.3 ? L('zayıf', 'weak') : Math.abs(rs) < 0.7 ? L('orta', 'medium') : L('güçlü', 'strong');
  const dirTxt = rs >= 0 ? L('pozitif (aynı yönlü)', 'positive (same direction)') : L('negatif (ters yönlü)', 'negative (opposite direction)');
  const core = {
    'two.sided': L(`${xName} ile ${yName} arasında monoton bir ilişki olduğunu`, `there is a monotonic relationship between ${xName} and ${yName}`),
    greater: L(`${xName} ile ${yName} arasında pozitif bir ilişki olduğunu`, `there is a positive relationship between ${xName} and ${yName}`),
    less: L(`${xName} ile ${yName} arasında negatif bir ilişki olduğunu`, `there is a negative relationship between ${xName} and ${yName}`),
  }[alternative];
  const interpretation = L(`${decisionHead(alpha, pValue, reject)} ${core.charAt(0).toUpperCase() + core.slice(1)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Örnekteki ilişki ${strength}, ${dirTxt}: rₛ = ${fmt(rs, 3)}`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that ${core}. In the sample the relationship is ${strength} and ${dirTxt}: rₛ = ${fmt(rs, 3)}`) +
    (rs >= 0 ? L(` (${xName} arttıkça ${yName} de artma eğiliminde).`, ` (as ${xName} increases, ${yName} tends to increase).`) : L(` (${xName} arttıkça ${yName} azalma eğiliminde).`, ` (as ${xName} increases, ${yName} tends to decrease).`));

  const rCode = [
    `x <- ${rVec(x)}   # ${xName}`,
    `y <- ${rVec(y)}   # ${yName}`,
    `cor.test(x, y, method = "spearman", alternative = "${alternative}", exact = ${method === 'exact' ? 'TRUE' : 'FALSE'})`,
    ...(method === 'z' ? [L('# R z yaklaşımını vermez; exact = FALSE ile t yaklaşımını verir. rho değeri aynıdır.', '# R does not give the z approximation; with exact = FALSE it gives the t approximation. rho is the same.')] : []),
    L('# Not: R istatistik olarak S = Σd² raporlar.', '# Note: R reports S = Σd² as the statistic.'),
  ].join('\n');

  return {
    hypotheses: {
      verbal: {
        'two.sided': L(`H₀: ${xName} ile ${yName} arasında monoton ilişki yoktur. H₁: İki değişken arasında monoton ilişki vardır.`, `H₀: There is no monotonic relationship between ${xName} and ${yName}. H₁: There is a monotonic relationship between the two variables.`),
        greater: L(`H₀: ${xName} ile ${yName} arasında ilişki yoktur. H₁: İki değişken arasında pozitif (aynı yönlü) ilişki vardır.`, `H₀: There is no relationship between ${xName} and ${yName}. H₁: There is a positive (direct) relationship between the two variables.`),
        less: L(`H₀: ${xName} ile ${yName} arasında ilişki yoktur. H₁: İki değişken arasında negatif (ters yönlü) ilişki vardır.`, `H₀: There is no relationship between ${xName} and ${yName}. H₁: There is a negative (inverse) relationship between the two variables.`),
      }[alternative],
      h0: 'H_0: \\rho_s = 0',
      h1: `H_1: \\rho_s ${ALT_TEX[alternative]} 0`,
    },
    testChoice: {
      name: L('Spearman Sıra Korelasyonu', 'Spearman Rank Correlation'),
      reason: L('İki değişken arasındaki ilişki inceleniyor. Değişkenlerden en az biri sıralayıcı ya da iki değişkenli normallik varsayılamadığı için Pearson yerine, sıralar üzerinden hesaplanan ve monoton ilişkiyi ölçen Spearman korelasyonu seçildi.', 'The relationship between two variables is examined. Since at least one variable is ordinal or bivariate normality cannot be assumed, instead of Pearson the Spearman correlation, computed on ranks and measuring monotonic association, was chosen.'),
    },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n} gözlem çifti. ${method === 'exact' ? 'Küçük örneklem: kesin dağılım.' : method === 't' ? 't yaklaşımı.' : 'Büyük örneklem: z yaklaşımı.'}`, `α = ${fmt(alpha)}; n = ${n} observation pairs. ${method === 'exact' ? 'Small sample: exact distribution.' : method === 't' ? 't approximation.' : 'Large sample: z approximation.'}`) },
    samplingDist: { exact: method === 'exact', text: samplingText, tex: samplingTex },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'rₛ', value: rs, text: `rₛ = ${fmt(rs, 3)} (${strength}); rₛ² = ${fmt(rs * rs, 3)}` },
    chart,
    warnings,
    rCode,
  };
}
