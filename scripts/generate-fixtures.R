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

# ---------------- 2. aşama testleri ----------------
ok2 <- TRUE
satir2 <- function(ad, p_r, p_fx) { e <- abs(p_r - p_fx) < 1e-6; if (!e) ok2 <<- FALSE
  cat(sprintf("  %-55s p(R) = %.8f  p(fixture) = %.8f  %s\n", ad, p_r, p_fx, if (e) "✓" else "✗ FARKLI")) }

cat("--- Binom ---\n")
for (f in oku("binomial.json")) { i <- f$input
  p <- if (identical(i$method, "exact")) binom.test(i$x, i$n, i$p0, alternative = i$alternative)$p.value
       else prop.test(i$x, i$n, i$p0, alternative = i$alternative, correct = ya(i$correct, TRUE))$p.value
  satir2(f$name, p, f$expected$p) }

cat("--- Ki-kare uyum ---\n")
for (f in oku("chi-square-gof.json")) { o <- sapply(f$input$categories, function(c) c$observed)
  pr <- if (!is.null(f$input$categories[[1]]$p)) sapply(f$input$categories, function(c) c$p) else rep(1, length(o))
  st <- suppressWarnings(chisq.test(o, p = pr, rescale.p = TRUE))$statistic
  satir2(f$name, pchisq(st, length(o) - 1 - ya(f$input$estimated, 0), lower.tail = FALSE), f$expected$p) }

cat("--- McNemar ---\n")
for (f in oku("mcnemar.json")) { t <- do.call(rbind, lapply(f$input$table, v))
  p <- if (identical(f$input$method, "exact")) binom.test(t[1, 2], t[1, 2] + t[2, 1])$p.value else mcnemar.test(t, correct = ya(f$input$correct, TRUE))$p.value
  satir2(f$name, p, f$expected$p) }

cat("--- Kendall ---\n")
for (f in oku("kendall.json")) { i <- f$input
  satir2(f$name, suppressWarnings(cor.test(v(i$x), v(i$y), method = "kendall", alternative = i$alternative, exact = identical(i$method, "exact")))$p.value, f$expected$p) }

cat("--- Friedman ---\n")
for (f in oku("friedman.json")) satir2(f$name, friedman.test(do.call(rbind, lapply(f$input$data, v)))$p.value, f$expected$p)

cat("--- Kolmogorov-Smirnov ---\n")
for (f in oku("ks-one.json")) { i <- f$input; pr <- v(i$params)
  r <- switch(i$dist, normal = ks.test(v(i$x), "pnorm", pr[1], pr[2], alternative = i$alternative, exact = identical(i$method, "exact")),
              uniform = ks.test(v(i$x), "punif", pr[1], pr[2], alternative = i$alternative, exact = identical(i$method, "exact")),
              exponential = ks.test(v(i$x), "pexp", pr[1], alternative = i$alternative, exact = identical(i$method, "exact")))
  satir2(paste("tek:", f$name), r$p.value, f$expected$p) }
for (f in oku("ks-two.json")) { i <- f$input
  satir2(paste("iki:", f$name), suppressWarnings(ks.test(v(i$x), v(i$y), alternative = i$alternative, exact = identical(i$method, "exact")))$p.value, f$expected$p) }

cat("\n(Medyan, Cochran Q ve diziler testinin R tabanında karşılığı yok; formülle doğrulandı.)\n")
cat(if (ok2) "2. aşama: tüm p-değerleri R ile uyumlu.\n" else "2. aşama: UYUMSUZLUK VAR.\n")

# ---------------- Parametrik testler ----------------
ok3 <- TRUE
satir3 <- function(ad, p_r, p_fx) { e <- abs(p_r - p_fx) < 1e-6; if (!e) ok3 <<- FALSE
  cat(sprintf("  %-55s p(R) = %.8f  p(fixture) = %.8f  %s\n", ad, p_r, p_fx, if (e) "✓" else "✗ FARKLI")) }
