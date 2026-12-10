import { describe, it, expect } from 'vitest';
import { parseCsv, columns, numericColumn, groupBy, crosstab, frequencies, completeRows, toNumber } from './csv';

describe('CSV ayrıştırma', () => {
  it('Türkçe Excel: ; ayraç, virgüllü ondalık, başlık', () => {
    const d = parseCsv('Grup;Puan\nA;12,5\nB;9,75\nA;14\n');
    expect(d.delimiter).toBe(';');
    expect(d.headers).toEqual(['Grup', 'Puan']);
    expect(numericColumn(d, 1)).toEqual([12.5, 9.75, 14]);
    expect(columns(d).map((c) => c.numeric)).toEqual([false, true]);
  });
  it('virgül ayraç, tırnaklı hücre, başlıksız', () => {
    const d = parseCsv('1.5,"x, y",3\n2.5,z,4');
    expect(d.headers).toEqual(['Sütun 1', 'Sütun 2', 'Sütun 3']);
    expect(d.rows[0][1]).toBe('x, y');
    expect(numericColumn(d, 0)).toEqual([1.5, 2.5]);
  });
  it('sekme ayraç ve binlik nokta', () => {
    const d = parseCsv('a\tb\n1.234,5\t2\n10\t3');
    expect(d.delimiter).toBe('\t');
    expect(numericColumn(d, 0)).toEqual([1234.5, 10]);
  });
  it('uzun formattan gruplar', () => {
    const d = parseCsv('Grup;Puan\nA;1\nB;2\nA;3\nC;4');
    expect(groupBy(d, 1, 0)).toEqual([{ name: 'A', values: [1, 3] }, { name: 'B', values: [2] }, { name: 'C', values: [4] }]);
  });
  it('çapraz tablo ve frekanslar', () => {
    const d = parseCsv('Cinsiyet,Sonuç\nK,Geçti\nE,Kaldı\nK,Geçti\nE,Geçti');
    expect(crosstab(d, 0, 1)).toEqual({ table: [[2, 0], [1, 1]], rowNames: ['K', 'E'], colNames: ['Geçti', 'Kaldı'] });
    expect(frequencies(d, 1)).toEqual([{ name: 'Geçti', count: 3 }, { name: 'Kaldı', count: 1 }]);
  });
  it('eksik değerli satırlar eşleştirmede atlanır', () => {
    const d = parseCsv('x;y\n1;2\n3;\n5;6');
    expect(completeRows(d, [0, 1])).toEqual([[1, 2], [5, 6]]);
  });
  it('sayı olmayanlar null', () => {
    expect(toNumber('abc')).toBeNull();
    expect(toNumber('1e3')).toBe(1000);
    expect(toNumber('-2,5', ';')).toBe(-2.5);
  });
});
