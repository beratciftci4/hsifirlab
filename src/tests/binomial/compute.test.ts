import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/binomial.json';

// Referanslar: R binom.test / prop.test tanımları (SciPy ile üretildi)
describe('Binom testi', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 9);
    });
  }
  it('geçersiz girişte hata', () => {
    expect(() => compute({ x: 12, n: 10, p0: 0.5, alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true })).toThrow();
  });
});
