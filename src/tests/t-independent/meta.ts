import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 't-independent',
  name: L('Bağımsız İki Örneklem t Testi', 'Independent Two-Sample t Test'),
  shortName: L('Bağımsız t testi', 'Independent t test'),
  purpose: L('İki bağımsız grubun ortalamalarının eşit olup olmadığını sınar. Varyanslar eşitse havuzlanmış varyanslı (Student), değilse Welch formülü kullanılır.', 'Tests whether the means of two independent groups are equal. With equal variances the pooled-variance (Student) formula is used, otherwise Welch\'s formula.'),
  designs: ['independent2'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('İki örneklem bağımsızdır; grup içi gözlemler de bağımsızdır.', 'The two samples are independent; observations within groups are also independent.'),
    L('Her iki grupta veri normal dağılır (ya da iki grupta da n ≥ 30).', 'The data are normal in both groups (or n ≥ 30 in both groups).'),
    L('Student formülü için varyanslar eşittir; değilse Welch formülü kullanılır.', 'The Student formula requires equal variances; otherwise Welch\'s formula is used.'),
  ],
  sampleSize: {
    rule: L('Varyans eşitliği önce F testiyle kontrol edilir.', 'Equality of variances is first checked with the F test.'),
    small: L('n küçük ve normallik şüpheliyse Mann-Whitney U testi kullanılır.', 'If n is small and normality is doubtful, use the Mann-Whitney U test.'),
    large: L('İki grupta da n ≥ 30 ise normallik koşulu gevşer.', 'If n ≥ 30 in both groups the normality condition is relaxed.'),
  },
  formulas: [
    { label: L('Havuzlanmış varyans (Student)', 'Pooled variance (Student)'), tex: 's_p^2 = \\frac{(n_1 - 1)s_1^2 + (n_2 - 1)s_2^2}{n_1 + n_2 - 2}, \\qquad t = \\frac{\\bar x_1 - \\bar x_2}{s_p\\sqrt{\\frac{1}{n_1} + \\frac{1}{n_2}}}, \\quad sd = n_1 + n_2 - 2' },
    { label: 'Welch', tex: 't = \\frac{\\bar x_1 - \\bar x_2}{\\sqrt{\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}}}, \\qquad sd = \\frac{\\left(\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}\\right)^2}{\\frac{(s_1^2/n_1)^2}{n_1 - 1} + \\frac{(s_2^2/n_2)^2}{n_2 - 1}}' },
    { label: L('Etki büyüklüğü', 'Effect size'), tex: 'd = \\frac{\\bar x_1 - \\bar x_2}{s_p}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki grubun ortalamaları eşittir. H₁: Ortalamalar farklıdır.', 'H₀: The two group means are equal. H₁: The means differ.'), symbolic: 'H_0: \\mu_1 = \\mu_2 \\qquad H_1: \\mu_1 \\neq \\mu_2' },
    less: { verbal: L('H₀: μ₁ = μ₂. H₁: 1. grubun ortalaması daha küçüktür.', 'H₀: μ₁ = μ₂. H₁: The mean of group 1 is smaller.'), symbolic: 'H_0: \\mu_1 = \\mu_2 \\qquad H_1: \\mu_1 < \\mu_2' },
    greater: { verbal: L('H₀: μ₁ = μ₂. H₁: 1. grubun ortalaması daha büyüktür.', 'H₀: μ₁ = μ₂. H₁: The mean of group 1 is larger.'), symbolic: 'H_0: \\mu_1 = \\mu_2 \\qquad H_1: \\mu_1 > \\mu_2' },
  },
  pitfalls: [
    L('Varyans eşitliğini kontrol etmeden havuzlanmış formülü kullanmak.', 'Using the pooled formula without checking equality of variances.'),
    L('Havuzlanmış varyansta (n − 1) ağırlıklarını unutmak.', 'Forgetting the (n − 1) weights in the pooled variance.'),
    L('Welch\'te sd\'yi n₁ + n₂ − 2 almak: Welch sd\'si formülle hesaplanır ve genellikle tam sayı değildir.', 'Taking Welch\'s df as n₁ + n₂ − 2: Welch\'s df comes from a formula and is usually not an integer.'),
    L('Eşleştirilmiş veride kullanmak: aynı birimler iki kez ölçüldüyse eşleştirilmiş t testi gerekir.', 'Using it on paired data: if the same units were measured twice, the paired t test is needed.'),
  ],
  rNotes: [
    L('t.test(x, y) varsayılan olarak Welch testini yapar; Student için var.equal = TRUE eklenir.', 't.test(x, y) runs the Welch test by default; add var.equal = TRUE for Student.'),
    L('Varyans eşitliği için var.test(x, y).', 'For equality of variances use var.test(x, y).'),
  ],
  parametric: true,
  nonparametricAlternative: L('Mann-Whitney U testi', 'Mann-Whitney U test'),
  inputType: 'twoSamples',
  controls: {
    methods: [
      { value: 'auto', label: L('Otomatik (F testine göre Student/Welch)', 'Automatic (Student/Welch by the F test)') },
      { value: 'student', label: L('Student (eşit varyans)', 'Student (equal variances)') },
      { value: 'welch', label: L('Welch (eşit olmayan varyans)', 'Welch (unequal variances)') },
    ],
    correct: false,
    altLabels: { 'two.sided': L('Çift yönlü (μ₁ ≠ μ₂)', 'Two-sided (μ₁ ≠ μ₂)'), less: L('Sol kuyruk (μ₁ < μ₂)', 'Left-tailed (μ₁ < μ₂)'), greater: L('Sağ kuyruk (μ₁ > μ₂)', 'Right-tailed (μ₁ > μ₂)') },
  },
};
