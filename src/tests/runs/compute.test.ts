import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/runs.json';

// Referanslar: kesin dizi dağılımı (Python, tam sayılarla) ve normal yaklaşım
describe('Diziler (runs) testi', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.pValue).toBeCloseTo(f.expected.p, 10);
    });
  }
  it('Swed-Eisenhart: n1 = n2 = 10 için r_alt = 6, r_üst = 16', () => {
    const sym = Array.from({ length: 20 }, (_, i) => (i < 10 ? 'A' : 'B'));
    const s = compute({ symbols: sym, alternative: 'two.sided', alpha: 0.05, method: 'exact' });
    expect(s.rejection.critical).toBe('r_alt = 6, r_üst = 16');
  });
});
