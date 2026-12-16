import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'friedman',
  name: L('Friedman Testi', 'Friedman Test'),
  shortName: 'Friedman',
  purpose: L('Aynı birimlerin (blokların) k farklı koşulda ölçüldüğü tasarımda, koşulların medyanlarının eşit olup olmadığını, her bloğu kendi içinde sıralayarak sınar.', 'In a design where the same units (blocks) are measured under k conditions, tests whether the condition medians are equal by ranking within each block.'),
  designs: ['k-related'],
  scales: ['ordinal', 'interval', 'ratio'],
  parametricAlternative: L('Tekrarlı ölçümler ANOVA', 'Repeated-measures ANOVA'),
  assumptions: [
    L('Bloklar (denekler) birbirinden bağımsızdır.', 'The blocks (subjects) are independent of each other.'),
    L('Her blok tüm k koşulda bir kez ölçülür.', 'Each block is measured once under all k conditions.'),
    L('Veri en az sıralayıcı ölçektedir; blok içinde sıralanabilir.', 'The data are at least ordinal; they can be ranked within a block.'),
  ],
  sampleSize: {
    rule: L('b: blok (denek) sayısı, k: koşul sayısı.', 'b: number of blocks (subjects), k: number of conditions.'),
    small: L('k = 3, b ≤ 9 ya da k = 4, b ≤ 4: kesin Friedman dağılımı / tablosu (burada tüm sıralamalardan hesaplanır).', 'k = 3, b ≤ 9 or k = 4, b ≤ 4: the exact Friedman distribution / table (here computed from all rankings).'),
    large: L('Diğer durumlarda F_r yaklaşık χ²(k − 1) dağılır.', 'Otherwise F_r is approximately χ²(k − 1).'),
  },
  formulas: [
    { label: L('Blok içi sıralama', 'Within-block ranking'), tex: 'R_j = \\sum_{i=1}^{b} r_{ij}, \\qquad \\sum_j R_j = \\frac{b\\,k(k+1)}{2}', note: L('Her satır kendi içinde 1\'den k\'ya sıralanır.', 'Each row is ranked within itself from 1 to k.') },
    { label: L('Test istatistiği', 'Test statistic'), tex: 'F_r = \\frac{12}{b\\,k(k+1)} \\sum_{j=1}^{k} R_j^2 - 3b(k+1)' },
    { label: L('Eşit değer düzeltmeli', 'With tie correction'), tex: 'F_r = \\frac{12 \\sum_j \\left(R_j - \\frac{b(k+1)}{2}\\right)^2}{b\\,k(k+1) - \\frac{\\sum (t^3 - t)}{k - 1}}' },
    { label: L('Nemenyi çoklu karşılaştırma', 'Nemenyi multiple comparisons'), tex: 'CD = \\frac{q_{\\alpha;\\,k,\\,\\infty}}{\\sqrt{2}}\\sqrt{\\frac{k(k+1)}{6b}}', note: L('İki koşulun ortalama sıraları arasındaki fark CD\'yi aşarsa çift farklıdır.', 'A pair differs if the difference between the two conditions\' mean ranks exceeds CD.') },
    { label: L('Kendall uyum katsayısı', 'Kendall\'s coefficient of concordance'), tex: 'W = \\frac{F_r}{b(k - 1)}', note: L('Etki büyüklüğü: 0 (uyum yok) – 1 (tam uyum).', 'Effect size: 0 (no agreement) – 1 (perfect agreement).') },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: k koşulun medyanları eşittir. H₁: En az bir koşulun medyanı farklıdır.', 'H₀: The medians of the k conditions are equal. H₁: At least one condition\'s median differs.'), symbolic: 'H_0: M_1 = M_2 = \\dots = M_k \\qquad H_1: \\exists\\, i \\neq j:\\; M_i \\neq M_j' },
  },
  pitfalls: [
    L('Tüm veriyi birlikte sıralamak: sıralama HER SATIR (blok) İÇİNDE ayrı yapılır.', 'Ranking all the data together: ranking is done separately WITHIN EACH ROW (block).'),
    L('b ile k\'yı karıştırmak: formülde b blok (satır), k koşul (sütun) sayısıdır.', 'Mixing up b and k: in the formula b is the number of blocks (rows) and k the number of conditions (columns).'),
    L('sd\'yi b − 1 almak: sd = k − 1.', 'Taking df = b − 1: df = k − 1.'),
    L('Bağımsız gruplarda kullanmak: farklı kişilerden oluşan gruplar için Kruskal-Wallis kullanılır.', 'Using it for independent groups: for groups of different people use Kruskal-Wallis.'),
  ],
  rNotes: [
    L('friedman.test(veri) satırları blok, sütunları koşul kabul eder; eşit değer düzeltmeli istatistiği raporlar.', 'friedman.test(data) treats rows as blocks and columns as conditions; it reports the tie-corrected statistic.'),
    L('Çoklu karşılaştırma için PMCMRplus::frdAllPairsConoverTest() ya da Bonferroni düzeltmeli ikili Wilcoxon testleri kullanılabilir.', 'For multiple comparisons use PMCMRplus::frdAllPairsConoverTest() or pairwise Wilcoxon tests with a Bonferroni correction.'),
  ],
  inputType: 'blocks',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: L('Otomatik (k = 3, b ≤ 9 ya da k = 4, b ≤ 4 ⇒ kesin)', 'Automatic (k = 3, b ≤ 9 or k = 4, b ≤ 4 ⇒ exact)') },
      { value: 'exact', label: L('Kesin dağılım (tablo)', 'Exact distribution (table)') },
      { value: 'chisq', label: L('Ki-kare yaklaşımı', 'Chi-square approximation') },
    ],
    correct: false,
  },
};
