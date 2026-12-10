import { describe, it, expect } from 'vitest';
import { compute, type SignInput } from './compute';
import { binomCritical, pbinom, dbinom } from '../../core/distributions/binomial';
import fixtures from '../../../fixtures/sign.json';

// Referanslar: R binom.test / prop.test ile aynı tanımlar (SciPy ile üretildi).
const base: Omit<SignInput, 'x'> = {
  mode: 'one', m0: 0, alternative: 'two.sided', alpha: 0.05, method: 'auto', correct: true,
};

describe('Binom dağılımı ve işaret testi kritik değerleri', () => {
  const table: [number, number | null, number | null][] = [
    [5, null, 0], [6, 0, 0], [10, 1, 1], [15, 3, 3], [20, 5, 5], [25, 7, 7],
  ];
  it.each(table)('n=%i kritik değerler binom tablosu ile aynı', (n, two, one) => {
    expect(binomCritical(n, 0.5, 0.025)).toBe(two);
    expect(binomCritical(n, 0.5, 0.05)).toBe(one);
  });
  it('dbinom ve pbinom', () => {
    expect(dbinom(3, 10, 0.5)).toBeCloseTo(120 / 1024, 14);
    expect(pbinom(2, 13, 0.5)).toBeCloseTo(92 / 8192, 14);
    expect(pbinom(500, 1000, 0.5)).toBeCloseTo(0.5126125, 6);
  });
});

describe('İşaret testi: referans veri setleri', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ ...base, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
      const counts = s.steps.find((st) => st.title === 'İşaret sayıları')!;
      expect(counts.tex).toContain(`S^+ = ${f.expected.Splus},`);
    });
  }
});

describe('İşaret testi: kenar durumlar', () => {
  it('n=5 çift yönlüde ret bölgesi yok', () => {
    const s = compute({ ...base, x: [1, 2, 3, 4, 5] });
    expect(s.rejection.critical).toBe('yok');
  });
  it('tümü sıfırsa hata', () => {
    expect(() => compute({ ...base, x: [2, 2], m0: 2 })).toThrow();
  });
});
