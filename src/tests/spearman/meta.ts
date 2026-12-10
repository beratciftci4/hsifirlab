import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'spearman',
  name: 'Spearman Sıra Korelasyonu',
  shortName: 'Spearman rₛ',
  purpose:
    'İki değişken arasındaki monoton (aynı ya da ters yönde birlikte artma) ilişkinin gücünü ve yönünü, değişkenlerin sıraları üzerinden ölçer ve ilişkinin anlamlı olup olmadığını sınar.',
  designs: ['association'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: 'Pearson korelasyon katsayısı',
  assumptions: [
    'Gözlem çiftleri (Xᵢ, Yᵢ) birbirinden bağımsızdır.',
    'İki değişken de en az sıralayıcı ölçektedir.',
    'İlişki monotondur (doğrusal olması gerekmez).',
    'Normallik varsayımı yoktur; aykırı değerlerden Pearson\'a göre çok daha az etkilenir.',
  ],
  sampleSize: {
    rule: 'n, gözlem çifti sayısıdır.',
    small: 'n küçükse (tablolarda genellikle n ≤ 30) kritik rₛ tablosu kullanılır; burada n ≤ 9 için kesin dağılım hesaplanır.',
    large: 'Büyük n\'de t = rₛ√((n − 2)/(1 − rₛ²)) ~ t(n − 2) ya da z = rₛ√(n − 1) ~ N(0, 1) yaklaşımı kullanılır.',
  },
  formulas: [
    { label: 'Sıra farkları', tex: 'd_i = R(X_i) - R(Y_i)' },
    { label: 'Spearman katsayısı (eşit değer yoksa)', tex: 'r_s = 1 - \\frac{6 \\sum d_i^2}{n(n^2 - 1)}' },
    { label: 'Genel tanım (eşit değer varsa)', tex: 'r_s = \\frac{\\sum (R_{X_i} - \\bar R_X)(R_{Y_i} - \\bar R_Y)}{\\sqrt{\\sum (R_{X_i} - \\bar R_X)^2 \\sum (R_{Y_i} - \\bar R_Y)^2}}', note: 'Sıralar üzerinden hesaplanan Pearson korelasyonudur; eşitlik yoksa üstteki formülle aynı sonucu verir.' },
    { label: 't yaklaşımı', tex: 't = r_s \\sqrt{\\frac{n - 2}{1 - r_s^2}} \\;\\sim\\; t_{n-2}' },
    { label: 'z yaklaşımı', tex: 'z = r_s \\sqrt{n - 1} \\;\\sim\\; N(0, 1)' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki değişken arasında monoton ilişki yoktur. H₁: İlişki vardır.', symbolic: 'H_0: \\rho_s = 0 \\qquad H_1: \\rho_s \\neq 0' },
    less: { verbal: 'H₀: İlişki yoktur. H₁: Ters yönlü (negatif) ilişki vardır.', symbolic: 'H_0: \\rho_s = 0 \\qquad H_1: \\rho_s < 0' },
    greater: { verbal: 'H₀: İlişki yoktur. H₁: Aynı yönlü (pozitif) ilişki vardır.', symbolic: 'H_0: \\rho_s = 0 \\qquad H_1: \\rho_s > 0' },
  },
  pitfalls: [
    'X ve Y\'yi birlikte sıralamak: iki değişken AYRI AYRI sıralanır.',
    'Eşit değerler varken 1 − 6Σd²/(n(n² − 1)) formülünü kullanmak: yaklaşık sonuç verir; doğrusu sıraların Pearson korelasyonudur.',
    'Kontrolü atlamak: Σdᵢ = 0 olmalıdır.',
    'Korelasyonu nedensellik olarak yorumlamak.',
    'Anlamlılığı ilişkinin gücüyle karıştırmak: büyük n\'de zayıf ilişki de anlamlı çıkar; |rₛ| değerine de bakılmalı.',
    'Monoton olmayan (U şeklinde) ilişkide rₛ ≈ 0 çıkmasını "ilişki yok" diye yorumlamak: önce serpme diyagramına bakılır.',
  ],
  rNotes: [
    'cor.test(x, y, method = "spearman") n ≤ 9 ve eşit değer yokken kesin p hesaplar; n > 9\'da Edgeworth yaklaşımı kullanır.',
    'exact = FALSE verildiğinde ya da eşit değer varken t = rₛ√((n − 2)/(1 − rₛ²)) yaklaşımı kullanılır; buradaki t yöntemiyle aynıdır.',
    'R istatistik olarak S = Σd² ve rho = rₛ raporlar.',
  ],
  inputType: 'bivariate',
  controls: {
    methods: [
      { value: 'auto', label: 'Otomatik (n ≤ 9 kesin, aksi halde t)' },
      { value: 'exact', label: 'Kesin dağılım (n ≤ 9)' },
      { value: 't', label: 't yaklaşımı (sd = n − 2)' },
      { value: 'z', label: 'z yaklaşımı (büyük n)' },
    ],
    correct: false,
  },
};
