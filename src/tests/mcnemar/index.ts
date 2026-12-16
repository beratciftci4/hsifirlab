import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type McNemarInput } from './compute';
import { L } from '../../i18n';

export const mcnemar: TestModule<McNemarInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Kampanya öncesi/sonrası tercih', 'Preference before/after a campaign'),
      story: L('200 kişiye bir reklam kampanyasından önce ve sonra ürünü alıp almayacakları soruldu. Kampanya tercihi değiştirdi mi?', '200 people were asked before and after an advertising campaign whether they would buy the product. Did the campaign change preferences?'),
      input: {
        table: [[60, 15], [40, 85]], rowNames: [L('Önce: alırım', 'Before: would buy'), L('Önce: almam', 'Before: would not buy')], colNames: [L('Sonra: alırım', 'After: would buy'), L('Sonra: almam', 'After: would not buy')],
        alpha: 0.05, correct: true, method: 'auto', labels: { rowVar: L('Önce', 'Before'), colVar: L('Sonra', 'After') },
      },
    },
    {
      label: L('Küçük örneklem: Eğitim sonrası sınav', 'Small sample: exam after training'),
      story: L('30 öğrenci bir eğitimden önce ve sonra aynı soruyu yanıtladı (doğru/yanlış). Eğitim doğru yanıt oranını değiştirdi mi?', '30 students answered the same question before and after a training (right/wrong). Did the training change the proportion of correct answers?'),
      input: {
        table: [[10, 2], [11, 7]], rowNames: [L('Önce: doğru', 'Before: right'), L('Önce: yanlış', 'Before: wrong')], colNames: [L('Sonra: doğru', 'After: right'), L('Sonra: yanlış', 'After: wrong')],
        alpha: 0.05, correct: true, method: 'auto', labels: { rowVar: L('Önce', 'Before'), colVar: L('Sonra', 'After') },
      },
    },
  ],
};
