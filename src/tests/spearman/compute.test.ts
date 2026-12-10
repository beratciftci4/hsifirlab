import { describe, it, expect } from 'vitest';
import { compute } from './compute';
import fixtures from '../../../fixtures/spearman.json';

// Referanslar: kesin p için bağımsız permütasyon sayımı (Python), t için R cor.test(exact = FALSE) tanımı
describe('Spearman: referans veri setleri', () => {
  for (const f of fixtures as any[]) {
    it(f.name, () => {
      const s = compute({ alpha: 0.05, ...f.input });
      expect(s.effectSize!.value).toBeCloseTo(f.expected.rs, 10);
      expect(s.pValue).toBeCloseTo(f.expected.p, 8);
    });
  }
});

describe('Spearman kritik değerleri (çift yönlü α = 0,05)', () => {
  const table: [number, string][] = [[6, '±r_tablo = ±0,886'], [7, '±r_tablo = ±0,786'], [8, '±r_tablo = ±0,738'], [9, '±r_tablo = ±0,700']];
  it.each(table)('n=%i', (n, crit) => {
    const x = Array.from({ length: n }, (_, i) => i + 1);
    const s = compute({ x, y: [...x].reverse(), alternative: 'two.sided', alpha: 0.05, method: 'exact' });
    expect(s.rejection.critical).toBe(crit);
  });
});
