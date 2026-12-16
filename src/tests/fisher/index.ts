import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type FisherInput } from './compute';
import { L } from '../../i18n';

export const fisher: TestModule<FisherInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Küçük örneklem: Yeni tedavi', 'Small sample: new treatment'),
      story: L('20 hastanın 9\'una yeni tedavi, 11\'ine standart tedavi uygulandı. Yeni tedavide iyileşme oranı daha yüksek mi?', 'Of 20 patients, 9 received a new treatment and 11 the standard one. Is the recovery rate higher with the new treatment?'),
      input: {
        table: [[7, 2], [3, 8]], rowNames: [L('Yeni tedavi', 'New treatment'), L('Standart', 'Standard')], colNames: [L('İyileşti', 'Recovered'), L('İyileşmedi', 'Not recovered')],
        alpha: 0.05, correct: false, alternative: 'greater', labels: { rowVar: L('Tedavi', 'Treatment'), colVar: L('Sonuç', 'Outcome') },
      },
    },
    {
      label: L('Fisher\'ın çay deneyi', 'Fisher\'s tea-tasting experiment'),
      story: L('Bir kişi 8 fincanın 4\'ünde sütün önce, 4\'ünde sonra konduğunu biliyor ve tahmin ediyor. Tahminleri şanstan iyi mi?', 'A person knows that milk was poured first in 4 of 8 cups and tea first in the other 4, and guesses which. Are the guesses better than chance?'),
      input: {
        table: [[3, 1], [1, 3]], rowNames: [L('Gerçek: süt önce', 'Truth: milk first'), L('Gerçek: çay önce', 'Truth: tea first')], colNames: [L('Tahmin: süt önce', 'Guess: milk first'), L('Tahmin: çay önce', 'Guess: tea first')],
        alpha: 0.05, correct: false, alternative: 'greater', labels: { rowVar: L('Gerçek', 'Truth'), colVar: L('Tahmin', 'Guess') },
      },
    },
  ],
};
