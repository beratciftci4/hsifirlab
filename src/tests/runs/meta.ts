import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'runs',
  name: 'Diziler (Runs) Testi',
  shortName: 'Diziler (runs)',
  purpose: 'İki tür sembolden oluşan bir dizinin (ör. + −, E K, ya da medyanın üstü/altı) rastgele sıralanıp sıralanmadığını, ardışık aynı sembol gruplarının (dizilerin) sayısına bakarak sınar.',
  designs: ['one'],
  scales: ['nominal', 'ordinal', 'interval', 'ratio'],
  assumptions: [
    'Gözlemler toplandıkları (zaman/yer) sırasıyla girilir; sıra anlamlıdır.',
    'Her gözlem iki kategoriden birine atanır. Sayısal veride eşik (genellikle medyan) kullanılır; eşiğe eşit değerler atılır.',
  ],
  sampleSize: {
    rule: 'n₁ ve n₂ iki sembolün sayılarıdır; r dizi sayısıdır.',
    small: 'n₁, n₂ ≤ 20: kesin dağılım / alt ve üst kritik değer tablosu (Swed-Eisenhart).',
    large: 'Aksi halde r yaklaşık normal dağılır.',
  },
  formulas: [
    { label: 'Beklenen dizi sayısı', tex: '\\mu_r = \\frac{2 n_1 n_2}{n_1 + n_2} + 1' },
    { label: 'Varyans', tex: '\\sigma_r^2 = \\frac{2 n_1 n_2 (2 n_1 n_2 - n_1 - n_2)}{(n_1 + n_2)^2 (n_1 + n_2 - 1)}' },
    { label: 'Büyük örneklem', tex: 'z = \\frac{r - \\mu_r}{\\sigma_r}' },
    { label: 'Kesin olasılık (r = 2k)', tex: 'P(r = 2k) = \\frac{2\\binom{n_1 - 1}{k - 1}\\binom{n_2 - 1}{k - 1}}{\\binom{n}{n_1}}' },
    { label: 'Kesin olasılık (r = 2k + 1)', tex: 'P(r = 2k+1) = \\frac{\\binom{n_1 - 1}{k - 1}\\binom{n_2 - 1}{k} + \\binom{n_1 - 1}{k}\\binom{n_2 - 1}{k - 1}}{\\binom{n}{n_1}}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Dizi rastgeledir. H₁: Dizi rastgele değildir (çok az ya da çok fazla dizi).', symbolic: 'H_0: \\text{Sıralama rastgele} \\qquad H_1: \\text{Rastgele değil}' },
    less: { verbal: 'H₀: Dizi rastgeledir. H₁: Çok az dizi var (kümelenme, eğilim).', symbolic: 'H_0: \\text{Rastgele} \\qquad H_1: r \\text{ küçük (kümelenme)}' },
    greater: { verbal: 'H₀: Dizi rastgeledir. H₁: Çok fazla dizi var (düzenli değişim).', symbolic: 'H_0: \\text{Rastgele} \\qquad H_1: r \\text{ büyük (sürekli değişim)}' },
  },
  pitfalls: [
    'Gözlemleri sıralayıp girmek: dizi testi gözlenme SIRASINI kullanır, sıralanmış veride anlamsızdır.',
    'Dizi sayısını yanlış saymak: her sembol değişiminde yeni dizi başlar; r = değişim sayısı + 1.',
    'Medyana eşit değerleri bir gruba katmak: genellikle atılır ve n₁, n₂ buna göre azalır.',
    'Çift yönlü testte yalnızca alt kritik değere bakmak: hem çok az hem çok fazla dizi H₀\'ı reddettirir.',
  ],
  rNotes: [
    'R tabanında yoktur: randtests::runs.test(x, threshold = median(x)) normal yaklaşımla test eder ("left.sided" = az dizi, "right.sided" = çok dizi).',
    'Kesin olasılıklar formülle hesaplanır; kod aşağıda üretilir.',
  ],
  inputType: 'sequence',
  controls: {
    methods: [
      { value: 'auto', label: 'Otomatik (n₁, n₂ ≤ 20 ⇒ kesin)' },
      { value: 'exact', label: 'Kesin dağılım (tablo)' },
      { value: 'normal', label: 'Normal yaklaşım (z)' },
    ],
    correct: false,
  },
};
