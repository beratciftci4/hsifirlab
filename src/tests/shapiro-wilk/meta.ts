import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'shapiro-wilk',
  name: L('Shapiro-Wilk Normallik Testi', 'Shapiro-Wilk Normality Test'),
  shortName: L('Shapiro-Wilk (normallik)', 'Shapiro-Wilk (normality)'),
  purpose: L('Bir örneklemin (ya da eşleştirilmiş farkların) normal dağılımdan gelip gelmediğini sınar. Parametrik testlerden önce normallik varsayımını kontrol etmek için kullanılır; parametreleri veriden tahmin ettiği için KS testinin aksine geçerlidir.', 'Tests whether a sample (or the paired differences) comes from a normal distribution. Used to check the normality assumption before parametric tests; unlike the KS test it is valid because it estimates the parameters from the data.'),
  designs: ['one', 'paired'],
  scales: ['interval', 'ratio'],
  assumptions: [
    L('Gözlemler bağımsızdır.', 'The observations are independent.'),
    L('Değişken süreklidir (çok sayıda eşit değer testi etkiler).', 'The variable is continuous (many ties affect the test).'),
    '3 ≤ n ≤ 5000.',
  ],
  sampleSize: {
    rule: L('Küçük örneklemde normallikten sapmayı yakalama gücü düşüktür; büyük örneklemde çok küçük sapmalar bile anlamlı çıkar.', 'For small samples the power to detect non-normality is low; for large samples even tiny departures are significant.'),
    small: L('n < 30: sonuç önemlidir; histogram ve Q-Q grafiğiyle birlikte yorumlanmalı.', 'n < 30: the result matters; interpret it together with a histogram and Q-Q plot.'),
    large: L('n ≥ 30: merkezi limit teoremi sayesinde ortalamaya dayalı testler küçük sapmalara dayanıklıdır.', 'n ≥ 30: thanks to the central limit theorem, tests based on the mean are robust to small departures.'),
  },
  formulas: [
    { label: L('Test istatistiği', 'Test statistic'), tex: 'W = \\frac{\\left(\\sum_{i=1}^{\\lfloor n/2 \\rfloor} a_i\\,\\left(x_{(n+1-i)} - x_{(i)}\\right)\\right)^2}{\\sum_{i=1}^{n} (x_i - \\bar x)^2}', note: L('aᵢ katsayıları normal dağılımın sıra istatistiklerinden gelir (Royston yaklaşımı).', 'The coefficients aᵢ come from the order statistics of the normal distribution (Royston\'s approximation).') },
    { label: L('Karar', 'Decision'), tex: L('W \\le W_{\\alpha;\\,n} \\;\\Rightarrow\\; H_0 \\text{ reddedilir}', 'W \\le W_{\\alpha;\\,n} \;\\Rightarrow\; \\text{reject } H_0'), note: L('W 1\'e yakınsa veri normale yakındır; küçük W normallikten sapmayı gösterir.', 'W close to 1 means the data are close to normal; a small W indicates departure from normality.') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Veri normal dağılımdan gelir. H₁: Veri normal dağılımdan gelmez.', 'H₀: The data come from a normal distribution. H₁: The data do not come from a normal distribution.'), symbolic: 'H_0: X \\sim N(\\mu, \\sigma^2) \\qquad H_1: X \\not\\sim N(\\mu, \\sigma^2)' },
  },
  pitfalls: [
    L('H₀ reddedilmeyince "veri kesinlikle normal" demek: yalnızca normallikten sapma kanıtı bulunamamıştır.', 'Saying "the data are definitely normal" when H₀ is not rejected: only no evidence of non-normality was found.'),
    L('Ret yönünü ters kurmak: KÜÇÜK W normallik aleyhinedir (W ≤ W_tablo ⇒ ret).', 'Setting up the rejection direction the wrong way: a SMALL W speaks against normality (W ≤ W_table ⇒ reject).'),
    L('Bağımsız t testinde normalliği birleşik veride kontrol etmek: her grup ayrı ayrı kontrol edilir; eşleştirilmiş t testinde ise farklar.', 'Checking normality on the pooled data for an independent t test: check each group separately; for a paired t test check the differences.'),
    L('Çok büyük n\'de anlamlı sonucu abartmak: grafikle birlikte değerlendirilmelidir.', 'Overrating a significant result for very large n: evaluate it together with a plot.'),
  ],
  rNotes: [L('shapiro.test(x) aynı W ve p-değerini verir (3 ≤ n ≤ 5000).', 'shapiro.test(x) gives the same W and p-value (3 ≤ n ≤ 5000).')],
  inputType: 'oneOrPaired',
  controls: { alternative: false, methods: [], correct: false, noRef: true },
};
