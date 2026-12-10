import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type McNemarInput } from './compute';

export const mcnemar: TestModule<McNemarInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Kampanya öncesi/sonrası tercih',
      story: '200 kişiye bir reklam kampanyasından önce ve sonra ürünü alıp almayacakları soruldu. Kampanya tercihi değiştirdi mi?',
      input: {
        table: [[60, 15], [40, 85]], rowNames: ['Önce: alırım', 'Önce: almam'], colNames: ['Sonra: alırım', 'Sonra: almam'],
        alpha: 0.05, correct: true, method: 'auto', labels: { rowVar: 'Önce', colVar: 'Sonra' },
      },
    },
    {
      label: 'Küçük örneklem: Eğitim sonrası sınav',
      story: '30 öğrenci bir eğitimden önce ve sonra aynı soruyu yanıtladı (doğru/yanlış). Eğitim doğru yanıt oranını değiştirdi mi?',
      input: {
        table: [[10, 2], [11, 7]], rowNames: ['Önce: doğru', 'Önce: yanlış'], colNames: ['Sonra: doğru', 'Sonra: yanlış'],
        alpha: 0.05, correct: true, method: 'auto', labels: { rowVar: 'Önce', colVar: 'Sonra' },
      },
    },
  ],
};
