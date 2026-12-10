import { InputError, type Alternative, type Solution } from '../../core/types';
import { fmt, tex } from '../../core/utils/format';
import { qnorm } from '../../core/distributions/normal';
import { ALT_TEX, decisionHead, normalTest, rStr } from '../_shared/common';

export interface TwoPropInput {
  x1: number; n1: number; x2: number; n2: number;
  alternative: Alternative;
  alpha: number;
  correct: boolean;
  labels?: { g1?: string; g2?: string; success?: string };
}

export function compute(input: TwoPropInput): Solution {
  const { x1, n1, x2, n2, alternative, alpha, correct } = input;
  const g1 = input.labels?.g1?.trim() || '1. grup', g2 = input.labels?.g2?.trim() || '2. grup';
  const succ = input.labels?.success?.trim() || 'başarı';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  for (const [v, nm] of [[x1, 'x₁'], [n1, 'n₁'], [x2, 'x₂'], [n2, 'n₂']] as const)
    if (!Number.isInteger(v) || v < 0) throw new InputError(`${nm} negatif olmayan bir tam sayı olmalı.`);
  if (n1 < 1 || n2 < 1) throw new InputError('Deneme sayıları en az 1 olmalı.');
  if (x1 > n1 || x2 > n2) throw new InputError('Başarı sayısı deneme sayısından büyük olamaz.');
  const p1 = x1 / n1, p2 = x2 / n2, p = (x1 + x2) / (n1 + n2);
  if (p === 0 || p === 1) throw new InputError('Tüm gözlemler aynı kategoride; oranlar karşılaştırılamaz.');
  const inv = 1 / n1 + 1 / n2;
  const se = Math.sqrt(p * (1 - p) * inv);
  const delta = p1 - p2;
  const yates = correct ? Math.min(0.5, Math.abs(delta) / inv) : 0;
  const z = Math.sign(delta) * Math.max(0, Math.abs(delta) - yates * inv) / se;
  const nt = normalTest(z, alternative, alpha);
  const seCi = Math.sqrt((p1 * (1 - p1)) / n1 + (p2 * (1 - p2)) / n2);
  const h = qnorm(1 - alpha / 2) * seCi;
  const ci = [delta - h, delta + h];

  const warnings: string[] = [];
  const exp = [n1 * p, n1 * (1 - p), n2 * p, n2 * (1 - p)];
  if (Math.min(...exp) < 5) warnings.push(`Beklenen sayılardan en küçüğü ${fmt(Math.min(...exp), 2)} < 5: normal yaklaşım güvenilir olmayabilir; Fisher kesin testini kullanın.`);

  const ccTex = correct ? ` - ${tex(yates, 4)}\\left(\\frac{1}{${n1}} + \\frac{1}{${n2}}\\right)` : '';
  return {
    hypotheses: {
      verbal: alternative === 'two.sided' ? `H₀: ${g1} ve ${g2} gruplarında ${succ} oranları eşittir. H₁: Oranlar farklıdır.` : `H₀: Oranlar eşittir. H₁: ${g1} grubunun ${succ} oranı ${g2} grubununkinden ${alternative === 'greater' ? 'büyüktür' : 'küçüktür'}.`,
      h0: 'H_0: p_1 = p_2', h1: `H_1: p_1 ${ALT_TEX[alternative]} p_2`,
    },
    testChoice: { name: 'İki bağımsız oran için z testi', reason: `İki bağımsız grupta iki kategorili (${succ} / değil) bir değişkenin oranları karşılaştırılıyor; örneklemler normal yaklaşım için yeterince büyük.` },
    alphaAndN: { alpha, n: n1 + n2, text: `α = ${fmt(alpha)}; n₁ = ${n1} (${g1}), n₂ = ${n2} (${g2}).` },
    samplingDist: { exact: false, text: 'H₀ doğruysa ve örneklemler büyükse p̂₁ − p̂₂ yaklaşık normal dağılır; standartlaştırılmış değer standart normaldir.', tex: `z = \\frac{\\hat p_1 - \\hat p_2}{\\sqrt{\\hat p(1-\\hat p)\\left(\\frac{1}{n_1}+\\frac{1}{n_2}\\right)}} \\;\\dot\\sim\\; N(0, 1)` },
    rejection: { text: alternative === 'two.sided' ? 'Çift yönlü test: ret bölgesi iki kuyrukta.' : `Tek yönlü test: ret bölgesi ${alternative === 'greater' ? 'sağ' : 'sol'} kuyrukta.`, tex: `\\text{Ret bölgesi: } ${nt.rejectionTex}`, critical: nt.critical },
    steps: [
      {
        title: 'Oranlar',
        table: {
          headers: ['Grup', `${succ} (x)`, 'n', 'Oran p̂'],
          rows: [[g1, x1, n1, fmt(p1, 4)], [g2, x2, n2, fmt(p2, 4)], ['Birleşik', x1 + x2, n1 + n2, fmt(p, 4)]],
          rowClass: ['g1', 'g2', 'total'],
        },
        tex: `\\hat p = \\frac{x_1 + x_2}{n_1 + n_2} = \\frac{${x1 + x2}}{${n1 + n2}} = ${tex(p, 4)}`,
      },
      {
        title: 'Standart hata ve z',
        text: correct ? `Süreklilik düzeltmesi: farktan ${fmt(yates, 4)} × (1/n₁ + 1/n₂) çıkarılır (R prop.test ile aynı).` : undefined,
        tex: `SH = \\sqrt{${tex(p, 4)}(1 - ${tex(p, 4)})\\left(\\frac{1}{${n1}} + \\frac{1}{${n2}}\\right)} = ${tex(se, 4)} \\\\ z = \\frac{${correct ? '|' : ''}${tex(p1, 4)} - ${tex(p2, 4)}${correct ? '|' : ''}${ccTex}}{${tex(se, 4)}} = ${tex(z, 4)}`,
      },
      { title: 'p-değeri ve karşılaştırma', tex: nt.pTex },
    ],
    statistic: { name: 'z', value: z, tex: `z = ${tex(z, 3)}` },
    pValue: nt.p,
    decision: nt.reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, nt.p, nt.reject)} ${nt.reject ? `${g1} (%${fmt(p1 * 100, 1)}) ile ${g2} (%${fmt(p2 * 100, 1)}) gruplarının ${succ} oranları arasında anlamlı fark vardır.` : `${succ} oranlarının farklı olduğunu söylemek için yeterli kanıt yoktur (%${fmt(p1 * 100, 1)} ve %${fmt(p2 * 100, 1)}).`} p₁ − p₂ için %${fmt((1 - alpha) * 100)} güven aralığı: [${fmt(ci[0], 4)}; ${fmt(ci[1], 4)}].`,
    effectSize: { name: 'p̂₁ − p̂₂', value: delta, text: `p̂₁ − p̂₂ = ${fmt(delta, 4)}` },
    chart: { kind: 'continuous', dist: 'normal', observed: z, critical: nt.zc, alternative, xLabel: 'z' },
    warnings,
    rCode: [
      `prop.test(x = c(${x1}, ${x2}), n = c(${n1}, ${n2}), alternative = ${rStr(alternative)},`,
      `          conf.level = ${1 - alpha}, correct = ${correct ? 'TRUE' : 'FALSE'})   # ${g1}, ${g2}`,
      '# R χ² = z² raporlar; tek yönlü testte z = ±√χ²',
    ].join('\n'),
  };
}
