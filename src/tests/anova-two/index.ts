import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TwoWayInput } from './compute';
import { L } from '../../i18n';

export const anovaTwo: TestModule<TwoWayInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Gübre × tohum çeşidi (tekrarlı)', 'Fertiliser × seed variety (replicated)'),
      story: L('Üç gübre türü ve iki tohum çeşidinin her birleşiminde 3 parselin verimi (kg) ölçüldü. Gübrenin, çeşidin ve gübre × çeşit etkileşiminin verime etkisi var mı?', 'The yield (kg) of 3 plots was measured for every combination of three fertilisers and two seed varieties. Do fertiliser, variety and their interaction affect yield?'),
      input: {
        aNames: [L('Gübre 1', 'Fertiliser 1'), L('Gübre 2', 'Fertiliser 2'), L('Gübre 3', 'Fertiliser 3')], bNames: [L('Çeşit A', 'Variety A'), L('Çeşit B', 'Variety B')],
        cells: [[[48, 52, 50], [55, 57, 53]], [[56, 54, 58], [61, 63, 60]], [[52, 49, 51], [66, 68, 64]]],
        alpha: 0.05, method: 'AB', labels: { a: L('Gübre', 'Fertiliser'), b: L('Çeşit', 'Variety'), variable: 'verim' },
      },
    },
    {
      label: L('Makine × operatör (tekrarsız)', 'Machine × operator (unreplicated)'),
      story: L('4 makinede 3 operatörün her biri bir saatte ürettiği parça sayısını kaydetti (her hücrede tek gözlem). Makineler arasında fark var mı?', 'Each of 3 operators recorded the number of parts produced in one hour on 4 machines (one observation per cell). Do the machines differ?'),
      input: {
        aNames: [L('Makine 1', 'Machine 1'), L('Makine 2', 'Machine 2'), L('Makine 3', 'Machine 3'), L('Makine 4', 'Machine 4')], bNames: ['Op. 1', 'Op. 2', 'Op. 3'],
        cells: [[[42], [45], [40]], [[48], [50], [46]], [[39], [43], [38]], [[51], [52], [47]]],
        alpha: 0.05, method: 'A', labels: { a: L('Makine', 'Machine'), b: L('Operatör', 'Operator'), variable: L('parça sayısı', 'number of parts') },
      },
    },
  ],
};
