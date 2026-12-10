import { InputError, type Solution } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { decisionHead, decisionTex, effectLabel, rStr } from '../_shared/common';

export interface GofInput {
  categories: { name?: string; observed: number; p?: number }[];  // p boşsa eşit dağılım
  estimated?: number;  // veriden tahmin edilen parametre sayısı (m)
  alpha: number;
  labels?: { variable?: string };
}

export function compute(input: GofInput): Solution {
  const { alpha } = input;
  const m = input.estimated ?? 0;
  const cats = input.categories;
  const k = cats.length;
  const varName = input.labels?.variable?.trim() || 'değişken';
  if (!(alpha > 0 && alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  if (k < 2) throw new InputError('En az iki kategori gerekir.');
  for (const c of cats) if (!Number.isInteger(c.observed) || c.observed < 0) throw new InputError('Gözlenen frekanslar negatif olmayan tam sayılar olmalı.');
  const given = cats.filter((c) => c.p !== undefined && !Number.isNaN(c.p));
  if (given.length && given.length !== k) throw new InputError('Beklenen oranları ya tüm kategoriler için girin ya da hepsini boş bırakın (eşit dağılım).');
  if (given.some((c) => (c.p as number) <= 0)) throw new InputError('Beklenen oranlar pozitif olmalı.');
  const rawP = given.length ? cats.map((c) => c.p as number) : cats.map(() => 1);
  const sumP = rawP.reduce((a, b) => a + b, 0);
  const p = rawP.map((v) => v / sumP);
  const rescaled = given.length > 0 && Math.abs(sumP - 1) > 1e-9;
  const n = cats.reduce((s, c) => s + c.observed, 0);
  if (n === 0) throw new InputError('Toplam frekans sıfır.');
  const df = k - 1 - m;
  if (df < 1) throw new InputError(`sd = k − 1 − m = ${df}; en az 1 olmalı. Kategori sayısını artırın ya da m'yi kontrol edin.`);

  const names = cats.map((c, i) => c.name?.trim() || `Kategori ${i + 1}`);
  const E = p.map((pi) => n * pi);
  const contrib = cats.map((c, i) => (c.observed - E[i]) ** 2 / E[i]);
  const chi2 = contrib.reduce((a, b) => a + b, 0);
  const pValue = pchisqUpper(chi2, df);
  const crit = qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;

  const warnings: string[] = [];
  const small = E.filter((e) => e < 5).length;
  if (small / k > 0.2 || E.some((e) => e < 1))
    warnings.push(`Beklenen frekansların ${small} tanesi 5'ten küçük; χ² yaklaşımı güvenilir olmayabilir. Komşu kategorileri birleştirin.`);
  if (rescaled) warnings.push(`Girilen oranların toplamı ${fmt(sumP, 4)}; toplam 1 olacak şekilde ölçeklendi (ör. 9:3:3:1 oranları).`);

  let best = 0;
  contrib.forEach((v, i) => { if (v > contrib[best]) best = i; });
  const w = Math.sqrt(chi2 / n);

  return {
    hypotheses: {
      verbal: given.length
        ? `H₀: ${varName} kategorilerinin oranları varsayılan oranlara eşittir (${names.map((nm, i) => `${nm}: ${fmt(p[i], 3)}`).join(', ')}). H₁: En az bir kategorinin oranı farklıdır.`
        : `H₀: ${varName} kategorilere eşit olarak dağılır (her biri ${fmt(1 / k, 3)}). H₁: Dağılım eşit değildir.`,
      h0: given.length ? 'H_0: p_i = p_{i0} \\;\\; \\forall i' : `H_0: p_1 = p_2 = \\dots = p_{${k}} = \\tfrac{1}{${k}}`,
      h1: 'H_1: \\exists\\, i:\\; p_i \\neq p_{i0}',
    },
    testChoice: {
      name: 'Ki-kare uyum iyiliği testi',
      reason: `Tek örneklemde ${k} kategoriye ait frekanslar var; gözlenen dağılımın varsayılan ${given.length ? 'oranlara' : 'eşit dağılıma'} uyup uymadığı sınanıyor.`,
    },
    alphaAndN: { alpha, n, text: `α = ${fmt(alpha)}; n = ${n}; k = ${k} kategori${m ? `; tahmin edilen parametre m = ${m}` : ''}.` },
    samplingDist: {
      exact: false,
      text: 'H₀ doğruysa ve beklenen frekanslar yeterliyse istatistik yaklaşık ki-kare dağılımına uyar.',
      tex: `\\chi^2 \\;\\dot\\sim\\; \\chi^2_{sd}, \\qquad sd = k - 1${m ? ' - m' : ''} = ${k} - 1${m ? ` - ${m}` : ''} = ${df}`,
    },
    rejection: {
      text: 'Gözlenen ve beklenen frekanslar arasındaki fark büyüdükçe χ² büyür; test sağ kuyrukludur.',
      tex: `\\text{Ret bölgesi: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`,
      critical: `χ²_tablo = ${fmt(crit, 3)}`,
    },
    steps: [
      {
        title: 'Beklenen frekanslar ve katkılar',
        text: 'Her kategori için E = n · p, katkı = (O − E)² / E.',
        table: {
          headers: ['Kategori', 'O', 'p₀', 'E = n·p₀', 'O − E', '(O − E)² / E'],
          rows: [
            ...cats.map((c, i) => [names[i], c.observed, fmt(p[i], 4), fmt(E[i], 3), fmt(c.observed - E[i], 3), fmt(contrib[i], 4)]),
            ['Toplam', n, '1', fmt(n), '0', fmt(chi2, 4)],
          ],
          rowClass: [...cats.map((_, i) => (i === best && reject ? 'hl' : undefined)), 'total'],
        },
      },
      {
        title: 'Test istatistiği',
        tex: `\\chi^2 = ${k <= 6 ? contrib.map((v) => tex(v, 4)).join(' + ') + ' = ' : ''}${tex(chi2, 4)}`,
      },
      {
        title: 'p-değeri ve karşılaştırma',
        tex: `p = P(\\chi^2_{${df}} \\ge ${tex(chi2, 4)}) ${texP(pValue)} \\qquad \\chi^2 = ${tex(chi2, 3)} ${chi2 >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      },
    ],
    statistic: { name: 'χ²', value: chi2, tex: `\\chi^2 = ${tex(chi2, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: `${decisionHead(alpha, pValue, reject)} ${varName.charAt(0).toUpperCase() + varName.slice(1)} için gözlenen dağılımın varsayılan dağılıma uymadığını söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.` +
      (reject ? ` En büyük sapma "${names[best]}" kategorisinde: gözlenen ${cats[best].observed}, beklenen ${fmt(E[best], 2)} (${cats[best].observed > E[best] ? 'beklenenden fazla' : 'beklenenden az'}).` : ''),
    effectSize: { name: 'w', value: w, text: `Cohen w = √(χ²/n) = ${fmt(w, 3)} (${effectLabel(w, [0.1, 0.3, 0.5])} etki)` },
    chart: { kind: 'continuous', dist: 'chisq', df, observed: chi2, critical: crit, alternative: 'upper', xLabel: 'χ²' },
    warnings,
    rCode: [
      `gozlenen <- c(${cats.map((c, i) => `${rStr(names[i])} = ${c.observed}`).join(', ')})`,
      given.length ? `oranlar <- c(${rawP.join(', ')})` : '',
      `sonuc <- chisq.test(gozlenen${given.length ? ', p = oranlar, rescale.p = TRUE' : ''})`,
      'sonuc; sonuc$expected',
      m ? `pchisq(sonuc$statistic, df = ${df}, lower.tail = FALSE)   # m = ${m} parametre tahmin edildiği için` : '',
    ].filter(Boolean).join('\n'),
  };
}
