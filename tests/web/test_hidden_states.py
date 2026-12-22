"""W05／W15 補充：未選第二份宵夜時，隱藏的元件必須真的看不見。
執行：python tests/web/test_hidden_states.py（需要 playwright 與 Chrome）"""
import sys
from pathlib import Path
import asyncio
from playwright.async_api import async_playwright

sys.path.insert(0, str(Path(__file__).resolve().parent))
from browser import launch_kwargs  # noqa: E402
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**launch_kwargs())
        pg = await b.new_page(viewport={"width":1366,"height":900})
        await pg.goto((Path(__file__).resolve().parents[2] / "site/index.htm").as_uri()); await pg.wait_for_timeout(400)
        # 檢查所有帶 hidden 屬性的元素是否真的看不見（v2.0：未顯示的分頁也算）
        res = await pg.evaluate("""() => [...document.querySelectorAll('[hidden]')].map(e => (e.id||e.className)+':'+getComputedStyle(e).display)""")
        print("初始（未選第二份）:", res)
        assert all(r.endswith(":none") for r in res), res
        # 品項代碼從資料讀，不寫死（示範與真實資料都能跑）
        await pg.evaluate("location.hash = '#compare'"); await pg.wait_for_timeout(300)
        fid = await pg.evaluate("window.SNACK_DATA.foods[1].id")
        await pg.click(f'#snacks-b [data-id="{fid}"]'); await pg.wait_for_timeout(300)
        v = await pg.evaluate("getComputedStyle(document.getElementById('slider-box')).display"); print(f"③選了 {fid} 後 slider:", v); assert v != "none"
        await pg.click(f'#snacks-ca [data-id="{fid}"]'); await pg.wait_for_timeout(300)
        v = await pg.evaluate("getComputedStyle(document.getElementById('slider-box')).display"); print(f"A 改選同一份 {fid} 後 slider:", v); assert v == "none"
        # v2.0 分頁：每次只顯示一個分頁；網址指向分頁內的區塊時，會切到該分頁
        for h, want in [("home", "home"), ("convert", "convert"), ("enough", "enough"), ("compare", "compare"),
                        ("results", "results"), ("info", "info"), ("ai", "info"), ("cite", "info"), ("不存在", "home")]:
            await pg.evaluate(f"location.hash = '#{h}'"); await pg.wait_for_timeout(150)
            shown = await pg.evaluate("[...document.querySelectorAll('.page')].filter(p => getComputedStyle(p).display !== 'none').map(p => p.id)")
            cur = await pg.evaluate("document.querySelector('#nav-links a[aria-current=page]')?.dataset.page")
            print(f"#{h} → 顯示 {shown}，導覽標示 {cur}")
            assert shown == [want] and cur == want, (h, shown, cur)
        print("全部通過")
        await b.close()
asyncio.run(main())
