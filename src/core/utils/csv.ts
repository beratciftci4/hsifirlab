import { L } from '../../i18n';
// CSV / TSV ayrıştırma ve veri hazırlama. Türkçe Excel çıktılarını (; ayraç, virgüllü ondalık) da tanır.

export interface CsvData {
  headers: string[];
  rows: string[][];
  delimiter: string;
}

export interface Column {
  index: number;
  name: string;
  numeric: boolean;     // boş olmayan tüm hücreler sayı mı
  count: number;        // boş olmayan hücre sayısı
}

/** Ayraç tespiti: ilk satırlarda en tutarlı çıkan ayraç */
function detectDelimiter(text: string): string {
  const lines = text.split(/\r?\n/).filter((l) => l.trim()).slice(0, 10);
  let best = ',', bestScore = -1;
  for (const d of ['\t', ';', ',']) {
    const counts = lines.map((l) => splitLine(l, d).length);
    const min = Math.min(...counts);
    const consistent = counts.every((c) => c === counts[0]);
    const score = min > 1 ? (consistent ? 100 : 0) + min : -1;
    if (score > bestScore) { best = d; bestScore = score; }
  }
  return best;
}

/** Tırnakları dikkate alarak tek satırı böler */
function splitLine(line: string, d: string): string[] {
  const out: string[] = [];
  let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === d) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function parseCsv(text: string): CsvData {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (!lines.length) throw new Error(L('Dosya boş.', 'The file is empty.'));
  const delimiter = detectDelimiter(clean);
  return fromGrid(lines.map((l) => splitLine(l, delimiter)), delimiter);
}

/**
 * Hücre ızgarasından tablo: başlık satırını tanır, satırları eşit genişliğe getirir.
 * Tablolama dosyalarında (xlsx/ods) sayılar "3.5" biçiminde gelir; bu yüzden onlar için delimiter ',' verilir
 * (binlik nokta dönüşümü yapılmaz, metin olarak yazılmış "3,5" yine sayı sayılır).
 */
export function fromGrid(grid: string[][], delimiter = ','): CsvData {
  const all = grid
    .map((r) => r.map((c) => (c ?? '').toString().trim()))
    .filter((r) => r.some((c) => c !== ''));
  if (!all.length) throw new Error(L('Tabloda veri yok.', 'The table has no data.'));
  const width = Math.max(...all.map((r) => r.length));
  const pad = (r: string[]) => Array.from({ length: width }, (_, i) => r[i] ?? '');
  const first = pad(all[0]);
  // Başlık: ilk satırın tamamı metinse ya da sayısal bir sütunun ilk hücresi metinse
  const rest = all.slice(1).map(pad);
  const colNumeric = (i: number) => rest.some((r) => r[i] !== '') && rest.every((r) => r[i] === '' || toNumber(r[i], delimiter) !== null);
  const isText = (c: string) => c !== '' && toNumber(c, delimiter) === null;
  const hasHeader = all.length > 1 && (first.every((c) => c === '' || isText(c)) || first.some((c, i) => isText(c) && colNumeric(i)));
  const headers = hasHeader ? first.map((h, i) => h || L(`Sütun ${i + 1}`, `Column ${i + 1}`)) : first.map((_, i) => L(`Sütun ${i + 1}`, `Column ${i + 1}`));
  const rows = (hasHeader ? all.slice(1) : all).map(pad);
  return { headers, rows, delimiter };
}

/** "3,5" ve "3.5" → 3.5; binlik ayraçlı "1.234,5" → 1234.5; sayı değilse null */
export function toNumber(s: string, delimiter = ','): number | null {
  let t = s.trim().replace(/\s/g, '');
  if (t === '') return null;
  if (delimiter !== ',' && /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, '');
  if (/^-?\d+,\d+$/.test(t)) t = t.replace(',', '.');
  const v = Number(t);
  return Number.isFinite(v) && /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? v : null;
}

export function columns(data: CsvData): Column[] {
  return data.headers.map((name, index) => {
    const cells = data.rows.map((r) => r[index]).filter((c) => c !== '');
    return { index, name, numeric: cells.length > 0 && cells.every((c) => toNumber(c, data.delimiter) !== null), count: cells.length };
  });
}

export function numericColumn(data: CsvData, i: number): number[] {
  return data.rows.map((r) => toNumber(r[i], data.delimiter)).filter((v): v is number => v !== null);
}

/** Birden çok sayısal sütun: yalnızca hepsi dolu satırlar (eşleştirilmiş veri, bloklar) */
export function completeRows(data: CsvData, cols: number[]): number[][] {
  return data.rows
    .map((r) => cols.map((c) => toNumber(r[c], data.delimiter)))
    .filter((r): r is number[] => r.every((v) => v !== null));
}

/** Uzun format: değer sütunu + grup sütunu → gruplar (ilk görülme sırasıyla) */
export function groupBy(data: CsvData, valueCol: number, groupCol: number): { name: string; values: number[] }[] {
  const map = new Map<string, number[]>();
  for (const r of data.rows) {
    const v = toNumber(r[valueCol], data.delimiter);
    const g = r[groupCol]?.trim();
    if (v === null || !g) continue;
    if (!map.has(g)) map.set(g, []);
    map.get(g)!.push(v);
  }
  return [...map.entries()].map(([name, values]) => ({ name, values }));
}

/** İki kategorik sütundan çapraz tablo */
export function crosstab(data: CsvData, rowCol: number, colCol: number) {
  const rowNames: string[] = [], colNames: string[] = [];
  const counts = new Map<string, number>();
  for (const r of data.rows) {
    const a = r[rowCol]?.trim(), b = r[colCol]?.trim();
    if (!a || !b) continue;
    if (!rowNames.includes(a)) rowNames.push(a);
    if (!colNames.includes(b)) colNames.push(b);
    counts.set(`${a}\u0000${b}`, (counts.get(`${a}\u0000${b}`) ?? 0) + 1);
  }
  const table = rowNames.map((a) => colNames.map((b) => counts.get(`${a}\u0000${b}`) ?? 0));
  return { table, rowNames, colNames };
}

/** Tek kategorik sütunun frekansları */
export function frequencies(data: CsvData, col: number): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const r of data.rows) {
    const v = r[col]?.trim();
    if (!v) continue;
    map.set(v, (map.get(v) ?? 0) + 1);
  }
  return [...map.entries()].map(([name, count]) => ({ name, count }));
}

/** Tek sütunun sırasıyla ham değerleri (dizi testi için) */
export function rawColumn(data: CsvData, col: number): string[] {
  return data.rows.map((r) => r[col]?.trim()).filter((v): v is string => !!v);
}
