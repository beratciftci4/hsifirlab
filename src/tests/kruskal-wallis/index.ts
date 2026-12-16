import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type KSampleInput } from './compute';
import { L } from '../../i18n';

export const kruskalWallis: TestModule<KSampleInput> = {
  meta,
  compute,
  example: [
    {
      label: L('3 grup: Gübre türleri', '3 groups: fertiliser types'),
      story: L('Üç farklı gübre türü uygulanan fidelerin 4 haftalık boyları (cm). Gübre türleri arasında fark var mı?', 'Heights (cm) after 4 weeks of seedlings treated with three fertiliser types. Is there a difference between the fertilisers?'),
      input: {
        groups: [
          { name: L('Gübre A', 'Fertiliser A'), values: [27, 31, 25, 35, 29] },
          { name: L('Gübre B', 'Fertiliser B'), values: [33, 38, 36, 40, 34, 37] },
          { name: L('Gübre C', 'Fertiliser C'), values: [22, 26, 24, 28, 21] },
        ],
        alpha: 0.05, labels: { variable: L('fide boyu', 'seedling height') },
      },
    },
    {
      label: L('4 grup: Memnuniyet puanları (eşit değerli)', '4 groups: satisfaction scores (with ties)'),
      story: L('Dört şubedeki müşterilerin 1–7 arası memnuniyet puanları. Şubeler arasında memnuniyet farkı var mı?', 'Customer satisfaction scores (1–7) at four branches. Do the branches differ in satisfaction?'),
      input: {
        groups: [
          { name: L('Merkez', 'Centre'), values: [3, 4, 4, 5, 2, 3] },
          { name: L('Kampüs', 'Campus'), values: [5, 6, 5, 7, 6, 4] },
          { name: L('Sanayi', 'Industrial'), values: [2, 3, 2, 4, 3, 1] },
          { name: L('Çarşı', 'Market'), values: [4, 5, 4, 6, 5, 5] },
        ],
        alpha: 0.05, labels: { variable: L('memnuniyet puanı', 'satisfaction score') },
      },
    },
  ],
};
