# 給 AI 工具的專案規則

## 協作規則（最優先）

1. **先討論、給選項，再動手。** 任何新增或修改，先列出可行選項與建議，等組員決定後才執行。
2. 一切依既有架構進行：規格以 `docs/spec_website.md` 為準，資料流程以 `docs/handbook_data_analysis.md` 為準。偏離規格時，先說明理由並更新規格書版本與變更紀錄。
3. 隨時對照課程規定（期末專題指引 v1.1）；若工作方向偏離規定，要立刻指出並拉回。

## 不可以做的事

- 不可編造數據、文獻或測試結果；不確定就說不確定。
- 不可手動修改 `site/assets/data.js`，一律用 `python/06_make_datajs.py` 從 CSV 產生。
- 不可為了讓測試通過而修改資料、門檻或刪除測試。
- 不可把「未執行」寫成「通過」。

## 修改後要做的事

- 動到數字（資料、`model.js`、`app.js`）：執行 `python skills/web-sim-crosscheck/run_check.py`（真實資料加 `--real`）。
- 動到版面：執行 `tests/web/test_hidden_states.py` 與 `tests/web/test_features.py`，並實際開啟網頁截圖檢查。
- 重要的 AI 協助與人工決策，記錄在 `docs/ai-log/`。
