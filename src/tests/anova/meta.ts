import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'anova',
  name: L('Tek Yönlü Varyans Analizi (ANOVA)', 'One-Way Analysis of Variance (ANOVA)'),
  shortName: L('Tek yönlü ANOVA', 'One-way ANOVA'),
  purpose: L('k bağımsız grubun ortalamalarının eşit olup olmadığını, gruplar arası ve grup içi değişkenliği karşılaştırarak (F testi) sınar. H₀ reddedilirse hangi grupların farklı olduğu çoklu karşılaştırmayla bulunur.', 'Tests whether the means of k independent groups are equal by comparing between-group and within-group variability (F test). If H₀ is rejected, multiple comparisons show which groups differ.'),
  designs: ['k-independent'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('Gruplar bağımsızdır; grup içi gözlemler de bağımsızdır.', 'The groups are independent; observations within groups are also independent.'),
    L('Her grupta veri normal dağılır.', 'The data are normal in every group.'),
    L('Grup varyansları eşittir (varyans homojenliği).', 'The group variances are equal (homogeneity of variance).'),
  ],
  sampleSize: {
    rule: L('N = Σ nⱼ; sd₁ = k − 1, sd₂ = N − k.', 'N = Σ nⱼ; df₁ = k − 1, df₂ = N − k.'),
    small: L('Normallik ya da varyans homojenliği şüpheliyse Kruskal-Wallis testi kullanılır.', 'If normality or homogeneity of variance is doubtful, use the Kruskal-Wallis test.'),
    large: L('Grup büyüklükleri dengeliyse ANOVA normallikten sapmaya karşı dayanıklıdır.', 'With balanced group sizes ANOVA is robust to departures from normality.'),
  },
  formulas: [
    { label: L('Kareler toplamları', 'Sums of squares'), tex: 'KT_G = \\sum_j n_j(\\bar y_j - \\bar y)^2, \\qquad KT_H = \\sum_j \\sum_i (y_{ij} - \\bar y_j)^2, \\qquad KT_T = KT_G + KT_H' },
    { label: L('Kareler ortalamaları', 'Mean squares'), tex: 'KO_G = \\frac{KT_G}{k - 1}, \\qquad KO_H = \\frac{KT_H}{N - k}' },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'F = \\frac{KO_G}{KO_H} \\;\\sim\\; F_{k-1,\\; N-k}' },
    { label: L('Etki büyüklüğü', 'Effect size'), tex: '\\eta^2 = \\frac{KT_G}{KT_T}' },
    { label: L('Tukey HSD çoklu karşılaştırma', 'Tukey HSD multiple comparisons'), tex: 'q_{ij} = \\frac{|\\bar y_i - \\bar y_j|}{\\sqrt{\\frac{KO_H}{2}\\left(\\frac{1}{n_i} + \\frac{1}{n_j}\\right)}} \\;\\sim\\; q_{k,\\,N-k}, \\qquad HSD = q_{\\alpha;\\,k,\\,N-k}\\sqrt{\\frac{KO_H}{n}}', note: L('Grup büyüklükleri eşit değilse Tukey-Kramer formülü (soldaki) kullanılır.', 'With unequal group sizes the Tukey-Kramer formula (left) is used.') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Tüm grup ortalamaları eşittir. H₁: En az bir grubun ortalaması farklıdır.', 'H₀: All group means are equal. H₁: At least one group mean differs.'), symbolic: 'H_0: \\mu_1 = \\mu_2 = \\dots = \\mu_k \\qquad H_1: \\exists\\, i \\neq j:\\; \\mu_i \\neq \\mu_j' },
  },
  pitfalls: [
    L('Grup içi kareler toplamını genel ortalamadan hesaplamak: her gözlem KENDİ grubunun ortalamasından çıkarılır.', 'Computing the within-group sum of squares from the grand mean: each observation is compared with ITS OWN group mean.'),
    L('Serbestlik derecelerini karıştırmak: gruplar arası k − 1, grup içi N − k.', 'Mixing up the degrees of freedom: between groups k − 1, within groups N − k.'),
    L('H₀ reddedilince "tüm ortalamalar farklı" demek: yalnızca en az bir fark vardır; çoklu karşılaştırma gerekir.', 'Saying "all means differ" when H₀ is rejected: there is only at least one difference; multiple comparisons are needed.'),
    L('Gruplar arasında düzeltmesiz ikili t testleri yapmak: I. tip hata şişer.', 'Running uncorrected pairwise t tests between groups: the type I error inflates.'),
  ],
  rNotes: [
    L('summary(aov(deger ~ grup, data = df)) ANOVA tablosunu verir.', 'summary(aov(value ~ group, data = df)) gives the ANOVA table.'),
    L('TukeyHSD(aov(deger ~ grup, data = df)) burada verilen Tukey HSD sonuçlarıyla aynıdır.', 'TukeyHSD(aov(value ~ group, data = df)) matches the Tukey HSD results given here.'),
  ],
  parametric: true,
  nonparametricAlternative: L('Kruskal-Wallis H testi', 'Kruskal-Wallis H test'),
  inputType: 'kSamples',
  controls: { alternative: false, methods: [], correct: false },
};
