# H₀ Lab: fixtures/ altındaki referans değerleri R ile doğrular.
# Kullanım (repo kök klasöründe):  Rscript scripts/generate-fixtures.R
# Gerekli paket: install.packages("jsonlite")

library(jsonlite)
oku <- function(f) fromJSON(file.path("fixtures", f), simplifyVector = FALSE)
v <- function(x) unlist(x)
ok_all <- TRUE
satir <- function(ad, p_r, p_fx) {
  esit <- abs(p_r - p_fx) < 1e-6
  if (!esit) ok_all <<- FALSE
  cat(sprintf("  %-55s p(R) = %.8f  p(fixture) = %.8f  %s\n", ad, p_r, p_fx, if (esit) "✓" else "✗ FARKLI"))
}
ya <- function(x, d) if (is.null(x)) d else x

cat("--- Wilcoxon işaret sıralaması ---\n")
for (f in oku("wilcoxon-signed-rank.json")) {
  i <- f$input; x <- v(i$x)
  d <- if (identical(i$mode, "paired")) x - v(i$y) else x - ya(i$m0, 0)
  d <- d[d != 0]
  r <- suppressWarnings(wilcox.test(d, mu = 0, alternative = ya(i$alternative, "two.sided"),
                                    exact = identical(i$method, "exact"), correct = ya(i$correct, TRUE)))
  satir(f$name, r$p.value, f$expected$p)
}

cat("--- İşaret testi ---\n")
for (f in oku("sign.json")) {
  i <- f$input; x <- v(i$x)
  d <- if (identical(i$mode, "paired")) x - v(i$y) else x - ya(i$m0, 0)
  sp <- sum(d > 0); n <- sum(d != 0); alt <- ya(i$alternative, "two.sided")
  p <- if (identical(i$method, "exact")) binom.test(sp, n, 0.5, alternative = alt)$p.value
       else prop.test(sp, n, 0.5, alternative = alt, correct = ya(i$correct, TRUE))$p.value
  satir(f$name, p, f$expected$p)
}

cat("--- Mann-Whitney U ---\n")
for (f in oku("mann-whitney.json")) {
  i <- f$input
  r <- suppressWarnings(wilcox.test(v(i$x), v(i$y), alternative = i$alternative,
                                    exact = identical(i$method, "exact"), correct = ya(i$correct, TRUE)))
  satir(f$name, r$p.value, f$expected$p)
}

cat("--- Ki-kare bağımsızlık ---\n")
for (f in oku("chi-square-independence.json")) {
  t <- do.call(rbind, lapply(f$input$table, v))
  r <- suppressWarnings(chisq.test(t, correct = ya(f$input$correct, TRUE)))
  satir(f$name, r$p.value, f$expected$p)
}

cat("--- Fisher kesin testi ---\n")
for (f in oku("fisher.json")) {
  t <- do.call(rbind, lapply(f$input$table, v))
  satir(f$name, fisher.test(t, alternative = f$input$alternative)$p.value, f$expected$p)
}

cat("--- Kruskal-Wallis ---\n")
for (f in oku("kruskal-wallis.json")) {
  g <- lapply(f$input$groups, function(x) v(x$values))
  satir(f$name, kruskal.test(g)$p.value, f$expected$p)
}

cat("--- Spearman ---\n")
for (f in oku("spearman.json")) {
  i <- f$input
  ex <- identical(i$method, "exact")
  r <- suppressWarnings(cor.test(v(i$x), v(i$y), method = "spearman", alternative = i$alternative, exact = ex))
  satir(f$name, r$p.value, f$expected$p)
}

cat(if (ok_all) "\nTüm p-değerleri R ile uyumlu.\n" else "\nUYUMSUZLUK VAR: yukarıdaki ✗ satırlarına bakın.\n")
