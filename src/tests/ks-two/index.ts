import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KsTwoInput } from './compute';

export const ksTwo: TestModule<KsTwoInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Yayılım farkı: İki makine',
      story: 'İki makinenin ürettiği parçaların uzunluk sapmaları (mm). Medyanlar benzer görünüyor; dağılımlar farklı mı?',
      input: {
        x: [0.61, 0.29, 0.06, 0.59, -1.73, -0.74, 0.51, -0.56, 0.39, 1.64, 0.05, -0.06, 0.64, -0.82, 0.37, 1.77, 1.09, -1.28, 2.36, 1.31, 1.05, -0.32, -0.4, 1.06, -2.47],
        y: [2.2, 1.66, 1.38, 0.2, 0.36, 0.0, 0.96, 1.56, 0.44, 1.5, -0.3, 0.66, 2.31, 3.29, -0.27, -0.37, 0.38, 0.7, 0.52, -1.27],
        alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { x: 'Makine A', y: 'Makine B' },
      },
    },
  ],
};
