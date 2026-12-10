import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TwoPropInput } from './compute';

export const twoProportions: TestModule<TwoPropInput> = {
  meta,
  compute,
  example: [
    {
      label: 'İki kampanya: dönüşüm oranı',
      story: 'A kampanyasını gören 200 kişiden 46\'sı, B kampanyasını gören 180 kişiden 27\'si ürünü satın aldı. A\'nın dönüşüm oranı B\'den yüksek mi?',
      input: { x1: 46, n1: 200, x2: 27, n2: 180, alternative: 'greater', alpha: 0.05, correct: false, labels: { g1: 'Kampanya A', g2: 'Kampanya B', success: 'satın alma' } },
    },
    {
      label: 'İki fakülte: sigara içme oranı',
      story: 'Fen fakültesinden 150 öğrencinin 33\'ü, İktisat fakültesinden 120 öğrencinin 30\'u sigara içiyor. Oranlar farklı mı?',
      input: { x1: 33, n1: 150, x2: 30, n2: 120, alternative: 'two.sided', alpha: 0.05, correct: false, labels: { g1: 'Fen', g2: 'İktisat', success: 'sigara içme' } },
    },
  ],
};
