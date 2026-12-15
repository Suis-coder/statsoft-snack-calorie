import pandas as pd

raw_path = "data/raw/tfda_nutrition_20261214.csv"
df = pd.read_csv(raw_path, encoding="utf-8-sig", dtype=str)
print(df.shape)
print(df.columns.tolist())

print(df.loc[df["分析項分類"] == "一般成分", "分析項"].unique())
macro_names = ["粗蛋白", "粗脂肪", "總碳水化合物"]

keys = ["雞排", "鹽酥雞", "雞塊", "薯條", "蔥油餅", "肉包", "豆干", "地瓜球", "滷", "奶茶", "漢堡", "洋芋片", "炸", "炸雞排", "炸薯條", "炸雞塊", "紅豆湯", "油炸", "麻糬", "泡麵"]
pattern = "|".join(keys)
in_name = df["樣品名稱"].str.contains(pattern, na=False)
in_alias = df["俗名"].fillna("").str.contains(pattern)
hits = df.loc[in_name | in_alias, ["整合編號", "樣品名稱", "俗名", "內容物描述", "每單位重"]]
hits = hits.drop_duplicates()
print(hits.to_string())
hits.to_csv("data/processed/food_search_hits.csv", index=False, encoding="utf-8")


macros = df[df["整合編號"].isin(hits["整合編號"]) & df["分析項"].isin(macro_names)].copy()
for col in ["每100克含量", "樣本數", "標準差"]:
    macros[col] = pd.to_numeric(macros[col], errors="coerce")


screening = macros.groupby(["整合編號", "樣品名稱"]).agg(
    三大營養素筆數=("分析項", "size"),
    樣本數至少2的營養素數=("樣本數", lambda s: int((s >= 2).sum())),).reset_index()


unit = hits[["整合編號", "每單位重"]].drop_duplicates("整合編號")
screening = screening.merge(unit, on="整合編號", how="left")
screening["有每單位重"] = pd.to_numeric(screening["每單位重"].str.replace("克", ""), errors="coerce") > 0
screening["符合選入規則"] = (screening["樣本數至少2的營養素數"] >= 2) & screening["有每單位重"]
screening = screening.sort_values(["符合選入規則", "樣品名稱"], ascending=[False, True])
print(screening.to_string())
screening.to_csv("data/processed/food_screening.csv", index=False, encoding="utf-8")







