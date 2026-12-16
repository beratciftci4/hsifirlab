import { InputError, type Solution, type TestModule } from '../core/types';
import { L } from '../i18n';

/** compute'u çalıştırır; hatayı kullanıcıya gösterilecek metne çevirir. */
export function runSolve(test: TestModule, input: unknown): { solution: Solution | null; error: string } {
  try {
    const solution = test.compute(input);
    requestAnimationFrame(() => document.getElementById('cozum')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return { solution, error: '' };
  } catch (e) {
    return {
      solution: null,
      error: e instanceof InputError ? e.message : L('Beklenmeyen bir hata oluştu: ', 'An unexpected error occurred: ') + (e as Error).message,
    };
  }
}

/** Sayı listesini textarea'ya Türkçe biçimde yazar */
export function toText(v: number[] | undefined): string {
  return (v ?? []).map((x) => String(x).replace('.', ',')).join('  ');
}

export function countOf(parse: (t: string) => number[], t: string): string {
  try { return L(`${parse(t).length} değer`, `${parse(t).length} values`); } catch { return L('hatalı değer var', 'contains invalid values'); }
}
