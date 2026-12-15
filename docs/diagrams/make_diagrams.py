"""產生專題的兩張流程圖（單一來源）。

輸出（docs/diagrams/ 與 site/assets/diagrams/）：
  system_flow_dark.svg / _light.svg / _light.png / _dark.png   系統流程與 R／Python 分工
  ai_workflow_dark.svg / _light.svg / _light.png / _dark.png   AI 協作流程與人工決策點

dark 版給網站與簡報（深紫底），light 版給 Word 報告（白底）。
內容只能寫已發生或手冊已規劃的事；未完成的步驟用虛線框並標「規劃中」。
修改圖的內容時只改這支程式，再執行：python docs/diagrams/make_diagrams.py
（需要 rsvg-convert 轉 PNG；沒有的話只輸出 SVG。）
"""
from pathlib import Path
import shutil
import subprocess
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[2]
OUT_DOCS = ROOT / "docs/diagrams"
OUT_SITE = ROOT / "site/assets/diagrams"
FONT = "'Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei','PingFang TC',sans-serif"

THEMES = {
    "dark": dict(bg="#1C1433", card="#2A1F4A", lane="#241A40", text="#F1ECFA", muted="#B9ADD6",
                 accent="#FF9A6B", line="#8E80B8", human_bg="#3A2440", tag_bg="#3D3166"),
    "light": dict(bg="#FFFFFF", card="#F4F1FA", lane="#FAF8FD", text="#1C1433", muted="#5B4F7A",
                  accent="#C2410C", line="#6B5E8F", human_bg="#FFF1EA", tag_bg="#E4DDF3"),
}

# 狀態：done 實線；plan 虛線＋「規劃中」
DONE, PLAN = "done", "plan"


