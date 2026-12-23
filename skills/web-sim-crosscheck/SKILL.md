---
name: web-sim-crosscheck
description: 核對成果網站顯示的數字與統計模型、蒙地卡羅模擬是否一致。在更換資料、修改 model.js 或 app.js、或交件前使用。
---

# 網頁數值與模擬結果核對

## 1. 適用情境

- 組員 B 交出新的或更新的 CSV，網站要換資料時
- 修改了 `site/assets/model.js`（公式）或 `site/assets/app.js`（顯示方式）之後
- 非作者重跑、交件前的最後檢查

不適用：只改文字、配色或版面，且沒有碰到任何數字的修改（改跑 `tests/web/test_hidden_states.py` 和 `test_features.py` 即可）。

## 2. 輸入格式

| 模式 | 食物 | 運動 | 參數 |
|---|---|---|---|
| 示範（預設） | `data/demo/foods_demo.csv` | `data/demo/exercises_demo.csv` | `data/demo/params_demo.json` |
| 真實（`--real`） | `data/processed/foods.csv` | `data/processed/exercises.csv` | `data/processed/params.json` |

欄位格式見 `docs/data_dictionary.md`（路徑與欄位名稱統一由 `python/snackdata.py` 讀取）。真實模式另外讀取組員 B 的 `results/minutes_summary.csv`、`results/pairwise_reliability.csv`。

**放置與啟用：**本技能放在 repo 的 `skills/web-sim-crosscheck/`，入口是 `run_check.py`，在 repo 根目錄用 Python 執行即可（需要 Node.js；第 5 步需要 Playwright 與 Chrome）。若使用支援 SKILL.md 的 AI 工具，把整個資料夾放在專案的 skills 目錄，工具會依開頭的 name 與 description 判斷何時使用。

## 3. 執行步驟

```bash
python skills/web-sim-crosscheck/run_check.py            # 示範資料
python skills/web-sim-crosscheck/run_check.py --real     # 真實資料
```

腳本依序執行：

| 步驟 | 內容 | 失敗時 |
|---|---|---|
| 1 | 前置檢查：輸入檔、node、playwright 都存在 | **停止** |
| 2 | `data.js` 是否由目前的 CSV 產生（重新產生到暫存檔後比對，忽略產生日期與 commit） | **停止**：網頁顯示的不是目前資料，後面的比對沒有意義 |
| 3 | 計算模組單元測試（`tests/web/test_model.js`） | 記錄，繼續 |
| 4 | 精確公式 vs. 蒙地卡羅模擬（`tests/web/check_vs_simulation.py`） | 記錄，繼續 |
| 5 | 畫面數字 vs. Python 獨立計算，瀏覽器點過所有組合（`tests/web/test_numbers_vs_python.py`） | 記錄，繼續 |
| 6 | （真實模式）`tests/web/check_vs_teamB.py`：網站公式 vs. 組員 B 的 R 模擬（`results/minutes_summary.csv`、`pairwise_reliability.csv`）；容差沿用她的 T04、T05（分位數 2%、機率 0.01） | 檔案不存在時標為「未執行」，**不可**標為通過 |

## 4. 必要檢查

- 步驟 2 一定要先通過，才看後面的結果。
- 結果必須是腳本實際輸出，不可只憑「看起來對」。
- 真實資料第一次使用時，另外做一次突變測試（`tests/web/README.md` 有做法），確認測試仍抓得到錯誤。

## 5. 輸出格式

腳本在終端機印出，並寫入 `skills/web-sim-crosscheck/reports/報告_日期時間.md`：

```
| 步驟 | 結果 | 說明 |
|---|---|---|
| 2 data.js 一致性 | 通過 / 停止 | 不一致的欄位清單 |
| ... | | |
總結：全部通過 / 有 N 項失敗 / 已停止於步驟 X
```

## 6. 禁止事項

- **不可**為了讓測試通過而修改資料、門檻（90%）、容許誤差，或刪除、跳過失敗的測試。
- **不可**手動修改 `site/assets/data.js`；一律從 CSV 用 `python/06_make_datajs.py` 重新產生。
- **不可**把「未執行」寫成「通過」。
- 使用 AI 協助時，**不可**讓 AI 只根據程式碼推論「應該會過」而不實際執行。

## 7. 失敗時的處理方式

| 情況 | 處理 |
|---|---|
| 步驟 2 不一致 | 確認 CSV 是正確版本後，執行 `python python/06_make_datajs.py`（真實資料不加 `--demo`），再重跑本技能 |
| 步驟 3–5 有失敗 | 不修改資料；先判斷是公式、顯示，還是測試本身的錯，記錄在 `docs/ai-log/`，修正後重跑全部步驟 |
| 步驟 6 數字不一致 | 先確認兩邊用的是同一份 CSV 與參數；仍不一致時與組員 B 討論，不可自行選一邊當正確答案 |
| 不確定原因 | 停下來，把報告貼給組員討論，不要猜 |

## 使用紀錄

- `uses/use1_demo_normal.md`：示範資料，正常情境
- `uses/use2_stale_datajs.md`：邊界情境，CSV 已更新但 data.js 沒有重新產生
- 修正紀錄：`CHANGELOG.md`
