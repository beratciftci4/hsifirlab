import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'f-test',
  name: 'İki Varyans İçin F Testi',
  shortName: 'F testi (varyans)',
  purpose: 'İki bağımsız normal anakütlenin varyanslarının eşit olup olmadığını, örneklem varyanslarının oranıyla sınar. Bağımsız t testinde hangi formülün kullanılacağına karar vermek için de kullanılır.',
  designs: ['independent2'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'İki örneklem bağımsızdır.',
    'Her iki anakütle de normal dağılır (F testi normallikten sapmaya çok duyarlıdır).',
  ],
  sampleSize: {
    rule: 'sd₁ = n₁ − 1 (pay), sd₂ = n₂ − 1 (payda).',
    small: 'Normallik şüpheliyse Levene ya da Brown-Forsythe testi daha güvenlidir.',
    large: 'Büyük örneklemde de normallik varsayımı gerekir.',
  },
  formulas: [
    { label: 'Test istatistiği', tex: 'F = \\frac{s_1^2}{s_2^2} \\;\\sim\\; F_{n_1 - 1,\\; n_2 - 1}' },
    { label: 'Çift yönlü ret bölgesi', tex: 'F \\le F_{1-\\alpha/2;\\, sd_1, sd_2} \\quad \\text{veya} \\quad F \\ge F_{\\alpha/2;\\, sd_1, sd_2}' },
    { label: 'Alt kritik değer', tex: 'F_{1-\\alpha/2;\\, sd_1, sd_2} = \\frac{1}{F_{\\alpha/2;\\, sd_2, sd_1}}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Varyanslar eşittir. H₁: Varyanslar farklıdır.', symbolic: 'H_0: \\sigma_1^2 = \\sigma_2^2 \\qquad H_1: \\sigma_1^2 \\neq \\sigma_2^2' },
    less: { verbal: 'H₀: σ₁² = σ₂². H₁: 1. grubun varyansı daha küçüktür.', symbolic: 'H_0: \\sigma_1^2 = \\sigma_2^2 \\qquad H_1: \\sigma_1^2 < \\sigma_2^2' },
    greater: { verbal: 'H₀: σ₁² = σ₂². H₁: 1. grubun varyansı daha büyüktür.', symbolic: 'H_0: \\sigma_1^2 = \\sigma_2^2 \\qquad H_1: \\sigma_1^2 > \\sigma_2^2' },
  },
  pitfalls: [
    'Standart sapmaları oranlamak: F, VARYANSLARIN (s²) oranıdır.',
    'Serbestlik derecelerini karıştırmak: pay grubunun sd\'si önce yazılır.',
    'Yalnızca üst kritik değere bakmak: çift yönlü testte alt kritik değer de vardır. Kitaplarda büyük varyans paya yazılıp yalnızca üst kuyruk (α/2) kullanılır; sonuç aynıdır.',
    'Normal olmayan veride kullanmak: F testi normallikten sapmaya çok duyarlıdır.',
  ],
  rNotes: ['var.test(x, y) aynı testi yapar; F = s₁²/s₂² raporlar.'],
  parametric: true,
  nonparametricAlternative: 'Levene / Brown-Forsythe testi',
  inputType: 'twoSamples',
  controls: { methods: [], correct: false, altLabels: { 'two.sided': 'Çift yönlü (σ₁² ≠ σ₂²)', less: 'Sol kuyruk (σ₁² < σ₂²)', greater: 'Sağ kuyruk (σ₁² > σ₂²)' } },
};
