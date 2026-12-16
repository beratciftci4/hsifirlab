// Ders kitabı biçiminde kritik değer tabloları. Hepsi tarayıcıda, uygulamanın kendi
// hesaplarıyla üretilir; kesikli testlerde kural: P(T ≤ c) ≤ α koşulunu sağlayan EN BÜYÜK c.
import { pnorm, qnorm } from '../core/distributions/normal';
import { qt, qchisqUpper, qf } from '../core/distributions/continuous';
import { pbinom } from '../core/distributions/binomial';
import { signrankCritical } from '../core/distributions/wilcoxonExact';
import { wilcoxCritical } from '../core/distributions/mannWhitneyExact';
import { spearmanDist } from '../core/distributions/spearmanExact';
import { dkendallAll } from '../core/distributions/kendallExact';
import { pkolmogorov1x, pkolmogorov2x, criticalD } from '../core/distributions/kolmogorov';
import { qtukey } from '../core/distributions/tukey';
import { runsProb } from '../tests/runs/compute';
import { fmtFixed } from '../core/utils/format';
import { L } from '../i18n';

export interface Table {
  title: string;
  note: string;
  corner: string;
  cols: string[];
  rows: { head: string; cells: string[] }[];
}

export interface TableDef {
  id: string;
  name: string;
  group: string;
  /** Seçenek (ör. α ya da n). Yoksa tek tablo. */
  option?: { label: string; values: { value: string; label: string }[]; default: string };
  build: (opt: string) => Table;
}

const f = (x: number, d: number) => fmtFixed(x, d);
const dash = '—';
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const DF_LIST = [...range(1, 30), 40, 50, 60, 80, 100, 120];

const ALPHA_OPT = (vals: number[], def: number) => ({
  label: 'α',
  values: vals.map((v) => ({ value: String(v), label: f(v, v < 0.01 ? 3 : 2).replace(/,?0+$/, (m) => (m.startsWith(',') ? '' : m)) })),
  default: String(def),
});

