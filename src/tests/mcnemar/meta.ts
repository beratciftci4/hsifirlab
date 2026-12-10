import type { TestMeta } from '../../core/types';

export const meta: TestMeta = {
  id: 'mcnemar',
  name: 'McNemar Testi',
  shortName: 'McNemar',
  purpose: 'Aynı birimlerde iki kez ölçülen iki kategorili bir değişkenin (ör. önce/sonra evet–hayır) oranının değişip değişmediğini, yalnızca fikrini değiştiren birimlere bakarak sınar.',
  designs: ['paired'],
  scales: ['nominal'],
  assumptions: [
    'Her birim iki kez ölçülür (bağımlı örneklem); birimler birbirinden bağımsızdır.',
    'Değişken iki kategorilidir; veri 2 × 2 tabloda frekans olarak verilir.',
    'Normal (ki-kare) yaklaşım için b + c en az 10 (bazı kaynaklarda 25) olmalıdır.',
  ],
  sampleSize: {
    rule: 'Ölçüt değişen birim sayısıdır: b + c.',
    small: 'b + c küçükse (< 25): kesin test, b ~ Binom(b + c, 0,5).',
    large: 'b + c büyükse: süreklilik düzeltmeli χ² (sd = 1).',
  },
  formulas: [
    { label: 'Tablo', tex: '\\begin{array}{c|cc} & \\text{Sonra}: + & \\text{Sonra}: - \\\\ \\hline \\text{Önce}: + & a & b \\\\ \\text{Önce}: - & c & d \\end{array}', note: 'Yalnızca b ve c (fikrini değiştirenler) teste girer.' },
    { label: 'Ki-kare (düzeltmeli)', tex: '\\chi^2 = \\frac{(|b - c| - 1)^2}{b + c} \\;\\sim\\; \\chi^2_1' },
    { label: 'Kesin test', tex: 'b \\sim \\text{Binom}\\!\\left(b + c,\\; \\tfrac{1}{2}\\right)' },
  ],
  hypotheses: {
    'two.sided': { verbal: 'H₀: İki ölçümde "+" oranı aynıdır (değişim iki yönde eşit olasılıklıdır). H₁: Oranlar farklıdır.', symbolic: 'H_0: p_b = p_c \\qquad H_1: p_b \\neq p_c' },
  },
  pitfalls: [
    'Tüm hücreleri kullanmak: a ve d (değişmeyenler) teste girmez.',
    'Bağımlı veride ki-kare bağımsızlık testi yapmak: aynı birimler iki kez ölçüldüyse McNemar kullanılır.',
    'Süreklilik düzeltmesinde |b − c|\'den 1 yerine 0,5 çıkarmak.',
    'b + c küçükken χ² kullanmak: kesin binom testi gerekir.',
  ],
  rNotes: [
    'mcnemar.test(tablo) varsayılan olarak süreklilik düzeltmesi uygular (correct = TRUE).',
    'Kesin test için binom.test(b, b + c, 0.5) kullanılır.',
  ],
  inputType: 'contingency',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: 'Otomatik (b + c < 25 ⇒ kesin)' },
      { value: 'exact', label: 'Kesin (binom)' },
      { value: 'normal', label: 'Ki-kare yaklaşımı' },
    ],
    correct: 'Ki-kare yaklaşımında süreklilik düzeltmesi (R varsayılanı)',
    fixedTable: [2, 2],
  },
};
