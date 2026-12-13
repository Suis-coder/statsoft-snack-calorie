"""
網頁畫面上的數字 vs. Python 獨立計算（規格書 W02–W04 的前置版本；真實資料交接後改比對 results/*.csv）。

Python 端只讀 CSV，不使用網頁的 model.js，公式依規格書第 4 節獨立實作；
瀏覽器端實際點擊每一種組合，讀取畫面上顯示的文字。
執行：python tests/web/test_numbers_vs_python.py [--real]
"""
import asyncio
import csv
import json
import math
import re
import sys
from itertools import permutations
from pathlib import Path

from playwright.async_api import async_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from browser import launch_kwargs  # noqa: E402
from scipy.stats import norm

ROOT = Path(__file__).resolve().parents[2]
REAL = "--real" in sys.argv
FOODS = ROOT / ("data/processed/foods.csv" if REAL else "data/demo/foods_demo.csv")
EXS = ROOT / ("data/reference/exercises.csv" if REAL else "data/demo/exercises_demo.csv")
PARAMS = ROOT / ("data/reference/params.json" if REAL else "data/demo/params_demo.json")
PORTION = {"small": 0.75, "medium": 1.0, "large": 1.25}

foods = list(csv.DictReader(open(FOODS, encoding="utf-8-sig")))
exs = list(csv.DictReader(open(EXS, encoding="utf-8-sig")))
P = json.load(open(PARAMS, encoding="utf-8"))
sig = lambda cv: math.sqrt(math.log(1 + cv * cv))
kcal = lambda f, m=1.0: float(f["每份克數"]) * float(f["每100克熱量"]) / 100 * m
SP = sig(P["person_cv"])
Z95, Z90 = norm.ppf(0.95), norm.ppf(0.90)


def prob_text(p):
    if p < 0.005:
        return "不到 1%"
    if p > 0.995:
        return "超過 99%"
    return f"{round(p * 100)}%"


def near(a, b, tol=1):
    return abs(a - b) <= tol


