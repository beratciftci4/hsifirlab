import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type MedianInput } from './compute';
import { L } from '../../i18n';

export const medianTest: TestModule<MedianInput> = {
  meta,
  compute,
  example: [
    {
      label: L('2 grup: Teslimat süreleri', '2 groups: delivery times'),
      story: L('İki kargo firmasının teslimat süreleri (saat). Aykırı değerler var; firmaların medyan teslimat süreleri farklı mı?', 'Delivery times (hours) of two courier companies. There are outliers; do the companies\' median delivery times differ?'),
      input: {
        groups: [
          { name: L('Firma A', 'Company A'), values: [22, 25, 19, 30, 27, 24, 96, 21, 26, 23, 28, 20] },
          { name: L('Firma B', 'Company B'), values: [31, 35, 29, 40, 33, 38, 27, 36, 120, 34, 30, 37] },
        ],
        alpha: 0.05, method: 'auto', correct: true, labels: { variable: L('teslimat süresi', 'delivery time') },
      },
    },
    {
      label: L('3 grup: Bekleme süreleri', '3 groups: waiting times'),
      story: L('Üç hastane polikliniğinde bekleme süreleri (dk). Medyan bekleme süreleri farklı mı?', 'Waiting times (min) at three hospital clinics. Do the median waiting times differ?'),
      input: {
        groups: [
          { name: L('Poliklinik 1', 'Clinic 1'), values: [12, 15, 9, 22, 18, 14, 11, 16] },
          { name: L('Poliklinik 2', 'Clinic 2'), values: [25, 30, 21, 28, 19, 35, 27, 24] },
          { name: L('Poliklinik 3', 'Clinic 3'), values: [14, 17, 20, 13, 23, 16, 18, 15] },
        ],
        alpha: 0.05, method: 'auto', correct: true, labels: { variable: L('bekleme süresi', 'waiting time') },
      },
    },
  ],
};
