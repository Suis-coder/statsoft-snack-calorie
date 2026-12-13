"""
W12 比較矩陣、W13 角色分類邊界、W14 角色卡離線下載、展開解說。
執行：python tests/web/test_features.py（需要 playwright 與 Chrome）
"""
import asyncio
import sys
from pathlib import Path

from PIL import Image
from playwright.async_api import async_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from browser import launch_kwargs  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = Path("/tmp/web_test_out"); OUT.mkdir(exist_ok=True)
fails = []
def check(name, cond, info=""):
    print(("PASS " if cond else "FAIL ") + name + (f"  ({info})" if info else ""))
    if not cond: fails.append(name)

async def main():
    async with async_playwright() as pw:
        br = await pw.chromium.launch(**launch_kwargs())
        ctx = await br.new_context(viewport={"width": 1366, "height": 900}, offline=True, accept_downloads=True)
        pg = await ctx.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.emulate_media(reduced_motion="reduce")
        await pg.goto((ROOT / "site/index.htm").as_uri())

        # W12：矩陣對稱、對角線空白、點擊帶入
        cells = await pg.evaluate("""() => { const m={}; document.querySelectorAll('#matrix button').forEach(b=>{m[b.dataset.a+'|'+b.dataset.b]=b.getAttribute('aria-label')}); return m; }""")
        n = await pg.evaluate("window.SNACK_DATA.foods.length")
        check("W12 矩陣格數 = n(n-1)", len(cells) == n * (n - 1), len(cells))
        import re
        def pnum(label):
            t = re.search(r"可靠度 (不到 1%|超過 99%|\d+%)", label).group(1)
            special = {"不到 1%": 0.0, "超過 99%": 100.0}
            return special[t] if t in special else float(t.rstrip("%"))
        ok = True
        for k, lab in cells.items():
            a, b = k.split("|")
            s = pnum(lab) + pnum(cells[f"{b}|{a}"])
            if not (s == 100 or abs(s - 100) <= 1): ok = False; print("   不對稱", k, s)
        check("W12 對稱位置相加 = 100%（四捨五入容許 1）", ok)
        await pg.click('#matrix button[data-a="fries"][data-b="chicken_nuggets"]')
        a = await pg.get_attribute('#snacks-a [data-id="fries"]', "aria-checked")
        b = await pg.get_attribute('#snacks-b [data-id="chicken_nuggets"]', "aria-checked")
        check("W12 點擊格子帶入 ① 與 ③", a == "true" and b == "true")

        # W13：角色分類邊界
        def mins(walk_share):
            # 快走 MET 4.3，慢跑 7.0：讓快走占比恰為 walk_share
            jog_kcal = 1 - walk_share
            return {"brisk_walk": walk_share / 4.3 * 700, "jog": jog_kcal / 7.0 * 700, "cycling": 0, "badminton": 0}
        c59 = await pg.evaluate(f"SnackModelUI.classify({mins(0.59)})")
        c60 = await pg.evaluate(f"SnackModelUI.classify({mins(0.60)})")
        c1 = await pg.evaluate("SnackModelUI.classify({brisk_walk:0,jog:0,cycling:0,badminton:30})")
        c0 = await pg.evaluate("SnackModelUI.classify({brisk_walk:0,jog:0,cycling:0,badminton:0})")
        check("W13 快走占 59% → 混搭探險派", c59["name"] == "混搭探險派", c59["name"])
        check("W13 快走占 60% → 穩健快走派", c60["name"] == "穩健快走派", c60["name"])
        check("W13 只選羽球 → 羽球社交派", c1["name"] == "羽球社交派", c1["name"])
        check("W13 全為 0 → 不產生", c0 is None)

        # 角色卡：未選運動時按鈕隱藏
        check("角色卡：未選運動時按鈕隱藏", await pg.is_hidden("#make-card"))
        await pg.fill("#ex-brisk_walk", "40"); await pg.dispatch_event("#ex-brisk_walk", "change")
        await pg.fill("#ex-jog", "10"); await pg.dispatch_event("#ex-jog", "change")
        check("角色卡：選了運動後按鈕出現", await pg.is_visible("#make-card"))
        await pg.click("#make-card"); await pg.wait_for_selector("#card-result:not([hidden])")
        alt = await pg.get_attribute("#card-img", "alt")
        check("角色卡：替代文字含角色與數字", "穩健快走派" in alt and "機率" in alt, alt[:60])
        # W14：離線下載 PNG
        async with pg.expect_download() as dl:
            await pg.click("#download-card")
        d = await dl.value
        path = OUT / "card.png"; await d.save_as(path)
        im = Image.open(path)
        check("W14 離線下載 PNG（寬 1080、高 ≥ 1350，依內容調整）", im.size[0] == 1080 and im.size[1] >= 1350, im.size)
        # 輸入改變後舊卡片隱藏
        await pg.fill("#ex-jog", "20"); await pg.dispatch_event("#ex-jog", "change")
        check("角色卡：輸入改變後舊卡片隱藏", await pg.is_hidden("#card-result"))

        # 最長的情況：四種運動都選＋比較結果，文字不得壓到底部註記（組員 A 回報的重疊問題）
        await pg.click('#snacks-a [data-id="popcorn_chicken"]')
        await pg.click('#snacks-b [data-id="chicken_nuggets"]')
        for eid in ("brisk_walk", "jog", "cycling", "badminton"):
            await pg.fill(f"#ex-{eid}", "175"); await pg.dispatch_event(f"#ex-{eid}", "change")
        # 模擬較寬的中文字型（例如 Windows 的微軟正黑體），讓折行更多
        await pg.add_style_tag(content=":root{--font: 'Noto Serif CJK TC', 'Noto Sans CJK TC', serif !important; letter-spacing: 0.05em}")
        await pg.click("#make-card"); await pg.wait_for_selector("#card-result:not([hidden])")
        geo = await pg.evaluate("({f: SnackModelUI.lastCard._footerY, last: SnackModelUI.lastCard._lastBaseline, h: SnackModelUI.lastCard.height})")
        # 最後一行文字底部（基線 + 字的下伸約 12px）必須在分隔線（註記上方 45px）之上，並留 20px 以上
        check("角色卡：最長內容時文字不壓到註記", geo["last"] + 12 + 20 <= geo["f"] - 45 and geo["f"] + 50 <= geo["h"], geo)
        await (await pg.query_selector("#card-box")).screenshot(path=OUT / "cardbox_long.png")
        await pg.evaluate("document.querySelectorAll('style').forEach(s=>s.textContent.includes('Noto Serif')&&s.remove())")

        # 展開解說
        n_details = await pg.evaluate("document.querySelectorAll('details.explain').length")
        check("展開解說 3 段，預設收合", n_details == 3 and not await pg.evaluate("[...document.querySelectorAll('details.explain')].some(d=>d.open)"))
        check("頁面沒有 JavaScript 錯誤", not errs, errs)
        await pg.click("#make-card"); await pg.wait_for_selector("#card-result:not([hidden])")
        await (await pg.query_selector("#card-box")).screenshot(path=OUT / "cardbox.png")
        await (await pg.query_selector("#matrix-card")).screenshot(path=OUT / "matrix.png")
        await br.close()
    print(f"\n{'全部通過' if not fails else str(len(fails)) + ' 項失敗'}")
    sys.exit(1 if fails else 0)

asyncio.run(main())
