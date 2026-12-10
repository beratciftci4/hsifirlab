import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'pearson',
  name: 'Pearson Korelasyon Katsayısı',
  shortName: 'Pearson r',
  purpose: 'İki sayısal değişken arasındaki doğrusal ilişkinin gücünü ve yönünü ölçer ve ilişkinin anlamlı olup olmadığını t testiyle sınar.',
  designs: ['association'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'Gözlem çiftleri bağımsızdır.',
    'İki değişken birlikte normal dağılır (iki değişkenli normallik).',
    'İlişki doğrusaldır; belirgin aykırı değer yoktur.',
  ],
  sampleSize: {
    rule: 'n, gözlem çifti sayısıdır; sd = n − 2.',
    small: 'Normallik ya da doğrusallık şüpheliyse Spearman ya da Kendall kullanılır.',
    large: 'Büyük n\'de zayıf ilişkiler de anlamlı çıkar; r\'nin büyüklüğüne bakılmalıdır.',
  },
  formulas: [
    { label: 'Korelasyon katsayısı', tex: 'r = \\frac{\\sum (x_i - \\bar x)(y_i - \\bar y)}{\\sqrt{\\sum (x_i - \\bar x)^2 \\sum (y_i - \\bar y)^2}} = \\frac{S_{xy}}{\\sqrt{S_{xx} S_{yy}}}' },
    { label: 't istatistiği', tex: 't = r\\sqrt{\\frac{n - 2}{1 - r^2}} \\;\\sim\\; t_{n-2}' },
    { label: 'Güven aralığı (Fisher z)', tex: 'z\' = \\tfrac{1}{2}\\ln\\frac{1 + r}{1 - r}, \\qquad z\' \\pm \\frac{z_{\\alpha/2}}{\\sqrt{n - 3}} \\;\\to\\; \\tanh(\\cdot)' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki değişken arasında doğrusal ilişki yoktur. H₁: Doğrusal ilişki vardır.', symbolic: 'H_0: \\rho = 0 \\qquad H_1: \\rho \\neq 0' },
    less: { verbal: 'H₀: ρ = 0. H₁: Negatif doğrusal ilişki vardır.', symbolic: 'H_0: \\rho = 0 \\qquad H_1: \\rho < 0' },
    greater: { verbal: 'H₀: ρ = 0. H₁: Pozitif doğrusal ilişki vardır.', symbolic: 'H_0: \\rho = 0 \\qquad H_1: \\rho > 0' },
  },
  pitfalls: [
    'Serpme diyagramına bakmadan yorum yapmak: doğrusal olmayan ilişkide r ≈ 0 çıkabilir.',
    'Korelasyonu nedensellik olarak yorumlamak.',
    'sd\'yi n − 1 almak: korelasyon testinde sd = n − 2.',
    'Aykırı değerlerin etkisini gözden kaçırmak: tek bir aykırı değer r\'yi çok değiştirebilir.',
  ],
  rNotes: ['cor.test(x, y) Pearson korelasyonunu, t istatistiğini ve Fisher z güven aralığını verir.'],
  parametric: true,
  nonparametricAlternative: 'Spearman rₛ / Kendall τ',
  inputType: 'bivariate',
  controls: { methods: [], correct: false },
};
