import { InputError, type Alternative, type Solution, type Step } from '../../core/types';
import { fmt, tex } from '../../core/utils/format';
import { qt } from '../../core/distributions/continuous';
import { fTest } from '../f-test/compute';
import { assumptionCheck } from '../_shared/assumptions';
import { ALT_TEX, decisionHead, effectLabel, mean, rVec, tTest, variance } from '../_shared/common';

export interface TIndInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  method: 'auto' | 'student' | 'welch';
  labels?: { x?: string; y?: string; variable?: string };
}

export function compute(input: TIndInput): Solution {
  const { x, y, alternative, alpha } = input;
  const g1 = input.labels?.x?.trim() || 'X', g2 = input.labels?.y?.trim() || 'Y';
  const varName = input.labels?.variable?.trim() || 'değişken';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const n1 = x.length, n2 = y.length;
  if (n1 < 2 || n2 < 2) throw new InputError('Her grupta en az 2 gözlem gerekir.');
  const m1 = mean(x), m2 = mean(y), v1 = variance(x), v2 = variance(y);
  if (v1 + v2 === 0) throw new InputError('İki grubun varyansı da sıfır; t hesaplanamaz.');

  const steps: Step[] = [{
    title: 'Grup istatistikleri',
    table: {
      headers: ['Grup', 'n', 'Ortalama', 'Varyans s²', 'Std. sapma s'],
      rows: [[g1, n1, fmt(m1, 4), fmt(v1, 4), fmt(Math.sqrt(v1), 4)], [g2, n2, fmt(m2, 4), fmt(v2, 4), fmt(Math.sqrt(v2), 4)]],
      rowClass: ['g1', 'g2'],
    },
  }];

  const chk = assumptionCheck([{ name: g1, values: x }, { name: g2, values: y }], { levene: true, alternative: 'Mann-Whitney U testi' });
  steps.push(chk.step);
  let method = input.method;
  if (method === 'auto') {
    const f = fTest(x, y, 'two.sided', 0.05);
    method = f.reject ? 'welch' : 'student';
    steps.push({
      title: 'Varyans eşitliği (F testi, α = 0,05)',
      tex: `F = \\frac{s_1^2}{s_2^2} = ${tex(f.F, 4)}, \\quad p = ${tex(f.p, 4)} \\;\\Rightarrow\\; ${f.reject ? '\\text{varyanslar farklı: Welch}' : '\\text{varyanslar eşit kabul: Student}'}`,
    });
  }

  let se: number, df: number;
  if (method === 'student') {
    const sp2 = ((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2);
    se = Math.sqrt(sp2 * (1 / n1 + 1 / n2));
    df = n1 + n2 - 2;
    steps.push({
      title: 'Havuzlanmış varyans ve standart hata',
      tex: `s_p^2 = \\frac{${n1 - 1} \\cdot ${tex(v1, 4)} + ${n2 - 1} \\cdot ${tex(v2, 4)}}{${n1} + ${n2} - 2} = ${tex(sp2, 4)} \\qquad SE = \\sqrt{${tex(sp2, 4)}\\left(\\frac{1}{${n1}} + \\frac{1}{${n2}}\\right)} = ${tex(se, 4)}`,
    });
  } else {
    const a = v1 / n1, b = v2 / n2;
    se = Math.sqrt(a + b);
    df = (a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1));
    steps.push({
      title: 'Standart hata ve Welch serbestlik derecesi',
      tex: `SE = \\sqrt{\\frac{${tex(v1, 4)}}{${n1}} + \\frac{${tex(v2, 4)}}{${n2}}} = ${tex(se, 4)} \\qquad sd = \\frac{(${tex(a, 4)} + ${tex(b, 4)})^2}{\\frac{${tex(a, 4)}^2}{${n1 - 1}} + \\frac{${tex(b, 4)}^2}{${n2 - 1}}} = ${tex(df, 2)}`,
    });
  }
  const t = (m1 - m2) / se;
  const res = tTest(t, df, alternative, alpha);
  steps.push({ title: 't istatistiği', tex: `t = \\frac{\\bar x_1 - \\bar x_2}{SE} = \\frac{${tex(m1, 4)} - ${tex(m2, 4)}}{${tex(se, 4)}} = ${tex(t, 4)}` });
  steps.push({ title: 'p-değeri ve karşılaştırma', tex: res.pTex });
  const q = qt(1 - alpha / 2, df);
  const ci = [m1 - m2 - q * se, m1 - m2 + q * se];
  steps.push({ title: `Fark için %${fmt(100 * (1 - alpha))} güven aralığı`, tex: `(\\bar x_1 - \\bar x_2) \\pm t_{\\alpha/2} \\cdot SE = ${tex(m1 - m2, 4)} \\pm ${tex(q, 3)} \\cdot ${tex(se, 4)} = [${tex(ci[0], 4)};\\; ${tex(ci[1], 4)}]` });

  const pooledSd = Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / (n1 + n2 - 2));
  const d = (m1 - m2) / pooledSd;
  const warnings: string[] = chk.warnings.filter((w) => !w.startsWith('Levene') || method === 'student');
  const isWelch = method === 'welch';

  return {
    hypotheses: {
      verbal: `H₀: ${g1} ve ${g2} gruplarının ${varName} ortalamaları eşittir. H₁: ${{ 'two.sided': 'Ortalamalar farklıdır', greater: `${g1} grubunun ortalaması daha büyüktür`, less: `${g1} grubunun ortalaması daha küçüktür` }[alternative]}.`,
      h0: 'H_0: \\mu_1 = \\mu_2', h1: `H_1: \\mu_1 ${ALT_TEX[alternative]} \\mu_2`,
    },
    testChoice: {
      name: `Bağımsız iki örneklem t testi (${isWelch ? 'Welch' : 'Student, havuzlanmış varyans'})`,
      reason: `İki bağımsız grubun ortalamaları karşılaştırılıyor; veri aralıklı/oranlı ve normal (ya da n ≥ 30). ${isWelch ? 'Varyanslar eşit kabul edilmediği için Welch formülü kullanıldı.' : 'Varyanslar eşit kabul edildiği için havuzlanmış varyans kullanıldı.'}`,
    },
    alphaAndN: { alpha, n: n1 + n2, text: `α = ${fmt(alpha)}; n₁ = ${n1} (${g1}), n₂ = ${n2} (${g2}); sd = ${isWelch ? fmt(df, 2) : df}.` },
    samplingDist: { exact: !isWelch, text: isWelch ? 'H₀ doğruysa t istatistiği yaklaşık olarak Welch serbestlik dereceli t dağılımına uyar.' : 'H₀ doğruysa ve varyanslar eşitse t istatistiği n₁ + n₂ − 2 serbestlik dereceli t dağılımına uyar.', tex: `t \\sim t_{${isWelch ? tex(df, 2) : df}}` },
    rejection: { text: 't tablosundan kritik değer bulunur.', tex: res.rejectionTex, critical: res.critical },
    steps,
    statistic: { name: 't', value: t, tex: `t = ${tex(t, 3)}` },
    pValue: res.p,
    decision: res.reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, res.p, res.reject)} ${g1} ve ${g2} gruplarının ${varName} ortalamalarının ${{ 'two.sided': 'farklı olduğunu', greater: `${g1} grubunda daha büyük olduğunu`, less: `${g1} grubunda daha küçük olduğunu` }[alternative]} söylemek için yeterli kanıt ${res.reject ? 'vardır' : 'yoktur'}. Ortalamalar ${fmt(m1, 3)} ve ${fmt(m2, 3)}; fark için %${fmt(100 * (1 - alpha))} güven aralığı [${fmt(ci[0], 3)}; ${fmt(ci[1], 3)}].`,
    effectSize: { name: 'd', value: d, text: `Cohen d = ${fmt(d, 3)} (${effectLabel(Math.abs(d), [0.2, 0.5, 0.8])} etki)` },
    chart: { kind: 'continuous', dist: 't', df, observed: t, critical: res.tc, alternative, xLabel: 't' },
    warnings,
    rCode: [`x <- ${rVec(x)}   # ${g1}`, `y <- ${rVec(y)}   # ${g2}`, ...(input.method === 'auto' ? ['var.test(x, y)   # varyans eşitliği'] : []), `t.test(x, y, var.equal = ${isWelch ? 'FALSE' : 'TRUE'}, alternative = "${alternative}", conf.level = ${1 - alpha})`].join('\n'),
  };
}
