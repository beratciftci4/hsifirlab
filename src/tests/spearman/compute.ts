import { InputError, type Alternative, type Solution, type Step, type ChartSpec } from '../../core/types';
import { rankAverage, tieGroups } from '../../core/utils/rank';
import { fmt, fmtFixed, tex, texP } from '../../core/utils/format';
import { pt, qt } from '../../core/distributions/continuous';
import { spearmanDist, pspearmanLower, pspearmanUpper, SPEARMAN_EXACT_MAX } from '../../core/distributions/spearmanExact';
import { ALT_TEX, decisionHead, decisionTex, normalTest, rVec } from '../_shared/common';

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
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  if (x.length !== y.length) throw new InputError(`İki değişkenin gözlem sayısı aynı olmalı (${xName}: ${x.length}, ${yName}: ${y.length}).`);
  const n = x.length;
  if (n < 3) throw new InputError('En az 3 gözlem çifti gerekir.');

  const rx = rankAverage(x), ry = rankAverage(y);
  const tx = tieGroups(x), ty = tieGroups(y);
  const hasTies = tx.length > 0 || ty.length > 0;
  const d = rx.map((r, i) => r - ry[i]);
  const S = d.reduce((s, v) => s + v * v, 0);
  if (new Set(x).size === 1 || new Set(y).size === 1) throw new InputError('Değişkenlerden biri sabit; korelasyon hesaplanamaz.');
  const rs = pearson(rx, ry);
  const rsFormula = 1 - (6 * S) / (n * (n * n - 1));

  const warnings: string[] = [];
  let method = input.method;
  if (method === 'auto') method = n <= SPEARMAN_EXACT_MAX && !hasTies ? 'exact' : 't';
  if (method === 'exact' && n > SPEARMAN_EXACT_MAX) {
    method = 't';
    warnings.push(`Kesin dağılım n ≤ ${SPEARMAN_EXACT_MAX} için hesaplanır; t yaklaşımı kullanıldı.`);
  }
  if (method === 'exact' && hasTies) warnings.push('Eşit değerler var; kesin dağılım eşitlik olmadığı varsayımıyla kullanıldı (yaklaşık). R bu durumda t yaklaşımına geçer.');
  if (hasTies) warnings.push(`Eşit değerler var; rₛ sıraların Pearson korelasyonu olarak hesaplandı (= ${fmt(rs, 4)}). 1 − 6Σd²/(n(n² − 1)) formülü ${fmt(rsFormula, 4)} verir.`);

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
      rejectionText = `n = ${n} için bu α düzeyinde ret bölgesi oluşmaz; daha büyük örneklem gerekir.`;
    } else {
      critical = alternative === 'two.sided' ? `±r_tablo = ±${fmtFixed(rc)}` : alternative === 'greater' ? `r_tablo = ${fmtFixed(rc)}` : `r_tablo = −${fmtFixed(rc)}`;
      rejectionText = `Kesin dağılımdan, P(rₛ ≥ r_tablo) ≤ ${alternative === 'two.sided' ? 'α/2' : 'α'} koşulunu sağlayan en küçük değer r_tablo = ${fmt(rc, 3)} bulunur (kitaplardaki kritik rₛ tablosu).`;
      rejectionTex = alternative === 'two.sided' ? `|r_s| \\ge ${tex(rc, 3)}` : alternative === 'greater' ? `r_s \\ge ${tex(rc, 3)}` : `r_s \\le -${tex(rc, 3)}`;
    }
    methodSteps.push({
      title: 'Kesin p-değeri',
      tex: alternative === 'greater'
        ? `p = P(S \\le ${tex(S)}) ${texP(pValue)}`
        : alternative === 'less'
          ? `p = P(S \\ge ${tex(S)}) ${texP(pValue)}`
          : `p = 2 \\cdot \\min\\{P(S \\le ${tex(S)}),\\, P(S \\ge ${tex(S)})\\} ${texP(pValue)}`,
      text: `S = Σd² küçükse pozitif, büyükse negatif ilişki vardır. Olasılıklar n = ${n} için ${n}! = ${fmt([...Array(n)].reduce((a, _, i) => a * (i + 1), 1))} permütasyonun tümünden hesaplandı.`,
    });
    methodSteps.push({
      title: 'Karşılaştırma',
      tex: rc === null
        ? `\\text{Ret bölgesi yok} \\Rightarrow ${decisionTex(false)}`
        : (alternative === 'two.sided'
            ? `|r_s| = ${tex(Math.abs(rs), 3)} ${Math.abs(rs) >= rc - 1e-9 ? '\\ge' : '<'} r_{\\text{tablo}} = ${tex(rc, 3)}`
            : alternative === 'greater'
              ? `r_s = ${tex(rs, 3)} ${rs >= rc - 1e-9 ? '\\ge' : '<'} r_{\\text{tablo}} = ${tex(rc, 3)}`
              : `r_s = ${tex(rs, 3)} ${rs <= -rc + 1e-9 ? '\\le' : '>'} -r_{\\text{tablo}} = -${tex(rc, 3)}`) +
          ` \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    });
    const xs = [...dist.keys()].map((s) => 1 - (6 * s) / N3).reverse();
    const ps = [...dist.values()].reverse();
    chart = {
      kind: 'discrete', xs, ps, observed: rs, xLabel: 'rₛ', digits: 2,
      reject: xs.map((r) => rc !== null && (alternative === 'two.sided' ? Math.abs(r) >= rc - 1e-9 : alternative === 'greater' ? r >= rc - 1e-9 : r <= -rc + 1e-9)),
    };
    samplingText = `H₀ doğruysa Y sıralarının X sıralarına göre ${n}! düzeninin hepsi eşit olasılıklıdır; rₛ'nin kesin dağılımı bu permütasyonlardan elde edilir.`;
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
    rejectionText = `t dağılımı (sd = ${df}) tablosundan kritik değer bulunur.`;
    rejectionTex = alternative === 'two.sided' ? `|t| \\ge t_{\\alpha/2;\\,${df}} = ${tex(tc, 3)}` : alternative === 'greater' ? `t \\ge t_{\\alpha;\\,${df}} = ${tex(tc, 3)}` : `t \\le -t_{\\alpha;\\,${df}} = -${tex(tc, 3)}`;
    methodSteps.push({
      title: 't istatistiği',
      tex: `t = r_s \\sqrt{\\frac{n-2}{1-r_s^2}} = ${tex(rs, 4)} \\sqrt{\\frac{${df}}{1 - ${tex(rs, 4)}^2}} = ${tex(t, 4)}`,
    });
    methodSteps.push({
      title: 'p-değeri ve karşılaştırma',
      tex: (alternative === 'two.sided' ? `p = 2\\,P(t_{${df}} \\ge |${tex(t, 3)}|)` : alternative === 'greater' ? `p = P(t_{${df}} \\ge ${tex(t, 3)})` : `p = P(t_{${df}} \\le ${tex(t, 3)})`) + ` ${texP(pValue)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
    });
    chart = { kind: 'continuous', dist: 't', df, observed: t, critical: tc, alternative, xLabel: 't' };
    samplingText = `H₀ doğruysa t istatistiği yaklaşık olarak n − 2 = ${df} serbestlik dereceli t dağılımına uyar.`;
    samplingTex = `t = r_s\\sqrt{\\frac{n-2}{1-r_s^2}} \\;\\dot\\sim\\; t_{${df}}`;
  } else {
    const z = rs * Math.sqrt(n - 1);
    const nt = normalTest(z, alternative, alpha);
    pValue = nt.p; reject = nt.reject; critical = nt.critical; rejectionTex = nt.rejectionTex;
    rejectionText = 'Standart normal tablodan kritik değer bulunur (büyük örneklem yaklaşımı).';
    statistic = { name: 'z', value: z, tex: `z = ${tex(z, 3)}` };
    methodSteps.push({ title: 'z istatistiği', tex: `z = r_s \\sqrt{n - 1} = ${tex(rs, 4)} \\sqrt{${n - 1}} = ${tex(z, 4)}` });
    methodSteps.push({ title: 'p-değeri ve karşılaştırma', tex: nt.pTex });
    chart = { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' };
    samplingText = 'n büyük olduğunda rₛ yaklaşık N(0, 1/(n − 1)) dağılır; z = rₛ√(n − 1) standart normal dağılıma uyar.';
    samplingTex = `z = r_s\\sqrt{n - 1} \\;\\dot\\sim\\; N(0, 1)`;
  }

  const steps: Step[] = [
    {
      title: 'Sıralar ve sıra farkları',
      text: `${xName} ve ${yName} ayrı ayrı küçükten büyüğe sıralanır${hasTies ? ' (eşitlere ortalama sıra)' : ''}; her çift için d = R(X) − R(Y).`,
      table: {
        headers: ['i', xName, `R(${xName})`, yName, `R(${yName})`, 'd', 'd²'],
        rows: x.map((_, i) => [i + 1, fmt(x[i]), fmt(rx[i]), fmt(y[i]), fmt(ry[i]), fmt(d[i]), fmt(d[i] * d[i])]),
        rowClass: d.map((v) => (v === 0 ? undefined : v > 0 ? 'pos' : 'neg')),
      },
    },
    {
      title: 'Spearman katsayısı',
      tex: `\\sum d_i = ${tex(d.reduce((a, b) => a + b, 0) + 0)} \\;\\checkmark, \\qquad S = \\sum d_i^2 = ${tex(S)} \\\\ ` +
        (hasTies
          ? `r_s = \\operatorname{Pearson}(R_X, R_Y) = ${tex(rs, 4)} \\qquad (1 - \\tfrac{6 \\cdot ${tex(S)}}{${n}(${n}^2 - 1)} = ${tex(rsFormula, 4)})`
          : `r_s = 1 - \\frac{6 \\cdot ${tex(S)}}{${n}(${n}^2 - 1)} = 1 - \\frac{${tex(6 * S)}}{${n * (n * n - 1)}} = ${tex(rs, 4)}`),
    },
    ...methodSteps,
  ];

  const strength = Math.abs(rs) < 0.1 ? 'ihmal edilebilir' : Math.abs(rs) < 0.3 ? 'zayıf' : Math.abs(rs) < 0.7 ? 'orta' : 'güçlü';
  const dirTxt = rs >= 0 ? 'pozitif (aynı yönlü)' : 'negatif (ters yönlü)';
  const core = {
    'two.sided': `${xName} ile ${yName} arasında monoton bir ilişki olduğunu`,
    greater: `${xName} ile ${yName} arasında pozitif bir ilişki olduğunu`,
    less: `${xName} ile ${yName} arasında negatif bir ilişki olduğunu`,
  }[alternative];
  const interpretation = `${decisionHead(alpha, pValue, reject)} ${core.charAt(0).toUpperCase() + core.slice(1)} söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}. Örnekteki ilişki ${strength}, ${dirTxt}: rₛ = ${fmt(rs, 3)}` +
    (rs >= 0 ? ` (${xName} arttıkça ${yName} de artma eğiliminde).` : ` (${xName} arttıkça ${yName} azalma eğiliminde).`);

  const rCode = [
    `x <- ${rVec(x)}   # ${xName}`,
    `y <- ${rVec(y)}   # ${yName}`,
    `cor.test(x, y, method = "spearman", alternative = "${alternative}", exact = ${method === 'exact' ? 'TRUE' : 'FALSE'})`,
    ...(method === 'z' ? ['# R z yaklaşımını vermez; exact = FALSE ile t yaklaşımını verir. rho değeri aynıdır.'] : []),
    '# Not: R istatistik olarak S = Σd² raporlar.',
  ].join('\n');

  return {
    hypotheses: {
      verbal: {
        'two.sided': `H₀: ${xName} ile ${yName} arasında monoton ilişki yoktur. H₁: İki değişken arasında monoton ilişki vardır.`,
        greater: `H₀: ${xName} ile ${yName} arasında ilişki yoktur. H₁: İki değişken arasında pozitif (aynı yönlü) ilişki vardır.`,
        less: `H₀: ${xName} ile ${yName} arasında ilişki yoktur. H₁: İki değişken arasında negatif (ters yönlü) ilişki vardır.`,
      }[alternative],
      h0: 'H_0: \\rho_s = 0',
      h1: `H_1: \\rho_s ${ALT_TEX[alternative]} 0`,
    },
    testChoice: {
      name: 'Spearman Sıra Korelasyonu',
      reason: 'İki değişken arasındaki ilişki inceleniyor. Değişkenlerden en az biri sıralayıcı ya da iki değişkenli normallik varsayılamadığı için Pearson yerine, sıralar üzerinden hesaplanan ve monoton ilişkiyi ölçen Spearman korelasyonu seçildi.',
    },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n} gözlem çifti. ${method === 'exact' ? 'Küçük örneklem: kesin dağılım.' : method === 't' ? 't yaklaşımı.' : 'Büyük örneklem: z yaklaşımı.'}` },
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
