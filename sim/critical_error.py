"""
宵夜熱量比較的臨界誤差模擬（Python 版）

問題：熱量誤差要多大，「A 比 B 熱量高（需要更多運動）」這個結論才會不可靠？

誤差模型（可在報告中說明並改動）：
  實際熱量 = 標示熱量 × exp(sigma × Z)，Z ~ N(0, 1)，A、B 各自獨立
  - 用乘法、對數常態：熱量不會變成負數；中位數等於標示值
  - sigma 約等於「相對誤差」，例如 sigma = 0.2 約為 ±20%
  個人代謝倍率 m：同一個人吃 A 或 B 都用同一個 m

注意：下列食物熱量是「假設的示範數字」，請換成你們的實際資料。
"""
import numpy as np
from scipy.stats import norm

SEED = 20261128
N_SIM = 5000          # 每個誤差設定的模擬次數
THRESHOLD = 0.90      # 「可靠」的門檻：A > B 的機率至少 90%
SIGMAS = np.round(np.arange(0.00, 0.401, 0.01), 2)

# 示範數字（假設），單位：大卡/份
foods = {
    "炸雞排": 600,
    "滷味": 350,
    "炸雞塊": 420,
    "薯條": 400,
}
pairs = [("炸雞排", "滷味"), ("炸雞塊", "薯條")]

MET_JOG = 7.0      # 慢跑的 MET（示範值，請引用 Compendium）
WEIGHT = 60.0      # 參考體重 kg（不收集任何人的真實體重）
PERSON_SD = 0.15   # 個人代謝倍率的對數標準差（假設，需引用文獻）


def minutes(kcal, person_mult):
    """kcal = MET × 體重 × 小時 × 個人倍率 → 反推分鐘數"""
    return kcal / (MET_JOG * WEIGHT * person_mult) * 60


def prob_a_gt_b(la, lb, sigma, n, rng):
    """模擬 P(A 需要的運動時間 > B)"""
    za, zb = rng.standard_normal(n), rng.standard_normal(n)
    kcal_a = la * np.exp(sigma * za)
    kcal_b = lb * np.exp(sigma * zb)
    m = np.exp(PERSON_SD * rng.standard_normal(n))  # 同一人，A、B 共用
    return np.mean(minutes(kcal_a, m) > minutes(kcal_b, m))


def prob_exact(la, lb, sigma):
    """理論值：ln(A/B) ~ N(ln(la/lb), 2 sigma^2)，個人倍率完全抵消"""
    if sigma == 0:
        return 1.0 if la > lb else 0.0
    return norm.cdf(np.log(la / lb) / (sigma * np.sqrt(2)))


def sigma_critical_exact(la, lb, threshold=THRESHOLD):
    """解 prob_exact = threshold 的 sigma"""
    return np.log(la / lb) / (np.sqrt(2) * norm.ppf(threshold))


def main():
    rng = np.random.default_rng(SEED)
    print(f"seed={SEED}, 每個設定 {N_SIM} 次, 門檻 {THRESHOLD:.0%}\n")

    for a, b in pairs:
        la, lb = foods[a], foods[b]
        crit_sim = None
        for s in SIGMAS:
            p = prob_a_gt_b(la, lb, s, N_SIM, rng)
            if crit_sim is None and p < THRESHOLD:
                crit_sim = s
        crit_exact = sigma_critical_exact(la, lb)
        print(f"{a}({la}) vs {b}({lb})")
        print(f"  模擬：誤差到 {crit_sim:.2f} 時，P(A>B) 掉到 {THRESHOLD:.0%} 以下")
        print(f"  理論臨界值：{crit_exact:.3f}")
        # 抽查一個點：模擬 vs 理論
        p_sim = prob_a_gt_b(la, lb, 0.20, 100_000, rng)
        print(f"  sigma=0.20 時 P(A>B)：模擬 {p_sim:.4f}，理論 {prob_exact(la, lb, 0.20):.4f}\n")

    # 絕對分鐘數的區間（這裡個人倍率不會抵消）
    s = 0.20
    n = 100_000
    kcal = foods["炸雞排"] * np.exp(s * rng.standard_normal(n))
    m = np.exp(PERSON_SD * rng.standard_normal(n))
    t = minutes(kcal, m)
    lo, med, hi = np.percentile(t, [5, 50, 95])
    print(f"炸雞排、熱量誤差 {s:.0%}：慢跑 {med:.0f} 分鐘（90% 區間 {lo:.0f}–{hi:.0f}）")
    print(f"  單點換算（無誤差）：{minutes(foods['炸雞排'], 1):.0f} 分鐘")


if __name__ == "__main__":
    main()
