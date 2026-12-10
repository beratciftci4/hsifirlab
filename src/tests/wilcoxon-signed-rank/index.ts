import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type WilcoxonInput } from './compute';

export const wilcoxonSignedRank: TestModule<WilcoxonInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Tek örneklem: Kafe bekleme süresi',
      story:
        'Bir kafe, sipariş bekleme süresinin medyanının 10 dakika olduğunu iddia ediyor. 12 gün boyunca ölçülen süreler (dk) iddianın üzerinde mi?',
      input: {
        mode: 'one',
        x: [12.5, 9.8, 14.2, 11.0, 15.6, 10.0, 13.1, 8.7, 16.4, 12.9, 11.8, 9.5],
        m0: 10,
        alternative: 'greater',
        alpha: 0.05,
        method: 'auto',
        correct: true,
        labels: { variable: 'bekleme süresi', unit: 'dk' },
      },
    },
    {
      label: 'Bağımlı örneklem: Çalışma tekniği önce/sonra',
      story:
        '10 öğrenci yeni bir çalışma tekniğini denemeden önce ve sonra aynı deneme sınavına giriyor. Teknik netleri artırıyor mu?',
      input: {
        mode: 'paired',
        x: [68, 54, 79, 55, 66, 65, 80, 58, 70, 63],
        y: [62, 55, 71, 48, 66, 59, 74, 52, 68, 60],
        alternative: 'greater',
        alpha: 0.05,
        method: 'auto',
        correct: true,
        labels: { x: 'Sonra', y: 'Önce' },
      },
    },
  ],
};
