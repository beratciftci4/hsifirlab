import { InputError } from '../../core/types';
import { rStr } from './common';
import { L } from '../../i18n';

export interface BlocksInput {
  data: number[][];          // satır = blok (denek), sütun = koşul (tedavi)
  treatments?: string[];
  blocks?: string[];
  alpha: number;
  method?: 'auto' | 'exact' | 'chisq';
  labels?: { variable?: string };
}

export function prepareBlocks(input: BlocksInput) {
  const { data } = input;
  if (!(input.alpha > 0 && input.alpha < 1)) throw new InputError(L('α, 0 ile 1 arasında olmalı.', 'α must be between 0 and 1.'));
  const b = data.length, k = data[0]?.length ?? 0;
  if (b < 2) throw new InputError(L('En az iki blok (satır) gerekir.', 'At least two blocks (rows) are needed.'));
  if (k < 2) throw new InputError(L('En az iki koşul (sütun) gerekir.', 'At least two conditions (columns) are needed.'));
  for (const row of data) {
    if (row.length !== k) throw new InputError(L('Tüm satırlar aynı sayıda değer içermeli.', 'All rows must contain the same number of values.'));
    if (row.some((v) => !Number.isFinite(v))) throw new InputError(L('Tablodaki tüm hücreleri doldurun.', 'Fill in every cell of the table.'));
  }
  const treatments = Array.from({ length: k }, (_, j) => input.treatments?.[j]?.trim() || L(`Koşul ${j + 1}`, `Condition ${j + 1}`));
  const blocks = Array.from({ length: b }, (_, i) => input.blocks?.[i]?.trim() || `${i + 1}`);
  return { data, b, k, treatments, blocks };
}

export function rMatrix(data: number[][], blocks: string[], treatments: string[]) {
  return `${L('veri', 'data')} <- matrix(c(${data.flat().join(', ')}), nrow = ${data.length}, byrow = TRUE,\n               dimnames = list(c(${blocks.map(rStr).join(', ')}), c(${treatments.map(rStr).join(', ')})))`;
}
