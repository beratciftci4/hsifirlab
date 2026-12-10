import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type MedianInput } from './compute';

export const medianTest: TestModule<MedianInput> = {
  meta,
  compute,
  example: [
    {
      label: '2 grup: Teslimat süreleri',
      story: 'İki kargo firmasının teslimat süreleri (saat). Aykırı değerler var; firmaların medyan teslimat süreleri farklı mı?',
      input: {
        groups: [
          { name: 'Firma A', values: [22, 25, 19, 30, 27, 24, 96, 21, 26, 23, 28, 20] },
          { name: 'Firma B', values: [31, 35, 29, 40, 33, 38, 27, 36, 120, 34, 30, 37] },
        ],
        alpha: 0.05, method: 'auto', correct: true, labels: { variable: 'teslimat süresi' },
      },
    },
    {
      label: '3 grup: Bekleme süreleri',
      story: 'Üç hastane polikliniğinde bekleme süreleri (dk). Medyan bekleme süreleri farklı mı?',
      input: {
        groups: [
          { name: 'Poliklinik 1', values: [12, 15, 9, 22, 18, 14, 11, 16] },
          { name: 'Poliklinik 2', values: [25, 30, 21, 28, 19, 35, 27, 24] },
          { name: 'Poliklinik 3', values: [14, 17, 20, 13, 23, 16, 18, 15] },
        ],
        alpha: 0.05, method: 'auto', correct: true, labels: { variable: 'bekleme süresi' },
      },
    },
  ],
};
