"""
W12 比較矩陣、W14 結果摘要卡離線下載、展開解說、頁首關鍵數字；v2.0 分頁間記住選擇與體重同步。
（v1.6 起不使用角色圖與運動風格分類，原 W13 測試移除。）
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
        await pg.goto((ROOT / "site/index.htm").as_uri() + "#compare")  # v2.0 分頁：矩陣在「兩份比較」
        await pg.wait_for_timeout(300)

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
        # 品項與運動代碼從資料讀，不寫死（示範與真實資料都能跑）
        fids = await pg.evaluate("window.SNACK_DATA.foods.map(f=>f.id)")
        eids = await pg.evaluate("window.SNACK_DATA.exercises.map(e=>e.id)")
        await pg.click(f'#matrix button[data-a="{fids[0]}"][data-b="{fids[1]}"]')
        a = await pg.get_attribute(f'#snacks-ca [data-id="{fids[0]}"]', "aria-checked")
        b = await pg.get_attribute(f'#snacks-b [data-id="{fids[1]}"]', "aria-checked")
        check("W12 點擊格子帶入兩份比較的 A 與 B", a == "true" and b == "true")
        # v2.0「記住上一個選擇」：在比較選的 A，切到其他工具也已選好
        await pg.evaluate("location.hash = '#enough'"); await pg.wait_for_timeout(200)
        e_sel = await pg.get_attribute(f'#snacks-e [data-id="{fids[0]}"]', "aria-checked")
        await pg.evaluate("location.hash = '#convert'"); await pg.wait_for_timeout(200)
        c_sel = await pg.get_attribute(f'#snacks-a [data-id="{fids[0]}"]', "aria-checked")
        check("記住上一個選擇：三個工具共用第一份宵夜", e_sel == "true" and c_sel == "true")
        # 兩組體重輸入同步
        await pg.fill("#weight", "72"); await pg.dispatch_event("#weight", "input")
        check("體重在兩個工具間同步", await pg.input_value("#weight-e") == "72")
        await pg.fill("#weight", "60"); await pg.dispatch_event("#weight", "input")
        await pg.evaluate("location.hash = '#enough'"); await pg.wait_for_timeout(200)

        # 角色卡：未選運動時按鈕隱藏
        check("摘要卡：未選運動時按鈕隱藏", await pg.is_hidden("#make-card"))
        e0 = [e for e in eids if e != "jog"][0]
        await pg.fill(f"#ex-{e0}", "40"); await pg.dispatch_event(f"#ex-{e0}", "change")
        await pg.fill("#ex-jog", "10"); await pg.dispatch_event("#ex-jog", "change")
        check("摘要卡：選了運動後按鈕出現", await pg.is_visible("#make-card"))
        await pg.click("#make-card"); await pg.wait_for_selector("#card-result:not([hidden])")
        alt = await pg.get_attribute("#card-img", "alt")
        check("摘要卡：替代文字含標題與數字", "結果摘要卡" in alt and "機率" in alt and "宵夜：" in alt, alt[:60])
        # W14：離線下載 PNG
        async with pg.expect_download() as dl:
            await pg.click("#download-card")
        d = await dl.value
        path = OUT / "card.png"; await d.save_as(path)
        im = Image.open(path)
        check("W14 離線下載 PNG（寬 1080、高 ≥ 1080，依內容調整）", im.size[0] == 1080 and im.size[1] >= 1080, im.size)
        # 輸入改變後舊卡片隱藏
        await pg.fill("#ex-jog", "20"); await pg.dispatch_event("#ex-jog", "change")
        check("摘要卡：輸入改變後舊卡片隱藏", await pg.is_hidden("#card-result"))

        # 最長的情況：四種運動都選＋比較結果，文字不得壓到底部註記（組員 A 曾回報的重疊問題）
        await pg.evaluate("location.hash = '#compare'"); await pg.wait_for_timeout(200)
        longest = await pg.evaluate("window.SNACK_DATA.foods.map(f=>[f.name.length,f.id]).sort((x,y)=>y[0]-x[0]).map(x=>x[1])")
        await pg.click(f'#snacks-ca [data-id="{longest[0]}"]')
        await pg.click(f'#snacks-b [data-id="{longest[1]}"]')
        await pg.evaluate("location.hash = '#enough'"); await pg.wait_for_timeout(200)
        for eid in eids:
            await pg.fill(f"#ex-{eid}", "175"); await pg.dispatch_event(f"#ex-{eid}", "change")
        # 模擬較寬的中文字型（例如 Windows 的微軟正黑體），讓折行更多
        await pg.add_style_tag(content=":root{--font: 'Noto Serif CJK TC', 'Noto Sans CJK TC', serif !important; letter-spacing: 0.05em}")
        await pg.click("#make-card"); await pg.wait_for_selector("#card-result:not([hidden])")
        geo = await pg.evaluate("({f: SnackModelUI.lastCard._footerY, last: SnackModelUI.lastCard._lastBaseline, h: SnackModelUI.lastCard.height})")
        # 最後一行文字底部（基線 + 字的下伸約 12px）必須在分隔線（註記上方 45px）之上，並留 20px 以上
        check("摘要卡：最長內容時文字不壓到註記", geo["last"] + 12 + 20 <= geo["f"] - 45 and geo["f"] + 50 <= geo["h"], geo)
        await (await pg.query_selector("#card-box")).screenshot(path=OUT / "cardbox_long.png")
        await pg.evaluate("document.querySelectorAll('style').forEach(s=>s.textContent.includes('Noto Serif')&&s.remove())")

        # 展開解說
        n_details = await pg.evaluate("document.querySelectorAll('details.explain').length")
        check("展開解說 3 段，預設收合", n_details == 3 and not await pg.evaluate("[...document.querySelectorAll('details.explain')].some(d=>d.open)"))
        # 頁首關鍵數字：由資料即時計算，且單點值落在範圍內
        hp = await pg.text_content("#hero-point"); hr = await pg.text_content("#hero-range")
        lo, hi = [int(v) for v in hr.split("–")]
        check("頁首關鍵數字已計算且合理", hp.isdigit() and lo < int(hp) < hi, f"{hp} / {hr}")
        check("頁面沒有任何 AI 圖片或角色圖", await pg.evaluate("document.querySelectorAll('img[src*=characters], img[src*=header]').length") == 0)
        check("頁面沒有 JavaScript 錯誤", not errs, errs)
        await pg.click("#make-card"); await pg.wait_for_selector("#card-result:not([hidden])")
        await (await pg.query_selector("#card-box")).screenshot(path=OUT / "cardbox.png")
        await pg.evaluate("location.hash = '#compare'"); await pg.wait_for_timeout(200)
        await (await pg.query_selector("#matrix-card")).screenshot(path=OUT / "matrix.png")
        await br.close()
    print(f"\n{'全部通過' if not fails else str(len(fails)) + ' 項失敗'}")
    sys.exit(1 if fails else 0)

asyncio.run(main())
