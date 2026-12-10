import { InputError } from '../../core/types';
import { rStr } from './common';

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
  if (!(input.alpha > 0 && input.alpha < 1)) throw new InputError('α, 0 ile 1 arasında olmalı.');
  const b = data.length, k = data[0]?.length ?? 0;
  if (b < 2) throw new InputError('En az iki blok (satır) gerekir.');
  if (k < 2) throw new InputError('En az iki koşul (sütun) gerekir.');
  for (const row of data) {
    if (row.length !== k) throw new InputError('Tüm satırlar aynı sayıda değer içermeli.');
    if (row.some((v) => !Number.isFinite(v))) throw new InputError('Tablodaki tüm hücreleri doldurun.');
  }
  const treatments = Array.from({ length: k }, (_, j) => input.treatments?.[j]?.trim() || `Koşul ${j + 1}`);
  const blocks = Array.from({ length: b }, (_, i) => input.blocks?.[i]?.trim() || `${i + 1}`);
  return { data, b, k, treatments, blocks };
}

export function rMatrix(data: number[][], blocks: string[], treatments: string[]) {
  return `veri <- matrix(c(${data.flat().join(', ')}), nrow = ${data.length}, byrow = TRUE,\n               dimnames = list(c(${blocks.map(rStr).join(', ')}), c(${treatments.map(rStr).join(', ')})))`;
}
