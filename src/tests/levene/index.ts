import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type LeveneInput } from './compute';

export const leveneTest: TestModule<LeveneInput> = {
  meta,
  compute,
  example: [
    {
      label: 'İki makinenin tutarlılığı',
      story: 'İki dolum makinesinin doldurduğu şişe hacimleri (ml). Varyanslar eşit mi?',
      input: { groups: [{ name: 'Makine A', values: [501.2, 498.7, 503.5, 497.9, 502.8, 499.1, 504.0, 496.5, 500.9, 503.1] }, { name: 'Makine B', values: [500.4, 499.8, 500.9, 500.1, 499.5, 500.6, 500.2, 499.9, 500.7, 500.0, 499.6] }], alpha: 0.05, labels: { variable: 'hacim' } },
    },
    {
      label: '3 grup: Öğretim yöntemleri',
      story: 'ANOVA öncesinde üç öğretim yöntemindeki puanların varyans homojenliğini kontrol edelim.',
      input: { groups: [{ name: 'Yöntem A', values: [72, 78, 69, 75, 80, 74, 77] }, { name: 'Yöntem B', values: [81, 85, 79, 88, 83, 86, 84] }, { name: 'Yöntem C', values: [70, 73, 68, 76, 71, 74, 72] }], alpha: 0.05, labels: { variable: 'sınav puanı' } },
    },
  ],
};
