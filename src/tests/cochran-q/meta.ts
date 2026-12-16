import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'cochran-q',
  name: L('Cochran Q Testi', 'Cochran\'s Q Test'),
  shortName: 'Cochran Q',
  purpose: L('Aynı birimlerin k koşulda iki kategorili (0/1, başarılı/başarısız) bir değişkenle ölçüldüğü tasarımda, "1" oranının koşullar arasında eşit olup olmadığını sınar. McNemar testinin k koşula genellemesidir.', 'In a design where the same units are measured under k conditions on a two-category variable (0/1, success/failure), tests whether the proportion of "1" is equal across conditions. It generalises the McNemar test to k conditions.'),
  designs: ['k-related'],
  scales: ['nominal'],
  assumptions: [
    L('Bloklar (denekler) birbirinden bağımsızdır; her blok k koşulun hepsinde ölçülür.', 'The blocks (subjects) are independent of each other; each block is measured under all k conditions.'),
    L('Yanıt iki kategorilidir ve 1/0 olarak kodlanır.', 'The response has two categories coded 1/0.'),
    L('Yaklaşım için tüm koşullarda aynı yanıtı veren bloklar çıkarıldıktan sonra b · k ≥ 24 önerilir.', 'For the approximation b · k ≥ 24 is recommended after removing blocks that give the same response under all conditions.'),
  ],
  sampleSize: {
    rule: L('Tüm koşullarda hep 1 ya da hep 0 olan bloklar Q\'ya katkı vermez.', 'Blocks that are all 1 or all 0 contribute nothing to Q.'),
    small: L('Bilgi taşıyan blok sayısı küçükse yaklaşım zayıflar (kesin test kitaplarda ayrıca verilir).', 'If the number of informative blocks is small the approximation is weak (exact tests are given separately in textbooks).'),
    large: L('Q yaklaşık χ²(k − 1) dağılır.', 'Q is approximately χ²(k − 1).'),
  },
  formulas: [
    { label: L('Toplamlar', 'Totals'), tex: L('C_j = \\sum_i x_{ij} \\;(\\text{sütun}), \\qquad R_i = \\sum_j x_{ij} \\;(\\text{satır}), \\qquad N = \\sum_j C_j', 'C_j = \\sum_i x_{ij} \;(\\text{column}), \\qquad R_i = \\sum_j x_{ij} \;(\\text{row}), \\qquad N = \\sum_j C_j') },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'Q = \\frac{(k - 1)\\left[k \\sum_j C_j^2 - N^2\\right]}{k N - \\sum_i R_i^2} \\;\\sim\\; \\chi^2_{k-1}' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: "1" (başarı) oranı tüm koşullarda eşittir. H₁: En az bir koşulun oranı farklıdır.', 'H₀: The proportion of "1" (success) is equal under all conditions. H₁: At least one condition\'s proportion differs.'), symbolic: 'H_0: p_1 = p_2 = \\dots = p_k \\qquad H_1: \\exists\\, i \\neq j:\\; p_i \\neq p_j' },
  },
  pitfalls: [
    L('H₀ reddedilince hangi koşulların farklı olduğunu söylemeden bırakmak: ikili McNemar testleri Bonferroni düzeltmesiyle yapılır.', 'Not saying which conditions differ after rejecting H₀: run pairwise McNemar tests with a Bonferroni correction.'),
    L('Veriyi 0/1 dışında kodlamak: hücrelerde yalnızca 0 ve 1 olmalı.', 'Coding the data other than 0/1: the cells may contain only 0 and 1.'),
    L('Paydadaki ΣRᵢ² yerine (ΣRᵢ)² yazmak.', 'Writing (ΣRᵢ)² instead of ΣRᵢ² in the denominator.'),
    L('Bağımsız gruplarda kullanmak: farklı kişilerden oluşan gruplarda ki-kare (k × 2) kullanılır.', 'Using it for independent groups: for groups of different people use chi-square (k × 2).'),
    L('k = 2 için ayrı bir test sanmak: k = 2\'de Cochran Q, düzeltmesiz McNemar ki-karesine eşittir.', 'Treating k = 2 as a separate test: for k = 2 Cochran\'s Q equals the uncorrected McNemar chi-square.'),
  ],
  rNotes: [
    L('R tabanında yoktur: DescTools::CochranQTest(veri) ya da RVAideMemoire::cochran.qtest() kullanılır.', 'Not in base R: use DescTools::CochranQTest(data) or RVAideMemoire::cochran.qtest().'),
    L('İstatistik formülle de kolayca hesaplanır (kod aşağıda üretilir).', 'The statistic is also easy to compute with the formula (the code is generated below).'),
  ],
  inputType: 'blocks',
  controls: { alternative: false, methods: [], correct: false },
};
