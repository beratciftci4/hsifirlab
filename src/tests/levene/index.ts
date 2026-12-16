import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type LeveneInput } from './compute';
import { L } from '../../i18n';

export const leveneTest: TestModule<LeveneInput> = {
  meta,
  compute,
  example: [
    {
      label: L('İki makinenin tutarlılığı', 'Consistency of two machines'),
      story: L('İki dolum makinesinin doldurduğu şişe hacimleri (ml). Varyanslar eşit mi?', 'Bottle volumes (ml) filled by two filling machines. Are the variances equal?'),
      input: { groups: [{ name: L('Makine A', 'Machine A'), values: [501.2, 498.7, 503.5, 497.9, 502.8, 499.1, 504.0, 496.5, 500.9, 503.1] }, { name: L('Makine B', 'Machine B'), values: [500.4, 499.8, 500.9, 500.1, 499.5, 500.6, 500.2, 499.9, 500.7, 500.0, 499.6] }], alpha: 0.05, labels: { variable: 'hacim' } },
    },
    {
      label: L('3 grup: Öğretim yöntemleri', '3 groups: teaching methods'),
      story: L('ANOVA öncesinde üç öğretim yöntemindeki puanların varyans homojenliğini kontrol edelim.', 'Before an ANOVA, let us check the homogeneity of variance of the scores under three teaching methods.'),
      input: { groups: [{ name: L('Yöntem A', 'Method A'), values: [72, 78, 69, 75, 80, 74, 77] }, { name: L('Yöntem B', 'Method B'), values: [81, 85, 79, 88, 83, 86, 84] }, { name: L('Yöntem C', 'Method C'), values: [70, 73, 68, 76, 71, 74, 72] }], alpha: 0.05, labels: { variable: L('sınav puanı', 'exam score') } },
    },
  ],
};
