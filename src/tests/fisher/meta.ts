import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'fisher',
  name: L('Fisher Kesin Testi', 'Fisher\'s Exact Test'),
  shortName: L('Fisher kesin testi', 'Fisher\'s exact test'),
  purpose:
    L('2 × 2 kontenjans tablosunda iki kategorik değişkenin bağımsızlığını (iki grubun oranlarının eşitliğini), marjinal toplamlar sabitken hipergeometrik dağılımdan elde edilen kesin olasılıklarla sınar. Beklenen frekanslar küçük olduğunda ki-kare testinin yerine kullanılır.', 'Tests the independence of two categorical variables in a 2 × 2 contingency table (equality of two groups\' proportions) with exact probabilities from the hypergeometric distribution, holding the margins fixed. Used instead of the chi-square test when expected frequencies are small.'),
  designs: ['independent2'],
  scales: ['nominal'],
  assumptions: [
    L('Gözlemler birbirinden bağımsızdır; her birim tek bir hücreye düşer.', 'Observations are independent; each unit falls in exactly one cell.'),
    L('Veri 2 × 2 tabloda frekans olarak verilir (iki grup × iki kategori).', 'The data are frequencies in a 2 × 2 table (two groups × two categories).'),
    L('Satır ve sütun toplamları sabit kabul edilir (koşullu test).', 'The row and column totals are treated as fixed (conditional test).'),
    L('Örneklem büyüklüğü veya beklenen frekans koşulu yoktur; küçük örneklemde tam olarak geçerlidir.', 'No sample size or expected frequency condition; fully valid for small samples.'),
  ],
  sampleSize: {
    rule: L('Herhangi bir n için geçerlidir; n büyüdükçe hesap ki-kare testine yaklaşır.', 'Valid for any n; as n grows the result approaches the chi-square test.'),
    small: L('n < 20 ya da bir beklenen frekans < 5 olduğunda ki-kare yerine tercih edilir.', 'Preferred to chi-square when n < 20 or an expected frequency is < 5.'),
    large: L('Büyük n\'de de kullanılabilir; sonuç Yates düzeltmeli ki-kareye yakın çıkar.', 'Can also be used for large n; the result is close to the Yates-corrected chi-square.'),
  },
  formulas: [
    { label: L('Tablo gösterimi', 'Table layout'), tex: '\\begin{array}{c|cc|c} & B_1 & B_2 & \\\\ \\hline A_1 & a & b & R_1 \\\\ A_2 & c & d & R_2 \\\\ \\hline & C_1 & C_2 & n \\end{array}' },
    { label: L('Hipergeometrik olasılık', 'Hypergeometric probability'), tex: 'P(a) = \\frac{\\binom{R_1}{a}\\binom{R_2}{c}}{\\binom{n}{C_1}} = \\frac{R_1!\\,R_2!\\,C_1!\\,C_2!}{n!\\;a!\\,b!\\,c!\\,d!}' },
    { label: L('Tek yönlü p-değeri', 'One-sided p-value'), tex: L('p = \\sum_{x \\le a} P(x) \\quad \\text{veya} \\quad p = \\sum_{x \\ge a} P(x)', 'p = \\sum_{x \\le a} P(x) \\quad \\text{or} \\quad p = \\sum_{x \\ge a} P(x)') },
    { label: L('Çift yönlü p-değeri', 'Two-sided p-value'), tex: 'p = \\sum_{x:\\; P(x) \\le P(a)} P(x)', note: L('Gözlenen tablodan daha olası olmayan tüm tabloların olasılıkları toplanır (R yöntemi).', 'The probabilities of all tables that are no more likely than the observed table are summed (R\'s method).') },
    { label: L('Örneklem odds oranı', 'Sample odds ratio'), tex: '\\widehat{OR} = \\frac{a\\,d}{b\\,c}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: Değişkenler bağımsızdır (iki grubun oranları eşittir, OR = 1). H₁: Değişkenler bağımlıdır (OR ≠ 1).', 'H₀: The variables are independent (the two groups\' proportions are equal, OR = 1). H₁: The variables are dependent (OR ≠ 1).'), symbolic: 'H_0: OR = 1 \\;(p_1 = p_2) \\qquad H_1: OR \\neq 1' },
    less: { verbal: L('H₀: OR = 1. H₁: 1. satırın 1. sütundaki oranı 2. satırınkinden küçüktür (OR < 1).', 'H₀: OR = 1. H₁: The proportion of column 1 in row 1 is smaller than in row 2 (OR < 1).'), symbolic: 'H_0: OR = 1 \\qquad H_1: OR < 1 \\;(p_1 < p_2)' },
    greater: { verbal: L('H₀: OR = 1. H₁: 1. satırın 1. sütundaki oranı 2. satırınkinden büyüktür (OR > 1).', 'H₀: OR = 1. H₁: The proportion of column 1 in row 1 is larger than in row 2 (OR > 1).'), symbolic: 'H_0: OR = 1 \\qquad H_1: OR > 1 \\;(p_1 > p_2)' },
  },
  pitfalls: [
    L('Çift yönlü p\'yi tek yönlü p\'nin iki katı almak: hipergeometrik dağılım simetrik olmadığından doğru yöntem "olasılığı gözlenenden büyük olmayan tabloları toplamak"tır.', 'Taking the two-sided p as twice the one-sided p: the hypergeometric distribution is not symmetric, so the correct method sums the tables whose probability does not exceed that of the observed table.'),
    L('Marjinal toplamları değiştiren tabloları saymak: yalnızca R₁, R₂, C₁, C₂ sabitken mümkün tablolar sayılır.', 'Counting tables that change the margins: only tables possible with R₁, R₂, C₁, C₂ fixed are counted.'),
    L('Tek yönlü testte yönü karıştırmak: "daha uç" tablolar, a\'nın H₁ yönünde ilerlediği tablolardır.', 'Mixing up the direction in a one-sided test: the "more extreme" tables are those in which a moves in the direction of H₁.'),
    L('r × c tablolarda bu formülü kullanmak: buradaki hesap yalnızca 2 × 2 içindir.', 'Using this formula for r × c tables: the calculation here is for 2 × 2 only.'),
  ],
  rNotes: [
    L('fisher.test(tablo) çift yönlü p\'yi "olasılığı gözlenenden büyük olmayan tablolar" yöntemiyle hesaplar; aynı sonuç burada da verilir.', 'fisher.test(table) computes the two-sided p by summing "tables no more likely than the observed one"; the same result is given here.'),
    L('R\'ın raporladığı odds oranı koşullu en çok olabilirlik tahminidir; ad/bc örneklem odds oranından biraz farklı çıkar.', 'The odds ratio reported by R is the conditional maximum likelihood estimate; it differs slightly from the sample odds ratio ad/bc.'),
    L('alternative = "greater", 1. satırın 1. sütundaki oranının daha büyük olduğu (OR > 1) anlamına gelir.', 'alternative = "greater" means the proportion of column 1 is larger in row 1 (OR > 1).'),
  ],
  inputType: 'contingency',
  controls: { methods: [], correct: false, fixedTable: [2, 2] },
};
