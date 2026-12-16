import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'regression',
  name: L('Basit Doğrusal Regresyon', 'Simple Linear Regression'),
  shortName: L('Basit doğrusal regresyon', 'Simple linear regression'),
  purpose: L('Bir bağımlı değişkeni (Y) tek bir bağımsız değişkenle (X) doğrusal bir denklemle açıklar: Ŷ = b₀ + b₁X. Eğimin sıfırdan farklı olup olmadığını t testiyle (eşdeğer olarak ANOVA F testiyle) sınar ve R² ile modelin açıklayıcılığını verir.', 'Explains a dependent variable (Y) with a single independent variable (X) through a linear equation: Ŷ = b₀ + b₁X. Tests with a t test (equivalently the ANOVA F test) whether the slope differs from zero and gives the model\'s explanatory power with R².'),
  designs: ['association'],
  scales: ['interval', 'ratio'],
  parametric: true,
  nonparametricAlternative: L('Spearman sıra korelasyonu', 'Spearman rank correlation'),
  assumptions: [
    L('X ile Y arasındaki ilişki doğrusaldır.', 'The relationship between X and Y is linear.'),
    L('Hatalar bağımsızdır.', 'The errors are independent.'),
    L('Hatalar normal dağılır (artıklarla kontrol edilir).', 'The errors are normally distributed (checked with the residuals).'),
    L('Hata varyansı sabittir (eşit varyanslılık): artıkların yayılımı X boyunca değişmez.', 'The error variance is constant (homoscedasticity): the spread of the residuals does not change along X.'),
  ],
  sampleSize: {
    rule: L('n gözlem çifti; hata serbestlik derecesi n − 2.', 'n observation pairs; error degrees of freedom n − 2.'),
    small: L('Küçük n\'de artıkların normalliği önemlidir; tek bir aykırı değer doğruyu ciddi biçimde değiştirebilir.', 'For small n normality of the residuals matters; a single outlier can change the line considerably.'),
    large: L('Büyük n\'de normallikten küçük sapmalar sorun olmaz; R²\'nin büyüklüğüne bakılmalıdır.', 'For large n small departures from normality are not a problem; look at the size of R².'),
  },
  formulas: [
    { label: L('Kareler toplamları', 'Sums of squares'), tex: 'S_{xx} = \\sum (x_i - \\bar x)^2, \\qquad S_{xy} = \\sum (x_i - \\bar x)(y_i - \\bar y)' },
    { label: L('En küçük kareler tahmini', 'Least squares estimates'), tex: 'b_1 = \\frac{S_{xy}}{S_{xx}}, \\qquad b_0 = \\bar y - b_1 \\bar x' },
    { label: L('Hata kareler ortalaması', 'Mean squared error'), tex: 'KO_H = s^2 = \\frac{\\sum (y_i - \\hat y_i)^2}{n - 2}' },
    { label: L('Eğim testi', 'Slope test'), tex: 't = \\frac{b_1 - 0}{s / \\sqrt{S_{xx}}} \\;\\sim\\; t_{n-2}, \\qquad F = t^2 = \\frac{KO_R}{KO_H} \\;\\sim\\; F_{1,\\, n-2}' },
    { label: L('Belirlilik katsayısı', 'Coefficient of determination'), tex: 'R^2 = \\frac{KT_R}{KT_T} = 1 - \\frac{KT_H}{KT_T} = r^2' },
    { label: L('β₁ için güven aralığı', 'Confidence interval for β₁'), tex: 'b_1 \\pm t_{\\alpha/2;\\, n-2}\\, \\frac{s}{\\sqrt{S_{xx}}}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: X, Y\'yi doğrusal olarak açıklamaz (eğim sıfır). H₁: Eğim sıfırdan farklıdır.', 'H₀: X does not explain Y linearly (slope zero). H₁: The slope differs from zero.'), symbolic: 'H_0: \\beta_1 = 0 \\qquad H_1: \\beta_1 \\neq 0' },
    less: { verbal: L('H₀: β₁ = 0. H₁: X arttıkça Y azalır.', 'H₀: β₁ = 0. H₁: Y decreases as X increases.'), symbolic: 'H_0: \\beta_1 = 0 \\qquad H_1: \\beta_1 < 0' },
    greater: { verbal: L('H₀: β₁ = 0. H₁: X arttıkça Y artar.', 'H₀: β₁ = 0. H₁: Y increases as X increases.'), symbolic: 'H_0: \\beta_1 = 0 \\qquad H_1: \\beta_1 > 0' },
  },
  pitfalls: [
    L('Anlamlı eğimi nedensellik olarak yorumlamak.', 'Interpreting a significant slope as causation.'),
    L('Veri aralığının dışına tahmin yapmak (dışdeğerleme).', 'Predicting outside the range of the data (extrapolation).'),
    L('Normalliği Y\'nin kendisinde kontrol etmek: varsayım artıklar (hatalar) içindir.', 'Checking normality on Y itself: the assumption is about the residuals (errors).'),
    L('R²\'yi yüzde olarak yorumlarken "Y\'nin değişkenliğinin %… kadarı X ile açıklanır" yerine "tahminlerin %… doğru" demek.', 'Interpreting R² as "…% of the predictions are correct" instead of "…% of the variability in Y is explained by X".'),
    L('F = t² ilişkisini unutmak: basit regresyonda ANOVA F testi ile eğim t testi (çift yönlü) aynı p-değerini verir.', 'Forgetting F = t²: in simple regression the ANOVA F test and the (two-sided) slope t test give the same p-value.'),
  ],
  rNotes: [
    L('summary(lm(y ~ x)) katsayıları, standart hataları, t ve p değerlerini, R²\'yi verir.', 'summary(lm(y ~ x)) gives the coefficients, standard errors, t and p values and R².'),
    L('anova(lm(y ~ x)) regresyon ANOVA tablosunu verir; confint() güven aralıklarını.', 'anova(lm(y ~ x)) gives the regression ANOVA table; confint() the confidence intervals.'),
    L('R\'nin p-değeri her zaman çift yönlüdür; tek yönlü test için p/2 alınır (işaret uygunsa).', 'R\'s p-value is always two-sided; for a one-sided test take p/2 (if the sign agrees).'),
  ],
  inputType: 'bivariate',
  controls: { methods: [], correct: false, altLabels: { 'two.sided': 'β₁ ≠ 0', less: 'β₁ < 0', greater: 'β₁ > 0' } },
};
