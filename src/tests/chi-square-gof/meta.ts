import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'chi-square-gof',
  name: 'Ki-kare Uyum İyiliği Testi',
  shortName: 'Ki-kare uyum',
  purpose: 'Kategorilere ayrılmış gözlenen frekansların, varsayılan bir dağılımın (eşit dağılım, belirli oranlar ya da teorik dağılım) beklenen frekanslarına uyup uymadığını sınar.',
  designs: ['one'],
  scales: ['nominal', 'ordinal'],
  assumptions: [
    'Gözlemler bağımsızdır; her gözlem yalnızca bir kategoriye düşer.',
    'Hücrelerde frekans (sayım) vardır, oran ya da yüzde değil.',
    'Beklenen frekansların en fazla %20\'si 5\'ten küçük olabilir, hiçbiri 1\'den küçük olmamalıdır.',
  ],
  sampleSize: {
    rule: 'Ölçüt beklenen frekanslardır: Eᵢ = n · pᵢ.',
    small: 'Beklenen frekanslar küçükse komşu kategoriler birleştirilir (k ve sd azalır).',
    large: 'Beklenen frekanslar yeterliyse χ² dağılımı kullanılır.',
  },
  formulas: [
    { label: 'Beklenen frekans', tex: 'E_i = n \\cdot p_i' },
    { label: 'Test istatistiği', tex: '\\chi^2 = \\sum_{i=1}^{k} \\frac{(O_i - E_i)^2}{E_i}' },
    { label: 'Serbestlik derecesi', tex: 'sd = k - 1 - m', note: 'm: veriden tahmin edilen parametre sayısı (ör. Poisson\'da λ için m = 1, normalde μ ve σ için m = 2).' },
    { label: 'Etki büyüklüğü', tex: 'w = \\sqrt{\\chi^2 / n}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Veri varsayılan dağılıma uyar (pᵢ = pᵢ₀). H₁: Veri varsayılan dağılıma uymaz (en az bir pᵢ ≠ pᵢ₀).', symbolic: 'H_0: p_i = p_{i0} \\;\\; \\forall i \\qquad H_1: \\exists\\, i:\\; p_i \\neq p_{i0}' },
  },
  pitfalls: [
    'Beklenen yerine gözlenen frekansların 5\'ten büyük olmasına bakmak.',
    'Parametre veriden tahmin edildiğinde sd\'yi düşürmeyi unutmak: sd = k − 1 − m.',
    'Kategori birleştirdikten sonra k\'yı güncellememek.',
    'Ret bölgesini iki kuyrukta aramak: test her zaman sağ kuyrukludur.',
    'Sürekli veride ki-kare uyum kullanmak: sınıflama bilgi kaybettirir; parametreler belliyse Kolmogorov-Smirnov daha uygundur.',
  ],
  rNotes: [
    'chisq.test(x = gozlenen, p = oranlar) uyum testini yapar; oranların toplamı 1 değilse rescale.p = TRUE eklenir.',
    'R tahmin edilen parametreleri bilmez: m > 0 ise p-değerini pchisq(istatistik, df = k - 1 - m, lower.tail = FALSE) ile yeniden hesaplayın.',
  ],
  inputType: 'gof',
  controls: { alternative: false, methods: [], correct: false },
};
