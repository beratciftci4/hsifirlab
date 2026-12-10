import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/t-independent.json';

// Referanslar: SciPy (R t.test / var.test / aov / cor.test ile aynı tanımlar)
describe('t-independent', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.statistic.value).toBeCloseTo(f.expected.stat, 9);
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
    });
  }
});
