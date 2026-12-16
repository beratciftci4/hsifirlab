import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'f-test',
  name: L('İki Varyans İçin F Testi', 'F Test for Two Variances'),
  shortName: L('F testi (varyans)', 'F test (variances)'),
  purpose: L('İki bağımsız normal anakütlenin varyanslarının eşit olup olmadığını, örneklem varyanslarının oranıyla sınar. Bağımsız t testinde hangi formülün kullanılacağına karar vermek için de kullanılır.', 'Tests whether the variances of two independent normal populations are equal using the ratio of the sample variances. Also used to decide which formula to use in the independent t test.'),
  designs: ['independent2'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('İki örneklem bağımsızdır.', 'The two samples are independent.'),
    L('Her iki anakütle de normal dağılır (F testi normallikten sapmaya çok duyarlıdır).', 'Both populations are normal (the F test is very sensitive to non-normality).'),
  ],
  sampleSize: {
    rule: L('sd₁ = n₁ − 1 (pay), sd₂ = n₂ − 1 (payda).', 'df₁ = n₁ − 1 (numerator), df₂ = n₂ − 1 (denominator).'),
    small: L('Normallik şüpheliyse Levene ya da Brown-Forsythe testi daha güvenlidir.', 'If normality is doubtful, the Levene or Brown-Forsythe test is safer.'),
    large: L('Büyük örneklemde de normallik varsayımı gerekir.', 'Normality is required for large samples too.'),
  },
  formulas: [
    { label: L('Test istatistiği', 'Test statistic'), tex: 'F = \\frac{s_1^2}{s_2^2} \\;\\sim\\; F_{n_1 - 1,\\; n_2 - 1}' },
    { label: L('Çift yönlü ret bölgesi', 'Two-sided rejection region'), tex: L('F \\le F_{1-\\alpha/2;\\, sd_1, sd_2} \\quad \\text{veya} \\quad F \\ge F_{\\alpha/2;\\, sd_1, sd_2}', 'F \\le F_{1-\\alpha/2;\\, sd_1, sd_2} \\quad \\text{or} \\quad F \\ge F_{\\alpha/2;\\, sd_1, sd_2}') },
    { label: L('Alt kritik değer', 'Lower critical value'), tex: 'F_{1-\\alpha/2;\\, sd_1, sd_2} = \\frac{1}{F_{\\alpha/2;\\, sd_2, sd_1}}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Varyanslar eşittir. H₁: Varyanslar farklıdır.', 'H₀: The variances are equal. H₁: The variances differ.'), symbolic: 'H_0: \\sigma_1^2 = \\sigma_2^2 \\qquad H_1: \\sigma_1^2 \\neq \\sigma_2^2' },
    less: { verbal: L('H₀: σ₁² = σ₂². H₁: 1. grubun varyansı daha küçüktür.', 'H₀: σ₁² = σ₂². H₁: The variance of group 1 is smaller.'), symbolic: 'H_0: \\sigma_1^2 = \\sigma_2^2 \\qquad H_1: \\sigma_1^2 < \\sigma_2^2' },
    greater: { verbal: L('H₀: σ₁² = σ₂². H₁: 1. grubun varyansı daha büyüktür.', 'H₀: σ₁² = σ₂². H₁: The variance of group 1 is larger.'), symbolic: 'H_0: \\sigma_1^2 = \\sigma_2^2 \\qquad H_1: \\sigma_1^2 > \\sigma_2^2' },
  },
  pitfalls: [
    L('Standart sapmaları oranlamak: F, VARYANSLARIN (s²) oranıdır.', 'Taking the ratio of the standard deviations: F is the ratio of the VARIANCES (s²).'),
    L('Serbestlik derecelerini karıştırmak: pay grubunun sd\'si önce yazılır.', 'Mixing up the degrees of freedom: the df of the numerator group comes first.'),
    L('Yalnızca üst kritik değere bakmak: çift yönlü testte alt kritik değer de vardır. Kitaplarda büyük varyans paya yazılıp yalnızca üst kuyruk (α/2) kullanılır; sonuç aynıdır.', 'Looking only at the upper critical value: a two-sided test also has a lower critical value. Textbooks put the larger variance in the numerator and use only the upper tail (α/2); the result is the same.'),
    L('Normal olmayan veride kullanmak: F testi normallikten sapmaya çok duyarlıdır.', 'Using it on non-normal data: the F test is very sensitive to non-normality.'),
  ],
  rNotes: [L('var.test(x, y) aynı testi yapar; F = s₁²/s₂² raporlar.', 'var.test(x, y) runs the same test; it reports F = s₁²/s₂².')],
  parametric: true,
  nonparametricAlternative: L('Levene / Brown-Forsythe testi', 'Levene / Brown-Forsythe test'),
  inputType: 'twoSamples',
  controls: { methods: [], correct: false, altLabels: { 'two.sided': L('Çift yönlü (σ₁² ≠ σ₂²)', 'Two-sided (σ₁² ≠ σ₂²)'), less: L('Sol kuyruk (σ₁² < σ₂²)', 'Left-tailed (σ₁² < σ₂²)'), greater: L('Sağ kuyruk (σ₁² > σ₂²)', 'Right-tailed (σ₁² > σ₂²)') } },
};
