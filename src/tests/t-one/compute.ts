import { InputError, type Alternative, type Solution, type Step } from '../../core/types';
import { fmt, tex } from '../../core/utils/format';
import { qt } from '../../core/distributions/continuous';
import { qnorm } from '../../core/distributions/normal';
import { names } from '../_shared/location';
import { assumptionCheck } from '../_shared/assumptions';
import { ALT_TEX, cap, decisionHead, effectLabel, mean, normalTest, rVec, tTest } from '../_shared/common';

export interface TOneInput {
  mode: 'one' | 'paired';
  x: number[];
  y?: number[];
  m0?: number;
  sigma?: number;
  alternative: Alternative;
  alpha: number;
  method: 't' | 'z' | 'auto';
  labels?: { variable?: string; unit?: string; x?: string; y?: string };
}

export function compute(input: TOneInput): Solution {
  const { mode, alternative, alpha } = input;
  const m0 = mode === 'paired' ? 0 : (input.m0 ?? 0);
  const N = names(input as any);
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const x = input.x, y = input.y ?? [];
  if (mode === 'paired' && y.length !== x.length) throw new InputError(`Eşleştirilmiş veride iki sütunun uzunluğu aynı olmalı (${N.xName}: ${x.length}, ${N.yName}: ${y.length}).`);
  const d = mode === 'paired' ? x.map((v, i) => v - y[i]) : x;
  const n = d.length;
  if (n < 2) throw new InputError('En az 2 gözlem gerekir.');
  const useZ = input.method === 'z';
  if (useZ && !(input.sigma && input.sigma > 0)) throw new InputError('z testi için bilinen anakütle standart sapması σ girilmeli.');

  const xbar = mean(d);
  const ss = d.reduce((s, v) => s + (v - xbar) ** 2, 0);
  const s = Math.sqrt(ss / (n - 1));
  if (!useZ && s === 0) throw new InputError('Tüm değerler aynı (s = 0); t istatistiği hesaplanamaz.');
  const sd = useZ ? input.sigma! : s;
  const se = sd / Math.sqrt(n);
  const stat = (xbar - m0) / se;
  const df = n - 1;
  const res = useZ ? normalTest(stat, alternative, alpha) : tTest(stat, df, alternative, alpha);
  const crit = useZ ? (res as ReturnType<typeof normalTest>).zc : (res as ReturnType<typeof tTest>).tc;
  const ciQ = useZ ? qnorm(1 - alpha / 2) : qt(1 - alpha / 2, df);
  const ci = [xbar - ciQ * se, xbar + ciQ * se];

  const chk = assumptionCheck([{ name: mode === 'paired' ? 'farklar (d)' : 'veri', values: d }], { alternative: 'Wilcoxon işaret sıralaması testi' });
  const warnings: string[] = [...chk.warnings];

  const sym = mode === 'paired' ? 'd' : 'x';
  const mu = mode === 'paired' ? '\\mu_D' : '\\mu';
  const ref = tex(m0);
  const steps: Step[] = [chk.step];
  if (n <= 30) steps.push({
    title: mode === 'paired' ? 'Farklar' : 'Veri',
    table: {
      headers: mode === 'paired' ? ['i', N.xName, N.yName, `d = ${N.xName} − ${N.yName}`, '(d − d̄)²'] : ['i', 'x', '(x − x̄)²'],
      rows: d.map((v, i) => mode === 'paired' ? [i + 1, fmt(x[i]), fmt(y[i]), fmt(v), fmt((v - xbar) ** 2, 4)] : [i + 1, fmt(v), fmt((v - xbar) ** 2, 4)]),
    },
  });
  steps.push({
    title: 'Ortalama ve standart sapma',
    tex: `\\bar ${sym} = \\frac{${tex(d.reduce((a, b) => a + b, 0), 4)}}{${n}} = ${tex(xbar, 4)}` +
      (useZ ? ` \\qquad \\sigma = ${tex(sd, 4)} \\;(\\text{bilinen})` : ` \\qquad s_{${sym}} = \\sqrt{\\frac{${tex(ss, 4)}}{${n - 1}}} = ${tex(s, 4)}`),
  });
  steps.push({
    title: `${useZ ? 'z' : 't'} istatistiği`,
    tex: `${useZ ? 'z' : 't'} = \\frac{\\bar ${sym} - ${ref}}{${useZ ? '\\sigma' : `s_{${sym}}`} / \\sqrt{n}} = \\frac{${tex(xbar, 4)} - ${ref}}{${tex(sd, 4)} / \\sqrt{${n}}} = \\frac{${tex(xbar - m0, 4)}}{${tex(se, 4)}} = ${tex(stat, 4)}`,
  });
  steps.push({ title: 'p-değeri ve karşılaştırma', tex: res.pTex });
  steps.push({
    title: `%${fmt(100 * (1 - alpha))} güven aralığı`,
    tex: `\\bar ${sym} \\pm ${useZ ? 'z' : 't'}_{\\alpha/2} \\cdot SE = ${tex(xbar, 4)} \\pm ${tex(ciQ, 3)} \\cdot ${tex(se, 4)} = [${tex(ci[0], 4)};\\; ${tex(ci[1], 4)}]`,
    text: alternative === 'two.sided' ? `${fmt(m0)} aralığın ${m0 >= ci[0] && m0 <= ci[1] ? 'içinde' : 'dışında'}; bu, çift yönlü test kararıyla tutarlıdır.` : undefined,
  });

  const dEff = (xbar - m0) / s;
  const rel = { 'two.sided': 'farklı olduğunu', less: 'küçük olduğunu', greater: 'büyük olduğunu' }[alternative];
  const subject = mode === 'paired' ? `${N.xName} ve ${N.yName} ölçümleri arasındaki farkların ortalamasının sıfırdan` : `${cap(N.varName)} ortalamasının ${fmt(m0)}${N.unit} değerinden`;
  const interpretation = `${decisionHead(alpha, res.p, res.reject)} ${subject} ${rel} söylemek için yeterli kanıt ${res.reject ? 'vardır' : 'yoktur'}. Örnek ortalaması ${fmt(xbar, 3)}${mode === 'paired' ? '' : N.unit}; %${fmt(100 * (1 - alpha))} güven aralığı [${fmt(ci[0], 3)}; ${fmt(ci[1], 3)}].`;

  const verbal = mode === 'paired'
    ? `H₀: ${N.xName} ve ${N.yName} ortalamaları arasında fark yoktur (μ_D = 0). H₁: ${{ 'two.sided': 'Fark vardır', greater: `${N.xName} ortalaması daha büyüktür`, less: `${N.xName} ortalaması daha küçüktür` }[alternative]}.`
    : `H₀: ${cap(N.varName)} ortalaması ${fmt(m0)}${N.unit} değerine eşittir. H₁: Ortalama ${fmt(m0)}${N.unit} değerinden ${{ 'two.sided': 'farklıdır', greater: 'büyüktür', less: 'küçüktür' }[alternative]}.`;

  const rLines = [`x <- ${rVec(x)}`];
  if (mode === 'paired') rLines.push(`y <- ${rVec(y)}`);
  if (useZ) {
    rLines.push(mode === 'paired' ? 'd <- x - y' : 'd <- x', `z <- (mean(d) - ${m0}) / (${sd} / sqrt(length(d)))`,
      alternative === 'two.sided' ? 'p <- 2 * pnorm(-abs(z))' : alternative === 'greater' ? 'p <- pnorm(z, lower.tail = FALSE)' : 'p <- pnorm(z)', 'c(z = z, p = p)');
  } else {
    rLines.push(mode === 'paired' ? `t.test(x, y, paired = TRUE, alternative = "${alternative}", conf.level = ${1 - alpha})` : `t.test(x, mu = ${m0}, alternative = "${alternative}", conf.level = ${1 - alpha})`);
  }

  return {
    hypotheses: { verbal, h0: `H_0: ${mu} = ${ref}`, h1: `H_1: ${mu} ${ALT_TEX[alternative]} ${ref}` },
    testChoice: {
      name: `${mode === 'paired' ? 'Eşleştirilmiş' : 'Tek örneklem'} ${useZ ? 'z' : 't'} testi`,
      reason: (mode === 'paired' ? 'Aynı birimlerde iki ölçüm var; farkların ortalaması sınanıyor. ' : 'Tek örneklemin ortalaması bir değere karşı sınanıyor. ') +
        (useZ ? 'Anakütle standart sapması bilindiği için z testi kullanıldı.' : 'Anakütle standart sapması bilinmediği için örneklem standart sapmasıyla t testi kullanıldı.') +
        ' Aralıklı/oranlı veri ve normallik (ya da n ≥ 30) varsayılıyor.',
    },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n}${useZ ? `; σ = ${fmt(sd)}` : `; sd = n − 1 = ${df}`}.` },
    samplingDist: useZ
      ? { exact: true, text: 'H₀ doğruysa ve σ biliniyorsa standartlaştırılmış ortalama standart normal dağılır.', tex: `z = \\frac{\\bar ${sym} - ${ref}}{\\sigma/\\sqrt{n}} \\sim N(0, 1)` }
      : { exact: true, text: `H₀ doğruysa ve veri normal dağılıyorsa t istatistiği ${df} serbestlik dereceli t dağılımına uyar.`, tex: `t = \\frac{\\bar ${sym} - ${ref}}{s/\\sqrt{n}} \\sim t_{n-1} = t_{${df}}` },
    rejection: { text: `${useZ ? 'Standart normal' : 't'} tablosundan kritik değer bulunur.`, tex: res.rejectionTex, critical: res.critical },
    steps,
    statistic: { name: useZ ? 'z' : 't', value: stat, tex: `${useZ ? 'z' : 't'} = ${tex(stat, 3)}` },
    pValue: res.p,
    decision: res.reject ? 'reject' : 'fail',
    interpretation,
    effectSize: { name: 'd', value: dEff, text: `Cohen d = (x̄ − μ₀)/s = ${fmt(dEff, 3)} (${effectLabel(Math.abs(dEff), [0.2, 0.5, 0.8])} etki)` },
    chart: { kind: 'continuous', dist: useZ ? 'normal' : 't', df, observed: stat, critical: crit, alternative, xLabel: useZ ? 'z' : 't' },
    warnings,
    rCode: rLines.join('\n'),
  };
}