export const TABLES: TableDef[] = [
  {
    id: 'z', name: L('Standart normal Φ(z)', 'Standard normal Φ(z)'), group: L('Sürekli dağılımlar', 'Continuous distributions'),
    build: () => ({
      title: L('Standart normal dağılım: Φ(z) = P(Z ≤ z)', 'Standard normal distribution: Φ(z) = P(Z ≤ z)'),
      note: L('Satır z\'nin tam kısmı ve ilk ondalığı, sütun ikinci ondalığı verir. Negatif z için Φ(−z) = 1 − Φ(z).', 'The row gives the integer part and first decimal of z, the column the second decimal. For negative z, Φ(−z) = 1 − Φ(z).'),
      corner: 'z',
      cols: range(0, 9).map((j) => f(j / 100, 2)),
      rows: range(0, 34).map((i) => ({ head: f(i / 10, 1), cells: range(0, 9).map((j) => f(pnorm(i / 10 + j / 100), 4)) })),
    }),
  },
  {
    id: 'z-crit', name: L('z kritik değerleri', 'z critical values'), group: L('Sürekli dağılımlar', 'Continuous distributions'),
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005, 0.001];
      return {
        title: L('Standart normal kritik değerleri z(α) (sağ kuyruk alanı α)', 'Standard normal critical values z(α) (right-tail area α)'),
        note: L('Çift yönlü testte α/2 sütunu kullanılır: ör. α = 0,05 için z = 1,96.', 'In a two-sided test use the α/2 column: e.g. z = 1.96 for α = 0.05.'),
        corner: 'α',
        cols: al.map((a) => f(a, 3)),
        rows: [{ head: 'z(α)', cells: al.map((a) => f(qnorm(1 - a), 3)) }],
      };
    },
  },
  {
    id: 't', name: L('t kritik değerleri', 't critical values'), group: L('Sürekli dağılımlar', 'Continuous distributions'),
    build: () => {
      const al = [0.25, 0.1, 0.05, 0.025, 0.01, 0.005, 0.001];
      return {
        title: L('t dağılımı kritik değerleri t(α; sd) (sağ kuyruk alanı α)', 'Critical values of the t distribution t(α; df) (right-tail area α)'),
        note: L('Çift yönlü testte α/2 sütunu kullanılır. Son satır (∞) standart normale eşittir.', 'In a two-sided test use the α/2 column. The last row (∞) equals the standard normal.'),
        corner: L('sd \\ α', 'df \\ α'),
        cols: al.map((a) => f(a, 3)),
        rows: [...DF_LIST.map((df) => ({ head: String(df), cells: al.map((a) => f(qt(1 - a, df), 3)) })), { head: '∞', cells: al.map((a) => f(qnorm(1 - a), 3)) }],
      };
    },
  },
  {
    id: 'chisq', name: L('χ² kritik değerleri', 'χ² critical values'), group: L('Sürekli dağılımlar', 'Continuous distributions'),
    build: () => {
      const al = [0.995, 0.99, 0.975, 0.95, 0.9, 0.1, 0.05, 0.025, 0.01, 0.005];
      return {
        title: L('Ki-kare dağılımı kritik değerleri χ²(α; sd) (sağ kuyruk alanı α)', 'Critical values of the chi-square distribution χ²(α; df) (right-tail area α)'),
        note: L('Sağ kuyruk testinde (ki-kare uyum, bağımsızlık) küçük α sütunları kullanılır; sol kuyruk için 1 − α sütunu.', 'For right-tailed tests (chi-square goodness of fit, independence) use the small α columns; for the left tail use the 1 − α column.'),
        corner: L('sd \\ α', 'df \\ α'),
        cols: al.map((a) => f(a, 3)),
        rows: DF_LIST.map((df) => ({ head: String(df), cells: al.map((a) => f(qchisqUpper(a, df), 3)) })),
      };
    },
  },
  {
    id: 'f', name: L('F kritik değerleri', 'F critical values'), group: L('Sürekli dağılımlar', 'Continuous distributions'),
    option: ALPHA_OPT([0.1, 0.05, 0.025, 0.01], 0.05),
    build: (o) => {
      const a = +o, d1s = [...range(1, 10), 12, 15, 20, 24, 30, 60, 120];
      return {
        title: L(`F dağılımı kritik değerleri F(α; sd₁, sd₂) (α = ${f(a, 3)})`, `Critical values of the F distribution F(α; df₁, df₂) (α = ${f(a, 3)})`),
        note: L('Sütun pay (sd₁), satır payda (sd₂) serbestlik derecesidir. Sol kuyruk: F(1−α; sd₁, sd₂) = 1 / F(α; sd₂, sd₁).', 'The column is the numerator (df₁) and the row the denominator (df₂) degrees of freedom. Left tail: F(1−α; df₁, df₂) = 1 / F(α; df₂, df₁).'),
        corner: L('sd₂ \\ sd₁', 'df₂ \\ df₁'),
        cols: d1s.map(String),
        rows: DF_LIST.map((d2) => ({ head: String(d2), cells: d1s.map((d1) => f(qf(1 - a, d1, d2), 2)) })),
      };
    },
  },
  {
    id: 'tukey', name: 'Studentized range q (Tukey)', group: L('Sürekli dağılımlar', 'Continuous distributions'),
    option: ALPHA_OPT([0.05, 0.01], 0.05),
    build: (o) => {
      const a = +o, ks = range(2, 10), dfs = [...range(5, 20), 24, 30, 40, 60, 120];
      return {
        title: L(`Studentized range dağılımı kritik değerleri q(α; k, sd) (α = ${f(a, 2)})`, `Critical values of the studentized range distribution q(α; k, df) (α = ${f(a, 2)})`),
        note: L('Tukey HSD: k grup sayısı, sd hata serbestlik derecesi. HSD = q · √(KO_H / n).', 'Tukey HSD: k is the number of groups, df the error degrees of freedom. HSD = q · √(MS_E / n).'),
        corner: L('sd \\ k', 'df \\ k'),
        cols: ks.map(String),
        rows: [...dfs.map((df) => ({ head: String(df), cells: ks.map((k) => f(qtukey(1 - a, k, df), 2)) })), { head: '∞', cells: ks.map((k) => f(qtukey(1 - a, k, Infinity), 2)) }],
      };
    },
  },
  {
    id: 'binom', name: L('Binom birikimli P(X ≤ x)', 'Binomial cumulative P(X ≤ x)'), group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    option: { label: 'n', values: range(1, 25).map((n) => ({ value: String(n), label: String(n) })), default: '10' },
    build: (o) => {
      const n = +o, ps = [0.05, 0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9, 0.95];
      return {
        title: L(`Binom dağılımı birikimli olasılıklar P(X ≤ x), n = ${n}`, `Cumulative binomial probabilities P(X ≤ x), n = ${n}`),
        note: L('İşaret testi ve binom testi için kullanılır. İşaret testinde p = 0,5 sütunu.', 'Used for the sign test and the binomial test. For the sign test use the p = 0.5 column.'),
        corner: 'x \\ p',
        cols: ps.map((p) => f(p, 2)),
        rows: range(0, n).map((x) => ({ head: String(x), cells: ps.map((p) => f(pbinom(x, n, p), 4)) })),
      };
    },
  },
  {
    id: 'wilcoxon', name: L('Wilcoxon işaret sıralaması T', 'Wilcoxon signed-rank T'), group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    build: () => {
      const one = [0.05, 0.025, 0.01, 0.005];
      return {
        title: L('Wilcoxon işaret sıralaması testi alt kritik değerleri T(α)', 'Lower critical values T(α) of the Wilcoxon signed-rank test'),
        note: L('T = min(T⁺, T⁻) (çift yönlü) ya da ilgili toplam (tek yönlü). Kural: P(T ≤ c) ≤ α olan en büyük c; T ≤ c ise H₀ reddedilir. "—": bu n ile o α düzeyinde ret mümkün değil.', 'T = min(T⁺, T⁻) (two-sided) or the relevant sum (one-sided). Rule: the largest c with P(T ≤ c) ≤ α; reject H₀ if T ≤ c. "—": rejection is impossible with this n at that α.'),
        corner: 'n \\ α',
        cols: one.map((a) => L(`tek ${f(a, 3)} · çift ${f(2 * a, 2)}`, `one ${f(a, 3)} · two ${f(2 * a, 2)}`)),
        rows: range(5, 50).map((n) => ({ head: String(n), cells: one.map((a) => { const c = signrankCritical(n, a); return c === null ? dash : String(c); }) })),
      };
    },
  },
  {
    id: 'mann-whitney', name: 'Mann-Whitney U', group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    option: { label: L('α (çift yönlü)', 'α (two-sided)'), values: [{ value: '0.05', label: L('0,10 çift · 0,05 tek', '0.10 two · 0.05 one') }, { value: '0.025', label: L('0,05 çift · 0,025 tek', '0.05 two · 0.025 one') }, { value: '0.01', label: L('0,02 çift · 0,01 tek', '0.02 two · 0.01 one') }, { value: '0.005', label: L('0,01 çift · 0,005 tek', '0.01 two · 0.005 one') }], default: '0.025' },
    build: (o) => {
      const q = +o, ns = range(2, 20);
      return {
        title: L(`Mann-Whitney U testi alt kritik değerleri (tek yönlü α = ${f(q, 3)}, çift yönlü α = ${f(2 * q, 2)})`, `Lower critical values of the Mann-Whitney U test (one-sided α = ${f(q, 3)}, two-sided α = ${f(2 * q, 2)})`),
        note: L('U = min(U₁, U₂) (çift yönlü). Kural: P(U ≤ c) ≤ α olan en büyük c; U ≤ c ise H₀ reddedilir. Tablo simetriktir (n₁ ↔ n₂).', 'U = min(U₁, U₂) (two-sided). Rule: the largest c with P(U ≤ c) ≤ α; reject H₀ if U ≤ c. The table is symmetric (n₁ ↔ n₂).'),
        corner: 'n₁ \\ n₂',
        cols: ns.map(String),
        rows: ns.map((m) => ({ head: String(m), cells: ns.map((n) => { const c = wilcoxCritical(m, n, q); return c === null ? dash : String(c); }) })),
      };
    },
  },
  {
    id: 'spearman', name: 'Spearman r_s', group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005];
      const rows = range(4, 30).map((n) => ({
        head: String(n) + (n > 9 ? '*' : ''),
        cells: al.map((a) => {
          if (n <= 9) {
            const d = [...spearmanDist(n).entries()].sort((x, y) => x[0] - y[0]);
            const tot = d.reduce((s, e) => s + e[1], 0);
            let cum = 0, best: number | null = null;
            for (const [S, c] of d) { cum += c / tot; if (cum <= a + 1e-12) best = S; else break; }
            return best === null ? dash : f(1 - (6 * best) / (n * (n * n - 1)), 3);
          }
          const t = qt(1 - a, n - 2);
          return f(t / Math.sqrt(n - 2 + t * t), 3);
        }),
      }));
      return {
        title: L('Spearman sıra korelasyonu sağ kuyruk kritik değerleri r_s', 'Right-tail critical values r_s of the Spearman rank correlation'),
        note: L('r_s ≥ değer ise H₀ (ilişki yok) reddedilir; çift yönlü testte α/2 sütunu ve |r_s| kullanılır. n ≤ 9 kesin dağılım; * işaretli satırlar t yaklaşımıdır (R ile aynı).', 'Reject H₀ (no association) if r_s ≥ value; for a two-sided test use the α/2 column and |r_s|. Exact distribution for n ≤ 9; rows marked * use the t approximation (as R does).'),
        corner: L('n \\ α (tek)', 'n \\ α (one)'),
        cols: al.map((a) => f(a, 3)),
        rows,
      };
    },
  },
  {
    id: 'kendall', name: 'Kendall τ', group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005];
      return {
        title: L('Kendall τ sağ kuyruk kritik değerleri (kesin dağılım)', 'Right-tail critical values of Kendall τ (exact distribution)'),
        note: L('τ ≥ değer ise H₀ reddedilir; çift yönlü testte α/2 sütunu ve |τ| kullanılır. Eşit değer olmadığı varsayılır.', 'Reject H₀ if τ ≥ value; for a two-sided test use the α/2 column and |τ|. No ties assumed.'),
        corner: L('n \\ α (tek)', 'n \\ α (one)'),
        cols: al.map((a) => f(a, 3)),
        rows: range(4, 40).map((n) => {
          const d = dkendallAll(n), M = (n * (n - 1)) / 2;
          return {
            head: String(n),
            cells: al.map((a) => {
              let cum = 0, best: number | null = null;
              for (let T = M; T >= 0; T--) { cum += d[T]; if (cum <= a + 1e-12) best = T; else break; }
              return best === null ? dash : f((2 * best - M) / M, 3);
            }),
          };
        }),
      };
    },
  },
  {
    id: 'ks-one', name: L('Kolmogorov-Smirnov D (tek örneklem)', 'Kolmogorov-Smirnov D (one-sample)'), group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    build: () => {
      const al = [0.2, 0.1, 0.05, 0.02, 0.01];
      return {
        title: L('Tek örneklem Kolmogorov-Smirnov çift yönlü kritik değerleri D_α', 'Two-sided critical values D_α of the one-sample Kolmogorov-Smirnov test'),
        note: L('D ≥ değer ise H₀ (veri bu dağılımdan gelir) reddedilir. Kesin dağılım (Marsaglia-Tsang-Wang); n > 40 için yaklaşık 1,36/√n (α = 0,05).', 'Reject H₀ (the data come from this distribution) if D ≥ value. Exact distribution (Marsaglia-Tsang-Wang); for n > 40 approximately 1.36/√n (α = 0.05).'),
        corner: 'n \\ α',
        cols: al.map((a) => f(a, 2)),
        rows: range(1, 40).map((n) => ({ head: String(n), cells: al.map((a) => f(criticalD((d) => 1 - pkolmogorov2x(d, n), a), 3)) })),
      };
    },
  },
  {
    id: 'ks-one-sided', name: L('Kolmogorov-Smirnov D⁺ (tek yönlü)', 'Kolmogorov-Smirnov D⁺ (one-sided)'), group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    build: () => {
      const al = [0.1, 0.05, 0.025, 0.01, 0.005];
      return {
        title: L('Tek örneklem Kolmogorov-Smirnov tek yönlü kritik değerleri D⁺_α', 'One-sided critical values D⁺_α of the one-sample Kolmogorov-Smirnov test'),
        note: L('D⁺ (ya da D⁻) ≥ değer ise H₀ reddedilir (Birnbaum-Tingey kesin dağılımı).', 'Reject H₀ if D⁺ (or D⁻) ≥ value (Birnbaum-Tingey exact distribution).'),
        corner: 'n \\ α',
        cols: al.map((a) => f(a, 3)),
        rows: range(1, 40).map((n) => ({ head: String(n), cells: al.map((a) => f(criticalD((d) => 1 - pkolmogorov1x(d, n), a), 3)) })),
      };
    },
  },
  {
    id: 'runs', name: L('Diziler (runs) testi r', 'Runs test r'), group: L('Parametrik olmayan testler', 'Nonparametric tests'),
    option: { label: L('Sınır', 'Bound'), values: [{ value: 'low', label: L('Alt kritik değer', 'Lower critical value') }, { value: 'high', label: L('Üst kritik değer', 'Upper critical value') }], default: 'low' },
    build: (o) => {
      const ns = range(2, 20), q = 0.025;
      const crit = (n1: number, n2: number) => {
        const rmax = 2 * Math.min(n1, n2) + (n1 === n2 ? 0 : 1);
        if (o === 'low') {
          let cum = 0, best: number | null = null;
          for (let r = 2; r <= rmax; r++) { cum += runsProb(r, n1, n2); if (cum <= q + 1e-12) best = r; else break; }
          return best === null ? dash : String(best);
        }
        let cum = 0, best: number | null = null;
        for (let r = rmax; r >= 2; r--) { cum += runsProb(r, n1, n2); if (cum <= q + 1e-12) best = r; else break; }
        return best === null ? dash : String(best);
      };
      return {
        title: L(`Diziler testi ${o === 'low' ? 'alt' : 'üst'} kritik değerleri (çift yönlü α = 0,05; her kuyruk 0,025)`, `${o === 'low' ? 'Lower' : 'Upper'} critical values of the runs test (two-sided α = 0.05; 0.025 in each tail)`),
        note: o === 'low' ? L('r ≤ değer ise H₀ (rastgelelik) reddedilir: çok az dizi (kümelenme).', 'Reject H₀ (randomness) if r ≤ value: too few runs (clustering).') : L('r ≥ değer ise H₀ (rastgelelik) reddedilir: çok fazla dizi (ardışık değişim).', 'Reject H₀ (randomness) if r ≥ value: too many runs (alternation).'),
        corner: 'n₁ \\ n₂',
        cols: ns.map(String),
        rows: ns.map((n1) => ({ head: String(n1), cells: ns.map((n2) => crit(n1, n2)) })),
      };
    },
  },
];
