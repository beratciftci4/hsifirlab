// Dosyadan tablo okuma: CSV/TSV, Excel (.xlsx) ve LibreOffice/OpenOffice (.ods).
// Excel ve ODS okuyucuları yalnızca gerektiğinde yüklenir (uygulamanın açılışını yavaşlatmaz).
import { parseCsv, fromGrid, type CsvData } from './csv';
import { L } from '../../i18n';

export interface Workbook {
  sheets: { name: string; data: CsvData }[];
}

export const ACCEPT = '.csv,.tsv,.txt,.xlsx,.ods,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.oasis.opendocument.spreadsheet';

function ext(name: string) {
  return name.toLowerCase().split('.').pop() ?? '';
}

function cellText(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'number') return Number.isFinite(v) ? String(v) : '';
  if (typeof v === 'boolean') return v ? 'DOĞRU' : 'YANLIŞ';
  return String(v);
}

/** Boş sayfaları atlayıp ızgaraları tabloya çevirir */
function toWorkbook(raw: { name: string; grid: string[][] }[]): Workbook {
  const sheets = raw
    .filter((s) => s.grid.some((r) => r.some((c) => c.trim() !== '')))
    .map((s) => ({ name: s.name, data: fromGrid(s.grid, ',') }));
  if (!sheets.length) throw new Error(L('Dosyada veri içeren sayfa bulunamadı.', 'No sheet with data was found in the file.'));
  return { sheets };
}

export async function readFile(file: File): Promise<Workbook> {
  const e = ext(file.name);
  if (e === 'xls') throw new Error(L('Eski .xls biçimi desteklenmiyor. Excel\'de "Farklı Kaydet → Excel Çalışma Kitabı (.xlsx)" ile kaydedip yeniden deneyin.', 'The old .xls format is not supported. In Excel use "Save As → Excel Workbook (.xlsx)" and try again.'));
  if (e === 'xlsx') {
    const { default: readXlsxFile } = await import('read-excel-file/browser');
    const sheets = await readXlsxFile(file);
    return toWorkbook(sheets.map((s) => ({ name: s.sheet, grid: s.data.map((r) => r.map(cellText)) })));
  }
  if (e === 'ods') {
    const buf = new Uint8Array(await file.arrayBuffer());
    return toWorkbook(await parseOds(buf));
  }
  const text = await file.text();
  return { sheets: [{ name: file.name, data: parseCsv(text) }] };
}

/** ODS: zip içindeki content.xml'den tabloları okur */
export async function parseOds(buf: Uint8Array): Promise<{ name: string; grid: string[][] }[]> {
  const { unzipSync, strFromU8 } = await import('fflate');
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(buf, { filter: (f) => f.name === 'content.xml' }); }
  catch { throw new Error(L('ODS dosyası açılamadı.', 'Could not open the ODS file.')); }
  if (!files['content.xml']) throw new Error(L('ODS dosyasında içerik bulunamadı.', 'No content found in the ODS file.'));
  const doc = new DOMParser().parseFromString(strFromU8(files['content.xml']), 'application/xml');
  const TABLE = 'urn:oasis:names:tc:opendocument:xmlns:table:1.0';
  const OFFICE = 'urn:oasis:names:tc:opendocument:xmlns:office:1.0';
  const out: { name: string; grid: string[][] }[] = [];
  for (const t of Array.from(doc.getElementsByTagNameNS(TABLE, 'table'))) {
    const grid: string[][] = [];
    for (const row of Array.from(t.getElementsByTagNameNS(TABLE, 'table-row'))) {
      const cells: string[] = [];
      for (const c of Array.from(row.children)) {
        if (c.localName !== 'table-cell' && c.localName !== 'covered-table-cell') continue;
        const rep = Math.min(Number(c.getAttributeNS(TABLE, 'number-columns-repeated') ?? 1) || 1, 200);
        const type = c.getAttributeNS(OFFICE, 'value-type');
        const v = type === 'float' || type === 'percentage' || type === 'currency'
          ? c.getAttributeNS(OFFICE, 'value') ?? ''
          : Array.from(c.getElementsByTagName('text:p')).map((p) => p.textContent ?? '').join(' ');
        for (let i = 0; i < rep; i++) cells.push(v);
      }
      while (cells.length && cells[cells.length - 1] === '') cells.pop();
      const rrep = Math.min(Number(row.getAttributeNS(TABLE, 'number-rows-repeated') ?? 1) || 1, cells.length ? 1000 : 1);
      for (let i = 0; i < rrep; i++) grid.push(cells);
    }
    while (grid.length && !grid[grid.length - 1].length) grid.pop();
    out.push({ name: t.getAttributeNS(TABLE, 'name') ?? L(`Sayfa ${out.length + 1}`, `Sheet ${out.length + 1}`), grid });
  }
  return out;
}
