import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/chi-square-gof.json';

// Referanslar: R chisq.test(x, p) tanımı (SciPy ile üretildi)
describe('Ki-kare uyum', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.statistic.value).toBeCloseTo(f.expected.chi2, 9);
      expect(s.pValue).toBeCloseTo(f.expected.p, 9);
    });
  }
  it('sd < 1 ise hata', () => {
    expect(() => compute({ alpha: 0.05, estimated: 1, categories: [{ observed: 3 }, { observed: 5 }] })).toThrow();
  });
});
