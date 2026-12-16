import type { TestModule } from '../../core/types';
import { meta } from './meta';
import { compute, type TwoPropInput } from './compute';
import { L } from '../../i18n';

export const twoProportions: TestModule<TwoPropInput> = {
  meta,
  compute,
  example: [
    {
      label: L('İki kampanya: dönüşüm oranı', 'Two campaigns: conversion rate'),
      story: L('A kampanyasını gören 200 kişiden 46\'sı, B kampanyasını gören 180 kişiden 27\'si ürünü satın aldı. A\'nın dönüşüm oranı B\'den yüksek mi?', 'Of 200 people who saw campaign A, 46 bought the product; of 180 who saw campaign B, 27 did. Is A\'s conversion rate higher than B\'s?'),
      input: { x1: 46, n1: 200, x2: 27, n2: 180, alternative: 'greater', alpha: 0.05, correct: false, labels: { g1: L('Kampanya A', 'Campaign A'), g2: L('Kampanya B', 'Campaign B'), success: L('satın alma', 'purchase') } },
    },
    {
      label: L('İki fakülte: sigara içme oranı', 'Two faculties: smoking rate'),
      story: L('Fen fakültesinden 150 öğrencinin 33\'ü, İktisat fakültesinden 120 öğrencinin 30\'u sigara içiyor. Oranlar farklı mı?', '33 of 150 students in the Faculty of Science and 30 of 120 in the Faculty of Economics smoke. Do the rates differ?'),
      input: { x1: 33, n1: 150, x2: 30, n2: 120, alternative: 'two.sided', alpha: 0.05, correct: false, labels: { g1: L('Fen', 'Science'), g2: L('İktisat', 'Economics'), success: L('sigara içme', 'smoking') } },
    },
  ],
};
