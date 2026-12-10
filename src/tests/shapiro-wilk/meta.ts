import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'shapiro-wilk',
  name: 'Shapiro-Wilk Normallik Testi',
  shortName: 'Shapiro-Wilk (normallik)',
  purpose: 'Bir örneklemin (ya da eşleştirilmiş farkların) normal dağılımdan gelip gelmediğini sınar. Parametrik testlerden önce normallik varsayımını kontrol etmek için kullanılır; parametreleri veriden tahmin ettiği için KS testinin aksine geçerlidir.',
  designs: ['one', 'paired'],
  scales: ['interval', 'ratio'],
  assumptions: [
    'Gözlemler bağımsızdır.',
    'Değişken süreklidir (çok sayıda eşit değer testi etkiler).',
    '3 ≤ n ≤ 5000.',
  ],
  sampleSize: {
    rule: 'Küçük örneklemde normallikten sapmayı yakalama gücü düşüktür; büyük örneklemde çok küçük sapmalar bile anlamlı çıkar.',
    small: 'n < 30: sonuç önemlidir; histogram ve Q-Q grafiğiyle birlikte yorumlanmalı.',
    large: 'n ≥ 30: merkezi limit teoremi sayesinde ortalamaya dayalı testler küçük sapmalara dayanıklıdır.',
  },
  formulas: [
    { label: 'Test istatistiği', tex: 'W = \\frac{\\left(\\sum_{i=1}^{\\lfloor n/2 \\rfloor} a_i\\,\\left(x_{(n+1-i)} - x_{(i)}\\right)\\right)^2}{\\sum_{i=1}^{n} (x_i - \\bar x)^2}', note: 'aᵢ katsayıları normal dağılımın sıra istatistiklerinden gelir (Royston yaklaşımı).' },
    { label: 'Karar', tex: 'W \\le W_{\\alpha;\\,n} \\;\\Rightarrow\\; H_0 \\text{ reddedilir}', note: 'W 1\'e yakınsa veri normale yakındır; küçük W normallikten sapmayı gösterir.' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Veri normal dağılımdan gelir. H₁: Veri normal dağılımdan gelmez.', symbolic: 'H_0: X \\sim N(\\mu, \\sigma^2) \\qquad H_1: X \\not\\sim N(\\mu, \\sigma^2)' },
  },
  pitfalls: [
    'H₀ reddedilmeyince "veri kesinlikle normal" demek: yalnızca normallikten sapma kanıtı bulunamamıştır.',
    'Ret yönünü ters kurmak: KÜÇÜK W normallik aleyhinedir (W ≤ W_tablo ⇒ ret).',
    'Bağımsız t testinde normalliği birleşik veride kontrol etmek: her grup ayrı ayrı kontrol edilir; eşleştirilmiş t testinde ise farklar.',
    'Çok büyük n\'de anlamlı sonucu abartmak: grafikle birlikte değerlendirilmelidir.',
  ],
  rNotes: ['shapiro.test(x) aynı W ve p-değerini verir (3 ≤ n ≤ 5000).'],
  inputType: 'oneOrPaired',
  controls: { alternative: false, methods: [], correct: false, noRef: true },
};
