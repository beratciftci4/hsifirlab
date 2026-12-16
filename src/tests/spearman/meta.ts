import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'spearman',
  name: L('Spearman Sıra Korelasyonu', 'Spearman Rank Correlation'),
  shortName: 'Spearman rₛ',
  purpose:
    L('İki değişken arasındaki monoton (aynı ya da ters yönde birlikte artma) ilişkinin gücünü ve yönünü, değişkenlerin sıraları üzerinden ölçer ve ilişkinin anlamlı olup olmadığını sınar.', 'Measures the strength and direction of the monotonic relationship (increasing together or in opposite directions) between two variables using their ranks, and tests whether it is significant.'),
  designs: ['association'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Pearson korelasyon katsayısı', 'Pearson correlation coefficient'),
  assumptions: [
    L('Gözlem çiftleri (Xᵢ, Yᵢ) birbirinden bağımsızdır.', 'The observation pairs (Xᵢ, Yᵢ) are independent of each other.'),
    L('İki değişken de en az sıralayıcı ölçektedir.', 'Both variables are at least ordinal.'),
    L('İlişki monotondur (doğrusal olması gerekmez).', 'The relationship is monotonic (it need not be linear).'),
    L('Normallik varsayımı yoktur; aykırı değerlerden Pearson\'a göre çok daha az etkilenir.', 'No normality assumption; much less affected by outliers than Pearson.'),
  ],
  sampleSize: {
    rule: L('n, gözlem çifti sayısıdır.', 'n is the number of observation pairs.'),
    small: L('n küçükse (tablolarda genellikle n ≤ 30) kritik rₛ tablosu kullanılır; burada n ≤ 9 için kesin dağılım hesaplanır.', 'For small n (usually n ≤ 30 in tables) the critical rₛ table is used; here the exact distribution is computed for n ≤ 9.'),
    large: L('Büyük n\'de t = rₛ√((n − 2)/(1 − rₛ²)) ~ t(n − 2) ya da z = rₛ√(n − 1) ~ N(0, 1) yaklaşımı kullanılır.', 'For large n the approximation t = rₛ√((n − 2)/(1 − rₛ²)) ~ t(n − 2) or z = rₛ√(n − 1) ~ N(0, 1) is used.'),
  },
  formulas: [
    { label: L('Sıra farkları', 'Rank differences'), tex: 'd_i = R(X_i) - R(Y_i)' },
    { label: L('Spearman katsayısı (eşit değer yoksa)', 'Spearman coefficient (no ties)'), tex: 'r_s = 1 - \\frac{6 \\sum d_i^2}{n(n^2 - 1)}' },
    { label: L('Genel tanım (eşit değer varsa)', 'General definition (with ties)'), tex: 'r_s = \\frac{\\sum (R_{X_i} - \\bar R_X)(R_{Y_i} - \\bar R_Y)}{\\sqrt{\\sum (R_{X_i} - \\bar R_X)^2 \\sum (R_{Y_i} - \\bar R_Y)^2}}', note: L('Sıralar üzerinden hesaplanan Pearson korelasyonudur; eşitlik yoksa üstteki formülle aynı sonucu verir.', 'It is the Pearson correlation computed on the ranks; without ties it gives the same result as the formula above.') },
    { label: L('t yaklaşımı', 't approximation'), tex: 't = r_s \\sqrt{\\frac{n - 2}{1 - r_s^2}} \\;\\sim\\; t_{n-2}' },
    { label: L('z yaklaşımı', 'z approximation'), tex: 'z = r_s \\sqrt{n - 1} \\;\\sim\\; N(0, 1)' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki değişken arasında monoton ilişki yoktur. H₁: İlişki vardır.', 'H₀: There is no monotonic relationship between the two variables. H₁: There is a relationship.'), symbolic: 'H_0: \\rho_s = 0 \\qquad H_1: \\rho_s \\neq 0' },
    less: { verbal: L('H₀: İlişki yoktur. H₁: Ters yönlü (negatif) ilişki vardır.', 'H₀: No relationship. H₁: There is an inverse (negative) relationship.'), symbolic: 'H_0: \\rho_s = 0 \\qquad H_1: \\rho_s < 0' },
    greater: { verbal: L('H₀: İlişki yoktur. H₁: Aynı yönlü (pozitif) ilişki vardır.', 'H₀: No relationship. H₁: There is a direct (positive) relationship.'), symbolic: 'H_0: \\rho_s = 0 \\qquad H_1: \\rho_s > 0' },
  },
  pitfalls: [
    L('X ve Y\'yi birlikte sıralamak: iki değişken AYRI AYRI sıralanır.', 'Ranking X and Y together: the two variables are ranked SEPARATELY.'),
    L('Eşit değerler varken 1 − 6Σd²/(n(n² − 1)) formülünü kullanmak: yaklaşık sonuç verir; doğrusu sıraların Pearson korelasyonudur.', 'Using 1 − 6Σd²/(n(n² − 1)) with ties: it gives an approximate result; the correct value is the Pearson correlation of the ranks.'),
    L('Kontrolü atlamak: Σdᵢ = 0 olmalıdır.', 'Skipping the check: Σdᵢ must be 0.'),
    L('Korelasyonu nedensellik olarak yorumlamak.', 'Interpreting correlation as causation.'),
    L('Anlamlılığı ilişkinin gücüyle karıştırmak: büyük n\'de zayıf ilişki de anlamlı çıkar; |rₛ| değerine de bakılmalı.', 'Confusing significance with strength: with large n even a weak relationship is significant; also look at |rₛ|.'),
    L('Monoton olmayan (U şeklinde) ilişkide rₛ ≈ 0 çıkmasını "ilişki yok" diye yorumlamak: önce serpme diyagramına bakılır.', 'Interpreting rₛ ≈ 0 as "no relationship" for a non-monotonic (U-shaped) relationship: look at the scatter plot first.'),
  ],
  rNotes: [
    L('cor.test(x, y, method = "spearman") n ≤ 9 ve eşit değer yokken kesin p hesaplar; n > 9\'da Edgeworth yaklaşımı kullanır.', 'cor.test(x, y, method = "spearman") computes an exact p for n ≤ 9 without ties; for n > 9 it uses the Edgeworth approximation.'),
    L('exact = FALSE verildiğinde ya da eşit değer varken t = rₛ√((n − 2)/(1 − rₛ²)) yaklaşımı kullanılır; buradaki t yöntemiyle aynıdır.', 'With exact = FALSE or with ties the approximation t = rₛ√((n − 2)/(1 − rₛ²)) is used; it is the same as the t method here.'),
    L('R istatistik olarak S = Σd² ve rho = rₛ raporlar.', 'R reports S = Σd² and rho = rₛ as statistics.'),
  ],
  inputType: 'bivariate',
  controls: {
    methods: [
      { value: 'auto', label: L('Otomatik (n ≤ 9 kesin, aksi halde t)', 'Automatic (n ≤ 9 exact, otherwise t)') },
      { value: 'exact', label: L('Kesin dağılım (n ≤ 9)', 'Exact distribution (n ≤ 9)') },
      { value: 't', label: L('t yaklaşımı (sd = n − 2)', 't approximation (df = n − 2)') },
      { value: 'z', label: L('z yaklaşımı (büyük n)', 'z approximation (large n)') },
    ],
    correct: false,
  },
};
