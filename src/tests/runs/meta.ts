import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'runs',
  name: L('Diziler (Runs) Testi', 'Runs Test'),
  shortName: L('Diziler (runs)', 'Runs test'),
  purpose: L('İki tür sembolden oluşan bir dizinin (ör. + −, E K, ya da medyanın üstü/altı) rastgele sıralanıp sıralanmadığını, ardışık aynı sembol gruplarının (dizilerin) sayısına bakarak sınar.', 'Tests whether a sequence of two kinds of symbols (e.g. + −, H T, or above/below the median) is in random order, by counting the groups of consecutive identical symbols (runs).'),
  designs: ['one'],
  scales: ['nominal', 'ordinal', 'interval', 'ratio'],
  assumptions: [
    L('Gözlemler toplandıkları (zaman/yer) sırasıyla girilir; sıra anlamlıdır.', 'Observations are entered in the order in which they were collected (time/place); the order matters.'),
    L('Her gözlem iki kategoriden birine atanır. Sayısal veride eşik (genellikle medyan) kullanılır; eşiğe eşit değerler atılır.', 'Each observation is assigned to one of two categories. For numeric data a cut-off (usually the median) is used; values equal to the cut-off are dropped.'),
  ],
  sampleSize: {
    rule: L('n₁ ve n₂ iki sembolün sayılarıdır; r dizi sayısıdır.', 'n₁ and n₂ are the counts of the two symbols; r is the number of runs.'),
    small: L('n₁, n₂ ≤ 20: kesin dağılım / alt ve üst kritik değer tablosu (Swed-Eisenhart).', 'n₁, n₂ ≤ 20: the exact distribution / table of lower and upper critical values (Swed-Eisenhart).'),
    large: L('Aksi halde r yaklaşık normal dağılır.', 'Otherwise r is approximately normal.'),
  },
  formulas: [
    { label: L('Beklenen dizi sayısı', 'Expected number of runs'), tex: '\\mu_r = \\frac{2 n_1 n_2}{n_1 + n_2} + 1' },
    { label: L('Varyans', 'Variance'), tex: '\\sigma_r^2 = \\frac{2 n_1 n_2 (2 n_1 n_2 - n_1 - n_2)}{(n_1 + n_2)^2 (n_1 + n_2 - 1)}' },
    { label: L('Büyük örneklem', 'Large sample'), tex: 'z = \\frac{r - \\mu_r}{\\sigma_r}' },
    { label: L('Kesin olasılık (r = 2k)', 'Exact probability (r = 2k)'), tex: 'P(r = 2k) = \\frac{2\\binom{n_1 - 1}{k - 1}\\binom{n_2 - 1}{k - 1}}{\\binom{n}{n_1}}' },
    { label: L('Kesin olasılık (r = 2k + 1)', 'Exact probability (r = 2k + 1)'), tex: 'P(r = 2k+1) = \\frac{\\binom{n_1 - 1}{k - 1}\\binom{n_2 - 1}{k} + \\binom{n_1 - 1}{k}\\binom{n_2 - 1}{k - 1}}{\\binom{n}{n_1}}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Dizi rastgeledir. H₁: Dizi rastgele değildir (çok az ya da çok fazla dizi).', 'H₀: The sequence is random. H₁: The sequence is not random (too few or too many runs).'), symbolic: L('H_0: \\text{Sıralama rastgele} \\qquad H_1: \\text{Rastgele değil}', 'H_0: \\text{Order is random} \\qquad H_1: \\text{Not random}') },
    less: { verbal: L('H₀: Dizi rastgeledir. H₁: Çok az dizi var (kümelenme, eğilim).', 'H₀: The sequence is random. H₁: There are too few runs (clustering, trend).'), symbolic: L('H_0: \\text{Rastgele} \\qquad H_1: r \\text{ küçük (kümelenme)}', 'H_0: \\text{Random} \\qquad H_1: r \\text{ small (clustering)}') },
    greater: { verbal: L('H₀: Dizi rastgeledir. H₁: Çok fazla dizi var (düzenli değişim).', 'H₀: The sequence is random. H₁: There are too many runs (regular alternation).'), symbolic: L('H_0: \\text{Rastgele} \\qquad H_1: r \\text{ büyük (sürekli değişim)}', 'H_0: \\text{Random} \\qquad H_1: r \\text{ large (constant alternation)}') },
  },
  pitfalls: [
    L('Gözlemleri sıralayıp girmek: dizi testi gözlenme SIRASINI kullanır, sıralanmış veride anlamsızdır.', 'Sorting the observations before entering them: the runs test uses the ORDER of observation; it is meaningless for sorted data.'),
    L('Dizi sayısını yanlış saymak: her sembol değişiminde yeni dizi başlar; r = değişim sayısı + 1.', 'Counting the runs wrongly: a new run starts at every change of symbol; r = number of changes + 1.'),
    L('Medyana eşit değerleri bir gruba katmak: genellikle atılır ve n₁, n₂ buna göre azalır.', 'Assigning values equal to the median to a group: they are usually dropped and n₁, n₂ are reduced.'),
    L('Çift yönlü testte yalnızca alt kritik değere bakmak: hem çok az hem çok fazla dizi H₀\'ı reddettirir.', 'Looking only at the lower critical value in a two-sided test: both too few and too many runs reject H₀.'),
  ],
  rNotes: [
    L('R tabanında yoktur: randtests::runs.test(x, threshold = median(x)) normal yaklaşımla test eder ("left.sided" = az dizi, "right.sided" = çok dizi).', 'Not in base R: randtests::runs.test(x, threshold = median(x)) uses the normal approximation ("left.sided" = few runs, "right.sided" = many runs).'),
    L('Kesin olasılıklar formülle hesaplanır; kod aşağıda üretilir.', 'Exact probabilities are computed with the formula; the code is generated below.'),
  ],
  inputType: 'sequence',
  controls: {
    methods: [
      { value: 'auto', label: L('Otomatik (n₁, n₂ ≤ 20 ⇒ kesin)', 'Automatic (n₁, n₂ ≤ 20 ⇒ exact)') },
      { value: 'exact', label: L('Kesin dağılım (tablo)', 'Exact distribution (table)') },
      { value: 'normal', label: L('Normal yaklaşım (z)', 'Normal approximation (z)') },
    ],
    correct: false,
  },
};
