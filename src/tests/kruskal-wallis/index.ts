import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KSampleInput } from './compute';

export const kruskalWallis: TestModule<KSampleInput> = {
  meta,
  compute,
  example: [
    {
      label: '3 grup: Gübre türleri',
      story: 'Üç farklı gübre türü uygulanan fidelerin 4 haftalık boyları (cm). Gübre türleri arasında fark var mı?',
      input: {
        groups: [
          { name: 'Gübre A', values: [27, 31, 25, 35, 29] },
          { name: 'Gübre B', values: [33, 38, 36, 40, 34, 37] },
          { name: 'Gübre C', values: [22, 26, 24, 28, 21] },
        ],
        alpha: 0.05, labels: { variable: 'fide boyu' },
      },
    },
    {
      label: '4 grup: Memnuniyet puanları (eşit değerli)',
      story: 'Dört şubedeki müşterilerin 1–7 arası memnuniyet puanları. Şubeler arasında memnuniyet farkı var mı?',
      input: {
        groups: [
          { name: 'Merkez', values: [3, 4, 4, 5, 2, 3] },
          { name: 'Kampüs', values: [5, 6, 5, 7, 6, 4] },
          { name: 'Sanayi', values: [2, 3, 2, 4, 3, 1] },
          { name: 'Çarşı', values: [4, 5, 4, 6, 5, 5] },
        ],
        alpha: 0.05, labels: { variable: 'memnuniyet puanı' },
      },
    },
  ],
};
