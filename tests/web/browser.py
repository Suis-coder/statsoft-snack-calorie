"""瀏覽器啟動設定：有系統 Chrome 就用；沒有就用 Playwright 內建的 Chromium（需先執行 `playwright install chromium`）。"""
import shutil
from pathlib import Path

CANDIDATES = [
    "/usr/bin/google-chrome",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def launch_kwargs():
    for c in CANDIDATES:
        if Path(c).exists():
            return {"executable_path": c, "args": ["--no-sandbox"]}
    found = shutil.which("google-chrome") or shutil.which("chrome")
    return {"executable_path": found} if found else {}
