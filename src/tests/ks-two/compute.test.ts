import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/ks-two.json';

// Referanslar: SciPy kesin KS dağılımları; asimptotik değerler R ks.test formülleriyle
describe('ks-two', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.statistic.value).toBeCloseTo(f.expected.D, 9);
      expect(s.pValue).toBeCloseTo(f.expected.p, 7);
    });
  }
});
