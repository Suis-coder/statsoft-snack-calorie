"""
讀取網站與測試共用的資料檔，統一欄位名稱（規格書 5.1，v1.8）。

真實資料來自組員 B（scripts/02_build_handoff.py 產生）：
  data/processed/foods.csv、data/processed/exercises.csv、data/processed/params.json
示範資料：data/demo/*

這裡只做「讀檔與改名」，不做任何計算，也不改數值。
"""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

PATHS = {
    "real": (ROOT / "data/processed/foods.csv", ROOT / "data/processed/exercises.csv",
             ROOT / "data/processed/params.json"),
    "demo": (ROOT / "data/demo/foods_demo.csv", ROOT / "data/demo/exercises_demo.csv",
             ROOT / "data/demo/params_demo.json"),
}

# 顯示名稱更正（12/15 組員 A 決定）：食藥署「雞排(肉雞)」是生雞腿肉、未裹粉油炸，
# 不能叫「炸雞排」。只改顯示名稱，不改任何數值；之後請組員 B 在 02 程式直接輸出這個名稱。
DISPLAY_NAME = {"chicken_cutlet": "雞排（生雞腿肉）"}

# params.json 的鍵：組員 B 用中文，示範資料用英文
PARAM_KEYS = {
    "person_cv": ["person_cv", "個人差異"],
    "ref_weight_kg": ["ref_weight_kg", "參考體重(kg)"],
    "threshold": ["threshold", "門檻"],
    "seed": ["seed", "亂數種子"],
}


def read_csv(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def _num(value, field, row_id):
    try:
        return float(value)
    except (TypeError, ValueError):
        raise SystemExit(f"錯誤：{row_id} 的「{field}」不是數字：{value!r}")


def _col(row, *names):
    for n in names:
        if n in row:
            return n
    raise SystemExit(f"錯誤：找不到欄位 {' 或 '.join(names)}（現有欄位：{', '.join(row)}）")


def paths(real):
    return PATHS["real" if real else "demo"]


def load(real):
    foods_p, ex_p, par_p = paths(real)
    foods = []
    for r in read_csv(foods_p):
        fid = r["food_id"].strip()
        kc = _col(r, "每100克熱量(kcal)", "每100克熱量")
        cv = _num(r["熱量CV"], "熱量CV", fid)
        if not (0 < cv < 1):
            raise SystemExit(f"錯誤：{fid} 的熱量CV={cv} 不在 0 到 1 之間")
        n = r.get("樣本數", "").strip()
        foods.append({
            "id": fid,
            "name": DISPLAY_NAME.get(fid, r["品名"].strip()),
            "source_name": r["品名"].strip(),
            "serving_g": _num(r["每份克數"], "每份克數", fid),
            "kcal_per_100g": _num(r[kc], kc, fid),
            "kcal_cv": cv,
            "n_samples": int(float(n)) if n else None,
            "portion_assumed": "假設" in r.get("備註", ""),
            "note": r.get("備註", "").strip(),
        })

    exercises = []
    for r in read_csv(ex_p):
        eid = r["exercise_id"].strip()
        exercises.append({
            "id": eid,
            "name": r["運動名稱"].strip(),
            "met": _num(r["MET"], "MET", eid),
            "code": r.get("Compendium代碼", "").strip(),
            "pace": r.get("配速說明", "").strip(),
        })
    if "jog" not in {e["id"] for e in exercises}:
        raise SystemExit("錯誤：exercises 必須包含 exercise_id = jog（達標提示用）")

    raw = json.load(open(par_p, encoding="utf-8"))
    params = {}
    for key, names in PARAM_KEYS.items():
        for n in names:
            if n in raw:
                params[key] = raw[n]
                break
        else:
            raise SystemExit(f"錯誤：params 缺少 {key}（可用名稱：{names}）")
    # 網站公式假設毛 MET、1 kcal/kg/h；資料若不同就停下來，不默默算錯
    if raw.get("使用淨消耗(MET-1)", False):
        raise SystemExit("錯誤：params 設定使用淨消耗，但網站公式用毛 MET；請先討論")
    if raw.get("MET換算係數(kcal/kg/h)", 1.0) != 1.0:
        raise SystemExit("錯誤：MET 換算係數不是 1.0，網站公式需要配合修改；請先討論")
    params["source_file"] = str(par_p.relative_to(ROOT))
    return foods, exercises, params
