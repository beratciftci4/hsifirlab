import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type CochranInput } from './compute';
import { L } from '../../i18n';

export const cochranQ: TestModule<CochranInput> = {
  meta,
  compute,
  example: [
    {
      label: L('3 soru: Zorluk karşılaştırması', '3 questions: comparing difficulty'),
      story: L('12 öğrenci üç soruyu yanıtladı (1 = doğru, 0 = yanlış). Soruların doğru yanıtlanma oranları farklı mı?', '12 students answered three questions (1 = correct, 0 = wrong). Do the questions differ in their rate of correct answers?'),
      input: {
        data: [[1, 1, 0], [1, 0, 0], [1, 1, 1], [0, 0, 0], [1, 0, 0], [1, 1, 0], [1, 0, 0], [1, 1, 0], [0, 0, 0], [1, 0, 1], [1, 1, 0], [1, 0, 0]],
        treatments: [L('Soru 1', 'Question 1'), L('Soru 2', 'Question 2'), L('Soru 3', 'Question 3')], alpha: 0.05,
      },
    },
  ],
};
