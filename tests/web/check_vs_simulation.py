"""
用 Python 蒙地卡羅模擬，獨立驗證網站 model.js 的精確公式（規格書 W02–W04 的前置檢查）。
真實資料交接後，W02–W04 另以組員 B 的 results/*.csv 比對。

執行：python tests/web/check_vs_simulation.py   （需要 node）
"""
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
rng = np.random.default_rng(20261128)
N = 400_000
cv2s = lambda cv: np.sqrt(np.log(1 + cv ** 2))


def factor(cv):
    """平均為 1 的對數常態誤差因子（v1.8：標示熱量與個人消耗率都當平均數）"""
    s = cv2s(cv)
    return np.exp(s * rng.standard_normal(N) - s ** 2 / 2)



def js(expr):
    code = f"const M=require({json.dumps(str(ROOT / 'site/assets/model.js'))});console.log(JSON.stringify({expr}));"
    return json.loads(subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout)


worst = 0.0
cvp = 0.19
# ① 分鐘數範圍
for L, met, w, cvf in [(600, 7.0, 60, 0.15), (150, 4.3, 50, 0.25), (400, 5.5, 80, 0.10)]:
    r = js(f"M.minutesRange({L},{met},{w},{cvf},{cvp})")
    t = L * factor(cvf) / (met * w * factor(cvp)) * 60
    lo, med, hi = np.percentile(t, [5, 50, 95])
    rel = max(abs(lo / r["lo"] - 1), abs(med / r["median"] - 1), abs(hi / r["hi"] - 1))
    worst = max(worst, rel)
    print(f"① L={L} MET={met}: 公式 {r['lo']:.1f}/{r['median']:.1f}/{r['hi']:.1f}  模擬 {lo:.1f}/{med:.1f}/{hi:.1f}  相對差 {rel:.2%}")

# ② 運動組合機率
for L, cvf, items in [(600, 0.15, [(4.3, 30), (7.0, 15)]), (300, 0.2, [(5.5, 60)]), (450, 0.12, [(6.8, 20), (4.3, 20)])]:
    w = 60
    arg = json.dumps([{"met": m, "minutes": t} for m, t in items])
    r = js(f"M.comboProbability({L},{cvf},{cvp},{w},{arg},7)")
    b0 = w * sum(m * t / 60 for m, t in items)
    burn = b0 * factor(cvp)
    k = L * factor(cvf)
    p = (burn >= k).mean()
    worst_pp = abs(p - r["p"])
    print(f"② L={L}: 公式 {r['p']:.4f}  模擬 {p:.4f}  差 {worst_pp * 100:.2f} 個百分點")
    assert worst_pp < 0.01

# ③ 比較機率（各自 CV）
for LA, LB, ca, cb in [(600, 350, 0.15, 0.25), (420, 400, 0.18, 0.17), (330, 290, 0.2, 0.22)]:
    r = js(f"M.compare({LA},{LB},{ca},{cb})")
    a = LA * factor(ca)
    b = LB * factor(cb)
    p = (a > b).mean()
    print(f"③ {LA} vs {LB}: 公式 {r['pAgtB']:.4f}  模擬 {p:.4f}  差 {abs(p - r['pAgtB']) * 100:.2f} 個百分點")
    assert abs(p - r["pAgtB"]) < 0.01

f = factor(0.3)
print(f"誤差因子平均（應≈1）：{f.mean():.4f}")
assert abs(f.mean() - 1) < 0.005
assert worst < 0.01, worst
print("\n全部通過：公式與模擬一致（① 相對差 < 1%，②③ 差 < 1 個百分點）")