class Svg:
    def __init__(self, w, h, t, title, desc):
        self.w, self.h, self.t = w, h, t
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" '
            f'role="img" aria-labelledby="t d" font-family="{FONT}">',
            f'<title id="t">{escape(title)}</title><desc id="d">{escape(desc)}</desc>',
            '<defs>'
            f'<marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M0,0 L10,5 L0,10 z" fill="{t["line"]}"/></marker>'
            f'<marker id="arA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M0,0 L10,5 L0,10 z" fill="{t["accent"]}"/></marker>'
            '</defs>',
            f'<rect width="{w}" height="{h}" fill="{t["bg"]}"/>',
        ]

    def add(self, s):
        self.parts.append(s)

    def text(self, x, y, s, size=17, color=None, weight=400, anchor="start"):
        self.add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{color or self.t["text"]}" '
                 f'text-anchor="{anchor}">{escape(s)}</text>')

    def box(self, x, y, w, h, lines, status=DONE, tag=None, fill=None, stroke=None, title_size=18):
        t = self.t
        dash = ' stroke-dasharray="7 5"' if status == PLAN else ""
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="{fill or t["card"]}" '
                 f'stroke="{stroke or t["line"]}" stroke-width="1.6"{dash}/>')
        cy = y + 30
        for i, ln in enumerate(lines):
            if i == 0:
                self.text(x + 14, cy, ln, size=title_size, weight=700)
                cy += 26
            else:
                self.text(x + 14, cy, ln, size=15, color=t["muted"])
                cy += 22
        if tag:
            tw = 14 * len(tag) * 0.62 + 16
            self.add(f'<rect x="{x + w - tw - 8}" y="{y + 9}" width="{tw}" height="22" rx="11" fill="{t["tag_bg"]}"/>')
            self.text(x + w - tw / 2 - 8, y + 25, tag, size=13, color=t["text"], weight=700, anchor="middle")
        if status == PLAN:
            self.text(x + w - 12, y + h - 10, "規劃中", size=13, color=t["accent"], weight=700, anchor="end")

    def arrow(self, pts, dashed=False, accent=False):
        t = self.t
        d = "M" + " L".join(f"{x},{y}" for x, y in pts)
        col, mk = (t["accent"], "arA") if accent else (t["line"], "ar")
        dash = ' stroke-dasharray="6 5"' if dashed else ""
        self.add(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="2"{dash} marker-end="url(#{mk})"/>')

    def save(self, path):
        path.write_text("\n".join(self.parts + ["</svg>"]), encoding="utf-8")


def system_flow(theme):
    t = THEMES[theme]
    W, H = 1340, 760
    s = Svg(W, H, t, "系統流程與 R／Python 分工",
            "資料來源經 Python 清理成三個資料檔；分析線由組員 B 用 Python 模擬、R 獨立實作並畫圖；"
            "網站線由組員 A 用 Python 把資料檔轉成 data.js，網頁以精確公式即時計算；AI skill 核對網頁數字與模擬。"
            "虛線框為規劃中、尚未完成的步驟。")
    # 欄標題
    for x, label in [(30, "① 資料來源"), (320, "② 整理"), (610, "③ 資料檔"), (870, "④ 分析與呈現")]:
        s.text(x, 40, label, size=17, color=t["muted"], weight=700)
    # ① 來源
    s.box(30, 70, 240, 100, ["食藥署營養成分資料集", "data.gov.tw 8543", "含樣本數與標準差"])
    s.box(30, 290, 240, 100, ["2024 Adult Compendium", "4 種運動的 MET 值"])
    s.box(30, 430, 240, 100, ["Byrne 等人（2005）", "個人代謝差異 CV ≈ 19%"])
    # ② 整理
    s.box(320, 70, 240, 120, ["篩選品項、算 CV", "python/01、02", "組員 B"], status=PLAN, tag="Python")
    s.box(320, 340, 240, 120, ["人工查表", "填 MET 代碼與參數", "組員 B"], status=PLAN, tag="人工")
    # ③ 資料檔
    s.box(610, 70, 200, 390, ["三個資料檔", "foods.csv", "exercises.csv", "params.json", "",
                              "目前網站先用", "data/demo 示範資料"], status=PLAN)
    # ④ 分析線（組員 B）
    s.add(f'<rect x="850" y="55" width="470" height="300" rx="16" fill="{t["lane"]}" stroke="{t["line"]}" stroke-opacity="0.35"/>')
    s.text(866, 80, "分析線｜組員 B", size=15, color=t["muted"], weight=700)
    s.box(870, 95, 210, 110, ["模擬 10 萬次", "python/04", "→ results/*.csv"], status=PLAN, tag="Python")
    s.box(870, 230, 210, 110, ["獨立實作＋畫圖", "R/05", "與 Python 結果比對"], status=PLAN, tag="R")
    s.box(1130, 160, 175, 110, ["報告與簡報", "圖 3–5、結果"], status=PLAN)
    # ④ 網站線（組員 A）
    s.add(f'<rect x="850" y="380" width="470" height="170" rx="16" fill="{t["lane"]}" stroke="{t["line"]}" stroke-opacity="0.35"/>')
    s.text(866, 405, "網站線｜組員 A", size=15, color=t["muted"], weight=700)
    s.box(870, 420, 210, 115, ["轉成 data.js", "python/06", "不可手改"], tag="Python")
    s.box(1130, 420, 175, 115, ["互動網站", "model.js", "精確公式"], tag="JS")
    # AI skill
    s.box(870, 590, 435, 110, ["AI skill：web-sim-crosscheck",
                               "核對 data.js、公式 vs. 模擬、畫面 vs. Python",
                               "與組員 B 結果比對：待真實資料"], tag="AI")
    # 箭頭
    s.arrow([(270, 120), (320, 120)])
    s.arrow([(270, 340), (295, 340), (295, 400), (320, 400)])
    s.arrow([(270, 480), (295, 480), (295, 400), (320, 400)])
    s.arrow([(560, 130), (610, 130)])
    s.arrow([(560, 400), (610, 400)])
    s.arrow([(810, 150), (870, 150)])
    s.arrow([(810, 285), (870, 285)])
    s.arrow([(810, 440), (840, 440), (840, 478), (870, 478)])
    s.arrow([(975, 205), (975, 230)])
    s.arrow([(1080, 150), (1105, 150), (1105, 200), (1130, 200)])
    s.arrow([(1080, 285), (1105, 285), (1105, 235), (1130, 235)])
    s.arrow([(1080, 478), (1130, 478)])
    s.arrow([(1217, 535), (1217, 590)])
    s.arrow([(975, 535), (975, 590)])
    # 分析結果 → skill 步驟 6（尚未完成）
    s.arrow([(1305, 215), (1325, 215), (1325, 645), (1305, 645)], dashed=True)
    # 圖例
    s.add(f'<rect x="30" y="600" width="44" height="26" rx="6" fill="{t["card"]}" stroke="{t["line"]}" stroke-width="1.6"/>')
    s.text(84, 619, "已完成（目前用示範資料）", size=15, color=t["muted"])
    s.add(f'<rect x="30" y="645" width="44" height="26" rx="6" fill="{t["card"]}" stroke="{t["line"]}" stroke-width="1.6" stroke-dasharray="7 5"/>')
    s.text(84, 664, "規劃中（依工作手冊，尚未交付）", size=15, color=t["muted"])
    s.text(30, 715, "截至 2026-12-15", size=14, color=t["muted"])
    return s


AI_STAGES = [
    ("Define", "定義問題",
     ["提出選題", "「宵夜運動債」", "與統計問題"],
     ["質疑前提", "「誤差本來就很大」", "→ 改問比較可不可靠"],
     ["ai-log/01"]),
    ("Plan", "規劃",
     ["寫規格書", "組員 B 工作手冊", "分工與時程"],
     ["定協作規則", "先給選項、討論後", "才動手"],
     ["spec_website.md", "handbook、CLAUDE.md"]),
    ("Review", "審查",
     ["列出選項與建議", "每項規格決定"],
     ["12 項中 8 項", "沒照 AI 建議", "外部審查後改寫限制"],
     ["ai-log/02、05"]),
    ("Code", "實作",
     ["vibe coding", "網站、報告、簡報", "依規格書"],
     ["操作找出 3 個 bug", "決定不採用 AI 插圖"],
     ["site/、ai-log/03", "commit 歷史"]),
    ("Test", "測試",
     ["自動測試", "單元、模擬比對、", "瀏覽器、突變測試"],
     ["判斷失敗原因", "不改門檻求通過"],
     ["tests/web/", "ai-log/04"]),
    ("Reflect", "反思",
     ["整理成 AI skill", "網頁 vs. 模擬核對", "兩個使用案例"],
     ["未執行≠通過", "記錄剩餘限制"],
     ["skills/web-sim-", "crosscheck/"]),
]


def ai_workflow(theme):
    t = THEMES[theme]
    W, H = 1340, 640
    s = Svg(W, H, t, "AI 協作流程與人工決策點",
            "六個階段：Define、Plan、Review、Code、Test、Reflect。每階段分三列：AI 的產出、人的決定、證據檔案。"
            "人工決策點：研究問題轉向、先給選項再動手的規則、12 項規格決定中 8 項未照 AI 建議、"
            "手動找出 3 個 bug 並決定不採用 AI 插圖、不為通過而改門檻、未執行不得寫成通過。測試失敗時回到實作修正後重跑。")
    x0, cw, gap = 120, 192, 12
    rows = [("AI 產出", 110, 120), ("人工決策", 250, 120), ("證據", 390, 90)]
    for label, y, h in rows:
        col = t["accent"] if label == "人工決策" else t["muted"]
        s.text(20, y + h / 2 + 6, label, size=17, color=col, weight=700)
    for i, (en, zh, ai, human, ev) in enumerate(AI_STAGES):
        x = x0 + i * (cw + gap)
        s.add(f'<rect x="{x}" y="30" width="{cw}" height="56" rx="28" fill="{t["tag_bg"]}"/>')
        s.text(x + cw / 2, 65, f"{en}｜{zh}", size=19, weight=700, anchor="middle")
        if i < len(AI_STAGES) - 1:
            s.arrow([(x + cw + 1, 58), (x + cw + gap - 1, 58)])
        s.box(x, 110, cw, 120, ai)
        s.box(x, 250, cw, 120, ["★ " + human[0]] + human[1:], fill=t["human_bg"], stroke=t["accent"], title_size=17)
        s.box(x, 390, cw, 90, ev, title_size=15)
    # Test → Code 回圈
    xc = x0 + 3 * (cw + gap) + cw / 2
    xt = x0 + 4 * (cw + gap) + cw / 2
    s.arrow([(xt, 480), (xt, 530), (xc, 530), (xc, 482)], accent=True)
    s.text((xc + xt) / 2, 556, "測試失敗 → 修正 → 重跑（共修正 11 個問題）", size=16, color=t["accent"], weight=700, anchor="middle")
    s.text(x0, 610, "★ 人工決策點：由組員決定，AI 只提出選項與建議。證據路徑相對於 GitHub repo 的 docs/ 或根目錄。",
           size=15, color=t["muted"])
    return s


def main():
    OUT_DOCS.mkdir(parents=True, exist_ok=True)
    OUT_SITE.mkdir(parents=True, exist_ok=True)
    rsvg = shutil.which("rsvg-convert")
    for name, fn in [("system_flow", system_flow), ("ai_workflow", ai_workflow)]:
        for theme in THEMES:
            svg = OUT_DOCS / f"{name}_{theme}.svg"
            fn(theme).save(svg)
            if theme == "dark":
                shutil.copy(svg, OUT_SITE / svg.name)
            if rsvg:
                subprocess.run([rsvg, "-z", "2", "-o", str(svg.with_suffix(".png")), str(svg)], check=True)
            print("寫出", svg.relative_to(ROOT))
    if not rsvg:
        print("注意：找不到 rsvg-convert，未產生 PNG")


if __name__ == "__main__":
    main()
