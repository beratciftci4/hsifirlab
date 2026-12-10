import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TwoWayInput } from './compute';

export const anovaTwo: TestModule<TwoWayInput> = {
  meta,
  compute,
  example: [
    {
      label: 'Gübre × tohum çeşidi (tekrarlı)',
      story: 'Üç gübre türü ve iki tohum çeşidinin her birleşiminde 3 parselin verimi (kg) ölçüldü. Gübrenin, çeşidin ve gübre × çeşit etkileşiminin verime etkisi var mı?',
      input: {
        aNames: ['Gübre 1', 'Gübre 2', 'Gübre 3'], bNames: ['Çeşit A', 'Çeşit B'],
        cells: [[[48, 52, 50], [55, 57, 53]], [[56, 54, 58], [61, 63, 60]], [[52, 49, 51], [66, 68, 64]]],
        alpha: 0.05, method: 'AB', labels: { a: 'Gübre', b: 'Çeşit', variable: 'verim' },
      },
    },
    {
      label: 'Makine × operatör (tekrarsız)',
      story: '4 makinede 3 operatörün her biri bir saatte ürettiği parça sayısını kaydetti (her hücrede tek gözlem). Makineler arasında fark var mı?',
      input: {
        aNames: ['Makine 1', 'Makine 2', 'Makine 3', 'Makine 4'], bNames: ['Op. 1', 'Op. 2', 'Op. 3'],
        cells: [[[42], [45], [40]], [[48], [50], [46]], [[39], [43], [38]], [[51], [52], [47]]],
        alpha: 0.05, method: 'A', labels: { a: 'Makine', b: 'Operatör', variable: 'parça sayısı' },
      },
    },
  ],
};
