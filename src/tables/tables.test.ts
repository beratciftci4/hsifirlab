import { describe, it, expect } from 'vitest';
import { TABLES } from './tables';

const cell = (id: string, row: string, col: number, opt?: string) => {
  const d = TABLES.find((t) => t.id === id)!;
  const t = d.build(opt ?? d.option?.default ?? '');
  return t.rows.find((r) => r.head.replace('*', '') === row)!.cells[col];
};

// Standart ders kitabı tablolarıyla karşılaştırma
describe('Kritik değer tabloları', () => {
  it('Φ(1,96) = 0,9750', () => expect(cell('z', '1,9', 6)).toBe('0,9750'));
  it('t(0,025; 10) = 2,228', () => expect(cell('t', '10', 3)).toBe('2,228'));
  it('χ²(0,05; 3) = 7,815', () => expect(cell('chisq', '3', 6)).toBe('7,815'));
  it('F(0,05; 3, 20) = 3,10', () => expect(cell('f', '20', 2)).toBe('3,10'));
  it('q(0,05; 3, 12) = 3,77', () => expect(cell('tukey', '12', 1)).toBe('3,77'));
  it('Wilcoxon n = 10, çift 0,05 → 8', () => expect(cell('wilcoxon', '10', 1)).toBe('8'));
  it('Mann-Whitney 8 × 8, çift 0,05 → 13', () => expect(cell('mann-whitney', '8', 6)).toBe('13'));
  it('Spearman n = 8, tek 0,05 → 0,643', () => expect(cell('spearman', '8', 1)).toBe('0,643'));
  it('KS n = 10, α = 0,05 → 0,409', () => expect(cell('ks-one', '10', 2)).toBe('0,409'));
  it('Diziler 10 × 10 alt → 6, üst → 16', () => {
    expect(cell('runs', '10', 8, 'low')).toBe('6');
    expect(cell('runs', '10', 8, 'high')).toBe('16');
  });
  it('tüm tablolar hatasız üretilir', () => {
    for (const d of TABLES) for (const o of d.option?.values.map((v) => v.value) ?? ['']) {
      const t = d.build(o);
      for (const r of t.rows) for (const c of r.cells) expect(c === '—' || /^-?\d/.test(c)).toBe(true);
    }
  }, 60000);
});
