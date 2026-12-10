import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 't-independent',
  name: 'Bağımsız İki Örneklem t Testi',
  shortName: 'Bağımsız t testi',
  purpose: 'İki bağımsız grubun ortalamalarının eşit olup olmadığını sınar. Varyanslar eşitse havuzlanmış varyanslı (Student), değilse Welch formülü kullanılır.',
  designs: ['independent2'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'İki örneklem bağımsızdır; grup içi gözlemler de bağımsızdır.',
    'Her iki grupta veri normal dağılır (ya da iki grupta da n ≥ 30).',
    'Student formülü için varyanslar eşittir; değilse Welch formülü kullanılır.',
  ],
  sampleSize: {
    rule: 'Varyans eşitliği önce F testiyle kontrol edilir.',
    small: 'n küçük ve normallik şüpheliyse Mann-Whitney U testi kullanılır.',
    large: 'İki grupta da n ≥ 30 ise normallik koşulu gevşer.',
  },
  formulas: [
    { label: 'Havuzlanmış varyans (Student)', tex: 's_p^2 = \\frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}, \\qquad t = \\frac{\\bar x_1 - \\bar x_2}{s_p\\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}}, \\quad sd = n_1 + n_2 - 2' },
    { label: 'Welch', tex: 't = \\frac{\\bar x_1 - \\bar x_2}{\\sqrt{\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}}}, \\qquad sd = \\frac{\\left(\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}\\right)^2}{\\frac{(s_1^2/n_1)^2}{n_1 - 1} + \\frac{(s_2^2/n_2)^2}{n_2 - 1}}' },
    { label: 'Etki büyüklüğü', tex: 'd = \\frac{\\bar x_1 - \\bar x_2}{s_p}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki grubun ortalamaları eşittir. H₁: Ortalamalar farklıdır.', symbolic: 'H_0: \\mu_1 = \\mu_2 \\qquad H_1: \\mu_1 \\neq \\mu_2' },
    less: { verbal: 'H₀: μ₁ = μ₂. H₁: 1. grubun ortalaması daha küçüktür.', symbolic: 'H_0: \\mu_1 = \\mu_2 \\qquad H_1: \\mu_1 < \\mu_2' },
    greater: { verbal: 'H₀: μ₁ = μ₂. H₁: 1. grubun ortalaması daha büyüktür.', symbolic: 'H_0: \\mu_1 = \\mu_2 \\qquad H_1: \\mu_1 > \\mu_2' },
  },
  pitfalls: [
    'Varyans eşitliğini kontrol etmeden havuzlanmış formülü kullanmak.',
    'Havuzlanmış varyansta (n − 1) ağırlıklarını unutmak.',
    'Welch\'te sd\'yi n₁ + n₂ − 2 almak: Welch sd\'si formülle hesaplanır ve genellikle tam sayı değildir.',
    'Eşleştirilmiş veride kullanmak: aynı birimler iki kez ölçüldüyse eşleştirilmiş t testi gerekir.',
  ],
  rNotes: [
    't.test(x, y) varsayılan olarak Welch testini yapar; Student için var.equal = TRUE eklenir.',
    'Varyans eşitliği için var.test(x, y).',
  ],
  parametric: true,
  nonparametricAlternative: 'Mann-Whitney U testi',
  inputType: 'twoSamples',
  controls: {
    methods: [
      { value: 'auto', label: 'Otomatik (F testine göre Student/Welch)' },
      { value: 'student', label: 'Student (eşit varyans)' },
      { value: 'welch', label: 'Welch (eşit olmayan varyans)' },
    ],
    correct: false,
    altLabels: { 'two.sided': 'Çift yönlü (μ₁ ≠ μ₂)', less: 'Sol kuyruk (μ₁ < μ₂)', greater: 'Sağ kuyruk (μ₁ > μ₂)' },
  },
};
