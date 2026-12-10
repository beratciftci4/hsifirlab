import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, tex, texP } from '../../core/utils/format';
import { dwilcoxAll, pwilcox, wilcoxCritical, MW_EXACT_MAX } from '../../core/distributions/mannWhitneyExact';
import { ALT_TEX, cap, decisionHead, decisionTex, effectLabel, normalTest, rVec } from '../_shared/common';

export interface TwoSampleInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'exact' | 'normal';
  correct: boolean;
  labels?: { x?: string; y?: string; variable?: string };
}

export const SMALL_SAMPLE_MAX = 20;

export function compute(input: TwoSampleInput): Solution {
  const { x, y, alternative, alpha } = input;
  const g1 = input.labels?.x?.trim() || 'X';
  const g2 = input.labels?.y?.trim() || 'Y';
  const varName = input.labels?.variable?.trim() || 'değerler';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  if (x.length < 1 || y.length < 1) throw new InputError('İki grubun da en az bir gözlemi olmalı.');

  const n1 = x.length, n2 = y.length, N = n1 + n2;
  const all = [...x.map((v) => ({ v, g: 1 })), ...y.map((v) => ({ v, g: 2 }))];
  const ranks = rankAverage(all.map((a) => a.v));
  const R1 = ranks.slice(0, n1).reduce((a, b) => a + b, 0);
  const R2 = ranks.slice(n1).reduce((a, b) => a + b, 0);
  const U1 = R1 - (n1 * (n1 + 1)) / 2;
  const U2 = R2 - (n2 * (n2 + 1)) / 2;
  const ties = tieGroups(all.map((a) => a.v));
  const hasTies = ties.length > 0;

  const warnings: string[] = [];
  let exact = input.method === 'exact' ? true : input.method === 'normal' ? false : n1 <= SMALL_SAMPLE_MAX && n2 <= SMALL_SAMPLE_MAX;
  if (exact && (n1 > MW_EXACT_MAX || n2 > MW_EXACT_MAX)) {
    exact = false;
    warnings.push(`Kesin dağılım n₁, n₂ ≤ ${MW_EXACT_MAX} ile sınırlı; normal yaklaşım kullanıldı.`);
  }
  if (hasTies && exact)
    warnings.push('Eşit değerler var. Ortalama sıralarla kesin tablo kullanmak yaklaşık sonuç verir (ders kitaplarındaki uygulama budur). R bu durumda normal yaklaşıma geçer, p-değerleri farklı çıkabilir.');
  if (hasTies && !exact) warnings.push('Eşit değerler var; varyansa eşit değer düzeltmesi uygulandı.');

  // Kitaptaki test istatistiği
  let U: number, Uname: string;
  if (alternative === 'two.sided') { U = Math.min(U1, U2); Uname = U1 <= U2 ? 'U_1' : 'U_2'; }
  else if (alternative === 'greater') { U = U2; Uname = 'U_2'; }
  else { U = U1; Uname = 'U_1'; }

  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  const nn = n1 * n2;
  let pValue: number, reject: boolean, critical: string, rejectionText: string, rejectionTex: string | undefined;
  let chart: ChartSpec;
  let statistic: Solution['statistic'];
  const methodSteps: Step[] = [];

  const mu = nn / 2;
  const tieTerm = ties.reduce((s, t) => s + (t ** 3 - t), 0);
  const sigma2 = (nn / 12) * ((N + 1) - (N > 1 ? tieTerm / (N * (N - 1)) : 0));
  const sigma = Math.sqrt(sigma2);

  if (exact) {
    const Uc = wilcoxCritical(n1, n2, q);
    const tail = pwilcox(U, n1, n2);
    pValue = alternative === 'two.sided' ? Math.min(1, 2 * tail) : tail;
    reject = pValue <= alpha + 1e-12;
    statistic = { name: 'U', value: U, tex: `U = ${tex(U)}` };
    if (Uc === null) {
      critical = 'yok';
      rejectionText = `n₁ = ${n1}, n₂ = ${n2} için en küçük U değerinin olasılığı bile ${alternative === 'two.sided' ? 'α/2' : 'α'}'dan büyük; bu α düzeyinde ret bölgesi oluşmaz. Daha büyük örneklem gerekir.`;
    } else {
      const real = pwilcox(Uc, n1, n2) * (alternative === 'two.sided' ? 2 : 1);
      critical = `U_tablo = ${Uc}`;
      rejectionText = `Tablo kuralı: P(U ≤ U_tablo) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} koşulunu sağlayan en büyük değer U_tablo = ${Uc}. U ≤ ${Uc} ise H₀ reddedilir. Kesikli dağılım nedeniyle gerçek anlamlılık düzeyi ${fmt(real, 4)}'tür.`;
      rejectionTex = `\\text{Ret bölgesi: } U \\le U_{\\text{tablo}} = ${Uc} \\qquad (P(U \\le ${Uc}) = ${tex(pwilcox(Uc, n1, n2), 4)} \\le ${alternative === 'two.sided' ? '\\alpha/2' : '\\alpha'} = ${tex(q)})`;
    }
    methodSteps.push({
      title: 'Kesin p-değeri',
      tex: alternative === 'two.sided'
        ? `p = 2 \\cdot P(U \\le ${tex(U)}) = 2 \\cdot ${tex(tail, 5)} ${texP(pValue)}`
        : `p = P(U \\le ${tex(U)}) ${texP(pValue)}`,
      text: `H₀ altında U₁ ve U₂ aynı dağılıma sahiptir; olasılık n₁ = ${n1}, n₂ = ${n2} için kesin U dağılımından okunur.`,
    });
    methodSteps.push({
      title: 'Karşılaştırma',
      tex: Uc === null
        ? `\\text{Ret bölgesi yok} \\Rightarrow ${decisionTex(false)}`
        : `U = ${tex(U)} ${U <= Uc ? '\\le' : '>'} U_{\\text{tablo}} = ${Uc} \\;\\Rightarrow\\; ${decisionTex(U <= Uc)}`,
    });
    const d = dwilcoxAll(n1, n2);
    const xs = Array.from(d.keys());
    chart = {
      kind: 'discrete', xs, ps: Array.from(d), observed: U1, xLabel: 'U₁',
      reject: xs.map((u) => Uc !== null && (alternative === 'two.sided' ? u <= Uc || u >= nn - Uc : alternative === 'less' ? u <= Uc : u >= nn - Uc)),
    };
  } else {
    const diff = U1 - mu;
    const cc = input.correct ? (alternative === 'two.sided' ? Math.sign(diff) * 0.5 : alternative === 'greater' ? 0.5 : -0.5) : 0;
    const z = (diff - cc) / sigma;
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = 'U yaklaşık normal dağıldığından standart normal tablodan kritik değer bulunur; z ret bölgesine düşerse H₀ reddedilir.';
    statistic = { name: 'z', value: z, tex: `z = ${tex(z)}` };
    methodSteps.push({
      title: 'Beklenen değer ve standart sapma',
      tex: `\\mu_U = \\frac{${n1} \\cdot ${n2}}{2} = ${tex(mu)} \\qquad \\sigma_U = \\sqrt{\\frac{${n1} \\cdot ${n2}}{12}\\left[(${N}+1)${hasTies ? ` - \\frac{${tieTerm}}{${N}\\cdot${N - 1}}` : ''}\\right]} = ${tex(sigma)}`,
      text: hasTies ? `Eşit değer grupları (t): ${ties.join(', ')} → Σ(t³ − t) = ${tieTerm}` : undefined,
    });
    methodSteps.push({
      title: 'z istatistiği',
      tex: cc !== 0
        ? `z = \\frac{U_1 - \\mu_U ${cc > 0 ? '-' : '+'} 0{,}5}{\\sigma_U} = \\frac{${tex(U1)} - ${tex(mu)} ${cc > 0 ? '-' : '+'} 0{,}5}{${tex(sigma)}} = ${tex(z)}`
        : `z = \\frac{U_1 - \\mu_U}{\\sigma_U} = \\frac{${tex(U1)} - ${tex(mu)}}{${tex(sigma)}} = ${tex(z)}`,
      text: 'z, işareti H₁ yönünü gösterecek şekilde U₁ üzerinden hesaplandı (R ile aynı). Kitapta küçük U ile hesaplanırsa |z| aynı, işaret ters çıkar.' + (cc !== 0 ? ' Süreklilik düzeltmesi (±0,5) uygulandı.' : ''),
    });
    methodSteps.push({ title: 'p-değeri ve karşılaştırma', tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
  }

  // 6. aşama: birleşik sıralama tablosu
  const order = all.map((a, i) => ({ ...a, r: ranks[i] })).sort((a, b) => a.v - b.v);
  const steps: Step[] = [
    {
      title: 'Birleşik sıralama',
      text: `İki gruptaki ${N} gözlem tek listede küçükten büyüğe sıralanır${hasTies ? ', eşit değerlere ortalama sıra verilir' : ''}.`,
      table: {
        headers: ['Değer', 'Grup', 'Sıra'],
        rows: order.map((o) => [fmt(o.v), o.g === 1 ? g1 : g2, fmt(o.r)]),
        rowClass: order.map((o) => (o.g === 1 ? 'g1' : 'g2')),
      },
    },
    {
      title: 'Sıra toplamları',
      tex: `R_1 = ${tex(R1)} \\;(n_1 = ${n1}), \\qquad R_2 = ${tex(R2)} \\;(n_2 = ${n2}) \\\\ \\text{Kontrol: } R_1 + R_2 = ${tex(R1 + R2)} = \\frac{${N}(${N}+1)}{2} \\;\\checkmark`,
    },
    {
      title: 'U istatistikleri',
      tex: `U_1 = ${tex(R1)} - \\frac{${n1}(${n1}+1)}{2} = ${tex(U1)}, \\qquad U_2 = ${tex(R2)} - \\frac{${n2}(${n2}+1)}{2} = ${tex(U2)} \\\\ \\text{Kontrol: } U_1 + U_2 = ${tex(U1 + U2)} = n_1 n_2 = ${nn} \\;\\checkmark`,
    },
    {
      title: 'Test istatistiği',
      tex: `U = ${alternative === 'two.sided' ? '\\min(U_1, U_2) = ' : ''}${Uname} = ${tex(U)}`,
      text: alternative === 'two.sided'
        ? 'Çift yönlü testte küçük olan U kullanılır.'
        : alternative === 'greater'
          ? `H₁: ${g1} büyük ise ${g1} değerleri yüksek sıralar alır, U₁ büyür ve U₂ küçük çıkar; test istatistiği U₂'dir.`
          : `H₁: ${g1} küçük ise U₁ küçük çıkar; test istatistiği U₁'dir.`,
    },
    ...methodSteps,
  ];

  // Yorum
  const relTxt = {
    'two.sided': `${g1} ve ${g2} grupları arasında ${varName} bakımından anlamlı bir fark olduğunu`,
    greater: `${g1} grubundaki ${varName} değerlerinin ${g2} grubuna göre daha büyük olduğunu`,
    less: `${g1} grubundaki ${varName} değerlerinin ${g2} grubuna göre daha küçük olduğunu`,
  }[alternative];
  let interpretation = `${decisionHead(alpha, pValue, reject)} ${cap(relTxt)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`;
  if (reject && alternative === 'two.sided')
    interpretation += ` Sıra ortalamalarına göre (${fmt(R1 / n1, 2)} ve ${fmt(R2 / n2, 2)}) ${R1 / n1 > R2 / n2 ? g1 : g2} grubu daha yüksek değerler alma eğilimindedir.`;

  const zRaw = (U1 - mu) / sigma;
  const r = Math.abs(zRaw) / Math.sqrt(N);
  const ps = U1 / nn;

  const exactR = exact ? 'TRUE' : 'FALSE';
  const rCode = [
    `x <- ${rVec(x)}   # ${g1}`,
    `y <- ${rVec(y)}   # ${g2}`,
    `wilcox.test(x, y, alternative = "${alternative}", exact = ${exactR}, correct = ${input.correct ? 'TRUE' : 'FALSE'})`,
    '# Not: R istatistik olarak W = U1 = R1 − n1(n1+1)/2 raporlar.',
    ...(exact && hasTies ? ['# Eşit değer olduğu için R kesin p yerine normal yaklaşım kullanır (uyarı verir).'] : []),
  ].join('\n');

  return {
    hypotheses: {
      verbal: {
        'two.sided': `H₀: ${g1} ve ${g2} gruplarının ${varName} dağılımları aynıdır (medyanlar eşittir). H₁: İki grubun medyanları farklıdır.`,
        greater: `H₀: ${g1} ve ${g2} gruplarının medyanları eşittir. H₁: ${g1} grubunun medyanı ${g2} grubununkinden büyüktür.`,
        less: `H₀: ${g1} ve ${g2} gruplarının medyanları eşittir. H₁: ${g1} grubunun medyanı ${g2} grubununkinden küçüktür.`,
      }[alternative],
      h0: 'H_0: M_1 = M_2',
      h1: `H_1: M_1 ${ALT_TEX[alternative]} M_2`,
    },
    testChoice: {
      name: 'Mann-Whitney U Testi',
      reason: 'İki bağımsız grup var ve veri en az sıralayıcı ölçekte. Normallik varsayılamadığı için bağımsız iki örneklem t testi yerine, gözlemlerin birleşik sıralarını kullanan Mann-Whitney U testi seçildi.',
    },
    alphaAndN: {
      alpha, n: N,
      text: `α = ${fmt(alpha)}; n₁ = ${n1} (${g1}), n₂ = ${n2} (${g2}), N = ${N}. ${n1 <= SMALL_SAMPLE_MAX && n2 <= SMALL_SAMPLE_MAX ? `Küçük örneklem (n₁, n₂ ≤ ${SMALL_SAMPLE_MAX}).` : 'Büyük örneklem.'}`,
    },
    samplingDist: exact
      ? {
          exact: true,
          text: `H₀ doğruysa ${N} sıranın gruplara her dağılışı eşit olasılıklıdır${arrangements(N, n1)}. U bu düzenlerden elde edilen kesin Mann-Whitney dağılımına uyar; kitaptaki U tablosu bu dağılımdan üretilmiştir.`,
          tex: `U \\in \\{0, 1, \\dots, ${nn}\\}, \\qquad E(U) = \\frac{n_1 n_2}{2} = ${tex(mu)}`,
        }
      : {
          exact: false,
          text: 'Örneklem büyük olduğundan (ya da normal yaklaşım seçildiğinden) U yaklaşık normal dağılır; standartlaştırılmış z istatistiği N(0, 1)\'e uyar.',
          tex: `U \\;\\dot\\sim\\; N\\!\\left(\\mu_U = ${tex(mu)},\\; \\sigma_U^2 = ${tex(sigma2)}\\right) \\quad\\Rightarrow\\quad z \\sim N(0,1)`,
        },
    rejection: { text: rejectionText, tex: rejectionTex, critical },
    steps,
    statistic,
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation,
    effectSize: {
      name: 'r', value: r,
      text: `r = |z| / √N = ${fmt(r, 3)} (${effectLabel(r, [0.1, 0.3, 0.5])} etki). Üstünlük olasılığı P(X > Y) ≈ U₁ / (n₁n₂) = ${fmt(ps, 3)}`,
    },
    chart,
    warnings,
    rCode,
  };
}

/** C(N, n1) düzen sayısı: makul büyüklükteyse yazılır */
function arrangements(N: number, k: number): string {
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (N - k + i)) / i;
  return c < 1e9 ? ` (C(${N}, ${k}) = ${Math.round(c).toLocaleString('tr-TR')} düzen)` : '';
}
