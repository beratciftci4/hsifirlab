import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type PearsonInput } from './compute';

export const pearson: TestModule<PearsonInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Reklam harcaması ve satış',
      story: '10 ayın reklam harcaması (bin TL) ve satış (bin adet). İkisi arasında doğrusal ilişki var mı?',
      input: { x: [12, 15, 9, 20, 18, 11, 25, 14, 22, 17], y: [34, 41, 30, 52, 47, 33, 60, 38, 55, 44], alternative: 'two.sided', alpha: 0.05, labels: { x: 'Reklam', y: 'Satış' } },
    },
  ],
};
