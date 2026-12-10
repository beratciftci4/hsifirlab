import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/median.json';

// Referanslar: SciPy median_test (ties = "below") ve fisher_exact
describe('Medyan testi', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, correct: true, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 9);
      expect(s.steps[0].tex).toContain(`M = \\operatorname{medyan} = ${String(f.expected.median).replace('.', '{,}')}`);
    });
  }
});
