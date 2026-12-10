import { describe, it, expect } from 'vitest';
import { shapiroWilk } from './shapiro';
import fx from '../../../fixtures/shapiro.json';

// Referans: SciPy stats.shapiro (R shapiro.test ile aynı algoritma)
describe('Shapiro-Wilk', () => {
  for (const [k, v] of Object.entries((fx as any).sets)) {
    it(k, () => {
      const r = shapiroWilk(v as number[]);
      expect(r.W).toBeCloseTo((fx as any).out[k][0], 6);
      expect(r.p).toBeCloseTo((fx as any).out[k][1], 5);
    });
  }
});