async def main():
    fails, checks = [], 0
    async with async_playwright() as pw:
        br = await pw.chromium.launch(**launch_kwargs())
        pg = await br.new_page(viewport={"width": 1366, "height": 900})
        await pg.emulate_media(reduced_motion="reduce")  # 關閉數字滾動，直接讀最終值
        await pg.goto((ROOT / "site/index.htm").as_uri())

        # ---------- ① 每個品項 × 份量 × 體重，四種運動 ----------
        for w in (45, 60, 90):
            await pg.fill("#weight", str(w)); await pg.dispatch_event("#weight", "input")
            for portion, mult in PORTION.items():
                await pg.check(f'input[name="portion"][value="{portion}"]')
                for f in foods:
                    await pg.click(f'#snacks-a [data-id="{f["food_id"]}"]')
                    alt = await pg.text_content("#chart1-alt")
                    L = kcal(f, mult)
                    s = math.sqrt(sig(float(f["熱量CV"])) ** 2 + SP ** 2)
                    for e in exs:
                        t0 = L / (float(e["MET"]) * w) * 60
                        exp = (round(t0 * math.exp(-Z95 * s)), round(t0 * math.exp(Z95 * s)), round(t0))
                        m = re.search(re.escape(e["運動名稱"]) + r" (\d+)–(\d+) 分鐘（最可能 (\d+)）", alt)
                        checks += 1
                        if not m or not all(near(int(g), x) for g, x in zip(m.groups(), exp)):
                            fails.append(f"① w={w} {portion} {f['品名']} {e['運動名稱']}: 畫面 {m and m.groups()} 預期 {exp}")
                    big = await pg.text_content("#s1-big")
                    jog = [e for e in exs if e["exercise_id"] == "jog"][0]
                    t0 = L / (float(jog["MET"]) * w) * 60
                    checks += 1
                    if big != f"{round(t0 * math.exp(-Z95 * s))}–{round(t0 * math.exp(Z95 * s))}":
                        fails.append(f"① 大數字 w={w} {portion} {f['品名']}: 畫面 {big}")

        # ---------- ② 幾組運動組合 ----------
        await pg.fill("#weight", "60"); await pg.dispatch_event("#weight", "input")
        await pg.check('input[name="portion"][value="medium"]')
        combos = [{"brisk_walk": 30}, {"jog": 60}, {"jog": 120, "badminton": 60}, {"cycling": 45, "brisk_walk": 45},
                  {"badminton": 180, "jog": 180, "cycling": 180, "brisk_walk": 180}]
        for f in foods:
            await pg.click(f'#snacks-a [data-id="{f["food_id"]}"]')
            L = kcal(f)
            s = math.sqrt(sig(float(f["熱量CV"])) ** 2 + SP ** 2)
            for combo in combos:
                for e in exs:
                    await pg.fill(f'#ex-{e["exercise_id"]}', str(combo.get(e["exercise_id"], 0)))
                    await pg.dispatch_event(f'#ex-{e["exercise_id"]}', "change")
                b0 = 60 * sum(float(e["MET"]) * combo.get(e["exercise_id"], 0) / 60 for e in exs)
                p = norm.cdf(math.log(b0 / L) / s)
                jog_met = float([e for e in exs if e["exercise_id"] == "jog"][0]["MET"])
                extra = math.ceil(max(0, L * math.exp(Z90 * s) - b0) / (60 * jog_met) * 60)
                big = await pg.text_content("#s2-big")
                hint = await pg.text_content("#s2-hint")
                checks += 2
                if big != prob_text(p):
                    fails.append(f"② {f['品名']} {combo}: 畫面 {big} 預期 {prob_text(p)}")
                exp_hint = "已達到 90%。" if extra == 0 else f"再慢跑約 {extra} 分鐘，機率可以達到 90%。"
                if hint != exp_hint:
                    fails.append(f"② 提示 {f['品名']} {combo}: 畫面 {hint} 預期 {exp_hint}")

        # ---------- ③ 所有有序配對 ----------
        for a, b in permutations(foods, 2):
            await pg.click(f'#snacks-a [data-id="{a["food_id"]}"]')
            await pg.click(f'#snacks-b [data-id="{b["food_id"]}"]')
            LA, LB = kcal(a), kcal(b)
            d = math.log(LA / LB)
            p = 0.5 if d == 0 else norm.cdf(d / math.sqrt(sig(float(a["熱量CV"])) ** 2 + sig(float(b["熱量CV"])) ** 2))
            rel = max(p, 1 - p)
            sstar = abs(d) / (math.sqrt(2) * Z90)
            crit = round(math.sqrt(math.exp(sstar ** 2) - 1) * 100)
            big = await pg.text_content("#s3-big")
            ctext = await pg.text_content("#s3-critical")
            head = await pg.text_content("#s3-headline")
            checks += 3
            if big != prob_text(rel):
                fails.append(f"③ {a['品名']} vs {b['品名']}: 畫面 {big} 預期 {prob_text(rel)}")
            m = re.search(r"約 (\d+)%", ctext or "")
            if d != 0 and (not m or not near(int(m.group(1)), crit)):
                fails.append(f"③ 臨界 {a['品名']} vs {b['品名']}: 畫面 {ctext} 預期 {crit}%")
            heavier = a if d > 0 else b
            want = "可以放心比較" if rel >= P["threshold"] else "其實分不太出來"
            if want not in head or (rel >= P["threshold"] and not head.startswith(heavier["品名"])):
                fails.append(f"③ 判斷句 {a['品名']} vs {b['品名']}: {head}")
        await br.close()

    print(f"共檢查 {checks} 項，{len(fails)} 項不符")
    for x in fails[:30]:
        print("  ✗", x)
    sys.exit(1 if fails else 0)


asyncio.run(main())
