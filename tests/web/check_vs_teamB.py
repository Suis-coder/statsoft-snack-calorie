"""
網站精確公式（site/assets/model.js）vs. 組員 B 的 R 模擬結果（results/*.csv）。
AI skill web-sim-crosscheck 的第 6 步（--real）呼叫這支程式。

容差沿用組員 B 的測試（tests/test_results.csv 的 T04、T05）：
  分位數（P05、中位數、P95）相對差 < 2%；兩兩比較機率絕對差 < 0.01。
點估計（無誤差的單點換算）不含隨機性，要求相對差 < 1e-6。

執行：python tests/web/check_vs_teamB.py   （需要 node）
"""
import csv
import json
import subprocess
import sys
from itertools import permutations
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "python"))
import snackdata  # noqa: E402

TOL_Q, TOL_P, TOL_POINT = 0.02, 0.01, 1e-6


def read(p):
    return list(csv.DictReader(open(ROOT / p, encoding="utf-8-sig")))


foods, exs, P = snackdata.load(real=True)
w, cvp = P["ref_weight_kg"], P["person_cv"]
fd = {f["id"]: f for f in foods}
by_src = {f["source_name"]: f for f in foods}
ex = {e["id"]: e for e in exs}
kcal = lambda f: f["serving_g"] * f["kcal_per_100g"] / 100

# 一次呼叫 node，算出所有需要的公式值
q1 = [(f["id"], e["id"]) for f in foods for e in exs]
q2 = [(a["id"], b["id"]) for a, b in permutations(foods, 2)]
js = ("const M=require(%s);const F=%s,E=%s,w=%s,cp=%s;"
      "const k=f=>f.serving_g*f.kcal_per_100g/100;"
      "console.log(JSON.stringify({m:%s.map(([f,e])=>M.minutesRange(k(F[f]),E[e].met,w,F[f].kcal_cv,cp)),"
      "c:%s.map(([a,b])=>M.compare(k(F[a]),k(F[b]),F[a].kcal_cv,F[b].kcal_cv).pAgtB)}));") % (
    json.dumps(str(ROOT / "site/assets/model.js")), json.dumps(fd), json.dumps(ex), w, cvp,
    json.dumps(q1), json.dumps(q2))
out = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)
web_m = dict(zip(q1, out["m"]))
web_c = dict(zip(q2, out["c"]))

fails, n, worst_q, worst_p = [], 0, 0.0, 0.0
for r in read("results/minutes_summary.csv"):
    key = (r["food_id"], r["exercise_id"])
    if key not in web_m:
        fails.append(f"網站沒有 {key}")
        continue
    m = web_m[key]
    n += 1
    if abs(float(r["點估計分鐘"]) / m["point"] - 1) > TOL_POINT:
        fails.append(f"點估計 {key}：R {r['點估計分鐘']} vs 網站 {m['point']:.4f}")
    for col, k in [("P05", "lo"), ("中位數", "median"), ("P95", "hi")]:
        rel = abs(float(r[col]) / m[k] - 1)
        worst_q = max(worst_q, rel)
        if rel > TOL_Q:
            fails.append(f"{col} {key}：R {float(r[col]):.2f} vs 網站 {m[k]:.2f}（相對差 {rel:.2%}）")
if n != len(q1):
    fails.append(f"minutes_summary 只有 {n} 列，網站有 {len(q1)} 組")

m2 = 0
for r in read("results/pairwise_reliability.csv"):
    a, b = by_src.get(r["甲"]), by_src.get(r["乙"])
    if not a or not b:
        fails.append(f"找不到品名 {r['甲']} 或 {r['乙']}")
        continue
    m2 += 1
    for (x, y), pr in [((a, b), float(r["P甲大於乙"])), ((b, a), 1 - float(r["P甲大於乙"]))]:
        d = abs(pr - web_c[(x["id"], y["id"])])
        worst_p = max(worst_p, d)
        if d > TOL_P:
            fails.append(f"比較 {x['name']} > {y['name']}：R {pr:.4f} vs 網站 {web_c[(x['id'], y['id'])]:.4f}")

print(f"分鐘數 {n} 組（最大相對差 {worst_q:.2%}，容差 {TOL_Q:.0%}）；"
      f"兩兩比較 {m2} 組（最大差 {worst_p:.4f}，容差 {TOL_P}）")
for f in fails[:20]:
    print("  ✗", f)
if fails:
    print(f"{len(fails)} 項不符")
    sys.exit(1)
print("全部通過：網站公式與組員 B 的 R 模擬一致")
