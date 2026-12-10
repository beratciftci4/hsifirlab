import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/cochran-q.json';

// Referanslar: SciPy friedmanchisquare (R friedman.test ile aynı) / Cochran Q formülü
describe('cochran-q', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.statistic.value).toBeCloseTo(f.expected.stat, 9);
      expect(s.pValue).toBeCloseTo(f.expected.p, 9);
    });
  }
});
