import json
import sys

import numpy as np
import pandas as pd

RAW = "data/raw/tfda_nutrition_20261214.csv"
SELECTION = "data/processed/food_selection.csv"
OUT = "data/processed/"
MACROS = {"粗蛋白": 4, "粗脂肪": 9, "總碳水化合物": 4}

raw = pd.read_csv(RAW, encoding="utf-8-sig", dtype=str)
sel = pd.read_csv(SELECTION, encoding="utf-8-sig", dtype=str)
print(f"原始資料 {len(raw)} 列；選入清單 {len(sel)} 項")

missing_ids = set(sel["整合編號"]) - set(raw["整合編號"])
if missing_ids:
    sys.exit(f"錯誤：這些整合編號在原始資料裡找不到：{missing_ids}")


names = raw.drop_duplicates("整合編號").set_index("整合編號")["樣品名稱"]
sel["食藥署樣品名稱"] = sel["整合編號"].map(names)
print(sel[["food_id", "品名", "整合編號", "食藥署樣品名稱"]].to_string(index=False))




m = raw[raw["整合編號"].isin(sel["整合編號"]) & raw["分析項"].isin(MACROS)].copy()
for c in ["每100克含量", "樣本數", "標準差"]:
    m[c] = pd.to_numeric(m[c], errors="coerce")
m.loc[m["樣本數"] < 2, "標準差"] = np.nan 
m["營養素CV"] = m["標準差"] / m["每100克含量"].where(m["每100克含量"] > 0)
m["品項平均CV"] = m.groupby("整合編號")["營養素CV"].transform("mean")
m["SD是補的"] = m["標準差"].isna() & m["品項平均CV"].notna()
m["標準差"] = m["標準差"].fillna(m["每100克含量"] * m["品項平均CV"])
m["係數"] = m["分析項"].map(MACROS)
m["熱量貢獻"] = m["係數"] * m["每100克含量"]
m["變異貢獻"] = (m["係數"] * m["標準差"]) ** 2

g = m.groupby("整合編號")
stat = pd.DataFrame({
    "營養素筆數": g.size(),
    "每100克熱量(kcal)": g["熱量貢獻"].sum(),
    "SD": np.sqrt(g["變異貢獻"].sum(min_count=3)),
    "樣本數": g["樣本數"].min(),
}).reset_index()

bad = stat[stat["營養素筆數"] != 3]
if len(bad) > 0:
    sys.exit(f"錯誤：這些品項的三大營養素不是剛好 3 列，請檢查：\n{bad}")

stat["熱量CV"] = stat["SD"] / stat["每100克熱量(kcal)"]
filled = m[m["SD是補的"]].groupby("整合編號")["分析項"].agg("、".join)
stat["補SD的營養素"] = stat["整合編號"].map(filled).fillna("")

tfda = raw[raw["整合編號"].isin(sel["整合編號"]) & (raw["分析項"] == "修正熱量")]
tfda = pd.to_numeric(tfda.set_index("整合編號")["每100克含量"], errors="coerce")
stat["食藥署修正熱量"] = stat["整合編號"].map(tfda)
stat["相差%"] = ((stat["每100克熱量(kcal)"] / stat["食藥署修正熱量"] - 1) * 100).round(1)
stat.to_csv(OUT + "kcal_check.csv", index=False, encoding="utf-8")
print(stat[["整合編號", "每100克熱量(kcal)", "食藥署修正熱量", "相差%", "熱量CV"]].to_string(index=False))


unit = raw[raw["整合編號"].isin(sel["整合編號"])].drop_duplicates("整合編號")
unit = unit.set_index("整合編號")["每單位重"]
unit = pd.to_numeric(unit.str.replace("克", ""), errors="coerce")
unit = unit.where(unit > 0)
stat["食藥署每單位重"] = stat["整合編號"].map(unit)
foods = sel.merge(stat, on="整合編號", how="left")

if foods["熱量CV"].isna().any():
    sys.exit("錯誤：有品項算不出熱量CV，請檢查原始資料的標準差")
foods["CV來源"] = np.where(foods["補SD的營養素"] != "",
                         "TFDA SD推算（" + foods["補SD的營養素"] + "的SD以同品項其他營養素CV補）",
                         "TFDA三大營養素SD推算")



foods["每份克數"] = foods["食藥署每單位重"]
if foods["每份克數"].isna().any():
    sys.exit("錯誤：有品項沒有食藥署每單位重")

out = foods.rename(columns={"整合編號": "食藥署整合編號"})
out = out[["food_id", "品名", "食藥署整合編號", "每份克數", "每100克熱量(kcal)",
           "熱量CV", "樣本數", "CV來源", "備註"]]
out["每100克熱量(kcal)"] = out["每100克熱量(kcal)"].round(1)
out["熱量CV"] = out["熱量CV"].round(4)
out.to_csv(OUT + "foods.csv", index=False, encoding="utf-8")
print(out.to_string())



ex = pd.DataFrame([
    ["walk_brisk", "快走", 4.8, "17200", "3.5–3.9 mph（約 5.6–6.3 km/h），平地"],
    ["jog", "慢跑", 7.5, "12020", "jogging, general，自選配速"],
    ["bike_leisure", "騎腳踏車", 4.0, "01010", "< 10 mph（< 16 km/h），休閒"],
    ["badminton", "羽球", 5.5, "15030", "休閒單打或雙打"],
], columns=["exercise_id", "運動名稱", "MET", "Compendium代碼", "配速說明"])
ex.to_csv(OUT + "exercises.csv", index=False, encoding="utf-8")



params = {
    "個人差異": 0.19,
    "參考體重(kg)": 60,
    "門檻": 0.90,
    "亂數種子": 20261212,
    "模擬次數": 100000,
    "MET換算係數(kcal/kg/h)": 1.0,
    "使用淨消耗(MET-1)": False,
}
with open(OUT + "params.json", "w", encoding="utf-8") as f:
    json.dump(params, f, ensure_ascii=False, indent=2)
print("完成：foods.csv、exercises.csv、params.json（另有品質檢查 kcal_check.csv）")





    
