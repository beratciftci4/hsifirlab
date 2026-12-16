// Alıştırma modu: her test için rastgele, elle çözülebilecek büyüklükte soru üretir.
import type { Alternative } from '../core/types';
import { fmt } from '../core/utils/format';
import { L } from '../i18n';

export interface DataBlock { label: string; values: (number | string)[] }
export interface Exercise {
  testId: string;
  story: string;
  /** Teste özgü yöntem notu: karışık modda test seçildikten sonra gösterilir */
  how?: string;
  data: DataBlock[];
  table?: { rows: string[]; cols: string[]; cells: number[][] };
  input: any;
  hint?: string;
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(xs: T[]): T => xs[Math.floor(Math.random() * xs.length)];
const normal = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;
const sample = (n: number, m: number, s: number, d = 0) => Array.from({ length: n }, () => round(m + s * normal(), d));
const uniqueSample = (n: number, m: number, s: number, d = 0) => {
  for (let k = 0; k < 50; k++) { const x = sample(n, m, s, d); if (new Set(x).size === n) return x; }
  return sample(n, m, s, d);
};
const altText: Record<Alternative, string> = { 'two.sided': L('farklı', 'different from'), greater: L('daha büyük', 'greater than'), less: L('daha küçük', 'less than') };
const ALPHAS = [0.05, 0.05, 0.05, 0.01, 0.1];

export const generators: Record<string, { title: string; make: () => Exercise }> = {
  sign: {
    title: L('İşaret testi (eşleştirilmiş)', 'Sign test (paired)'),
    make() {
      const n = rnd(8, 12), shift = pick([0, 1, 2]);
      const x = Array.from({ length: n }, () => rnd(3, 9));
      const y = x.map((v) => Math.min(10, Math.max(1, v - shift + rnd(-2, 2))));
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'sign', data: [{ label: L('Yeni ambalaj', 'New packaging'), values: x }, { label: L('Eski ambalaj', 'Old packaging'), values: y }],
        story: L(`${n} tüketici iki ambalajı 1–10 arasında puanladı. Yeni ambalajın puanı eskisinden ${altText[alt]} mı? α = ${fmt(alpha)}.`, `${n} consumers rated two packagings from 1 to 10. Is the rating of the new packaging ${altText[alt]} that of the old one? α = ${fmt(alpha)}.`),
        how: L('İşaret testi; sıfır farklar atılır.', 'Sign test; zero differences are dropped.'),
        input: { mode: 'paired', x, y, alternative: alt, alpha, method: 'auto', correct: true, labels: { x: L('Yeni ambalaj', 'New packaging'), y: L('Eski ambalaj', 'Old packaging') } },
      };
    },
  },
  'wilcoxon-signed-rank': {
    title: L('Wilcoxon işaret sıralaması (tek örneklem)', 'Wilcoxon signed-rank (one sample)'),
    make() {
      const n = rnd(8, 12), m0 = pick([20, 25, 30]);
      const x = uniqueSample(n, m0 + pick([0, 2, 4]), 4, 1).filter((v) => v !== m0);
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'wilcoxon-signed-rank', data: [{ label: L('Süre (dk)', 'Time (min)'), values: x }],
        story: L(`Bir kargo firması teslimat hazırlık süresinin medyanının ${m0} dk olduğunu söylüyor. ${x.length} gözlemde medyan ${m0} dk'dan ${altText[alt]} mı? α = ${fmt(alpha)}.`, `A courier company says its median order preparation time is ${m0} min. In ${x.length} observations, is the median ${altText[alt]} ${m0} min? α = ${fmt(alpha)}.`),
        input: { mode: 'one', x, m0, alternative: alt, alpha, method: 'auto', correct: true, labels: { variable: L('hazırlık süresi', 'preparation time'), unit: 'dk' } },
      };
    },
  },
  'mann-whitney': {
    title: 'Mann-Whitney U',
    make() {
      const n1 = rnd(5, 8), n2 = rnd(5, 8), d = pick([0, 5, 10]);
      const all = uniqueSample(n1 + n2, 60, 10);
      const x = all.slice(0, n1).map((v) => v + d), y = all.slice(n1);
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'mann-whitney', data: [{ label: L('Yöntem A', 'Method A'), values: x }, { label: L('Yöntem B', 'Method B'), values: y }],
        story: L(`İki öğretim yöntemiyle eğitilen öğrencilerin sınav puanları. A yönteminin puanları B'ninkinden ${altText[alt]} mı? α = ${fmt(alpha)}.`, `Exam scores of students taught with two methods. Are the scores of method A ${altText[alt]} those of method B? α = ${fmt(alpha)}.`),
        how: L('Mann-Whitney U testi.', 'Mann-Whitney U test.'),
        input: { x, y, alternative: alt, alpha, method: 'auto', correct: true, labels: { x: L('Yöntem A', 'Method A'), y: L('Yöntem B', 'Method B'), variable: L('sınav puanı', 'exam score') } },
      };
    },
  },
  'kruskal-wallis': {
    title: 'Kruskal-Wallis H',
    make() {
      const ns = [rnd(4, 6), rnd(4, 6), rnd(4, 6)], shifts = pick([[0, 0, 0], [0, 4, 8], [0, 0, 6]]);
      const all = uniqueSample(ns[0] + ns[1] + ns[2], 30, 5);
      let k = 0;
      const groups = ns.map((n, j) => ({ name: [L('Fidan A', 'Seedling A'), L('Fidan B', 'Seedling B'), L('Fidan C', 'Seedling C')][j], values: all.slice(k, (k += n)).map((v) => v + shifts[j]) }));
      const alpha = pick(ALPHAS);
      return {
        testId: 'kruskal-wallis', data: groups.map((g) => ({ label: g.name, values: g.values })),
        story: L(`Üç fidan türünün bir aydaki boy uzamaları (cm). Türlerin medyan uzamaları farklı mı? α = ${fmt(alpha)}.`, `Height growth (cm) over one month of three seedling types. Do the median growths of the types differ? α = ${fmt(alpha)}.`),
        how: L('Kruskal-Wallis H testi, ki-kare yaklaşımı.', 'Kruskal-Wallis H test, chi-square approximation.'),
        input: { groups, alpha, method: 'chisq', correct: true, labels: { variable: L('boy uzaması', 'height growth') } },
      };
    },
  },
  spearman: {
    title: L('Spearman sıra korelasyonu', 'Spearman rank correlation'),
    make() {
      const n = rnd(7, 10), rho = pick([0, 0.5, 0.8]);
      let base: number[] = [], y: number[] = [];
      for (let k = 0; k < 20; k++) {
        base = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
        const noise = base.map((v) => rho * v + (1 - rho) * Math.random() * n);
        y = noise.map((v) => noise.filter((w) => w < v).length + 1);
        if (y.some((v, i) => v !== base[i]) && y.some((v, i) => v !== n + 1 - base[i])) break;
      }
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'spearman', data: [{ label: L('1. jüri', 'Judge 1'), values: base }, { label: L('2. jüri', 'Judge 2'), values: y }],
        story: L(`İki jüri üyesi ${n} yarışmacıyı sıraladı. Sıralamalar arasında ${alt === 'greater' ? 'pozitif' : 'anlamlı'} bir ilişki var mı? α = ${fmt(alpha)}.`, `Two judges ranked ${n} contestants. Is there a ${alt === 'greater' ? 'positive' : 'significant'} relationship between the rankings? α = ${fmt(alpha)}.`),
        how: L('Spearman sıra korelasyonu.', 'Spearman rank correlation.'),
        input: { x: base, y, alternative: alt, alpha, method: 'auto', labels: { x: L('1. jüri', 'Judge 1'), y: L('2. jüri', 'Judge 2') } },
      };
    },
  },
  'chi-square-independence': {
    title: L('Ki-kare bağımsızlık', 'Chi-square independence'),
    make() {
      const cols = pick([[L('Evet', 'Yes'), L('Hayır', 'No')], [L('Az', 'Low'), L('Orta', 'Medium'), L('Çok', 'High')]]);
      const dep = Math.random() < 0.6;
      const table = [0, 1].map((r) => cols.map((_, c) => rnd(8, 20) + (dep && r === c ? rnd(8, 15) : 0)));
      const rows = [L('Kadın', 'Female'), L('Erkek', 'Male')], alpha = pick(ALPHAS);
      return {
        testId: 'chi-square-independence', data: [], table: { rows, cols, cells: table },
        story: L(`Bir ankette cinsiyet ile "${cols.length === 2 ? 'spor yapıyor musunuz?' : 'sosyal medya kullanım düzeyi'}" sorusunun yanıtı çapraz tabloya döküldü. İki değişken bağımsız mı? α = ${fmt(alpha)}${cols.length === 2 ? ' (2×2 tabloda Yates düzeltmesi uygulanır)' : ''}.`, `In a survey, gender and the answer to "${cols.length === 2 ? 'Do you do sport?' : 'level of social media use'}" were cross-tabulated. Are the two variables independent? α = ${fmt(alpha)}${cols.length === 2 ? ' (the Yates correction is applied to the 2×2 table)' : ''}.`),
        input: { table, rowNames: rows, colNames: cols, alpha, correct: true, design: 'independence', labels: { rowVar: L('Cinsiyet', 'Gender'), colVar: L('Yanıt', 'Answer') } },
      };
    },
  },
  'paired-t': {
    title: L('Eşleştirilmiş t testi', 'Paired t test'),
    make() {
      const n = rnd(7, 10), eff = pick([0, 1.5, 3]);
      const x = sample(n, 70, 8, 0), y = x.map((v) => round(v + eff + 2.5 * normal(), 0));
      const alt: Alternative = pick(['two.sided', 'less']), alpha = pick(ALPHAS);
      return {
        testId: 't-one', data: [{ label: L('Önce', 'Before'), values: x }, { label: L('Sonra', 'After'), values: y }],
        story: L(`${n} öğrenci bir kurstan önce ve sonra aynı sınava girdi. Kurs öncesi puanlar sonrasındakinden ${alt === 'less' ? 'daha düşük' : 'farklı'} mı? Farkların normal dağıldığı varsayılıyor (d = önce − sonra); α = ${fmt(alpha)}.`, `${n} students took the same exam before and after a course. Are the scores before the course ${alt === 'less' ? 'lower than' : 'different from'} those after? The differences are assumed normal (d = before − after); α = ${fmt(alpha)}.`),
        input: { mode: 'paired', x, y, alternative: alt, alpha, method: 't', labels: { x: L('Önce', 'Before'), y: L('Sonra', 'After'), variable: L('sınav puanı', 'exam score') } },
        hint: L('Önce farkları (d = önce − sonra) hesapla; t = d̄ / (s_d / √n).', 'First compute the differences (d = before − after); t = d̄ / (s_d / √n).'),
      };
    },
  },
  mcnemar: {
    title: L('McNemar testi', 'McNemar test'),
    make() {
      const a = rnd(15, 40), d = rnd(15, 40), b = rnd(3, 15), c = b + pick([0, 4, 10]) + rnd(0, 4);
      const alpha = pick(ALPHAS);
      const table = [[a, b], [c, d]];
      return {
        testId: 'mcnemar', data: [],
        table: { rows: [L('Önce: destekliyor', 'Before: supports'), L('Önce: desteklemiyor', 'Before: does not support')], cols: [L('Sonra: destekliyor', 'After: supports'), L('Sonra: desteklemiyor', 'After: does not support')], cells: table },
        story: L(`${a + b + c + d} kişiye bir tartışma programından önce ve sonra aynı öneriyi destekleyip desteklemedikleri soruldu. Görüş değiştirme yönleri dengeli mi (destek oranı değişti mi)? α = ${fmt(alpha)}.`, `${a + b + c + d} people were asked before and after a debate programme whether they support the same proposal. Are the changes of opinion balanced (did the support rate change)? α = ${fmt(alpha)}.`),
        how: L('McNemar ki-kare testi, süreklilik düzeltmeli.', 'McNemar chi-square test, continuity-corrected.'),
        input: { table, rowNames: [L('Önce: destekliyor', 'Before: supports'), L('Önce: desteklemiyor', 'Before: does not support')], colNames: [L('Sonra: destekliyor', 'After: supports'), L('Sonra: desteklemiyor', 'After: does not support')], alpha, correct: true, method: 'normal', labels: { rowVar: L('Önce', 'Before'), colVar: L('Sonra', 'After') } },
        hint: L('Yalnızca görüş değiştirenler (b ve c hücreleri) kullanılır: χ² = (|b − c| − 1)² / (b + c).', 'Only those who changed their opinion (cells b and c) are used: χ² = (|b − c| − 1)² / (b + c).'),
      };
    },
  },
  friedman: {
    title: L('Friedman testi', 'Friedman test'),
    make() {
      const b = rnd(5, 8), shifts = pick([[0, 0, 0], [0, 1, 2], [0, 0, 2]]);
      const data = Array.from({ length: b }, () => { const base = rnd(4, 7); return shifts.map((s) => Math.max(1, Math.min(10, base + s + rnd(-1, 1)))); });
      const alpha = pick(ALPHAS);
      const tr = [L('Tat A', 'Taste A'), L('Tat B', 'Taste B'), L('Tat C', 'Taste C')];
      return {
        testId: 'friedman', data: tr.map((t, j) => ({ label: t, values: data.map((r) => r[j]) })),
        story: L(`${b} hakem üç farklı tatlıyı 1–10 arası puanladı (her sütun bir hakem). Tatlılar arasında puan farkı var mı? α = ${fmt(alpha)}.`, `${b} judges rated three desserts from 1 to 10 (each row is one judge). Do the desserts differ in rating? α = ${fmt(alpha)}.`),
        how: L('Friedman testi, ki-kare yaklaşımı.', 'Friedman test, chi-square approximation.'),
        input: { data, treatments: tr, alpha, method: 'chisq', labels: { variable: 'puan' } },
        hint: L('Her hakemin (bloğun) puanlarını kendi içinde sırala; eşitlere ortalama sıra ver.', 'Rank each judge\'s (block\'s) ratings within itself; give tied values the average rank.'),
      };
    },
  },
  kendall: {
    title: 'Kendall τ',
    make() {
      const n = rnd(6, 9);
      let x: number[] = [], y: number[] = [];
      for (let k = 0; k < 20; k++) {
        x = Array.from({ length: n }, (_, i) => i + 1);
        y = [...x];
        const swaps = pick([1, 3, n]);
        for (let s = 0; s < swaps * 2; s++) { const i = rnd(0, n - 2); [y[i], y[i + 1]] = [y[i + 1], y[i]]; }
        if (y.some((v, i) => v !== x[i])) break;
      }
      const perm = [...x].sort(() => Math.random() - 0.5);
      const xs = perm.map((i) => x[i - 1]), ys = perm.map((i) => y[i - 1]);
      const alpha = pick(ALPHAS);
      return {
        testId: 'kendall', data: [{ label: L('Müşteri sırası', 'Customer rank'), values: xs }, { label: L('Uzman sırası', 'Expert rank'), values: ys }],
        story: L(`Bir müşteri paneli ve bir uzman ${n} ürünü kaliteye göre sıraladı. İki sıralama arasında pozitif bir uyum var mı? α = ${fmt(alpha)}.`, `A customer panel and an expert ranked ${n} products by quality. Is there positive agreement between the two rankings? α = ${fmt(alpha)}.`),
        how: L('Kendall τ (kesin dağılım).', 'Kendall τ (exact distribution).'),
        input: { x: xs, y: ys, alternative: 'greater', alpha, method: 'auto', labels: { x: L('Müşteri', 'Customer'), y: L('Uzman', 'Expert') } },
        hint: L('Bir değişkene göre sırala; diğerinde her elemanın sağındaki büyük (uyumlu) ve küçük (uyumsuz) sayıları say.', 'Sort by one variable; in the other count, for each element, the larger (concordant) and smaller (discordant) values to its right.'),
      };
    },
  },
  regression: {
    title: L('Basit doğrusal regresyon', 'Simple linear regression'),
    make() {
      const n = rnd(6, 9), slope = pick([0, 1.2, 2.5]);
      const x = Array.from({ length: n }, () => rnd(1, 12));
      if (new Set(x).size < 3) x[0] = 1, x[1] = 6, x[2] = 12;
      const y = x.map((v) => round(10 + slope * v + 3 * normal(), 0));
      const alpha = pick(ALPHAS);
      return {
        testId: 'regression', data: [{ label: L('Reklam (bin TL)', 'Advertising (thousand TL)'), values: x }, { label: L('Satış (adet)', 'Sales (units)'), values: y }],
        story: L(`Bir mağazanın ${n} haftalık reklam harcaması ve satışları. Reklam harcaması satışları doğrusal olarak açıklıyor mu (β₁ = 0 testi)? α = ${fmt(alpha)}.`, `Weekly advertising spend and sales of a shop over ${n} weeks. Does advertising spend explain sales linearly (test of β₁ = 0)? α = ${fmt(alpha)}.`),
        input: { x, y, alternative: 'two.sided', alpha, labels: { x: L('Reklam', 'Advertising'), y: L('Satış', 'Sales') } },
        hint: L('b₁ = Sxy / Sxx; t = b₁ / (s / √Sxx), sd = n − 2.', 'b₁ = Sxy / Sxx; t = b₁ / (s / √Sxx), df = n − 2.'),
      };
    },
  },
  'chi-square-gof': {
    title: L('Ki-kare uyum iyiliği', 'Chi-square goodness of fit'),
    make() {
      const k = rnd(4, 6), n = pick([60, 90, 120]);
      const fair = Math.random() < 0.5;
      const probs = Array.from({ length: k }, (_, i) => (fair ? 1 : 1 + (i === 0 ? 0.8 : 0)));
      const s = probs.reduce((a, b) => a + b, 0);
      const counts = Array(k).fill(0);
      for (let i = 0; i < n; i++) { let u = Math.random() * s, j = 0; while ((u -= probs[j]) > 0) j++; counts[Math.min(j, k - 1)]++; }
      const cats = [L('Pzt', 'Mon'), L('Salı', 'Tue'), L('Çrş', 'Wed'), L('Prş', 'Thu'), L('Cuma', 'Fri'), L('Cmt', 'Sat')].slice(0, k), alpha = pick(ALPHAS);
      return {
        testId: 'chi-square-gof', data: [{ label: L('Gün', 'Day'), values: cats }, { label: L('Arıza sayısı', 'Breakdowns'), values: counts }],
        story: L(`Bir fabrikada ${n} arızanın iş günlerine dağılımı. Arızalar günlere eşit olasılıkla mı dağılıyor? α = ${fmt(alpha)}.`, `Distribution of ${n} breakdowns in a factory over the working days. Are breakdowns equally likely on every day? α = ${fmt(alpha)}.`),
        input: { categories: cats.map((name, i) => ({ name, observed: counts[i] })), alpha, labels: { variable: L('arıza günü', 'breakdown day') } },
        hint: L('Beklenen frekanslar eşittir: n / k.', 'The expected frequencies are equal: n / k.'),
      };
    },
  },
  binomial: {
    title: L('Binom testi', 'Binomial test'),
    make() {
      const n = rnd(10, 20), p0 = pick([0.2, 0.3, 0.5]);
      const pTrue = p0 + pick([0, 0.15, 0.3]);
      const x = Array.from({ length: n }, () => Math.random() < pTrue).filter(Boolean).length;
      const alpha = pick(ALPHAS);
      return {
        testId: 'binomial', data: [],
        story: L(`Bir ürünün kusurlu oranının %${Math.round(p0 * 100)} olduğu iddia ediliyor. Rastgele seçilen ${n} üründen ${x} tanesi kusurlu çıktı. Gerçek kusurlu oranı iddia edilenden büyük mü? α = ${fmt(alpha)}.`, `The defective rate of a product is claimed to be ${Math.round(p0 * 100)}%. Of ${n} randomly chosen items, ${x} were defective. Is the true defective rate higher than claimed? α = ${fmt(alpha)}.`),
        input: { x, n, p0, alternative: 'greater', alpha, method: 'exact', correct: true, labels: { success: 'kusurlu' } },
        how: L('Binom testi (kesin, binom tablosu).', 'Binomial test (exact, binomial table).'),
        hint: L('Test istatistiği başarı sayısı X\'tir; karar için P(X ≥ x) hesaplanır.', 'The test statistic is the number of successes X; the decision uses P(X ≥ x).'),
      };
    },
  },
  'two-proportions': {
    title: L('İki oran z testi', 'Two-proportion z test'),
    make() {
      const n1 = pick([80, 100, 120, 150]), n2 = pick([80, 100, 120, 150]), p = pick([0.2, 0.3, 0.4]), d = pick([0, 0.08, 0.15]);
      const x1 = Array.from({ length: n1 }, () => Math.random() < p + d).filter(Boolean).length;
      const x2 = Array.from({ length: n2 }, () => Math.random() < p).filter(Boolean).length;
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 'two-proportions', data: [],
        story: L(`Yeni eğitim programına katılan ${n1} çalışandan ${x1}'i, katılmayan ${n2} çalışandan ${x2}'si terfi aldı. Programa katılanların terfi oranı katılmayanlarınkinden ${altText[alt]} mı? α = ${fmt(alpha)}.`, `Of ${n1} employees who joined a new training programme, ${x1} were promoted; of ${n2} who did not, ${x2} were. Is the promotion rate of participants ${altText[alt]} that of non-participants? α = ${fmt(alpha)}.`),
        how: L('İki oran z testi, süreklilik düzeltmesi yok.', 'Two-proportion z test, no continuity correction.'),
        input: { x1, n1, x2, n2, alternative: alt, alpha, correct: false, labels: { g1: L('Katılan', 'Participants'), g2: L('Katılmayan', 'Non-participants'), success: 'terfi' } },
      };
    },
  },
  't-one': {
    title: L('Tek örneklem t testi', 'One-sample t test'),
    make() {
      const n = rnd(8, 12), m0 = pick([50, 100, 250]);
      const x = sample(n, m0 + pick([0, 0.5, 1.5]) * 3, 3, 1);
      const alt: Alternative = pick(['two.sided', 'less', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 't-one', data: [{ label: L('Ağırlık (g)', 'Weight (g)'), values: x }],
        story: L(`Paket ağırlıklarının ortalamasının ${m0} g olması gerekiyor. ${n} paketlik örneklemde ortalama ${m0} g'dan ${altText[alt]} mı? Normal dağılım varsayılıyor; α = ${fmt(alpha)}.`, `The mean package weight should be ${m0} g. In a sample of ${n} packages, is the mean ${altText[alt]} ${m0} g? Normality is assumed; α = ${fmt(alpha)}.`),
        input: { mode: 'one', x, m0, alternative: alt, alpha, method: 't', labels: { variable: L('paket ağırlığı', 'package weight'), unit: 'g' } },
      };
    },
  },
  't-independent': {
    title: L('Bağımsız iki örneklem t', 'Independent two-sample t'),
    make() {
      const n1 = rnd(6, 10), n2 = rnd(6, 10), d = pick([0, 2, 4]);
      const x = sample(n1, 40 + d, 3, 1), y = sample(n2, 40, 3, 1);
      const alt: Alternative = pick(['two.sided', 'greater']), alpha = pick(ALPHAS);
      return {
        testId: 't-independent', data: [{ label: L('Şube A', 'Branch A'), values: x }, { label: L('Şube B', 'Branch B'), values: y }],
        story: L(`İki şubenin günlük satışları (bin TL). A şubesinin ortalaması B'ninkinden ${altText[alt]} mı? Normallik ve eşit varyans varsayılıyor; α = ${fmt(alpha)}.`, `Daily sales (thousand TL) of two branches. Is the mean of branch A ${altText[alt]} that of branch B? Normality and equal variances are assumed; α = ${fmt(alpha)}.`),
        how: L('Birleşik varyanslı (Student) t testi.', 'Pooled-variance (Student) t test.'),
        input: { x, y, alternative: alt, alpha, method: 'student', labels: { x: L('Şube A', 'Branch A'), y: L('Şube B', 'Branch B'), variable: L('günlük satış', 'daily sales') } },
      };
    },
  },
  anova: {
    title: L('Tek yönlü ANOVA', 'One-way ANOVA'),
    make() {
      const n = rnd(4, 6), shifts = pick([[0, 0, 0], [0, 3, 6], [0, 0, 5]]);
      const groups = shifts.map((s, j) => ({ name: [L('Diyet A', 'Diet A'), L('Diyet B', 'Diet B'), L('Diyet C', 'Diet C')][j], values: sample(n, 10 + s, 2.5, 0) }));
      const alpha = pick(ALPHAS);
      return {
        testId: 'anova', data: groups.map((g) => ({ label: g.name, values: g.values })),
        story: L(`Üç diyetle beslenen deneklerin bir aydaki kilo kayıpları (kg). Ortalama kilo kayıpları farklı mı? Varsayımlar sağlanıyor; α = ${fmt(alpha)}.`, `Weight loss (kg) over one month of subjects on three diets. Do the mean weight losses differ? The assumptions hold; α = ${fmt(alpha)}.`),
        input: { groups, alpha, labels: { variable: L('kilo kaybı', 'weight loss') } },
      };
    },
  },
};

export const PRACTICE_IDS = Object.keys(generators);

/** Karışık modda aynı soruya ikisi de uyabilecek testler aynı anda şık olarak verilmez */
export const SAME_FAMILY: string[][] = [['spearman', 'kendall']];
export function compatible(a: string, b: string) {
  return !SAME_FAMILY.some((g) => g.includes(a) && g.includes(b));
}
