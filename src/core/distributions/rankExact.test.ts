import { describe, it, expect } from 'vitest';
import { compute as kw } from '../../tests/kruskal-wallis/compute';
import { compute as fr } from '../../tests/friedman/compute';

// Kesin kritik değerler: ders kitabı tabloları ve bağımsız Python sayımıyla aynı
describe('Kruskal-Wallis kesin kritik değerleri (α = 0,05)', () => {
  const table: [number[], string][] = [[[3, 3, 3], 'H_tablo = 5,6'], [[4, 4, 4], 'H_tablo = 5,692'], [[5, 5, 5], 'H_tablo = 5,78'], [[3, 4, 5], 'H_tablo = 5,656'], [[2, 2, 2], 'yok']];
  it.each(table)('n = %j', (ns, crit) => {
    let v = 0;
    const groups = ns.map((n) => ({ values: Array.from({ length: n }, () => ++v) }));
    const s = kw({ groups, alpha: 0.05, method: 'exact' });
    expect(s.rejection.critical).toBe(crit);
    expect(s.samplingDist.exact).toBe(true);
  });
});

describe('Friedman kesin kritik değerleri (α = 0,05)', () => {
  const table: [number, number, string][] = [[3, 4, 'F_tablo = 6,5'], [3, 5, 'F_tablo = 6,4'], [3, 6, 'F_tablo = 7'], [3, 9, 'F_tablo = 6,222'], [4, 3, 'F_tablo = 7,4'], [4, 4, 'F_tablo = 7,8']];
  it.each(table)('k = %i, b = %i', (k, b, crit) => {
    const data = Array.from({ length: b }, (_, i) => Array.from({ length: k }, (_, j) => ((i + j) % k) + 1));
    const s = fr({ data, alpha: 0.05, method: 'exact' });
    expect(s.rejection.critical).toBe(crit);
  });
});
