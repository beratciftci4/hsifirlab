import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'fisher',
  name: 'Fisher Kesin Testi',
  shortName: 'Fisher kesin testi',
  purpose:
    '2 × 2 kontenjans tablosunda iki kategorik değişkenin bağımsızlığını (iki grubun oranlarının eşitliğini), marjinal toplamlar sabitken hipergeometrik dağılımdan elde edilen kesin olasılıklarla sınar. Beklenen frekanslar küçük olduğunda ki-kare testinin yerine kullanılır.',
  designs: ['independent2'],
  scales: ['nominal'],
  assumptions: [
    'Gözlemler birbirinden bağımsızdır; her birim tek bir hücreye düşer.',
    'Veri 2 × 2 tabloda frekans olarak verilir (iki grup × iki kategori).',
    'Satır ve sütun toplamları sabit kabul edilir (koşullu test).',
    'Örneklem büyüklüğü veya beklenen frekans koşulu yoktur; küçük örneklemde tam olarak geçerlidir.',
  ],
  sampleSize: {
    rule: 'Herhangi bir n için geçerlidir; n büyüdükçe hesap ki-kare testine yaklaşır.',
    small: 'n < 20 ya da bir beklenen frekans < 5 olduğunda ki-kare yerine tercih edilir.',
    large: 'Büyük n\'de de kullanılabilir; sonuç Yates düzeltmeli ki-kareye yakın çıkar.',
  },
  formulas: [
    { label: 'Tablo gösterimi', tex: '\\begin{array}{c|cc|c} & B_1 & B_2 & \\\\ \\hline A_1 & a & b & R_1 \\\\ A_2 & c & d & R_2 \\\\ \\hline & C_1 & C_2 & n \\end{array}' },
    { label: 'Hipergeometrik olasılık', tex: 'P(a) = \\frac{\\binom{R_1}{a}\\binom{R_2}{c}}{\\binom{n}{C_1}} = \\frac{R_1!\\,R_2!\\,C_1!\\,C_2!}{n!\\;a!\\,b!\\,c!\\,d!}' },
    { label: 'Tek yönlü p-değeri', tex: 'p = \\sum_{x \\le a} P(x) \\quad \\text{veya} \\quad p = \\sum_{x \\ge a} P(x)' },
    { label: 'Çift yönlü p-değeri', tex: 'p = \\sum_{x:\\; P(x) \\le P(a)} P(x)', note: 'Gözlenen tablodan daha olası olmayan tüm tabloların olasılıkları toplanır (R yöntemi).' },
    { label: 'Örneklem odds oranı', tex: '\\widehat{OR} = \\frac{a\\,d}{b\\,c}' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: Değişkenler bağımsızdır (iki grubun oranları eşittir, OR = 1). H₁: Değişkenler bağımlıdır (OR ≠ 1).', symbolic: 'H_0: OR = 1 \\;(p_1 = p_2) \\qquad H_1: OR \\neq 1' },
    less: { verbal: 'H₀: OR = 1. H₁: 1. satırın 1. sütundaki oranı 2. satırınkinden küçüktür (OR < 1).', symbolic: 'H_0: OR = 1 \\qquad H_1: OR < 1 \\;(p_1 < p_2)' },
    greater: { verbal: 'H₀: OR = 1. H₁: 1. satırın 1. sütundaki oranı 2. satırınkinden büyüktür (OR > 1).', symbolic: 'H_0: OR = 1 \\qquad H_1: OR > 1 \\;(p_1 > p_2)' },
  },
  pitfalls: [
    'Çift yönlü p\'yi tek yönlü p\'nin iki katı almak: hipergeometrik dağılım simetrik olmadığından doğru yöntem "olasılığı gözlenenden büyük olmayan tabloları toplamak"tır.',
    'Marjinal toplamları değiştiren tabloları saymak: yalnızca R₁, R₂, C₁, C₂ sabitken mümkün tablolar sayılır.',
    'Tek yönlü testte yönü karıştırmak: "daha uç" tablolar, a\'nın H₁ yönünde ilerlediği tablolardır.',
    'r × c tablolarda bu formülü kullanmak: buradaki hesap yalnızca 2 × 2 içindir.',
  ],
  rNotes: [
    'fisher.test(tablo) çift yönlü p\'yi "olasılığı gözlenenden büyük olmayan tablolar" yöntemiyle hesaplar; aynı sonuç burada da verilir.',
    'R\'ın raporladığı odds oranı koşullu en çok olabilirlik tahminidir; ad/bc örneklem odds oranından biraz farklı çıkar.',
    'alternative = "greater", 1. satırın 1. sütundaki oranının daha büyük olduğu (OR > 1) anlamına gelir.',
  ],
  inputType: 'contingency',
  controls: { methods: [], correct: false, fixedTable: [2, 2] },
};
