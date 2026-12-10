# H₀ Lab: R referans değerlerini üretir ve fixtures/ altındaki JSON ile karşılaştırır.
# Kullanım (repo kök klasöründe):  Rscript scripts/generate-fixtures.R
# Gerekli paket: install.packages("jsonlite")

library(jsonlite)

fx <- fromJSON("fixtures/wilcoxon-signed-rank.json", simplifyVector = FALSE)

ok <- TRUE
for (f in fx) {
  inp <- f$input
  x <- unlist(inp$x)
  alt <- if (is.null(inp$alternative)) "two.sided" else inp$alternative
  exact <- identical(inp$method, "exact")
  correct <- if (is.null(inp$correct)) TRUE else inp$correct
  d <- if (identical(inp$mode, "paired")) x - unlist(inp$y) else x - (if (is.null(inp$m0)) 0 else inp$m0)
  d <- d[d != 0]                                  # kitaptaki gibi sıfır farkları at
  r <- suppressWarnings(wilcox.test(d, mu = 0, alternative = alt, exact = exact, correct = correct))
  beklenen <- f$expected$p
  esit <- abs(r$p.value - beklenen) < 1e-6
  if (!esit) ok <- FALSE
  cat(sprintf("%-70s V = %6.1f  p(R) = %.8f  p(fixture) = %.8f  %s\n",
              f$name, r$statistic, r$p.value, beklenen, if (esit) "✓" else "✗ FARKLI"))
}

# Kritik değer tablosu kontrolü (qsignrank: P(V ≤ q) ≥ p olan en küçük q; tablo kuralı = q − 1)
for (n in c(5, 6, 10, 15, 20, 25)) {
  crit <- function(a) { t <- 0:(n*(n+1)/2); k <- t[psignrank(t, n) <= a]; if (length(k)) max(k) else NA }
  cat(sprintf("n = %2d  çift yönlü α=0,05: %s   tek yönlü α=0,05: %s\n", n, crit(0.025), crit(0.05)))
}

if (ok) cat("\nTüm p-değerleri uyumlu.\n") else cat("\nUYUMSUZLUK VAR.\n")

# ---------------- İşaret testi ----------------
cat("\n--- İşaret testi ---\n")
fx <- fromJSON("fixtures/sign.json", simplifyVector = FALSE)
ok2 <- TRUE
for (f in fx) {
  inp <- f$input
  x <- unlist(inp$x)
  alt <- if (is.null(inp$alternative)) "two.sided" else inp$alternative
  correct <- if (is.null(inp$correct)) TRUE else inp$correct
  d <- if (identical(inp$mode, "paired")) x - unlist(inp$y) else x - (if (is.null(inp$m0)) 0 else inp$m0)
  sp <- sum(d > 0); n <- sum(d != 0)
  p <- if (identical(inp$method, "exact")) binom.test(sp, n, 0.5, alternative = alt)$p.value
       else prop.test(sp, n, 0.5, alternative = alt, correct = correct)$p.value
  esit <- abs(p - f$expected$p) < 1e-6 && sp == f$expected$Splus
  if (!esit) ok2 <- FALSE
  cat(sprintf("%-50s S+ = %3d  p(R) = %.8f  p(fixture) = %.8f  %s\n", f$name, sp, p, f$expected$p, if (esit) "✓" else "✗ FARKLI"))
}
if (ok2) cat("İşaret testi: tüm p-değerleri uyumlu.\n") else cat("İşaret testi: UYUMSUZLUK VAR.\n")
