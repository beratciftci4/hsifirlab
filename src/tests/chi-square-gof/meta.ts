import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'chi-square-gof',
  name: L('Ki-kare Uyum İyiliği Testi', 'Chi-Square Goodness-of-Fit Test'),
  shortName: L('Ki-kare uyum', 'Chi-square goodness of fit'),
  purpose: L('Kategorilere ayrılmış gözlenen frekansların, varsayılan bir dağılımın (eşit dağılım, belirli oranlar ya da teorik dağılım) beklenen frekanslarına uyup uymadığını sınar.', 'Tests whether observed frequencies in categories fit the expected frequencies of a hypothesised distribution (uniform, given proportions or a theoretical distribution).'),
  designs: ['one'],
  scales: ['nominal', 'ordinal'],
  assumptions: [
    L('Gözlemler bağımsızdır; her gözlem yalnızca bir kategoriye düşer.', 'The observations are independent; each observation falls in only one category.'),
    L('Hücrelerde frekans (sayım) vardır, oran ya da yüzde değil.', 'The cells contain frequencies (counts), not proportions or percentages.'),
    L('Beklenen frekansların en fazla %20\'si 5\'ten küçük olabilir, hiçbiri 1\'den küçük olmamalıdır.', 'At most 20% of the expected frequencies may be below 5, and none may be below 1.'),
  ],
  sampleSize: {
    rule: L('Ölçüt beklenen frekanslardır: Eᵢ = n · pᵢ.', 'The criterion is the expected frequencies: Eᵢ = n · pᵢ.'),
    small: L('Beklenen frekanslar küçükse komşu kategoriler birleştirilir (k ve sd azalır).', 'If expected frequencies are small, merge adjacent categories (k and df decrease).'),
    large: L('Beklenen frekanslar yeterliyse χ² dağılımı kullanılır.', 'If the expected frequencies are adequate, the χ² distribution is used.'),
  },
  formulas: [
    { label: L('Beklenen frekans', 'Expected frequency'), tex: 'E_i = n \\cdot p_i' },
    { label: L('Test istatistiği', 'Test statistic'), tex: '\\chi^2 = \\sum_{i=1}^{k} \\frac{(O_i - E_i)^2}{E_i}' },
    { label: L('Serbestlik derecesi', 'Degrees of freedom'), tex: L('sd = k - 1 - m', 'df = k - 1 - m'), note: L('m: veriden tahmin edilen parametre sayısı (ör. Poisson\'da λ için m = 1, normalde μ ve σ için m = 2).', 'm: number of parameters estimated from the data (e.g. m = 1 for λ in a Poisson, m = 2 for μ and σ in a normal).') },
    { label: L('Etki büyüklüğü', 'Effect size'), tex: 'w = \\sqrt{\\chi^2 / n}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Veri varsayılan dağılıma uyar (pᵢ = pᵢ₀). H₁: Veri varsayılan dağılıma uymaz (en az bir pᵢ ≠ pᵢ₀).', 'H₀: The data fit the hypothesised distribution (pᵢ = pᵢ₀). H₁: The data do not fit (at least one pᵢ ≠ pᵢ₀).'), symbolic: 'H_0: p_i = p_{i0} \\;\\; \\forall i \\qquad H_1: \\exists\\, i:\\; p_i \\neq p_{i0}' },
  },
  pitfalls: [
    L('Beklenen yerine gözlenen frekansların 5\'ten büyük olmasına bakmak.', 'Checking whether the observed rather than the expected frequencies exceed 5.'),
    L('Parametre veriden tahmin edildiğinde sd\'yi düşürmeyi unutmak: sd = k − 1 − m.', 'Forgetting to reduce df when parameters are estimated from the data: df = k − 1 − m.'),
    L('Kategori birleştirdikten sonra k\'yı güncellememek.', 'Not updating k after merging categories.'),
    L('Ret bölgesini iki kuyrukta aramak: test her zaman sağ kuyrukludur.', 'Looking for the rejection region in two tails: the test is always right-tailed.'),
    L('Sürekli veride ki-kare uyum kullanmak: sınıflama bilgi kaybettirir; parametreler belliyse Kolmogorov-Smirnov daha uygundur.', 'Using chi-square goodness of fit on continuous data: grouping loses information; if the parameters are known Kolmogorov-Smirnov is more suitable.'),
  ],
  rNotes: [
    L('chisq.test(x = gozlenen, p = oranlar) uyum testini yapar; oranların toplamı 1 değilse rescale.p = TRUE eklenir.', 'chisq.test(x = observed, p = proportions) runs the goodness-of-fit test; if the proportions do not sum to 1 add rescale.p = TRUE.'),
    L('R tahmin edilen parametreleri bilmez: m > 0 ise p-değerini pchisq(istatistik, df = k - 1 - m, lower.tail = FALSE) ile yeniden hesaplayın.', 'R does not know about estimated parameters: if m > 0 recompute the p-value with pchisq(statistic, df = k - 1 - m, lower.tail = FALSE).'),
  ],
  inputType: 'gof',
  controls: { alternative: false, methods: [], correct: false },
};
