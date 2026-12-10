import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'anova',
  name: 'Tek Yönlü Varyans Analizi (ANOVA)',
  shortName: 'Tek yönlü ANOVA',
  purpose: 'k bağımsız grubun ortalamalarının eşit olup olmadığını, gruplar arası ve grup içi değişkenliği karşılaştırarak (F testi) sınar. H₀ reddedilirse hangi grupların farklı olduğu çoklu karşılaştırmayla bulunur.',
  designs: ['k-independent'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'Gruplar bağımsızdır; grup içi gözlemler de bağımsızdır.',
    'Her grupta veri normal dağılır.',
    'Grup varyansları eşittir (varyans homojenliği).',
  ],
  sampleSize: {
    rule: 'N = Σ nⱼ; sd₁ = k − 1, sd₂ = N − k.',
    small: 'Normallik ya da varyans homojenliği şüpheliyse Kruskal-Wallis testi kullanılır.',
    large: 'Grup büyüklükleri dengeliyse ANOVA normallikten sapmaya karşı dayanıklıdır.',
  },
  formulas: [
    { label: 'Kareler toplamları', tex: 'KT_G = \\sum_j n_j(\\bar y_j - \\bar y)^2, \\qquad KT_H = \\sum_j \\sum_i (y_{ij} - \\bar y_j)^2, \\qquad KT_T = KT_G + KT_H' },
    { label: 'Kareler ortalamaları', tex: 'KO_G = \\frac{KT_G}{k - 1}, \\qquad KO_H = \\frac{KT_H}{N - k}' },
    { label: 'Test istatistiği', tex: 'F = \\frac{KO_G}{KO_H} \\;\\sim\\; F_{k-1,\\; N-k}' },
    { label: 'Etki büyüklüğü', tex: '\\eta^2 = \\frac{KT_G}{KT_T}' },
    { label: 'Bonferroni çoklu karşılaştırma', tex: 't_{ij} = \\frac{\\bar y_i - \\bar y_j}{\\sqrt{KO_H\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)}}, \\quad p_{\\text{düz}} = \\min(1,\\, m \\cdot p)' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Tüm grup ortalamaları eşittir. H₁: En az bir grubun ortalaması farklıdır.', symbolic: 'H_0: \\mu_1 = \\mu_2 = \\dots = \\mu_k \\qquad H_1: \\exists\\, i \\neq j:\\; \\mu_i \\neq \\mu_j' },
  },
  pitfalls: [
    'Grup içi kareler toplamını genel ortalamadan hesaplamak: her gözlem KENDİ grubunun ortalamasından çıkarılır.',
    'Serbestlik derecelerini karıştırmak: gruplar arası k − 1, grup içi N − k.',
    'H₀ reddedilince "tüm ortalamalar farklı" demek: yalnızca en az bir fark vardır; çoklu karşılaştırma gerekir.',
    'Gruplar arasında düzeltmesiz ikili t testleri yapmak: I. tip hata şişer.',
  ],
  rNotes: [
    'summary(aov(deger ~ grup, data = df)) ANOVA tablosunu verir.',
    'pairwise.t.test(deger, grup, p.adjust.method = "bonferroni") burada verilen çoklu karşılaştırmayla aynıdır; TukeyHSD(aov(...)) de yaygın kullanılır.',
  ],
  parametric: true,
  nonparametricAlternative: 'Kruskal-Wallis H testi',
  inputType: 'kSamples',
  controls: { alternative: false, methods: [], correct: false },
};
