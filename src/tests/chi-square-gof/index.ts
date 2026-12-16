import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type GofInput } from './compute';
import { L } from '../../i18n';

export const chiSquareGof: TestModule<GofInput> = {
  meta,
  compute,
  example: [
    {
      label: L('Eşit dağılım: Zar hilesi', 'Uniform: is the die fair?'),
      story: L('Bir zar 60 kez atıldı. Zar hilesiz mi (her yüz eşit olasılıklı mı)?', 'A die was rolled 60 times. Is it fair (every face equally likely)?'),
      input: {
        categories: [1, 2, 3, 4, 5, 6].map((v, i) => ({ name: String(v), observed: [8, 12, 9, 15, 6, 10][i] })),
        alpha: 0.05, labels: { variable: L('zar sonucu', 'die outcome') },
      },
    },
    {
      label: L('Belirli oranlar: Mendel 9:3:3:1', 'Given proportions: Mendel 9:3:3:1'),
      story: L('Bezelye çaprazlamasında 556 bitki dört fenotipe ayrıldı. Sonuçlar Mendel\'in 9:3:3:1 oranına uyuyor mu?', 'In a pea cross 556 plants were classified into four phenotypes. Do the results fit Mendel\'s 9:3:3:1 ratio?'),
      input: {
        categories: [
          { name: L('Yuvarlak-sarı', 'Round-yellow'), observed: 315, p: 9 }, { name: L('Yuvarlak-yeşil', 'Round-green'), observed: 108, p: 3 },
          { name: L('Buruşuk-sarı', 'Wrinkled-yellow'), observed: 101, p: 3 }, { name: L('Buruşuk-yeşil', 'Wrinkled-green'), observed: 32, p: 1 },
        ],
        alpha: 0.05, labels: { variable: 'fenotip' },
      },
    },
  ],
};
