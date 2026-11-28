# 宵夜熱量比較的臨界誤差模擬（R 版，獨立實作，用來和 Python 版交叉驗證）
# 兩種語言的亂數序列不同，比對的是「結果是否在模擬誤差內一致」，不是逐筆相同。
# 下列食物熱量是「假設的示範數字」，請換成你們的實際資料。

set.seed(20261128)
N_SIM     <- 5000
THRESHOLD <- 0.90
SIGMAS    <- seq(0, 0.40, by = 0.01)

foods <- c("炸雞排" = 600, "滷味" = 350, "炸雞塊" = 420, "薯條" = 400)
pairs <- list(c("炸雞排", "滷味"), c("炸雞塊", "薯條"))

MET_JOG   <- 7.0
WEIGHT    <- 60.0
PERSON_SD <- 0.15

minutes <- function(kcal, m) kcal / (MET_JOG * WEIGHT * m) * 60

prob_a_gt_b <- function(la, lb, sigma, n) {
  kcal_a <- la * exp(sigma * rnorm(n))
  kcal_b <- lb * exp(sigma * rnorm(n))
  m      <- exp(PERSON_SD * rnorm(n))      # 同一人，A、B 共用
  mean(minutes(kcal_a, m) > minutes(kcal_b, m))
}

prob_exact <- function(la, lb, sigma) {
  if (sigma == 0) return(as.numeric(la > lb))
  pnorm(log(la / lb) / (sigma * sqrt(2)))
}

sigma_critical_exact <- function(la, lb, threshold = THRESHOLD) {
  log(la / lb) / (sqrt(2) * qnorm(threshold))
}

cat(sprintf("每個設定 %d 次, 門檻 %.0f%%\n\n", N_SIM, THRESHOLD * 100))

for (pr in pairs) {
  a <- pr[1]; b <- pr[2]
  la <- foods[[a]]; lb <- foods[[b]]
  p <- sapply(SIGMAS, function(s) prob_a_gt_b(la, lb, s, N_SIM))
  crit_sim <- SIGMAS[which(p < THRESHOLD)[1]]
  cat(sprintf("%s(%d) vs %s(%d)\n", a, la, b, lb))
  cat(sprintf("  模擬：誤差到 %.2f 時，P(A>B) 掉到 %.0f%% 以下\n", crit_sim, THRESHOLD * 100))
  cat(sprintf("  理論臨界值：%.3f\n", sigma_critical_exact(la, lb)))
  cat(sprintf("  sigma=0.20 時 P(A>B)：模擬 %.4f，理論 %.4f\n\n",
              prob_a_gt_b(la, lb, 0.20, 1e5), prob_exact(la, lb, 0.20)))
}

s <- 0.20; n <- 1e5
t <- minutes(foods[["炸雞排"]] * exp(s * rnorm(n)), exp(PERSON_SD * rnorm(n)))
q <- quantile(t, c(0.05, 0.5, 0.95))
cat(sprintf("炸雞排、熱量誤差 %.0f%%：慢跑 %.0f 分鐘（90%% 區間 %.0f–%.0f）\n",
            s * 100, q[2], q[1], q[3]))
cat(sprintf("  單點換算（無誤差）：%.0f 分鐘\n", minutes(foods[["炸雞排"]], 1)))
