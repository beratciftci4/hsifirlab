import { InputError, type Alternative, type TableData } from '../../core/types';
import { fmt } from '../../core/utils/format';
import { rStr } from './common';
import { L } from '../../i18n';

export interface ContingencyInput {
  table: number[][];
  rowNames?: string[];
  colNames?: string[];
  alpha: number;
  correct: boolean;
  alternative?: Alternative;
  design?: 'independence' | 'homogeneity';
  labels?: { rowVar?: string; colVar?: string };
}

export function prepareTable(input: ContingencyInput) {
  const t = input.table;
  const r = t.length, c = t[0]?.length ?? 0;
  if (!(input.alpha > 0 && input.alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  if (r < 2 || c < 2) throw new InputError(L('Tablo en az 2 × 2 olmalı.', 'The table must be at least 2 × 2.'));
  for (const row of t) {
    if (row.length !== c) throw new InputError(L('Tablonun tüm satırları aynı sayıda hücre içermeli.', 'All rows of the table must have the same number of cells.'));
    for (const v of row) {
      if (!Number.isFinite(v) || v < 0 || !Number.isInteger(v)) throw new InputError(L('Hücreler negatif olmayan tam sayılar (frekanslar) olmalı.', 'Cells must be non-negative integers (frequencies).'));
    }
  }
  const rowSum = t.map((row) => row.reduce((a, b) => a + b, 0));
  const colSum = Array.from({ length: c }, (_, j) => t.reduce((a, row) => a + row[j], 0));
  const n = rowSum.reduce((a, b) => a + b, 0);
  if (n === 0) throw new InputError(L('Tablo boş.', 'The table is empty.'));
  rowSum.forEach((s, i) => { if (s === 0) throw new InputError(L(`${i + 1}. satırın toplamı sıfır; bu satırı çıkarın.`, `Row ${i + 1} sums to zero; remove this row.`)); });
  colSum.forEach((s, j) => { if (s === 0) throw new InputError(L(`${j + 1}. sütunun toplamı sıfır; bu sütunu çıkarın.`, `Column ${j + 1} sums to zero; remove this column.`)); });
  const rowNames = Array.from({ length: r }, (_, i) => input.rowNames?.[i]?.trim() || L(`Satır ${i + 1}`, `Row ${i + 1}`));
  const colNames = Array.from({ length: c }, (_, j) => input.colNames?.[j]?.trim() || L(`Sütun ${j + 1}`, `Column ${j + 1}`));
  const rowVar = input.labels?.rowVar?.trim() || L('satır değişkeni', 'row variable');
  const colVar = input.labels?.colVar?.trim() || L('sütun değişkeni', 'column variable');
  return { t, r, c, rowSum, colSum, n, rowNames, colNames, rowVar, colVar };
}

export type Prepared = ReturnType<typeof prepareTable>;

/** Satır/sütun toplamlı tablo; cell(i, j) hücre metnini verir */
export function tableWithTotals(P: Prepared, cell: (i: number, j: number) => string, totals = true): TableData {
  const headers = [`${P.rowVar} \\ ${P.colVar}`, ...P.colNames, ...(totals ? [L('Toplam', 'Total')] : [])];
  const rows: (string | number)[][] = P.t.map((_, i) => [P.rowNames[i], ...P.colNames.map((_, j) => cell(i, j)), ...(totals ? [fmt(P.rowSum[i])] : [])]);
  const rowClass: (string | undefined)[] = rows.map(() => undefined);
  if (totals) {
    rows.push([L('Toplam', 'Total'), ...P.colSum.map((v) => fmt(v)), fmt(P.n)]);
    rowClass.push('total');
  }
  return { headers, rows, rowClass };
}

export function rTable(P: Prepared): string {
  const vals = P.t.flat().join(', ');
  return `${L('tablo', 'table')} <- matrix(c(${vals}), nrow = ${P.r}, byrow = TRUE,\n                dimnames = list(c(${P.rowNames.map(rStr).join(', ')}),\n                                c(${P.colNames.map(rStr).join(', ')})))`;
}
