import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type CochranInput } from './compute';

export const cochranQ: TestModule<CochranInput> = {
  meta,
  compute,
  example: [
    {
      label: '3 soru: Zorluk karşılaştırması',
      story: '12 öğrenci üç soruyu yanıtladı (1 = doğru, 0 = yanlış). Soruların doğru yanıtlanma oranları farklı mı?',
      input: {
        data: [[1, 1, 0], [1, 0, 0], [1, 1, 1], [0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 0], [1, 1, 0], [0, 0, 0], [1, 0, 1], [1, 1, 0], [1, 0, 0]],
        treatments: ['Soru 1', 'Soru 2', 'Soru 3'], alpha: 0.05,
      },
    },
  ],
};
