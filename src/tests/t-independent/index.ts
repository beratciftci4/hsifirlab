import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TIndInput } from './compute';

export const tIndependent: TestModule<TIndInput> = {
  meta,
  compute,
  example: [
    {
      label: 'İki şube satışları',
      story: 'İki şubenin rastgele seçilen günlerdeki satışları (bin TL). Şubelerin ortalama satışları farklı mı?',
      input: { x: [42.1, 38.5, 45.3, 40.2, 43.8, 39.9, 44.6, 41.7, 46.2, 40.8, 43.1, 42.5], y: [37.2, 40.1, 35.8, 38.9, 36.5, 39.4, 34.9, 38.1, 37.7, 36.3], alternative: 'two.sided', alpha: 0.05, method: 'auto', labels: { x: 'Merkez', y: 'Kampüs', variable: 'günlük satış' } },
    },
  ],
};
