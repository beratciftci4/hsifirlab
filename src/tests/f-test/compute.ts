import { InputError, type Alternative, type Solution } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pf, qf } from '../../core/distributions/continuous';
import { ALT_TEX, decisionHead, decisionTex, mean, rVec, variance } from '../_shared/common';

export interface FTestInput {
  x: number[];
  y: number[];
  alternative: Alternative;
  alpha: number;
  labels?: { x?: string; y?: string; variable?: string };
}

export function fTest(x: number[], y: number[], alternative: Alternative, alpha: number) {
  const n1 = x.length, n2 = y.length;
  const v1 = variance(x), v2 = variance(y);
  const F = v1 / v2, d1 = n1 - 1, d2 = n2 - 1;
  const lower = pf(F, d1, d2);
  const p = alternative === 'two.sided' ? Math.min(1, 2 * Math.min(lower, 1 - lower)) : alternative === 'greater' ? 1 - lower : lower;
  const q = alternative === 'two.sided' ? alpha / 2 : alpha;
  const hiC = qf(1 - q, d1, d2), loC = qf(q, d1, d2);
  return { F, d1, d2, v1, v2, p, hiC, loC, reject: p <= alpha + 1e-12 };
}

export function compute(input: FTestInput): Solution {
  const { x, y, alternative, alpha } = input;
  const g1 = input.labels?.x?.trim() || 'X', g2 = input.labels?.y?.trim() || 'Y';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  if (x.length < 2 || y.length < 2) throw new InputError('Her grupta en az 2 gözlem gerekir.');
  const r = fTest(x, y, alternative, alpha);
  if (r.v2 === 0) throw new InputError('2. grubun varyansı sıfır; F hesaplanamaz.');
  const regionTex = alternative === 'two.sided'
    ? `F \\le ${tex(r.loC, 4)} \\;\\text{ veya }\\; F \\ge ${tex(r.hiC, 4)}`
    : alternative === 'greater' ? `F \\ge F_{\\alpha;\\,${r.d1},${r.d2}} = ${tex(r.hiC, 4)}` : `F \\le F_{1-\\alpha;\\,${r.d1},${r.d2}} = ${tex(r.loC, 4)}`;
  const crit = alternative === 'two.sided' ? `${fmt(r.loC, 3)} ve ${fmt(r.hiC, 3)}` : alternative === 'greater' ? `F = ${fmt(r.hiC, 3)}` : `F = ${fmt(r.loC, 3)}`;
  return {
    hypotheses: {
      verbal: `H₀: ${g1} ve ${g2} gruplarının varyansları eşittir. H₁: ${{ 'two.sided': 'Varyanslar farklıdır', greater: `${g1} grubunun varyansı daha büyüktür`, less: `${g1} grubunun varyansı daha küçüktür` }[alternative]}.`,
      h0: 'H_0: \\sigma_1^2 = \\sigma_2^2', h1: `H_1: \\sigma_1^2 ${ALT_TEX[alternative]} \\sigma_2^2`,
    },
    testChoice: { name: 'F testi (iki varyans)', reason: 'İki bağımsız grubun varyansları karşılaştırılıyor; veri aralıklı/oranlı ve normal dağıldığı varsayılıyor.' },
    alphaAndN: { alpha, n: x.length + y.length, text: `α = ${fmt(alpha)}; n₁ = ${x.length} (${g1}), n₂ = ${y.length} (${g2}); sd = (${r.d1}, ${r.d2}).` },
    samplingDist: { exact: true, text: 'H₀ doğruysa ve anakütleler normalse varyans oranı F dağılımına uyar.', tex: `F = \\frac{s_1^2}{s_2^2} \\sim F_{${r.d1},\\,${r.d2}}` },
    rejection: { text: alternative === 'two.sided' ? 'F dağılımı simetrik olmadığından alt ve üst kritik değerler ayrı bulunur.' : 'F tablosundan kritik değer bulunur.', tex: `\\text{Ret bölgesi: } ${regionTex}`, critical: crit },
    steps: [
      { title: 'Örneklem varyansları', tex: `\\bar x_1 = ${tex(mean(x), 4)},\\; s_1^2 = ${tex(r.v1, 4)} \\qquad \\bar x_2 = ${tex(mean(y), 4)},\\; s_2^2 = ${tex(r.v2, 4)}` },
      { title: 'F istatistiği', tex: `F = \\frac{s_1^2}{s_2^2} = \\frac{${tex(r.v1, 4)}}{${tex(r.v2, 4)}} = ${tex(r.F, 4)}` },
      { title: 'p-değeri ve karşılaştırma', tex: `p ${texP(r.p)} \\;\\Rightarrow\\; ${decisionTex(r.reject)}` },
    ],
    statistic: { name: 'F', value: r.F, tex: `F = ${tex(r.F, 3)}` },
    pValue: r.p,
    decision: r.reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, r.p, r.reject)} Varyansların ${{ 'two.sided': 'farklı olduğunu', greater: `${g1} grubunda daha büyük olduğunu`, less: `${g1} grubunda daha küçük olduğunu` }[alternative]} söylemek için yeterli kanıt ${r.reject ? 'vardır' : 'yoktur'}. Standart sapmalar: ${g1} ${fmt(Math.sqrt(r.v1), 3)}, ${g2} ${fmt(Math.sqrt(r.v2), 3)}.` +
      (alternative === 'two.sided' ? ` Bağımsız t testinde ${r.reject ? 'Welch (eşit olmayan varyans)' : 'havuzlanmış varyanslı (Student)'} formül kullanılabilir.` : ''),
    chart: { kind: 'continuous', dist: 'f', df: r.d1, df2: r.d2, observed: r.F, critical: r.hiC, criticalLow: r.loC, alternative, xLabel: 'F' },
    warnings: [],
    rCode: [`x <- ${rVec(x)}   # ${g1}`, `y <- ${rVec(y)}   # ${g2}`, `var.test(x, y, alternative = "${alternative}")`].join('\n'),
  };
}
