library(ggplot2)
library(jsonlite)
library(ragg)

FONT <- switch(Sys.info()[["sysname"]],
               Windows = "Microsoft JhengHei", Darwin = "PingFang TC", "")
theme_set(theme_minimal(base_family = FONT, base_size = 12))
save_fig <- function(file) {
  ggsave(file, width = 8, height = 5, dpi = 200, device = ragg::agg_png)
}

dir.create("results", showWarnings = FALSE)
dir.create("figures", showWarnings = FALSE)



foods <- read.csv("data/processed/foods.csv", fileEncoding = "UTF-8", check.names = FALSE)
ex <- read.csv("data/processed/exercises.csv", fileEncoding = "UTF-8", check.names = FALSE,
               colClasses = c(Compendium代碼 = "character"))
p <- fromJSON("data/processed/params.json")
N  <- p[["模擬次數"]]
KG <- p[["參考體重(kg)"]]
TH <- p[["門檻"]]
K  <- p[["MET換算係數(kcal/kg/h)"]]
ex$有效MET <- if (isTRUE(p[["使用淨消耗(MET-1)"]])) ex$MET - 1 else ex$MET
foods$每份熱量 <- foods$每份克數 / 100 * foods[["每100克熱量(kcal)"]]


rmult <- function(n, cv) {
  s <- sqrt(log(1 + cv^2))
  exp(rnorm(n, mean = -s^2 / 2, sd = s))
}
draw_kcal <- function(i, n = N, cv = foods$熱量CV[i], scale = 1) {
  foods$每份熱量[i] * scale * rmult(n, cv)
}
draw_burn <- function(met, n = N, indiv = p[["個人差異"]], kg = KG) {
  met * K * kg / 60 * rmult(n, indiv)
}





set.seed(p[["亂數種子"]])
rows <- list()
for (i in seq_len(nrow(foods))) {
  kcal <- draw_kcal(i)
  for (j in seq_len(nrow(ex))) {
    mins <- kcal / draw_burn(ex$有效MET[j])
    q <- quantile(mins, c(0.05, 0.5, 0.95))
    rows[[length(rows) + 1]] <- data.frame(
      food_id = foods$food_id[i], 品名 = foods$品名[i],
      exercise_id = ex$exercise_id[j], 運動 = ex$運動名稱[j],
      點估計分鐘 = foods$每份熱量[i] / (ex$有效MET[j] * K * KG / 60),
      P05 = q[1], 中位數 = q[2], P95 = q[3])
  }
}
minutes <- do.call(rbind, rows)
write.csv(minutes, "results/minutes_summary.csv", row.names = FALSE, fileEncoding = "UTF-8")

ggplot(minutes, aes(x = 中位數, y = reorder(品名, 中位數), colour = 運動)) +
  geom_pointrange(aes(xmin = P05, xmax = P95), position = position_dodge(width = 0.6)) +
  labs(x = "需要運動的分鐘數（點 = 中位數，線 = 90% 區間）", y = NULL,
       title = sprintf("一份宵夜要運動多久？（體重 %d kg）", KG))
save_fig("figures/fig1_minutes.png")


prob_equivalent <- function(food_id, plan, n = N) {
  i <- match(food_id, foods$food_id)
  kcal <- draw_kcal(i, n)
  ind <- rmult(n, p[["個人差異"]])
  burned <- 0
  for (eid in names(plan)) {
    met <- ex$有效MET[ex$exercise_id == eid]
    burned <- burned + met * K * KG / 60 * plan[[eid]] * ind
  }
  mean(burned >= kcal)
}
example_plan <- list(jog = 60, walk_brisk = 30)
cat("範例：", foods$品名[1], "用 慢跑60分+快走30分 抵銷的機率 =",
    round(prob_equivalent(foods$food_id[1], example_plan), 3), "\n")



pair_prob <- function(i, j, cv_i = foods$熱量CV[i], cv_j = foods$熱量CV[j], n = N) {
  mean(draw_kcal(i, n, cv_i) > draw_kcal(j, n, cv_j))
}
pairs <- t(combn(nrow(foods), 2))
pw <- data.frame(
  甲 = foods$品名[pairs[, 1]], 乙 = foods$品名[pairs[, 2]],
  甲每份熱量 = foods$每份熱量[pairs[, 1]], 乙每份熱量 = foods$每份熱量[pairs[, 2]],
  P甲大於乙 = apply(pairs, 1, function(r) pair_prob(r[1], r[2])))
