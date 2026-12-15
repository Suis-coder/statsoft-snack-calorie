# 04_check_python.py  獨立檢核與測試（Python）
# 先跑完 03_simulate.R 再執行
import json
from pathlib import Path

import numpy as np
import pandas as pd

foods = pd.read_csv("data/processed/foods.csv", encoding="utf-8")
ex = pd.read_csv("data/processed/exercises.csv", encoding="utf-8", dtype={"Compendium代碼": str})
with open("data/processed/params.json", encoding="utf-8") as f:
    p = json.load(f)
r_min = pd.read_csv("results/minutes_summary.csv", encoding="utf-8")
r_pw = pd.read_csv("results/pairwise_reliability.csv", encoding="utf-8")

KG = p["參考體重(kg)"]
K = p["MET換算係數(kcal/kg/h)"]
N = p["模擬次數"]
if p["使用淨消耗(MET-1)"]:
    ex["有效MET"] = ex["MET"] - 1
else:
    ex["有效MET"] = ex["MET"]
foods["每份熱量"] = foods["每份克數"] / 100 * foods["每100克熱量(kcal)"]
rng = np.random.default_rng(p["亂數種子"])

def rmult(n, cv):
    s = np.sqrt(np.log(1 + cv**2))
    return np.exp(rng.normal(-s**2 / 2, s, n))

results = []
def record(tid, what, expected, actual, ok):
    results.append({"測試編號": tid, "內容": what, "預期": expected,
                    "實際": actual, "判定": "通過" if ok else "失敗"})







# T01 資料：沒有缺值、克數 > 0、CV 在 0–1、food_id 不重複
ok = (foods[["每份克數", "每100克熱量(kcal)", "熱量CV"]].notna().all().all()
      and (foods["每份克數"] > 0).all()
      and foods["熱量CV"].between(0, 1).all()
      and foods["food_id"].is_unique)
record("T01", "foods.csv 欄位完整、數值範圍合理、food_id 不重複", "全部成立", str(ok), ok)

# T02 資料：每 100 克熱量在合理範圍 20–700 kcal
lo, hi = foods["每100克熱量(kcal)"].min(), foods["每100克熱量(kcal)"].max()
ok = foods["每100克熱量(kcal)"].between(20, 700).all()
record("T02", "每100克熱量在 20–700 kcal（珍奶、滷蛋白本來就低）", "全部在範圍內", f"{lo}–{hi}", ok)

# T03 已知答案：沒有誤差時，分鐘數 = 熱量 × 60 ÷ (MET × 係數 × 體重)
m = r_min.merge(foods[["food_id", "每份熱量"]], on="food_id")
m = m.merge(ex[["exercise_id", "有效MET"]], on="exercise_id")
hand = m["每份熱量"] * 60 / (m["有效MET"] * K * KG)
diff = float(np.max(np.abs(hand - m["點估計分鐘"])))
record("T03", "無誤差時的分鐘數（手算公式 vs R）", "差距 < 0.001 分", f"{diff:.6f}", diff < 1e-3)






# T04 Python 重新模擬的分位數，跟 R 相差 < 2%
worst = 0.0
for _, r in r_min.iterrows():
    f = foods[foods["food_id"] == r["food_id"]].iloc[0]
    e = ex[ex["exercise_id"] == r["exercise_id"]].iloc[0]
    kcal = f["每份熱量"] * rmult(N, f["熱量CV"])
    burn = e["有效MET"] * K * KG / 60 * rmult(N, p["個人差異"])
    q = np.quantile(kcal / burn, [0.05, 0.5, 0.95])
    r_q = r[["P05", "中位數", "P95"]].to_numpy(float)
    worst = max(worst, float(np.max(np.abs(q - r_q) / r_q)))
record("T04", "Python 與 R 的分位數（P05、中位數、P95）", "相對差 < 2%", f"最大 {worst:.2%}", worst < 0.02)

# T05 兩兩比較機率，Python 與 R 相差 < 0.01
by_name = foods.set_index("品名")
diffs = []
for _, r in r_pw.iterrows():
    a = by_name.loc[r["甲"]]
    b = by_name.loc[r["乙"]]
    x = np.mean(a["每份熱量"] * rmult(N, a["熱量CV"]) > b["每份熱量"] * rmult(N, b["熱量CV"]))
    diffs.append(abs(x - r["P甲大於乙"]))
record("T05", "兩兩比較機率（Python vs R）", "絕對差 < 0.01", f"最大 {max(diffs):.4f}", max(diffs) < 0.01)





# T06 邊界：CV = 0 時，熱量比較高的那一個「一定」比較大
i = foods["每份熱量"].idxmax()
j = foods["每份熱量"].idxmin()
x = np.mean(foods.loc[i, "每份熱量"] * rmult(1000, 0) > foods.loc[j, "每份熱量"] * rmult(1000, 0))
record("T06", "邊界：CV=0 時比較機率", "1.0", f"{x}", x == 1.0)

# T07 統計：模擬次數夠不夠（機率的最大標準誤 0.5/√N < 0.005）
se = 0.5 / np.sqrt(N)
record("T07", "模擬次數足夠：機率的最大標準誤", "< 0.005", f"{se:.5f}", se < 0.005)

out = pd.DataFrame(results)
Path("tests").mkdir(exist_ok=True)
out.to_csv("tests/test_results.csv", index=False, encoding="utf-8")
print(out.to_string(index=False))
