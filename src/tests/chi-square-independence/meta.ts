import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'chi-square-independence',
  name: 'Ki-kare Bağımsızlık / Homojenlik Testi',
  shortName: 'Ki-kare (r × c)',
  purpose:
    'Bir kontenjans tablosunda iki kategorik değişkenin bağımsız olup olmadığını (bağımsızlık) ya da iki veya daha fazla grubun kategorilere dağılımının aynı olup olmadığını (homojenlik), gözlenen ve beklenen frekansları karşılaştırarak sınar. İlişkinin gücünü kontenjans katsayısı C ve Cramér V ile ölçer.',
  designs: ['independent2', 'k-independent', 'association'],
  scales: ['nominal', 'ordinal'],
  assumptions: [
    'Gözlemler birbirinden bağımsızdır; her birim tabloda yalnızca bir hücreye düşer.',
    'Hücrelerde oran ya da yüzde değil, frekans (sayım) vardır.',
    'Beklenen frekansların en fazla %20\'si 5\'ten küçük olabilir ve hiçbiri 1\'den küçük olmamalıdır.',
    '2 × 2 tabloda n küçükse ya da beklenen frekanslar 5\'ten küçükse Fisher kesin testi kullanılır.',
  ],
  sampleSize: {
    rule: 'Ölçüt n değil, beklenen frekanslardır: E = (satır toplamı × sütun toplamı) / n.',
    small: 'Beklenen frekanslar küçükse: kategoriler birleştirilir ya da (2 × 2\'de) Fisher kesin testi kullanılır.',
    large: 'Beklenen frekanslar yeterliyse χ² dağılımı (sd = (r − 1)(c − 1)) kullanılır; 2 × 2\'de Yates düzeltmesi uygulanır.',
  },
  formulas: [
    { label: 'Beklenen frekans', tex: 'E_{ij} = \\frac{R_i \\cdot C_j}{n}', note: 'R_i: i. satır toplamı, C_j: j. sütun toplamı.' },
    { label: 'Test istatistiği', tex: '\\chi^2 = \\sum_{i=1}^{r} \\sum_{j=1}^{c} \\frac{(O_{ij} - E_{ij})^2}{E_{ij}}' },
    { label: 'Yates düzeltmesi (2 × 2)', tex: '\\chi^2_Y = \\sum \\frac{\\left(|O_{ij} - E_{ij}| - 0{,}5\\right)^2}{E_{ij}}' },
    { label: 'Serbestlik derecesi', tex: 'sd = (r - 1)(c - 1)' },
    { label: 'Kontenjans katsayısı', tex: 'C = \\sqrt{\\frac{\\chi^2}{\\chi^2 + n}}, \\qquad C_{\\max} = \\sqrt{\\frac{m - 1}{m}},\\; m = \\min(r, c)' },
    { label: 'Cramér V', tex: 'V = \\sqrt{\\frac{\\chi^2}{n\\,(m - 1)}}' },
  ],
  hypotheses: {
    'two.sided': {
      verbal: 'Bağımsızlık: H₀: İki değişken bağımsızdır. H₁: İki değişken bağımlıdır (ilişkilidir). Homojenlik: H₀: Grupların kategorilere dağılımı aynıdır. H₁: En az bir grubun dağılımı farklıdır.',
      symbolic: 'H_0: p_{ij} = p_{i\\cdot}\\, p_{\\cdot j} \\;\\; \\forall i, j \\qquad H_1: \\exists\\, i, j: p_{ij} \\neq p_{i\\cdot}\\, p_{\\cdot j}',
    },
  },
  pitfalls: [
    'Yüzde ya da oranlarla hesap yapmak: χ² yalnızca frekanslarla hesaplanır.',
    'Gözlenen frekansların 5\'ten büyük olmasına bakmak: ölçüt BEKLENEN frekanslardır.',
    'sd\'yi r · c − 1 almak: bağımsızlık/homojenlik testinde sd = (r − 1)(c − 1).',
    'Ret bölgesini iki kuyrukta aramak: χ² testi her zaman sağ kuyrukludur (χ² ≥ χ²_tablo ⇒ ret).',
    '2 × 2 tabloda Yates düzeltmesini unutmak (ya da r × c tabloda uygulamak).',
    'Anlamlı χ²\'yi "güçlü ilişki" diye yorumlamak: ilişkinin gücü C ya da Cramér V ile ölçülür; büyük n\'de zayıf ilişki de anlamlı çıkar.',
    'C\'yi 1 ile kıyaslamak: C\'nin üst sınırı C_max = √((m − 1)/m)\'dir, 1 değildir.',
  ],
  rNotes: [
    'chisq.test(tablo) 2 × 2 tabloda varsayılan olarak Yates düzeltmesi uygular (correct = TRUE); r × c\'de düzeltme yoktur.',
    'Beklenen frekansları görmek için chisq.test(tablo)$expected kullanılır. Küçük beklenen frekanslarda R "Chi-squared approximation may be incorrect" uyarısı verir.',
    'Cramér V için: sqrt(chisq.test(tablo, correct = FALSE)$statistic / (sum(tablo) * (min(dim(tablo)) - 1))).',
  ],
  inputType: 'contingency',
  controls: { alternative: false, methods: [], correct: '2 × 2 tabloda Yates süreklilik düzeltmesi (R varsayılanı)', design: true },
};