pw$較確定的方向機率 <- pmax(pw$P甲大於乙, 1 - pw$P甲大於乙)
pw$可靠 <- pw$較確定的方向機率 >= TH
write.csv(pw, "results/pairwise_reliability.csv", row.names = FALSE, fileEncoding = "UTF-8")




cv_grid <- seq(0, 0.40, by = 0.02)
scan_list <- list()
for (k in seq_len(nrow(pairs))) {
  i <- pairs[k, 1]
  j <- pairs[k, 2]
  pr <- sapply(cv_grid, function(cv) {
    x <- pair_prob(i, j, cv, cv, n = 20000)
    max(x, 1 - x)
  })
  scan_list[[k]] <- data.frame(比較 = paste(foods$品名[i], "vs", foods$品名[j]),
                               CV = cv_grid, 方向機率 = pr)
}
scan <- do.call(rbind, scan_list)

crit <- do.call(rbind, lapply(split(scan, scan$比較), function(d) {
  below <- d$CV[d$方向機率 < TH]
  data.frame(比較 = d$比較[1], 臨界CV = if (length(below) > 0) min(below) else NA)
}))
write.csv(scan, "results/critical_scan.csv", row.names = FALSE, fileEncoding = "UTF-8")
write.csv(crit, "results/critical_cv.csv", row.names = FALSE, fileEncoding = "UTF-8")

ggplot(scan, aes(CV, 方向機率, group = 比較)) +
  geom_line(alpha = 0.4) +
  geom_hline(yintercept = TH, linetype = "dashed", colour = "red") +
  geom_vline(xintercept = mean(foods$熱量CV), linetype = "dotted", colour = "blue") +
  scale_x_continuous(labels = scales::percent) +
  labs(x = "熱量誤差 CV", y = "比較方向正確的機率",
       title = "誤差多大時，兩種宵夜的比較就不可靠？",
       subtitle = "紅虛線 = 門檻；藍點線 = 食藥署資料推算的平均 CV")
save_fig("figures/fig2_critical_scan.png")




# 敏感度：個人差異 10%、15%、19%、25% 時，慢跑分鐘數的 90% 區間有多寬
set.seed(p[["亂數種子"]] + 1)
jog <- which(ex$exercise_id == "jog")
sens_list <- list()
for (ind in c(0.10, 0.15, 0.19, 0.25)) {
  for (i in seq_len(nrow(foods))) {
    mins <- draw_kcal(i) / draw_burn(ex$有效MET[jog], indiv = ind)
    q <- quantile(mins, c(0.05, 0.95))
    sens_list[[length(sens_list) + 1]] <- data.frame(
      個人差異 = ind, 品名 = foods$品名[i], 區間寬度 = q[2] - q[1])
  }
}
sens <- do.call(rbind, sens_list)
write.csv(sens, "results/sensitivity.csv", row.names = FALSE, fileEncoding = "UTF-8")
ggplot(sens, aes(個人差異, 區間寬度, colour = 品名)) + geom_line() + geom_point() +
  scale_x_continuous(labels = scales::percent) +
  labs(x = "個人差異（代謝率 CV）", y = "慢跑分鐘數 90% 區間寬度", title = "個人差異的敏感度")
save_fig("figures/fig3_sensitivity.png")




# 測試情境：小份（×0.75）、中份（×1）、大份（×1.25）
set.seed(p[["亂數種子"]] + 2)
scen_list <- list()
for (s in c(0.75, 1, 1.25)) {
  for (i in seq_len(nrow(foods))) {
    mins <- draw_kcal(i, scale = s) / draw_burn(ex$有效MET[jog])
    scen_list[[length(scen_list) + 1]] <- data.frame(
      份量倍數 = s, 品名 = foods$品名[i], 慢跑中位數 = median(mins))
  }
}
scen <- do.call(rbind, scen_list)
write.csv(scen, "results/serving_scenarios.csv", row.names = FALSE, fileEncoding = "UTF-8")

# 記錄 R 與套件版本（README 要用）
writeLines(capture.output(sessionInfo()), "results/sessionInfo_R.txt")
cat("完成。結果在 results/，圖在 figures/\n")
