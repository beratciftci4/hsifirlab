import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'pearson',
  name: L('Pearson Korelasyon Katsayısı', 'Pearson Correlation Coefficient'),
  shortName: 'Pearson r',
  purpose: L('İki sayısal değişken arasındaki doğrusal ilişkinin gücünü ve yönünü ölçer ve ilişkinin anlamlı olup olmadığını t testiyle sınar.', 'Measures the strength and direction of the linear relationship between two numeric variables and tests its significance with a t test.'),
  designs: ['association'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('Gözlem çiftleri bağımsızdır.', 'The observation pairs are independent.'),
    L('İki değişken birlikte normal dağılır (iki değişkenli normallik).', 'The two variables are jointly normal (bivariate normality).'),
    L('İlişki doğrusaldır; belirgin aykırı değer yoktur.', 'The relationship is linear; there are no marked outliers.'),
  ],
  sampleSize: {
    rule: L('n, gözlem çifti sayısıdır; sd = n − 2.', 'n is the number of observation pairs; df = n − 2.'),
    small: L('Normallik ya da doğrusallık şüpheliyse Spearman ya da Kendall kullanılır.', 'If normality or linearity is doubtful, use Spearman or Kendall.'),
    large: L('Büyük n\'de zayıf ilişkiler de anlamlı çıkar; r\'nin büyüklüğüne bakılmalıdır.', 'With large n even weak relationships are significant; look at the size of r.'),
  },
  formulas: [
    { label: L('Korelasyon katsayısı', 'Correlation coefficient'), tex: 'r = \\frac{\\sum (x_i - \\bar x)(y_i - \\bar y)}{\\sqrt{\\sum (x_i - \\bar x)^2 \\sum (y_i - \\bar y)^2}} = \\frac{S_{xy}}{\\sqrt{S_{xx} S_{yy}}}' },
    { label: L('t istatistiği', 't statistic'), tex: 't = r\\sqrt{\\frac{n - 2}{1 - r^2}} \\;\\sim\\; t_{n-2}' },
    { label: L('Güven aralığı (Fisher z)', 'Confidence interval (Fisher z)'), tex: 'z\' = \\tfrac{1}{2}\\ln\\frac{1 + r}{1 - r}, \\qquad z\' \\pm \\frac{z_{\\alpha/2}}{\\sqrt{n - 3}} \\;\\to\\; \\tanh(\\cdot)' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki değişken arasında doğrusal ilişki yoktur. H₁: Doğrusal ilişki vardır.', 'H₀: There is no linear relationship between the two variables. H₁: There is a linear relationship.'), symbolic: 'H_0: \\rho = 0 \\qquad H_1: \\rho \\neq 0' },
    less: { verbal: L('H₀: ρ = 0. H₁: Negatif doğrusal ilişki vardır.', 'H₀: ρ = 0. H₁: There is a negative linear relationship.'), symbolic: 'H_0: \\rho = 0 \\qquad H_1: \\rho < 0' },
    greater: { verbal: L('H₀: ρ = 0. H₁: Pozitif doğrusal ilişki vardır.', 'H₀: ρ = 0. H₁: There is a positive linear relationship.'), symbolic: 'H_0: \\rho = 0 \\qquad H_1: \\rho > 0' },
  },
  pitfalls: [
    L('Serpme diyagramına bakmadan yorum yapmak: doğrusal olmayan ilişkide r ≈ 0 çıkabilir.', 'Interpreting without looking at the scatter plot: for a non-linear relationship r can be ≈ 0.'),
    L('Korelasyonu nedensellik olarak yorumlamak.', 'Interpreting correlation as causation.'),
    L('sd\'yi n − 1 almak: korelasyon testinde sd = n − 2.', 'Taking df = n − 1: in the correlation test df = n − 2.'),
    L('Aykırı değerlerin etkisini gözden kaçırmak: tek bir aykırı değer r\'yi çok değiştirebilir.', 'Overlooking the effect of outliers: a single outlier can change r a lot.'),
  ],
  rNotes: [L('cor.test(x, y) Pearson korelasyonunu, t istatistiğini ve Fisher z güven aralığını verir.', 'cor.test(x, y) gives the Pearson correlation, the t statistic and the Fisher z confidence interval.')],
  parametric: true,
  nonparametricAlternative: 'Spearman rₛ / Kendall τ',
  inputType: 'bivariate',
  controls: { methods: [], correct: false },
};
