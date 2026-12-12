"""
把 5 個角色圖轉成 base64，產生 site/assets/characters_b64.js（規格書 4.6）。

原因：以 file:// 開啟網頁時，瀏覽器會把本機圖片檔視為不同來源，
畫進 Canvas 後就無法匯出 PNG（canvas 被「污染」）。改用 data URL 內嵌即可離線下載。
用法：python python/07_make_character_b64.py
"""
import base64
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "site/assets/characters"
OUT = ROOT / "site/assets/characters_b64.js"

data = {}
for name in ["walk", "jog", "cycle", "badminton", "mix"]:
    raw = (SRC / f"{name}.jpg").read_bytes()
    data[name] = "data:image/jpeg;base64," + base64.b64encode(raw).decode("ascii")

OUT.write_text("/* 由 python/07_make_character_b64.py 自動產生，請勿手動修改 */\n"
               "window.CHARACTER_IMAGES = " + json.dumps(data) + ";\n", encoding="utf-8")
print(f"已產生 {OUT}（{OUT.stat().st_size // 1024} KB）")
