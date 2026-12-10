import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/mcnemar.json';

// Referanslar: R mcnemar.test / binom.test tanımları
describe('McNemar', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      expect(compute({ alpha: 0.05, ...f.input }).pValue).toBeCloseTo(f.expected.p, 10);
    });
  }
});
