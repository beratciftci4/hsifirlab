import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/two-proportions.json';

// Referans: SciPy chi2_contingency (Yates'li / Yates'siz) = R prop.test
describe('İki oran z testi', () => {
  (fixtures as any[]).forEach((f, i) => {
    it(`veri ${i + 1}`, () => {
      const a = compute({ ...f.input, alternative: 'two.sided', alpha: 0.05, correct: false });
      expect(a.statistic.value).toBeCloseTo(f.z, 10);
      expect(a.pValue).toBeCloseTo(f.p_nocc, 10);
      const b = compute({ ...f.input, alternative: 'two.sided', alpha: 0.05, correct: true });
      expect(b.pValue).toBeCloseTo(f.p_cc, 10);
      const g = compute({ ...f.input, alternative: 'greater', alpha: 0.05, correct: false });
      expect(g.pValue).toBeCloseTo(f.p_greater, 10);
    });
  });
});
