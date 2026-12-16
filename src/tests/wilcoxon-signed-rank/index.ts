import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type WilcoxonInput } from './compute';
import { L } from '../../i18n';

export const wilcoxonSignedRank: TestModule<WilcoxonInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Tek örneklem: Kafe bekleme süresi', 'One sample: café waiting time'),
      story:
        L('Bir kafe, sipariş bekleme süresinin medyanının 10 dakika olduğunu iddia ediyor. 12 gün boyunca ölçülen süreler (dk) iddianın üzerinde mi?', 'A café claims that the median waiting time for an order is 10 minutes. Are the times measured over 12 days (min) above the claim?'),
      input: {
        mode: 'one',
        x: [12.5, 9.8, 14.2, 11.0, 15.6, 10.0, 13.1, 8.7, 16.4, 12.9, 11.8, 9.5],
        m0: 10,
        alternative: 'greater',
        alpha: 0.05,
        method: 'auto',
        correct: true,
        labels: { variable: L('bekleme süresi', 'waiting time'), unit: 'dk' },
      },
    },
    {
      label: L('Bağımlı örneklem: Çalışma tekniği önce/sonra', 'Paired samples: study technique before/after'),
      story:
        L('10 öğrenci yeni bir çalışma tekniğini denemeden önce ve sonra aynı deneme sınavına giriyor. Teknik netleri artırıyor mu?', '10 students take the same practice exam before and after trying a new study technique. Does the technique raise the scores?'),
      input: {
        mode: 'paired',
        x: [68, 54, 79, 55, 66, 65, 80, 58, 70, 63],
        y: [62, 55, 71, 48, 66, 59, 74, 52, 68, 60],
        alternative: 'greater',
        alpha: 0.05,
        method: 'auto',
        correct: true,
        labels: { x: L('Sonra', 'After'), y: L('Önce', 'Before') },
      },
    },
  ],
};
