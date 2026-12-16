import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'chi-square-independence',
  name: L('Ki-kare Bağımsızlık / Homojenlik Testi', 'Chi-Square Test of Independence / Homogeneity'),
  shortName: L('Ki-kare (r × c)', 'Chi-square (r × c)'),
  purpose:
    L('Bir kontenjans tablosunda iki kategorik değişkenin bağımsız olup olmadığını (bağımsızlık) ya da iki veya daha fazla grubun kategorilere dağılımının aynı olup olmadığını (homojenlik), gözlenen ve beklenen frekansları karşılaştırarak sınar. İlişkinin gücünü kontenjans katsayısı C ve Cramér V ile ölçer.', 'Tests whether two categorical variables in a contingency table are independent (independence) or whether two or more groups have the same distribution over the categories (homogeneity), by comparing observed and expected frequencies. The strength of association is measured with the contingency coefficient C and Cramér\'s V.'),
  designs: ['independent2', 'k-independent', 'association'],
  scales: ['nominal', 'ordinal'],
  assumptions: [
    L('Gözlemler birbirinden bağımsızdır; her birim tabloda yalnızca bir hücreye düşer.', 'Observations are independent; each unit falls in only one cell of the table.'),
    L('Hücrelerde oran ya da yüzde değil, frekans (sayım) vardır.', 'The cells contain frequencies (counts), not proportions or percentages.'),
    L('Beklenen frekansların en fazla %20\'si 5\'ten küçük olabilir ve hiçbiri 1\'den küçük olmamalıdır.', 'At most 20% of the expected frequencies may be below 5 and none may be below 1.'),
    L('2 × 2 tabloda n küçükse ya da beklenen frekanslar 5\'ten küçükse Fisher kesin testi kullanılır.', 'For a 2 × 2 table with small n or expected frequencies below 5, use Fisher\'s exact test.'),
  ],
  sampleSize: {
    rule: L('Ölçüt n değil, beklenen frekanslardır: E = (satır toplamı × sütun toplamı) / n.', 'The criterion is the expected frequencies, not n: E = (row total × column total) / n.'),
    small: L('Beklenen frekanslar küçükse: kategoriler birleştirilir ya da (2 × 2\'de) Fisher kesin testi kullanılır.', 'If expected frequencies are small: merge categories or (for 2 × 2) use Fisher\'s exact test.'),
    large: L('Beklenen frekanslar yeterliyse χ² dağılımı (sd = (r − 1)(c − 1)) kullanılır; 2 × 2\'de Yates düzeltmesi uygulanır.', 'If the expected frequencies are adequate, the χ² distribution (df = (r − 1)(c − 1)) is used; for 2 × 2 the Yates correction is applied.'),
  },
  formulas: [
    { label: L('Beklenen frekans', 'Expected frequency'), tex: 'E_{ij} = \\frac{R_i \\cdot C_j}{n}', note: L('R_i: i. satır toplamı, C_j: j. sütun toplamı.', 'R_i: total of row i, C_j: total of column j.') },
    { label: L('Test istatistiği', 'Test statistic'), tex: '\\chi^2 = \\sum_{i=1}^{r} \\sum_{j=1}^{c} \\frac{(O_{ij} - E_{ij})^2}{E_{ij}}' },
    { label: L('Yates düzeltmesi (2 × 2)', 'Yates correction (2 × 2)'), tex: L('\\chi^2_Y = \\sum \\frac{\\left(|O_{ij} - E_{ij}| - 0{,}5\\right)^2}{E_{ij}}', '\\chi^2_Y = \\sum \\frac{\\left(|O_{ij} - E_{ij}| - 0.5\\right)^2}{E_{ij}}') },
    { label: L('Serbestlik derecesi', 'Degrees of freedom'), tex: L('sd = (r - 1)(c - 1)', 'df = (r - 1)(c - 1)') },
    { label: L('Kontenjans katsayısı', 'Contingency coefficient'), tex: 'C = \\sqrt{\\frac{\\chi^2}{\\chi^2 + n}}, \\qquad C_{\\max} = \\sqrt{\\frac{m - 1}{m}},\\; m = \\min(r, c)' },
    { label: 'Cramér V', tex: 'V = \\sqrt{\\frac{\\chi^2}{n\\,(m - 1)}}' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: L('Bağımsızlık: H₀: İki değişken bağımsızdır. H₁: İki değişken bağımlıdır (ilişkilidir). Homojenlik: H₀: Grupların kategorilere dağılımı aynıdır. H₁: En az bir grubun dağılımı farklıdır.', 'Independence: H₀: The two variables are independent. H₁: The two variables are dependent (associated). Homogeneity: H₀: The groups have the same distribution over the categories. H₁: At least one group\'s distribution differs.'),
      symbolic: 'H_0: p_{ij} = p_{i\\cdot}\\, p_{\\cdot j} \\;\\; \\forall i, j \\qquad H_1: \\exists\\, i, j: p_{ij} \\neq p_{i\\cdot}\\, p_{\\cdot j}',
    },
  },
  pitfalls: [
    L('Yüzde ya da oranlarla hesap yapmak: χ² yalnızca frekanslarla hesaplanır.', 'Computing with percentages or proportions: χ² is computed only from frequencies.'),
    L('Gözlenen frekansların 5\'ten büyük olmasına bakmak: ölçüt BEKLENEN frekanslardır.', 'Checking whether the observed frequencies exceed 5: the criterion is the EXPECTED frequencies.'),
    L('sd\'yi r · c − 1 almak: bağımsızlık/homojenlik testinde sd = (r − 1)(c − 1).', 'Taking df as r · c − 1: in the independence/homogeneity test df = (r − 1)(c − 1).'),
    L('Ret bölgesini iki kuyrukta aramak: χ² testi her zaman sağ kuyrukludur (χ² ≥ χ²_tablo ⇒ ret).', 'Looking for the rejection region in two tails: the χ² test is always right-tailed (χ² ≥ χ²_table ⇒ reject).'),
    L('2 × 2 tabloda Yates düzeltmesini unutmak (ya da r × c tabloda uygulamak).', 'Forgetting the Yates correction for a 2 × 2 table (or applying it to an r × c table).'),
    L('Anlamlı χ²\'yi "güçlü ilişki" diye yorumlamak: ilişkinin gücü C ya da Cramér V ile ölçülür; büyük n\'de zayıf ilişki de anlamlı çıkar.', 'Interpreting a significant χ² as a "strong association": the strength is measured with C or Cramér\'s V; with large n even a weak association is significant.'),
    L('C\'yi 1 ile kıyaslamak: C\'nin üst sınırı C_max = √((m − 1)/m)\'dir, 1 değildir.', 'Comparing C with 1: the upper bound of C is C_max = √((m − 1)/m), not 1.'),
  ],
  rNotes: [
    L('chisq.test(tablo) 2 × 2 tabloda varsayılan olarak Yates düzeltmesi uygular (correct = TRUE); r × c\'de düzeltme yoktur.', 'chisq.test(table) applies the Yates correction by default for a 2 × 2 table (correct = TRUE); there is no correction for r × c.'),
    L('Beklenen frekansları görmek için chisq.test(tablo)$expected kullanılır. Küçük beklenen frekanslarda R "Chi-squared approximation may be incorrect" uyarısı verir.', 'Use chisq.test(table)$expected to see the expected frequencies. With small expected frequencies R warns "Chi-squared approximation may be incorrect".'),
    L('Cramér V için: sqrt(chisq.test(tablo, correct = FALSE)$statistic / (sum(tablo) * (min(dim(tablo)) - 1))).', 'For Cramér\'s V: sqrt(chisq.test(table, correct = FALSE)$statistic / (sum(table) * (min(dim(table)) - 1))).'),
  ],
  inputType: 'contingency',
  controls: { alternative: false, methods: [], correct: L('2 × 2 tabloda Yates süreklilik düzeltmesi (R varsayılanı)', 'Yates continuity correction for 2 × 2 tables (R default)'), design: true },
};
