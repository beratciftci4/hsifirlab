import type { Solution, Step, ChartSpec } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import {
  type LocationInput, prepareDiffs, hypotheses, interpretation as interpret, baseColumns, rDiffLines,
} from '../_shared/location';
import { fmt, tex, texP } from '../../core/utils/format';
import { pnorm, qnorm } from '../../core/distributions/normal';
import {
  dsignrankAll, psignrank, signrankCritical, SIGNRANK_EXACT_MAX_N,
} from '../../core/distributions/wilcoxonExact';

export type WilcoxonInput = LocationInput;

export const SMALL_SAMPLE_MAX = 25;

export function compute(input: WilcoxonInput): Solution {
  const { mode, alternative, alpha } = input;
  const { dAll, d: dClean, nonZero: nonZeroIdx, nZero, n } = prepareDiffs(input);

  const absD = nonZeroIdx.map((i) => Math.abs(dClean[i]));
  const ranks = rankAverage(absD);
  const rankOf = new Map<number, number>();
  nonZeroIdx.forEach((i, k) => rankOf.set(i, ranks[k]));

  let Tplus = 0, Tminus = 0;
  const plusTerms: number[] = [], minusTerms: number[] = [];
  nonZeroIdx.forEach((i) => {
    const r = rankOf.get(i)!;
    if (dClean[i] > 0) { Tplus += r; plusTerms.push(r); } else { Tminus += r; minusTerms.push(r); }
  });
  const N = (n * (n + 1)) / 2;
  const ties = tieGroups(absD);
  const hasTies = ties.length > 0;

  // ---------- Yöntem seçimi ----------
  const warnings: string[] = [];
  let exact: boolean;
  if (input.method === 'exact') exact = true;
  else if (input.method === 'normal') exact = false;
  else exact = n <= SMALL_SAMPLE_MAX;
  if (exact && n > SIGNRANK_EXACT_MAX_N) {
    exact = false;
    warnings.push(`n = ${n} için kesin dağılım yerine normal yaklaşım kullanıldı (kesin hesap n ≤ ${SIGNRANK_EXACT_MAX_N} ile sınırlı).`);
  }
  if (nZero > 0)
    warnings.push(`${nZero} adet sıfır fark atıldı; analiz n = ${n} ile yapıldı.`);
  if (hasTies && exact)
    warnings.push('|d| değerlerinde eşitlik var. Ortalama sıralarla kesin tablo kullanmak yaklaşık sonuç verir (ders kitaplarındaki uygulama budur). R bu durumda normal yaklaşıma geçer, bu yüzden p-değerleri farklı çıkabilir.');
  if (hasTies && !exact)
    warnings.push('|d| değerlerinde eşitlik var; varyansa eşit değer düzeltmesi uygulandı.');

  // ---------- Test istatistiği (kitap) ----------
  // İki yönlü: T = min(T+, T−). Tek yönlü: H1 doğruysa küçük olması beklenen toplam.
  let Tname: string, T: number;
  if (alternative === 'two.sided') {
    T = Math.min(Tplus, Tminus);
    Tname = Tplus <= Tminus ? 'T^+' : 'T^-';
  } else if (alternative === 'greater') {
    T = Tminus; Tname = 'T^-';
  } else {
    T = Tplus; Tname = 'T^+';
  }

  const { verbal, h0, h1 } = hypotheses(input);

  // ---------- Hesaplar ----------
  const mu = N / 2;
  const tieCorr = ties.reduce((s, t) => s + (t ** 3 - t), 0) / 48;
  const sigma2 = (n * (n + 1) * (2 * n + 1)) / 24 - tieCorr;
  const sigma = Math.sqrt(sigma2);

  let pValue: number;
  let criticalText: string;
  let rejectionText: string;
  let rejectionTex: string | undefined;
  let decisionReject: boolean;
  let chart: ChartSpec;
  let zStat: number | null = null;
  const methodSteps: Step[] = [];

  const q = alternative === 'two.sided' ? alpha / 2 : alpha;

  if (exact) {
    const Tc = signrankCritical(n, q);
    // p-değeri (R ile aynı tanım)
    if (alternative === 'two.sided') pValue = Math.min(1, 2 * psignrank(T, n));
    else pValue = psignrank(T, n);
    decisionReject = pValue <= alpha + 1e-12;

    const qTex = alternative === 'two.sided' ? `\\alpha/2 = ${tex(q)}` : `\\alpha = ${tex(q)}`;
    if (Tc === null) {
      criticalText = 'yok';
      rejectionText = `n = ${n} için P(T ≤ 0) = ${fmt(Math.pow(2, -n), 5)} > ${alternative === 'two.sided' ? 'α/2' : 'α'} olduğundan bu α düzeyinde ret bölgesi oluşmaz; H₀ hiçbir veriyle reddedilemez. Daha büyük örneklem gerekir.`;
      rejectionTex = undefined;
    } else {
      const realSize = psignrank(Tc, n) * (alternative === 'two.sided' ? 2 : 1);
      criticalText = `T_tablo = ${Tc}`;
      rejectionText = `Tablo kuralı: P(T ≤ T_tablo) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} koşulunu sağlayan en büyük değer T_tablo = ${Tc}. T ≤ ${Tc} ise H₀ reddedilir. Kesikli dağılım nedeniyle gerçek anlamlılık düzeyi ${fmt(realSize, 4)}'tür.`;
      rejectionTex = `\\text{Ret bölgesi: } T \\le T_{\\text{tablo}} = ${Tc} \\qquad (P(T \\le ${Tc}) = ${tex(psignrank(Tc, n), 4)} \\le ${qTex})`;
    }

    methodSteps.push({
      title: 'Kesin p-değeri',
      tex:
        alternative === 'two.sided'
          ? `p = 2 \\cdot P(T^+ \\le ${tex(T)}) = 2 \\cdot ${tex(psignrank(T, n), 5)} ${texP(pValue)}`
          : `p = P(T^+ \\le ${tex(T)}) ${texP(pValue)}`,
      text: 'H₀ altında T⁺ ve T⁻ aynı dağılıma sahiptir, bu yüzden olasılık T⁺ dağılımından okunur.',
    });
    methodSteps.push({
      title: 'Karşılaştırma',
      tex:
        Tc === null
          ? `\\text{Ret bölgesi yok} \\Rightarrow H_0 \\text{ reddedilemez}`
          : `T = ${tex(T)} ${T <= Tc ? '\\le' : '>'} T_{\\text{tablo}} = ${Tc} \\;\\Rightarrow\\; ${T <= Tc ? 'H_0 \\text{ reddedilir}' : 'H_0 \\text{ reddedilemez}'}`,
    });

    const d = dsignrankAll(n);
    const xs = Array.from(d.keys());
    const rej = xs.map((t) => {
      if (Tc === null) return false;
      if (alternative === 'two.sided') return t <= Tc || t >= N - Tc;
      if (alternative === 'less') return t <= Tc;
      return t >= N - Tc;
    });
    chart = { kind: 'discrete', xs, ps: Array.from(d), reject: rej, observed: Tplus, xLabel: 'T⁺' };
  } else {
    // Normal yaklaşım (R ile aynı: T+ üzerinden, isteğe bağlı süreklilik düzeltmesi)
    const diff = Tplus - mu;
    let cc = 0;
    if (input.correct) {
      cc = alternative === 'two.sided' ? Math.sign(diff) * 0.5 : alternative === 'greater' ? 0.5 : -0.5;
    }
    const z = (diff - cc) / sigma;
    zStat = z;
    if (alternative === 'two.sided') pValue = 2 * Math.min(pnorm(z), 1 - pnorm(z));
    else if (alternative === 'greater') pValue = 1 - pnorm(z);
    else pValue = pnorm(z);
    pValue = Math.min(1, pValue);
    const zc = qnorm(1 - q);
    decisionReject = pValue <= alpha + 1e-12;

    criticalText = alternative === 'two.sided' ? `±z = ±${fmt(zc, 3)}` : alternative === 'greater' ? `z = ${fmt(zc, 3)}` : `z = −${fmt(zc, 3)}`;
    rejectionTex =
      alternative === 'two.sided'
        ? `|z| \\ge z_{\\alpha/2} = ${tex(zc, 3)}`
        : alternative === 'greater'
          ? `z \\ge z_{\\alpha} = ${tex(zc, 3)}`
          : `z \\le -z_{\\alpha} = -${tex(zc, 3)}`;
    rejectionText = `Standart normal dağılımdan kritik değer bulunur. z ret bölgesine düşerse H₀ reddedilir.`;

    methodSteps.push({
      title: 'Beklenen değer ve standart sapma',
      tex:
        `\\mu_T = \\frac{${n}(${n}+1)}{4} = ${tex(mu)} \\qquad ` +
        (hasTies
          ? `\\sigma_T = \\sqrt{\\frac{${n}(${n}+1)(2\\cdot${n}+1)}{24} - \\frac{${tex(tieCorr * 48)}}{48}} = ${tex(sigma)}`
          : `\\sigma_T = \\sqrt{\\frac{${n}(${n}+1)(2\\cdot${n}+1)}{24}} = ${tex(sigma)}`),
      text: hasTies ? `Eşit değer grupları (t): ${ties.join(', ')} → Σ(t³ − t) = ${fmt(tieCorr * 48)}` : undefined,
    });
    methodSteps.push({
      title: 'z istatistiği',
      tex: input.correct
        ? `z = \\frac{T^+ - \\mu_T ${cc >= 0 ? '-' : '+'} 0{,}5}{\\sigma_T} = \\frac{${tex(Tplus)} - ${tex(mu)} ${cc >= 0 ? '-' : '+'} 0{,}5}{${tex(sigma)}} = ${tex(z)}`
        : `z = \\frac{T^+ - \\mu_T}{\\sigma_T} = \\frac{${tex(Tplus)} - ${tex(mu)}}{${tex(sigma)}} = ${tex(z)}`,
      text:
        'z, işareti H₁ yönünü gösterecek şekilde T⁺ üzerinden hesaplandı (R ile aynı). Kitapta küçük T ile hesaplanırsa |z| aynı, işaret ters çıkar.' +
        (input.correct ? ' Süreklilik düzeltmesi (±0,5) uygulandı.' : ''),
    });
    methodSteps.push({
      title: 'p-değeri ve karşılaştırma',
      tex:
        (alternative === 'two.sided'
          ? `p = 2\\,P(Z \\ge |${tex(z)}|) ${texP(pValue)}`
          : alternative === 'greater'
            ? `p = P(Z \\ge ${tex(z)}) ${texP(pValue)}`
            : `p = P(Z \\le ${tex(z)}) ${texP(pValue)}`) +
        ` \\;\\Rightarrow\\; ${decisionReject ? 'H_0 \\text{ reddedilir}' : 'H_0 \\text{ reddedilemez}'}`,
    });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: zc, alternative, xLabel: 'z' };
  }

  // ---------- 6. aşama: işlem tablosu ----------
  const rows: (string | number)[][] = [];
  const rowClass: (string | undefined)[] = [];
  const cols = baseColumns(input);
  dAll.forEach((_, i) => {
    const d = dClean[i];
    const zero = d === 0;
    const r = rankOf.get(i);
    rows.push([
      ...cols.row(i),
      fmt(d),
      zero ? '—' : fmt(Math.abs(d)),
      zero ? 'atıldı' : fmt(r!),
      zero ? '—' : (d > 0 ? '+' : '−') + fmt(r!),
    ]);
    rowClass.push(zero ? 'muted' : d > 0 ? 'pos' : 'neg');
  });
  const headers = [...cols.headers, '|d|', 'Sıra', 'İşaretli sıra'];

  const sumTex = (terms: number[], total: number) =>
    terms.length === 0 ? '0' : terms.length <= 12 ? `${terms.map((t) => tex(t)).join(' + ')} = ${tex(total)}` : tex(total);

  const steps: Step[] = [
    {
      title: 'Farklar ve |d| sıraları',
      text: `Sıfır farklar atılır, kalan ${n} fark mutlak değerlerine göre küçükten büyüğe sıralanır${hasTies ? ', eşit olanlara ortalama sıra verilir' : ''}.`,
      table: { headers, rows, rowClass },
    },
    {
      title: 'İşaretli sıra toplamları',
      tex: `T^+ = ${sumTex(plusTerms, Tplus)} \\\\ T^- = ${sumTex(minusTerms, Tminus)} \\\\ \\text{Kontrol: } T^+ + T^- = ${tex(Tplus + Tminus)} = \\frac{${n}(${n}+1)}{2} = ${tex(N)} \\;\\checkmark`,
    },
    {
      title: 'Test istatistiği',
      tex: `T = ${alternative === 'two.sided' ? `\\min(T^+, T^-) = ` : ''}${Tname} = ${tex(T)}`,
      text:
        alternative === 'two.sided'
          ? 'Çift yönlü testte küçük olan toplam kullanılır.'
          : alternative === 'greater'
            ? 'H₁: medyan büyük ise pozitif farklar baskın olur; bu durumda T⁻ küçük çıkar, test istatistiği T⁻\'dir.'
            : 'H₁: medyan küçük ise negatif farklar baskın olur; bu durumda T⁺ küçük çıkar, test istatistiği T⁺\'dır.',
    },
    ...methodSteps,
  ];

  // ---------- Yorum ----------
  const interpretation = interpret(input, pValue, decisionReject, Tplus > Tminus);

  // ---------- Etki büyüklüğü ----------
  const zRaw = (Tplus - mu) / sigma;
  const r = Math.abs(zRaw) / Math.sqrt(n);
  const rLabel = r < 0.1 ? 'önemsiz' : r < 0.3 ? 'küçük' : r < 0.5 ? 'orta' : 'büyük';

  // ---------- R kodu ----------
  const rCode = buildRCode(input, nZero > 0, exact, hasTies);

  const smallLarge = n <= SMALL_SAMPLE_MAX ? `küçük örneklem (n ≤ ${SMALL_SAMPLE_MAX})` : `büyük örneklem (n > ${SMALL_SAMPLE_MAX})`;

  return {
    hypotheses: { verbal, h0, h1 },
    testChoice: {
      name: 'Wilcoxon İşaret Sıralaması Testi',
      reason:
        (mode === 'one'
          ? 'Tek örneklem ve en az aralıklı ölçekli veri var. Normallik varsayılamadığı için tek örneklem t testi yerine, '
          : 'Aynı birimlerden alınan eşleştirilmiş iki ölçüm var (bağımlı örneklem) ve en az aralıklı ölçek. Farklar için normallik varsayılamadığı için eşleştirilmiş t testi yerine, ') +
        'farkların hem yönünü hem büyüklüğünü kullanan Wilcoxon testi seçildi. Farkların simetrik dağıldığı varsayılır. Simetri şüpheliyse işaret testi daha güvenlidir.',
    },
    alphaAndN: {
      alpha,
      n,
      text: `α = ${fmt(alpha)}; gözlem sayısı ${dAll.length}${nZero ? `, sıfır fark ${nZero}` : ''} ⇒ n = ${n}. Bu bir ${smallLarge}.`,
    },
    samplingDist: exact
      ? {
          exact: true,
          text: `H₀ doğruysa her farkın + veya − olması eşit olasılıklıdır. Bu yüzden T⁺ (ve T⁻), n = ${n} için Wilcoxon işaret sıralaması dağılımına uyar: 2ⁿ = ${fmt(Math.pow(2, n))} eşit olasılıklı işaret düzeni vardır. Ders kitabındaki T tablosu bu dağılımdan üretilmiştir.`,
          tex: `T^+ \\in \\{0, 1, \\dots, ${N}\\}, \\qquad E(T^+) = ${tex(mu)}`,
        }
      : {
          exact: false,
          text: `n büyük olduğundan (ya da normal yaklaşım seçildiğinden) T yaklaşık normal dağılır; standartlaştırılmış z istatistiği N(0, 1)'e uyar.`,
          tex: `T \\;\\dot\\sim\\; N\\!\\left(\\mu_T = ${tex(mu)},\\; \\sigma_T^2 = ${tex(sigma2)}\\right) \\quad\\Rightarrow\\quad z \\sim N(0,1)`,
        },
    rejection: { text: rejectionText, tex: rejectionTex, critical: criticalText },
    steps,
    statistic: exact
      ? { name: 'T', value: T, tex: `T = ${tex(T)}` }
      : { name: 'z', value: zStat!, tex: `z = ${tex(zStat!)}` },
    pValue,
    decision: decisionReject ? 'reject' : 'fail',
    interpretation,
    effectSize: {
      name: 'r',
      value: r,
      text: `r = |z| / √n = ${fmt(r, 3)} (${rLabel} etki; Cohen ölçütü 0,1 / 0,3 / 0,5)`,
    },
    chart,
    warnings,
    rCode,
  };
}

export function buildRCode(input: WilcoxonInput, hasZeros: boolean, exact: boolean, hasTies: boolean): string {
  const opts = `alternative = "${input.alternative}", exact = ${exact ? 'TRUE' : 'FALSE'}, correct = ${input.correct ? 'TRUE' : 'FALSE'}`;
  const lines = rDiffLines(input);
  if (hasZeros) lines.push('d <- d[d != 0]   # kitaptaki gibi sıfır farkları at');
  lines.push(`wilcox.test(d, mu = 0, ${opts})`);
  lines.push('# Not: R istatistik olarak V = T+ raporlar.');
  if (exact && hasTies) lines.push('# Eşit değer olduğu için R kesin p yerine normal yaklaşım kullanır (uyarı verir).');
  return lines.join('\n');
}
