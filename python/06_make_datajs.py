"""
產生網站用的 site/assets/data.js（規格書 5.1、5.2）。

網頁直接以 file:// 開啟時，瀏覽器不允許讀取本機 JSON／CSV，
因此把資料寫成 JavaScript 檔，以 <script src> 載入。
請勿手動修改 data.js；修改一律從 CSV 重新產生。

用法：
  示範資料： python python/06_make_datajs.py --demo
  真實資料： python python/06_make_datajs.py

v1.8 起真實資料讀 data/processed/（組員 B 的 foods.csv、exercises.csv、params.json）。
"""
import argparse
import datetime
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import snackdata  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
PORTION = {"small": 0.75, "medium": 1.00, "large": 1.25}  # 規格書 12-1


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

    # 讀檔與欄位統一在 snackdata.py（真實資料用組員 B 的欄位與鍵名）
    foods, exercises, params = snackdata.load(real=not args.demo)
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
