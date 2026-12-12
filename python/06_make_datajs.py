"""
產生網站用的 site/assets/data.js（規格書 5.1、5.2）。

網頁直接以 file:// 開啟時，瀏覽器不允許讀取本機 JSON／CSV，
因此把資料寫成 JavaScript 檔，以 <script src> 載入。
請勿手動修改 data.js；修改一律從 CSV 重新產生。

用法：
  示範資料： python python/06_make_datajs.py --demo
  真實資料： python python/06_make_datajs.py
"""
import argparse
import csv
import datetime
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PORTION = {"small": 0.75, "medium": 1.00, "large": 1.25}  # 規格書 12-1


def read_csv(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def to_float(value, field, row_id):
    try:
        return float(value)
    except (TypeError, ValueError):
        raise SystemExit(f"錯誤：{row_id} 的「{field}」不是數字：{value!r}")


def git_commit():
    try:
        out = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=ROOT,
                             capture_output=True, text=True, check=True)
        return out.stdout.strip()
    except Exception:
        return "unknown"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--demo", action="store_true", help="使用 data/demo/ 的示範資料")
    ap.add_argument("--out", default=str(ROOT / "site/assets/data.js"))
    args = ap.parse_args()

    if args.demo:
        foods_p = ROOT / "data/demo/foods_demo.csv"
        ex_p = ROOT / "data/demo/exercises_demo.csv"
        par_p = ROOT / "data/demo/params_demo.json"
    else:
        foods_p = ROOT / "data/processed/foods.csv"
        ex_p = ROOT / "data/reference/exercises.csv"
        par_p = ROOT / "data/reference/params.json"

    foods = []
    for r in read_csv(foods_p):
        fid = r["food_id"].strip()
        cv = to_float(r["熱量CV"], "熱量CV", fid)
        if not (0 < cv < 1):
            raise SystemExit(f"錯誤：{fid} 的熱量CV={cv} 不在 0 到 1 之間")
        foods.append({
            "id": fid,
            "name": r["品名"].strip(),
            "serving_g": to_float(r["每份克數"], "每份克數", fid),
            "kcal_per_100g": to_float(r["每100克熱量"], "每100克熱量", fid),
            "kcal_cv": cv,
            "portion_assumed": "假設" in r.get("備註", ""),
            "note": r.get("備註", "").strip(),
        })

    exercises = []
    for r in read_csv(ex_p):
        eid = r["exercise_id"].strip()
        exercises.append({
            "id": eid,
            "name": r["運動名稱"].strip(),
            "met": to_float(r["MET"], "MET", eid),
            "code": r.get("Compendium代碼", "").strip(),
            "pace": r.get("配速說明", "").strip(),
        })
    if "jog" not in {e["id"] for e in exercises}:
        raise SystemExit("錯誤：exercises 必須包含 exercise_id = jog（達標提示用）")

    with open(par_p, encoding="utf-8") as f:
        params = json.load(f)
    params["portion_multipliers"] = PORTION

    data = {
        "meta": {
            "is_demo": bool(args.demo),
            "generated_at": datetime.date.today().isoformat(),
            "source_commit": git_commit(),
            "sources": ["食藥署食品營養成分資料集", "2024 Adult Compendium of Physical Activities",
                        "Byrne et al. (2005)"],
        },
        "params": params,
        "foods": foods,
        "exercises": exercises,
    }
    js = ("/* 由 python/06_make_datajs.py 自動產生，請勿手動修改 */\n"
          "window.SNACK_DATA = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n")
    Path(args.out).write_text(js, encoding="utf-8")
    print(f"已產生 {args.out}（{'示範' if args.demo else '真實'}資料，{len(foods)} 個品項、{len(exercises)} 種運動）")


if __name__ == "__main__":
    main()
