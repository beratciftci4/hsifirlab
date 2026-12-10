import { InputError, type Solution, type TestModule } from '../core/types';

/** compute'u çalıştırır; hatayı kullanıcıya gösterilecek metne çevirir. */
export function runSolve(test: TestModule, input: unknown): { solution: Solution | null; error: string } {
  try {
    const solution = test.compute(input);
    requestAnimationFrame(() => document.getElementById('cozum')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    return { solution, error: '' };
  } catch (e) {
    return {
      solution: null,
      error: e instanceof InputError ? e.message : 'Beklenmeyen bir hata oluştu: ' + (e as Error).message,
    };
  }
}

/** Sayı listesini textarea'ya Türkçe biçimde yazar */
export function toText(v: number[] | undefined): string {
  return (v ?? []).map((x) => String(x).replace('.', ',')).join('  ');
}

export function countOf(parse: (t: string) => number[], t: string): string {
  try { return `${parse(t).length} değer`; } catch { return 'hatalı değer var'; }
}
