import { InputError } from '../types';
import { L } from '../../i18n';

/**
 * Serbest metinden sayı listesi okur.
 * - Ayraç: boşluk, satır sonu, sekme, noktalı virgül.
 * - Ondalık: virgül veya nokta ("3,5" ve "3.5" ikisi de 3.5).
 * - Tek parça ve virgüllü yazılmışsa ("1,2,3") virgül ayraç kabul edilir.
 */
export function parseNumbers(text: string, label = L('Veri', 'Data')): number[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  let tokens = trimmed.split(/[\s;]+/).filter(Boolean);
  if (tokens.length === 1) {
    const commas = tokens[0].match(/,/g)?.length ?? 0;
    // "1,2,3" veya "1.5,2.3" → virgül ayraçtır; "3,5" → tek ondalık sayı
    if (commas > 1 || (commas === 1 && tokens[0].includes('.'))) {
      tokens = tokens[0].split(',').filter(Boolean);
    }
  }
  return tokens.map((t, i) => {
    const v = Number(t.replace(',', '.'));
    if (!Number.isFinite(v)) throw new InputError(L(`${label}: ${i + 1}. değer ("${t}") sayı değil.`, `${label}: value ${i + 1} ("${t}") is not a number.`));
    return v;
  });
}

export function parseNumber(text: string, label: string): number {
  const v = Number(String(text).trim().replace(',', '.'));
  if (String(text).trim() === '' || !Number.isFinite(v)) throw new InputError(L(`${label} bir sayı olmalı.`, `${label} must be a number.`));
  return v;
}
