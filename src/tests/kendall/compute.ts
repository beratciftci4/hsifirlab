import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { tieGroups } from '../../core/utils/rank';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { dkendallAll, pkendallLower, pkendallUpper, KENDALL_EXACT_MAX } from '../../core/distributions/kendallExact';
import { ALT_TEX, decisionHead, decisionTex, normalTest, rVec } from '../_shared/common';
import { L } from '../../i18n';

export interface KendallInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  labels?: { x?: string; y?: string };
}

export function compute(input: KendallInput): Solution {
  const { x, y, alternative, alpha } = input;
  const xName = input.labels?.x?.trim() || 'X', yName = input.labels?.y?.trim() || 'Y';
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (x.length !== y.length) throw new InputError(L(`İki değişkenin gözlem sayısı aynı olmalı (${xName}: ${x.length}, ${yName}: ${y.length}).`, `Both variables must have the same number of observations (${xName}: ${x.length}, ${yName}: ${y.length}).`));
  const n = x.length;
  if (n < 3) throw new InputError(L('En az 3 gözlem çifti gerekir.', 'At least 3 observation pairs are needed.'));

  // X'e (eşitse Y'ye) göre sırala; her satır için altındaki çiftleri say
  const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b] || y[a] - y[b]);
  const xs = idx.map((i) => x[i]), ys = idx.map((i) => y[i]);
  let C = 0, D = 0;
  const Ci: number[] = [], Di: number[] = [];
  for (let i = 0; i < n; i++) {
    let c = 0, d = 0;
    for (let j = i + 1; j < n; j++) {
      const s = Math.sign(xs[j] - xs[i]) * Math.sign(ys[j] - ys[i]);
      if (s > 0) c++; else if (s < 0) d++;
    }
    Ci.push(c); Di.push(d); C += c; D += d;
  }
  const S = C - D;
  const n0 = (n * (n - 1)) / 2;
  const tx = tieGroups(x), ty = tieGroups(y);
  const hasTies = tx.length > 0 || ty.length > 0;
  const n1 = tx.reduce((s, t) => s + (t * (t - 1)) / 2, 0), n2 = ty.reduce((s, t) => s + (t * (t - 1)) / 2, 0);
  if (n0 === n1 || n0 === n2) throw new InputError(L('Değişkenlerden biri sabit; τ hesaplanamaz.', 'One of the variables is constant; τ cannot be computed.'));
  const tau = S / Math.sqrt((n0 - n1) * (n0 - n2));

  const warnings: string[] = [];
  let exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n < KENDALL_EXACT_MAX && !hasTies;
  if (exact && n >= KENDALL_EXACT_MAX) { exact = false; warnings.push(L(`Kesin dağılım n < ${KENDALL_EXACT_MAX} için hesaplanır; normal yaklaşım kullanıldı.`, `The exact distribution is computed for n < ${KENDALL_EXACT_MAX}; the normal approximation was used.`)); }
  if (exact && hasTies) warnings.push(L('Eşit değerler var; kesin dağılım eşitlik olmadığı varsayımıyla kullanıldı (yaklaşık). R bu durumda normal yaklaşıma geçer.', 'There are ties; the exact distribution was used assuming no ties (approximate). R switches to the normal approximation in this case.'));

  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec, statistic: Solution['statistic'];
  const methodSteps: Step[] = [];
  let samplingText: string, samplingTex: string;

  if (exact) {
    const lo = pkendallLower(C, n), hi = pkendallUpper(C, n);
    pValue = alternative === 'greater' ? hi : alternative === 'less' ? lo : Math.min(1, 2 * Math.min(lo, hi));
    reject = pValue <= alpha + 1e-12;
    // kritik: P(T ≥ T_c) ≤ q olan en küçük T_c
    const dist = dkendallAll(n);
    let cum = 0, Tc: number | null = null;
    for (let t = dist.length - 1; t >= 0; t--) { cum += dist[t]; if (cum <= q + 1e-12) Tc = t; else break; }
    const tc = Tc === null ? null : (2 * Tc - n0) / n0;
    statistic = { name: 'τ', value: tau, tex: `\\tau = ${tex(tau, 4)}` };
    if (tc === null) { critical = 'yok'; rejectionText = L(`n = ${n} için bu α düzeyinde ret bölgesi oluşmaz.`, `For n = ${n} there is no rejection region at this α.`); }
    else {
      critical = alternative === 'two.sided' ? L(`±τ_tablo = ±${fmtFixed(tc)}`, `±τ_table = ±${fmtFixed(tc)}`) : alternative === 'greater' ? L(`τ_tablo = ${fmtFixed(tc)}`, `τ_table = ${fmtFixed(tc)}`) : L(`τ_tablo = −${fmtFixed(tc)}`, `τ_table = −${fmtFixed(tc)}`);
      rejectionText = L(`Kesin dağılımdan P(τ ≥ τ_tablo) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} koşulunu sağlayan en küçük değer τ_tablo = ${fmtFixed(tc)} (kritik τ tablosu).`, `From the exact distribution, the smallest value satisfying P(τ ≥ τ_table) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} is τ_table = ${fmtFixed(tc)} (critical τ table).`);
      rejectionTex = alternative === 'two.sided' ? `|\\tau| \\ge ${tex(tc, 3)}` : alternative === 'greater' ? `\\tau \\ge ${tex(tc, 3)}` : `\\tau \\le -${tex(tc, 3)}`;
    }
    methodSteps.push({
      title: L('Kesin p-değeri', 'Exact p-value'),
      tex: (alternative === 'greater' ? `p = P(C' \\ge ${C})` : alternative === 'less' ? `p = P(C' \\le ${C})` : `p = 2\\min\\{P(C' \\le ${C}),\\, P(C' \\ge ${C})\\}`) + ` ${texP(pValue)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      text: L(`H₀ altında uyumlu çift sayısının dağılımı n = ${n} için tüm sıralamalardan hesaplandı.`, `Under H₀ the distribution of the number of concordant pairs was computed from all orderings for n = ${n}.`),
    });
    const T = Array.from(dist.keys());
    const taus = T.map((t) => (2 * t - n0) / n0);
    chart = {
      kind: 'discrete', xs: taus, ps: Array.from(dist), observed: (2 * C - n0) / n0, xLabel: 'τ', digits: 2,
      reject: taus.map((v) => tc !== null && (alternative === 'two.sided' ? Math.abs(v) >= tc - 1e-9 : alternative === 'greater' ? v >= tc - 1e-9 : v <= -tc + 1e-9)),
    };
    samplingText = L(`H₀ doğruysa Y'nin X'e göre ${n}! sıralamasının hepsi eşit olasılıklıdır; uyumlu çift sayısının kesin dağılımı bu sıralamalardan elde edilir.`, `If H₀ is true all ${n}! orderings of Y relative to X are equally likely; the exact distribution of the number of concordant pairs is obtained from these orderings.`);
    samplingTex = `\\tau \\in [-1, 1], \\qquad E(\\tau) = 0`;
  } else {
    // R cor.test ile aynı varyans (eşit değer düzeltmeli), süreklilik düzeltmesiz
    const sx = (f: (t: number) => number, g: number[]) => g.reduce((s, t) => s + f(t), 0);
    const v0 = n * (n - 1) * (2 * n + 5);
    const vt = sx((t) => t * (t - 1) * (2 * t + 5), tx), vu = sx((t) => t * (t - 1) * (2 * t + 5), ty);
    const v1 = sx((t) => t * (t - 1), tx) * sx((t) => t * (t - 1), ty);
    const v2 = sx((t) => t * (t - 1) * (t - 2), tx) * sx((t) => t * (t - 1) * (t - 2), ty);
    const varS = (v0 - vt - vu) / 18 + v1 / (2 * n * (n - 1)) + v2 / (9 * n * (n - 1) * (n - 2));
    const z = S / Math.sqrt(varS);
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = L('Standart normal tablodan kritik değer bulunur.', 'The critical value is found from the standard normal table.');
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    methodSteps.push({
      title: L('z istatistiği', 'z statistic'),
      tex: L(`\\sigma_S^2 = ${hasTies ? '\\text{(eşit değer düzeltmeli)} = ' : `\\frac{${n}(${n}-1)(2\\cdot${n}+5)}{18} = `}${tex(varS, 3)} \\qquad z = \\frac{S}{\\sigma_S} = \\frac{${S}}{${tex(Math.sqrt(varS), 4)}} = ${tex(z, 4)}`, `\\sigma_S^2 = ${hasTies ? '\\text{(tie-corrected)} = ' : `\\frac{${n}(${n}-1)(2\\cdot${n}+5)}{18} = `}${tex(varS, 3)} \\qquad z = \\frac{S}{\\sigma_S} = \\frac{${S}}{${tex(Math.sqrt(varS), 4)}} = ${tex(z, 4)}`),
    });
    methodSteps.push({ title: L('p-değeri ve karşılaştırma', 'p-value and comparison'), tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
    samplingText = L('n büyük olduğundan S yaklaşık normal dağılır.', 'Since n is large, S is approximately normal.');
    samplingTex = `S \\;\\dot\\sim\\; N(0,\\; \\sigma_S^2 = ${tex(varS, 3)})`;
  }

  const steps: Step[] = [];
  if (n <= 40) steps.push({
    title: L('Çiftlerin sayılması', 'Counting the pairs'),
    text: L(`Gözlemler ${xName}'e göre sıralanır. Her satır için altındaki satırlarda ${yName} daha büyükse uyumlu (Cᵢ), daha küçükse uyumsuz (Dᵢ) çift sayılır${hasTies ? '; eşitlikler sayılmaz' : ''}.`, `The observations are sorted by ${xName}. For each row, a pair with a row below it is concordant (Cᵢ) if ${yName} is larger there and discordant (Dᵢ) if it is smaller${hasTies ? '; ties are not counted' : ''}.`),
    table: {
      headers: [L('Sıra', 'Rank'), xName, yName, 'Cᵢ', 'Dᵢ'],
      rows: [...xs.map((v, i) => [i + 1, fmt(v), fmt(ys[i]), Ci[i], Di[i]]), [L('Toplam', 'Total'), '', '', C, D]],
      rowClass: [...xs.map(() => undefined), 'total'],
    },
  });
  steps.push({
    title: 'Kendall τ',
    tex: `C = ${C}, \\quad D = ${D}, \\quad S = C - D = ${S} \\\\ ` + (hasTies
      ? `\\tau_b = \\frac{${S}}{\\sqrt{(${n0} - ${n1})(${n0} - ${n2})}} = ${tex(tau, 4)}`
      : `\\tau = \\frac{S}{n(n-1)/2} = \\frac{${S}}{${n0}} = ${tex(tau, 4)}`),
  });
  steps.push(...methodSteps);

  const strength = Math.abs(tau) < 0.1 ? L('ihmal edilebilir', 'negligible') : Math.abs(tau) < 0.3 ? L('zayıf', 'weak') : Math.abs(tau) < 0.5 ? L('orta', 'medium') : L('güçlü', 'strong');
  const core = { 'two.sided': L('monoton bir ilişki olduğunu', 'there is a monotonic relationship'), greater: L('pozitif bir ilişki olduğunu', 'there is a positive relationship'), less: L('negatif bir ilişki olduğunu', 'there is a negative relationship') }[alternative];
  return {
    hypotheses: {
      verbal: L(`H₀: ${xName} ile ${yName} arasında ilişki yoktur. H₁: ${{ 'two.sided': 'İki değişken arasında ilişki vardır', greater: 'Pozitif (aynı yönlü) ilişki vardır', less: 'Negatif (ters yönlü) ilişki vardır' }[alternative]}.`, `H₀: There is no relationship between ${xName} and ${yName}. H₁: ${{ 'two.sided': 'There is a relationship between the two variables', greater: 'There is a positive (direct) relationship', less: 'There is a negative (inverse) relationship' }[alternative]}.`),
      h0: 'H_0: \\tau = 0', h1: `H_1: \\tau ${ALT_TEX[alternative]} 0`,
    },
    testChoice: {
      name: L('Kendall Tau', 'Kendall\'s Tau'),
      reason: L('İki değişken arasındaki monoton ilişki inceleniyor; veri sıralayıcı ya da normal değil. Kendall τ uyumlu ve uyumsuz çiftleri sayar; küçük örneklemde ve çok eşit değer olduğunda Spearman\'a göre tercih edilir.', 'The monotonic relationship between two variables is examined; the data are ordinal or not normal. Kendall\'s τ counts concordant and discordant pairs; it is preferred to Spearman for small samples and when there are many ties.'),
    },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n} gözlem çifti; toplam çift sayısı n(n − 1)/2 = ${n0}.`, `α = ${fmt(alpha)}; n = ${n} observation pairs; total number of pairs n(n − 1)/2 = ${n0}.`) },
    samplingDist: { exact, text: samplingText, tex: samplingTex },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} ${xName} ile ${yName} arasında ${core} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Örnekteki ilişki ${strength}, ${tau >= 0 ? 'pozitif' : 'negatif'}: τ = ${fmt(tau, 3)}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that ${core} between ${xName} and ${yName}. In the sample the relationship is ${strength} and ${tau >= 0 ? 'positive' : 'negative'}: τ = ${fmt(tau, 3)}.`),
    effectSize: { name: 'τ', value: tau, text: L(`τ${hasTies ? '_b' : ''} = ${fmt(tau, 3)} (${strength}); uyumlu çift oranı C/(C + D) = ${fmt(C / (C + D), 3)}`, `τ${hasTies ? '_b' : ''} = ${fmt(tau, 3)} (${strength}); proportion of concordant pairs C/(C + D) = ${fmt(C / (C + D), 3)}`) },
    chart,
    warnings,
    rCode: [
      `x <- ${rVec(x)}   # ${xName}`,
      `y <- ${rVec(y)}   # ${yName}`,
      `cor.test(x, y, method = "kendall", alternative = "${alternative}", exact = ${exact ? 'TRUE' : 'FALSE'})`,
    ].join('\n'),
  };
}
