import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type FTestInput } from './compute';
import { L } from '../../i18n';

export const fTestModule: TestModule<FTestInput> = {
  meta,
  compute,
  example: [
    {
      label: L('İki makinenin tutarlılığı', 'Consistency of two machines'),
      story: L('İki dolum makinesinin doldurduğu şişe hacimleri (ml). Makinelerin değişkenliği (varyansı) farklı mı?', 'Bottle volumes (ml) filled by two filling machines. Do the machines differ in variability (variance)?'),
      input: { x: [501.2, 498.7, 503.5, 497.9, 502.8, 499.1, 504.0, 496.5, 500.9, 503.1], y: [500.4, 499.8, 500.9, 500.1, 499.5, 500.6, 500.2, 499.9, 500.7, 500.0, 499.6], alternative: 'two.sided', alpha: 0.05, labels: { x: L('Makine A', 'Machine A'), y: L('Makine B', 'Machine B') } },
    },
  ],
};
