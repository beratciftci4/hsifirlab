import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'anova-two',
  name: L('İki Yönlü Varyans Analizi (ANOVA)', 'Two-Way Analysis of Variance (ANOVA)'),
  shortName: L('İki yönlü ANOVA', 'Two-way ANOVA'),
  purpose: L('İki faktörün (A ve B) bir sayısal değişken üzerindeki ana etkilerini ve, her hücrede tekrarlı gözlem varsa, A × B etkileşimini F testleriyle sınar. Her hücrede tek gözlem varsa etkileşimsiz model (rastgele blok tasarımı) kurulur.', 'Tests with F tests the main effects of two factors (A and B) on a numeric variable and, if there are replicated observations in each cell, the A × B interaction. With one observation per cell a model without interaction (randomised block design) is used.'),
  designs: ['k-independent'],
  scales: ['interval', 'ratio'],
  parametric: true,
  nonparametricAlternative: L('Friedman testi (tekrarsız blok tasarımı)', 'Friedman test (unreplicated block design)'),
  assumptions: [
    L('Gözlemler bağımsızdır.', 'The observations are independent.'),
    L('Her hücrede bağımlı değişken normal dağılır.', 'The dependent variable is normally distributed in every cell.'),
    L('Hücre varyansları eşittir.', 'The cell variances are equal.'),
    L('Dengeli tasarım: her hücrede aynı sayıda gözlem (r) vardır.', 'Balanced design: every cell has the same number of observations (r).'),
  ],
  sampleSize: {
    rule: L('a × b hücre, her hücrede r gözlem; N = abr. Etkileşimi sınamak için r ≥ 2 gerekir.', 'a × b cells, r observations per cell; N = abr. Testing the interaction needs r ≥ 2.'),
    small: L('r = 1 ise etkileşim hata terimine karışır; yalnızca ana etkiler sınanabilir.', 'With r = 1 the interaction is confounded with the error term; only main effects can be tested.'),
    large: L('Dengeli ve yeterli tekrarla F testleri normallikten küçük sapmalara dayanıklıdır.', 'With a balanced design and enough replication the F tests are robust to small departures from normality.'),
  },
  formulas: [
    { label: L('Kareler toplamları', 'Sums of squares'), tex: 'KT_A = br\\sum_i (\\bar y_{i\\cdot\\cdot} - \\bar y)^2, \\quad KT_B = ar\\sum_j (\\bar y_{\\cdot j\\cdot} - \\bar y)^2, \\quad KT_{AB} = r\\sum_{i,j} (\\bar y_{ij\\cdot} - \\bar y_{i\\cdot\\cdot} - \\bar y_{\\cdot j\\cdot} + \\bar y)^2' },
    { label: L('Hata ve toplam', 'Error and total'), tex: 'KT_H = \\sum_{i,j,k} (y_{ijk} - \\bar y_{ij\\cdot})^2, \\qquad KT_T = KT_A + KT_B + KT_{AB} + KT_H' },
    { label: L('Serbestlik dereceleri', 'Degrees of freedom'), tex: 'sd_A = a - 1, \\quad sd_B = b - 1, \\quad sd_{AB} = (a-1)(b-1), \\quad sd_H = ab(r-1)' },
    { label: L('F istatistikleri', 'F statistics'), tex: 'F_A = \\frac{KO_A}{KO_H}, \\qquad F_B = \\frac{KO_B}{KO_H}, \\qquad F_{AB} = \\frac{KO_{AB}}{KO_H}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('Üç hipotez çifti: A faktörünün etkisi yoktur / vardır; B faktörünün etkisi yoktur / vardır; A × B etkileşimi yoktur / vardır.', 'Three pairs of hypotheses: factor A has no effect / has an effect; factor B has no effect / has an effect; there is no A × B interaction / there is.'), symbolic: 'H_0^A: \\alpha_i = 0 \\;\\forall i, \\qquad H_0^B: \\beta_j = 0 \\;\\forall j, \\qquad H_0^{AB}: (\\alpha\\beta)_{ij} = 0 \\;\\forall i,j' },
  },
  pitfalls: [
    L('Etkileşim anlamlıyken ana etkileri tek başına yorumlamak: bir faktörün etkisi diğerinin düzeyine bağlıdır; hücre ortalamalarına bakılmalı.', 'Interpreting main effects on their own when the interaction is significant: the effect of one factor depends on the level of the other; look at the cell means.'),
    L('Tekrarsız (r = 1) tasarımda etkileşim testi yapmaya çalışmak: hata serbestlik derecesi kalmaz.', 'Trying to test the interaction in an unreplicated (r = 1) design: no error degrees of freedom remain.'),
    L('Dengesiz tasarımda kareler toplamlarını bu formüllerle hesaplamak: sıralı (Tip I) ve Tip III KT farklı sonuç verir.', 'Using these formulas for the sums of squares in an unbalanced design: sequential (Type I) and Type III SS give different results.'),
    L('Her F için paydada KO_H yerine başka bir kareler ortalaması kullanmak (sabit etkiler modelinde payda her zaman KO_H).', 'Using a mean square other than MS_E in the denominator of an F (in the fixed-effects model the denominator is always MS_E).'),
  ],
  rNotes: [
    L('summary(aov(deger ~ A * B, data = df)) aynı ANOVA tablosunu verir (dengeli tasarımda Tip I = Tip III).', 'summary(aov(value ~ A * B, data = df)) gives the same ANOVA table (in a balanced design Type I = Type III).'),
    L('Tekrarsız tasarımda model aov(deger ~ A + B) olarak kurulur.', 'In an unreplicated design the model is aov(value ~ A + B).'),
    L('interaction.plot(df$A, df$B, df$deger) etkileşim grafiğini çizer.', 'interaction.plot(df$A, df$B, df$value) draws the interaction plot.'),
  ],
  inputType: 'twoWay',
  controls: {
    alternative: false, correct: false,
    methods: [
      { value: 'AB', label: L('Odak: A × B etkileşimi', 'Focus: A × B interaction') },
      { value: 'A', label: L('Odak: A ana etkisi', 'Focus: main effect of A') },
      { value: 'B', label: L('Odak: B ana etkisi', 'Focus: main effect of B') },
    ],
  },
};
