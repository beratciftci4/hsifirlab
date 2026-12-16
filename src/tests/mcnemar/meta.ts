import type { TestMeta } from '../../core/types';
import { L } from '../../i18n';

export const meta: TestMeta = {
  id: 'mcnemar',
  name: L('McNemar Testi', 'McNemar Test'),
  shortName: 'McNemar',
  purpose: L('Aynı birimlerde iki kez ölçülen iki kategorili bir değişkenin (ör. önce/sonra evet–hayır) oranının değişip değişmediğini, yalnızca fikrini değiştiren birimlere bakarak sınar.', 'Tests whether the proportion of a two-category variable measured twice on the same units (e.g. before/after yes–no) has changed, looking only at the units that changed.'),
  designs: ['paired'],
  scales: ['nominal'],
  assumptions: [
    L('Her birim iki kez ölçülür (bağımlı örneklem); birimler birbirinden bağımsızdır.', 'Each unit is measured twice (dependent samples); the units are independent of each other.'),
    L('Değişken iki kategorilidir; veri 2 × 2 tabloda frekans olarak verilir.', 'The variable has two categories; the data are frequencies in a 2 × 2 table.'),
    L('Normal (ki-kare) yaklaşım için b + c en az 10 (bazı kaynaklarda 25) olmalıdır.', 'For the normal (chi-square) approximation b + c should be at least 10 (25 in some sources).'),
  ],
  sampleSize: {
    rule: L('Ölçüt değişen birim sayısıdır: b + c.', 'The criterion is the number of units that changed: b + c.'),
    small: L('b + c küçükse (< 25): kesin test, b ~ Binom(b + c, 0,5).', 'If b + c is small (< 25): exact test, b ~ Binom(b + c, 0.5).'),
    large: L('b + c büyükse: süreklilik düzeltmeli χ² (sd = 1).', 'If b + c is large: continuity-corrected χ² (df = 1).'),
  },
  formulas: [
    { label: L('Tablo', 'Table'), tex: L('\\begin{array}{c|cc} & \\text{Sonra}: + & \\text{Sonra}: - \\\\ \\hline \\text{Önce}: + & a & b \\\\ \\text{Önce}: - & c & d \\end{array}', '\\begin{array}{c|cc} & \\text{After}: + & \\text{After}: - \\\\ \\hline \\text{Before}: + & a & b \\\\ \\text{Before}: - & c & d \\end{array}'), note: L('Yalnızca b ve c (fikrini değiştirenler) teste girer.', 'Only b and c (those who changed) enter the test.') },
    { label: L('Ki-kare (düzeltmeli)', 'Chi-square (corrected)'), tex: '\\chi^2 = \\frac{(|b - c| - 1)^2}{b + c} \\;\\sim\\; \\chi^2_1' },
    { label: L('Kesin test', 'Exact test'), tex: 'b \\sim \\text{Binom}\\!\\left(b + c,\\; \\tfrac{1}{2}\\right)' },
  ],
  hypotheses: {
    'two.sided': { verbal: L('H₀: İki ölçümde "+" oranı aynıdır (değişim iki yönde eşit olasılıklıdır). H₁: Oranlar farklıdır.', 'H₀: The proportion of "+" is the same in both measurements (changes in both directions are equally likely). H₁: The proportions differ.'), symbolic: 'H_0: p_b = p_c \\qquad H_1: p_b \\neq p_c' },
  },
  pitfalls: [
    L('Tüm hücreleri kullanmak: a ve d (değişmeyenler) teste girmez.', 'Using all cells: a and d (no change) do not enter the test.'),
    L('Bağımlı veride ki-kare bağımsızlık testi yapmak: aynı birimler iki kez ölçüldüyse McNemar kullanılır.', 'Running a chi-square test of independence on dependent data: if the same units were measured twice, use McNemar.'),
    L('Süreklilik düzeltmesinde |b − c|\'den 1 yerine 0,5 çıkarmak.', 'Subtracting 0.5 instead of 1 from |b − c| in the continuity correction.'),
    L('b + c küçükken χ² kullanmak: kesin binom testi gerekir.', 'Using χ² when b + c is small: the exact binomial test is needed.'),
  ],
  rNotes: [
    L('mcnemar.test(tablo) varsayılan olarak süreklilik düzeltmesi uygular (correct = TRUE).', 'mcnemar.test(table) applies the continuity correction by default (correct = TRUE).'),
    L('Kesin test için binom.test(b, b + c, 0.5) kullanılır.', 'For the exact test use binom.test(b, b + c, 0.5).'),
  ],
  inputType: 'contingency',
  controls: {
    alternative: false,
    methods: [
      { value: 'auto', label: L('Otomatik (b + c < 25 ⇒ kesin)', 'Automatic (b + c < 25 ⇒ exact)') },
      { value: 'exact', label: L('Kesin (binom)', 'Exact (binomial)') },
      { value: 'normal', label: L('Ki-kare yaklaşımı', 'Chi-square approximation') },
    ],
    correct: L('Ki-kare yaklaşımında süreklilik düzeltmesi (R varsayılanı)', 'Continuity correction for the chi-square approximation (R default)'),
    fixedTable: [2, 2],
  },
};