cat("--- t / z ---\n")
for (f in oku("t-one.json")) { i <- f$input
  p <- if (identical(i$method, "z")) { z <- (mean(v(i$x)) - i$m0) / (i$sigma / sqrt(length(v(i$x)))); switch(i$alternative, two.sided = 2 * pnorm(-abs(z)), greater = pnorm(z, lower.tail = FALSE), less = pnorm(z)) }
       else if (identical(i$mode, "paired")) t.test(v(i$x), v(i$y), paired = TRUE, alternative = i$alternative)$p.value
       else t.test(v(i$x), mu = i$m0, alternative = i$alternative)$p.value
  satir3(f$name, p, f$expected$p) }
for (f in oku("t-independent.json")) { i <- f$input
  satir3(f$name, t.test(v(i$x), v(i$y), var.equal = identical(i$method, "student"), alternative = i$alternative)$p.value, f$expected$p) }
cat("--- F, ANOVA, Pearson ---\n")
for (f in oku("f-test.json")) satir3(f$name, var.test(v(f$input$x), v(f$input$y), alternative = f$input$alternative)$p.value, f$expected$p)
for (f in oku("anova.json")) { g <- lapply(f$input$groups, function(x) v(x$values))
  df <- data.frame(y = unlist(g), grup = factor(rep(seq_along(g), sapply(g, length))))
  satir3(f$name, summary(aov(y ~ grup, data = df))[[1]][["Pr(>F)"]][1], f$expected$p) }
for (f in oku("pearson.json")) satir3(f$name, cor.test(v(f$input$x), v(f$input$y), alternative = f$input$alternative)$p.value, f$expected$p)
cat("--- Regresyon, Shapiro-Wilk, Levene ---\n")
for (f in oku("regression.json")) { x <- v(f$x); y <- v(f$y)
  satir3("regresyon eğim", summary(lm(y ~ x))$coefficients[2, 4], f$p) }
for (f in oku("two-proportions.json")) { i <- f$input
  satir3("iki oran (Yates)", prop.test(c(i$x1, i$x2), c(i$n1, i$n2), correct = TRUE)$p.value, f$p_cc)
  satir3("iki oran (düzeltmesiz)", prop.test(c(i$x1, i$x2), c(i$n1, i$n2), correct = FALSE)$p.value, f$p_nocc) }
for (f in oku("anova-two.json")) { c3 <- f$cells; a <- length(c3); b <- length(c3[[1]]); r <- length(c3[[1]][[1]])
  deger <- unlist(c3); A <- factor(rep(1:a, each = b * r)); B <- factor(rep(rep(1:b, each = r), times = a))
  tab <- summary(aov(if (r > 1) deger ~ A * B else deger ~ A + B))[[1]]
  satir3("iki yönlü ANOVA A", tab[["Pr(>F)"]][1], f$expected$A$p)
  if (r > 1) satir3("iki yönlü ANOVA A×B", tab[["Pr(>F)"]][3], f$expected$AB$p) }
sw <- oku("shapiro.json")
for (ad in names(sw$sets)) satir3(paste("Shapiro-Wilk", ad), shapiro.test(v(sw$sets[[ad]]))$p.value, sw$out[[ad]][[2]])
for (f in oku("levene.json")) { g <- lapply(f$input$groups, function(x) v(x$values))
  z <- unlist(lapply(g, function(x) abs(x - median(x))))   # car::leveneTest ile aynı (medyan merkezli)
  grup <- factor(rep(seq_along(g), sapply(g, length)))
  satir3(paste("Levene", f$name), summary(aov(z ~ grup))[[1]][["Pr(>F)"]][1], f$expected$p) }
cat(if (ok3) "Parametrik testler: tüm p-değerleri R ile uyumlu.\n" else "Parametrik testler: UYUMSUZLUK VAR.\n")
