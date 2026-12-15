"""
技能「網頁數值與模擬結果核對」的執行腳本（見同資料夾 SKILL.md）。

用法：
  python skills/web-sim-crosscheck/run_check.py           # 示範資料
  python skills/web-sim-crosscheck/run_check.py --real    # 真實資料
結束碼：0 全部通過；1 有失敗；2 在前置檢查或 data.js 一致性停止
"""
import datetime
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REAL = "--real" in sys.argv
PY = sys.executable
rows = []  # (步驟, 結果, 說明)


def run(cmd, timeout=900):
    p = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=timeout)
    out = (p.stdout + p.stderr).strip().splitlines()
    out = [l for l in out if not l.startswith(("[agent-proxy]", "- accounts.google", "- android.clients",
                                                "If a host", "Allowed domains", "Use the Read"))]
    return p.returncode, out


def load_datajs(path):
    txt = Path(path).read_text(encoding="utf-8")
    body = txt[txt.index("=") + 1:].strip().rstrip(";")
    d = json.loads(body)
    d["meta"].pop("generated_at", None)
    d["meta"].pop("source_commit", None)
    return d


def diff(a, b, path=""):
    out = []
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            out += diff(a.get(k), b.get(k), f"{path}.{k}" if path else k)
    elif isinstance(a, list) and isinstance(b, list) and len(a) == len(b):
        for i, (x, y) in enumerate(zip(a, b)):
            label = x.get("id", i) if isinstance(x, dict) else i
            out += diff(x, y, f"{path}[{label}]")
    elif a != b:
        out.append(f"{path}：網頁 {a!r} ≠ CSV {b!r}")
    return out


def finish(code):
    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    mode = "真實資料" if REAL else "示範資料"
    lines = [f"# 核對報告（{mode}，{stamp}）", "", "| 步驟 | 結果 | 說明 |", "|---|---|---|"]
    lines += [f"| {s} | {r} | {d} |" for s, r, d in rows]
    fails = sum(1 for _, r, _ in rows if r == "失敗")
    skipped = sum(1 for _, r, _ in rows if r == "未執行")
    ok_text = "全部通過" if not skipped else f"已執行的項目都通過，但有 {skipped} 項未執行（不代表通過）"
    summary = {0: ok_text, 1: f"有 {fails} 項失敗", 2: f"已停止於「{rows[-1][0]}」"}[code]
    lines += ["", f"**總結：{summary}**"]
    rep = ROOT / "skills/web-sim-crosscheck/reports"
    rep.mkdir(exist_ok=True)
    (rep / f"報告_{stamp}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    print(f"\n報告已存到 skills/web-sim-crosscheck/reports/報告_{stamp}.md")
    sys.exit(code)


# 步驟 1：前置檢查
sys.path.insert(0, str(ROOT / "python"))
import snackdata  # noqa: E402  （資料路徑只在 snackdata.py 定義一次）
inputs = list(snackdata.paths(REAL))
missing = [str(p.relative_to(ROOT)) for p in inputs + [ROOT / "site/assets/data.js", ROOT / "site/assets/model.js"] if not p.exists()]
if not shutil.which("node"):
    missing.append("node（Node.js）")
try:
    import playwright  # noqa: F401
except ImportError:
    missing.append("playwright（pip install playwright）")
if missing:
    rows.append(("1 前置檢查", "停止", "缺少：" + "、".join(missing)))
    finish(2)
rows.append(("1 前置檢查", "通過", "輸入檔、node、playwright 皆存在"))

# 步驟 2：data.js 是否由目前的 CSV 產生
with tempfile.TemporaryDirectory() as td:
    tmp = Path(td) / "data.js"
    code, out = run([PY, "python/06_make_datajs.py", "--out", str(tmp)] + ([] if REAL else ["--demo"]))
    if code != 0:
        rows.append(("2 data.js 一致性", "停止", "無法從 CSV 產生 data.js：" + " ".join(out[-2:])))
        finish(2)
    d = diff(load_datajs(ROOT / "site/assets/data.js"), load_datajs(tmp))
if d:
    rows.append(("2 data.js 一致性", "停止",
                 f"網頁的 data.js 不是由目前的 CSV 產生，共 {len(d)} 處不同：" + "；".join(d[:5]) +
                 ("…" if len(d) > 5 else "") + "。請重新執行 python/06_make_datajs.py 後再核對"))
    finish(2)
rows.append(("2 data.js 一致性", "通過", "網頁資料與目前的 CSV 完全一致"))

# 步驟 3–5
for name, cmd in [
    ("3 計算模組單元測試", ["node", "tests/web/test_model.js"]),
    ("4 公式 vs. 模擬", [PY, "tests/web/check_vs_simulation.py"]),
    ("5 畫面數字 vs. Python", [PY, "tests/web/test_numbers_vs_python.py"] + (["--real"] if REAL else [])),
]:
    code, out = run(cmd)
    last = out[-1] if out else "（沒有輸出）"
    rows.append((name, "通過" if code == 0 else "失敗", last if code == 0 else " / ".join(out[-4:])))

# 步驟 6：與組員 B 的 R 模擬結果比對（v1.8 起統一「標示熱量為平均數」後才能比）
if REAL:
    need = [ROOT / "results/minutes_summary.csv", ROOT / "results/pairwise_reliability.csv"]
    if not all(p.exists() for p in need):
        rows.append(("6 與組員 B 結果比對", "未執行", "results/minutes_summary.csv 或 pairwise_reliability.csv 不存在"))
    else:
        code, out = run([PY, "tests/web/check_vs_teamB.py"])
        rows.append(("6 與組員 B 結果比對", "通過" if code == 0 else "失敗",
                     " ".join(out[:1]) if code == 0 else " / ".join(out[-4:])))
else:
    rows.append(("6 與組員 B 結果比對", "不適用", "示範資料模式"))

finish(1 if any(r == "失敗" for _, r, _ in rows) else 0)
