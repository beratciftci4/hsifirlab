import { InputError, type Solution } from '../../core/types';
import { fmt, tex, texP } from '../../core/utils/format';
import { pchisqUpper, qchisqUpper } from '../../core/distributions/continuous';
import { decisionHead, decisionTex, effectLabel, rStr } from '../_shared/common';
import { L } from '../../i18n';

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
  const varName = input.labels?.variable?.trim() || L('değişken', 'variable');
  if (!(alpha > 0 && alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (k < 2) throw new InputError(L('En az iki kategori gerekir.', 'At least two categories are needed.'));
  for (const c of cats) if (!Number.isInteger(c.observed) || c.observed < 0) throw new InputError(L('Gözlenen frekanslar negatif olmayan tam sayılar olmalı.', 'Observed frequencies must be non-negative integers.'));
  const given = cats.filter((c) => c.p !== undefined && !Number.isNaN(c.p));
  if (given.length && given.length !== k) throw new InputError(L('Beklenen oranları ya tüm kategoriler için girin ya da hepsini boş bırakın (eşit dağılım).', 'Enter expected proportions either for all categories or for none (uniform distribution).'));
  if (given.some((c) => (c.p as number) <= 0)) throw new InputError(L('Beklenen oranlar pozitif olmalı.', 'Expected proportions must be positive.'));
  const rawP = given.length ? cats.map((c) => c.p as number) : cats.map(() => 1);
  const sumP = rawP.reduce((a, b) => a + b, 0);
  const p = rawP.map((v) => v / sumP);
  const rescaled = given.length > 0 && Math.abs(sumP - 1) > 1e-9;
  const n = cats.reduce((s, c) => s + c.observed, 0);
  if (n === 0) throw new InputError(L('Toplam frekans sıfır.', 'The total frequency is zero.'));
  const df = k - 1 - m;
  if (df < 1) throw new InputError(L(`sd = k − 1 − m = ${df}; en az 1 olmalı. Kategori sayısını artırın ya da m'yi kontrol edin.`, `df = k − 1 − m = ${df}; it must be at least 1. Increase the number of categories or check m.`));

  const names = cats.map((c, i) => c.name?.trim() || L(`Kategori ${i + 1}`, `Category ${i + 1}`));
  const E = p.map((pi) => n * pi);
  const contrib = cats.map((c, i) => (c.observed - E[i]) ** 2 / E[i]);
  const chi2 = contrib.reduce((a, b) => a + b, 0);
  const pValue = pchisqUpper(chi2, df);
  const crit = qchisqUpper(alpha, df);
  const reject = pValue <= alpha + 1e-12;

  const warnings: string[] = [];
  const small = E.filter((e) => e < 5).length;
  if (small / k > 0.2 || E.some((e) => e < 1))
    warnings.push(L(`Beklenen frekansların ${small} tanesi 5'ten küçük; χ² yaklaşımı güvenilir olmayabilir. Komşu kategorileri birleştirin.`, `${small} of the expected frequencies are below 5; the χ² approximation may not be reliable. Merge adjacent categories.`));
  if (rescaled) warnings.push(L(`Girilen oranların toplamı ${fmt(sumP, 4)}; toplam 1 olacak şekilde ölçeklendi (ör. 9:3:3:1 oranları).`, `The entered proportions sum to ${fmt(sumP, 4)}; they were rescaled to sum to 1 (e.g. 9:3:3:1 ratios).`));

  let best = 0;
  contrib.forEach((v, i) => { if (v > contrib[best]) best = i; });
  const w = Math.sqrt(chi2 / n);

  return {
    hypotheses: {
      verbal: given.length
        ? L(`H₀: ${varName} kategorilerinin oranları varsayılan oranlara eşittir (${names.map((nm, i) => `${nm}: ${fmt(p[i], 3)}`).join(', ')}). H₁: En az bir kategorinin oranı farklıdır.`, `H₀: The proportions of the categories of ${varName} equal the hypothesised proportions (${names.map((nm, i) => `${nm}: ${fmt(p[i], 3)}`).join(', ')}). H₁: At least one category's proportion differs.`)
        : L(`H₀: ${varName} kategorilere eşit olarak dağılır (her biri ${fmt(1 / k, 3)}). H₁: Dağılım eşit değildir.`, `H₀: ${varName} is distributed evenly over the categories (${fmt(1 / k, 3)} each). H₁: The distribution is not uniform.`),
      h0: given.length ? 'H_0: p_i = p_{i0} \\;\\; \\forall i' : `H_0: p_1 = p_2 = \\dots = p_{${k}} = \\tfrac{1}{${k}}`,
      h1: 'H_1: \\exists\\, i:\\; p_i \\neq p_{i0}',
    },
    testChoice: {
      name: L('Ki-kare uyum iyiliği testi', 'Chi-square goodness-of-fit test'),
      reason: L(`Tek örneklemde ${k} kategoriye ait frekanslar var; gözlenen dağılımın varsayılan ${given.length ? 'oranlara' : 'eşit dağılıma'} uyup uymadığı sınanıyor.`, `One sample with frequencies in ${k} categories; it is tested whether the observed distribution fits the hypothesised ${given.length ? 'proportions' : 'uniform distribution'}.`),
    },
    alphaAndN: { alpha, n, text: L(`α = ${fmt(alpha)}; n = ${n}; k = ${k} kategori${m ? `; tahmin edilen parametre m = ${m}` : ''}.`, `α = ${fmt(alpha)}; n = ${n}; k = ${k} categories${m ? `; estimated parameters m = ${m}` : ''}.`) },
    samplingDist: {
      exact: false,
      text: L('H₀ doğruysa ve beklenen frekanslar yeterliyse istatistik yaklaşık ki-kare dağılımına uyar.', 'If H₀ is true and the expected frequencies are adequate, the statistic approximately follows a chi-square distribution.'),
      tex: `\\chi^2 \\;\\dot\\sim\\; \\chi^2_{sd}, \\qquad sd = k - 1${m ? ' - m' : ''} = ${k} - 1${m ? ` - ${m}` : ''} = ${df}`,
    },
    rejection: {
      text: L('Gözlenen ve beklenen frekanslar arasındaki fark büyüdükçe χ² büyür; test sağ kuyrukludur.', 'χ² grows as the difference between observed and expected frequencies grows; the test is right-tailed.'),
      tex: L(`\\text{Ret bölgesi: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`, `\\text{Rejection region: } \\chi^2 \\ge \\chi^2_{${tex(alpha)};\\,${df}} = ${tex(crit, 3)}`),
      critical: L(`χ²_tablo = ${fmt(crit, 3)}`, `χ²_table = ${fmt(crit, 3)}`),
    },
    steps: [
      {
        title: L('Beklenen frekanslar ve katkılar', 'Expected frequencies and contributions'),
        text: L('Her kategori için E = n · p, katkı = (O − E)² / E.', 'For each category E = n · p, contribution = (O − E)² / E.'),
        table: {
          headers: [L('Kategori', 'Category'), 'O', 'p₀', 'E = n·p₀', 'O − E', '(O − E)² / E'],
          rows: [
            ...cats.map((c, i) => [names[i], c.observed, fmt(p[i], 4), fmt(E[i], 3), fmt(c.observed - E[i], 3), fmt(contrib[i], 4)]),
            [L('Toplam', 'Total'), n, '1', fmt(n), '0', fmt(chi2, 4)],
          ],
          rowClass: [...cats.map((_, i) => (i === best && reject ? 'hl' : undefined)), 'total'],
        },
      },
      {
        title: L('Test istatistiği', 'Test statistic'),
        tex: `\\chi^2 = ${k <= 6 ? contrib.map((v) => tex(v, 4)).join(' + ') + ' = ' : ''}${tex(chi2, 4)}`,
      },
      {
        title: L('p-değeri ve karşılaştırma', 'p-value and comparison'),
        tex: `p = P(\\chi^2_{${df}} \\ge ${tex(chi2, 4)}) ${texP(pValue)} \\qquad \\chi^2 = ${tex(chi2, 3)} ${chi2 >= crit ? '\\ge' : '<'} ${tex(crit, 3)} \\;\\Rightarrow\\; ${decisionTex(reject)}`,
      },
    ],
    statistic: { name: 'χ²', value: chi2, tex: `\\chi^2 = ${tex(chi2, 3)}` },
    pValue,
    decision: reject ? 'reject' : 'fail',
    interpretation: L(`${decisionHead(alpha, pValue, reject)} ${varName.charAt(0).toUpperCase() + varName.slice(1)} için gözlenen dağılımın varsayılan dağılıma uymadığını söylemek için yeterli kanıt ${reject ? 'vardır' : 'yoktur'}.`, `${decisionHead(alpha, pValue, reject)} There is ${reject ? 'enough' : 'not enough'} evidence to say that the observed distribution of ${varName} does not fit the hypothesised distribution.`) +
      (reject ? L(` En büyük sapma "${names[best]}" kategorisinde: gözlenen ${cats[best].observed}, beklenen ${fmt(E[best], 2)} (${cats[best].observed > E[best] ? 'beklenenden fazla' : 'beklenenden az'}).`, ` The largest deviation is in category "${names[best]}": observed ${cats[best].observed}, expected ${fmt(E[best], 2)} (${cats[best].observed > E[best] ? 'more than expected' : 'fewer than expected'}).`) : ''),
    effectSize: { name: 'w', value: w, text: L(`Cohen w = √(χ²/n) = ${fmt(w, 3)} (${effectLabel(w, [0.1, 0.3, 0.5])} etki)`, `Cohen's w = √(χ²/n) = ${fmt(w, 3)} (${effectLabel(w, [0.1, 0.3, 0.5])} effect)`) },
    chart: { kind: 'continuous', dist: 'chisq', df, observed: chi2, critical: crit, alternative: 'upper', xLabel: 'χ²' },
    warnings,
    rCode: [
      L(`gozlenen <- c(${cats.map((c, i) => `${rStr(names[i])} = ${c.observed}`).join(', ')})`, `observed <- c(${cats.map((c, i) => `${rStr(names[i])} = ${c.observed}`).join(', ')})`),
      given.length ? L(`oranlar <- c(${rawP.join(', ')})`, `props <- c(${rawP.join(', ')})`) : '',
      L(`sonuc <- chisq.test(gozlenen${given.length ? ', p = oranlar, rescale.p = TRUE' : ''})`, `result <- chisq.test(observed${given.length ? ', p = props, rescale.p = TRUE' : ''})`),
      L('sonuc; sonuc$expected', 'result; result$expected'),
      m ? L(`pchisq(sonuc$statistic, df = ${df}, lower.tail = FALSE)   # m = ${m} parametre tahmin edildiği için`, `pchisq(result$statistic, df = ${df}, lower.tail = FALSE)   # because m = ${m} parameters were estimated`) : '',
    ].filter(Boolean).join('\n'),
  };
}
