import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'regression',
  name: 'Basit Doğrusal Regresyon',
  shortName: 'Basit doğrusal regresyon',
  purpose: 'Bir bağımlı değişkeni (Y) tek bir bağımsız değişkenle (X) doğrusal bir denklemle açıklar: Ŷ = b₀ + b₁X. Eğimin sıfırdan farklı olup olmadığını t testiyle (eşdeğer olarak ANOVA F testiyle) sınar ve R² ile modelin açıklayıcılığını verir.',
  designs: ['association'],
  scales: ['interval', 'ratio'],
  parametric: true,
  nonparametricAlternative: 'Spearman sıra korelasyonu',
  assumptions: [
    'X ile Y arasındaki ilişki doğrusaldır.',
    'Hatalar bağımsızdır.',
    'Hatalar normal dağılır (artıklarla kontrol edilir).',
    'Hata varyansı sabittir (eşit varyanslılık): artıkların yayılımı X boyunca değişmez.',
  ],
  sampleSize: {
    rule: 'n gözlem çifti; hata serbestlik derecesi n − 2.',
    small: 'Küçük n\'de artıkların normalliği önemlidir; tek bir aykırı değer doğruyu ciddi biçimde değiştirebilir.',
    large: 'Büyük n\'de normallikten küçük sapmalar sorun olmaz; R²\'nin büyüklüğüne bakılmalıdır.',
  },
  formulas: [
    { label: 'Kareler toplamları', tex: 'S_{xx} = \\sum (x_i - \\bar x)^2, \\qquad S_{xy} = \\sum (x_i - \\bar x)(y_i - \\bar y)' },
    { label: 'En küçük kareler tahmini', tex: 'b_1 = \\frac{S_{xy}}{S_{xx}}, \\qquad b_0 = \\bar y - b_1 \\bar x' },
    { label: 'Hata kareler ortalaması', tex: 'KO_H = s^2 = \\frac{\\sum (y_i - \\hat y_i)^2}{n - 2}' },
    { label: 'Eğim testi', tex: 't = \\frac{b_1 - 0}{s / \\sqrt{S_{xx}}} \\;\\sim\\; t_{n-2}, \\qquad F = t^2 = \\frac{KO_R}{KO_H} \\;\\sim\\; F_{1,\\, n-2}' },
    { label: 'Belirlilik katsayısı', tex: 'R^2 = \\frac{KT_R}{KT_T} = 1 - \\frac{KT_H}{KT_T} = r^2' },
    { label: 'β₁ için güven aralığı', tex: 'b_1 \\pm t_{\\alpha/2;\\, n-2}\\, \\frac{s}{\\sqrt{S_{xx}}}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: X, Y\'yi doğrusal olarak açıklamaz (eğim sıfır). H₁: Eğim sıfırdan farklıdır.', symbolic: 'H_0: \\beta_1 = 0 \\qquad H_1: \\beta_1 \\neq 0' },
    less: { verbal: 'H₀: β₁ = 0. H₁: X arttıkça Y azalır.', symbolic: 'H_0: \\beta_1 = 0 \\qquad H_1: \\beta_1 < 0' },
    greater: { verbal: 'H₀: β₁ = 0. H₁: X arttıkça Y artar.', symbolic: 'H_0: \\beta_1 = 0 \\qquad H_1: \\beta_1 > 0' },
  },
  pitfalls: [
    'Anlamlı eğimi nedensellik olarak yorumlamak.',
    'Veri aralığının dışına tahmin yapmak (dışdeğerleme).',
    'Normalliği Y\'nin kendisinde kontrol etmek: varsayım artıklar (hatalar) içindir.',
    'R²\'yi yüzde olarak yorumlarken "Y\'nin değişkenliğinin %… kadarı X ile açıklanır" yerine "tahminlerin %… doğru" demek.',
    'F = t² ilişkisini unutmak: basit regresyonda ANOVA F testi ile eğim t testi (çift yönlü) aynı p-değerini verir.',
  ],
  rNotes: [
    'summary(lm(y ~ x)) katsayıları, standart hataları, t ve p değerlerini, R²\'yi verir.',
    'anova(lm(y ~ x)) regresyon ANOVA tablosunu verir; confint() güven aralıklarını.',
    'R\'nin p-değeri her zaman çift yönlüdür; tek yönlü test için p/2 alınır (işaret uygunsa).',
  ],
  inputType: 'bivariate',
  controls: { methods: [], correct: false, altLabels: { 'two.sided': 'β₁ ≠ 0', less: 'β₁ < 0', greater: 'β₁ > 0' } },
};
