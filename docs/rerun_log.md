# 非作者重跑紀錄（指引第 14 章「獨立重跑驗收」）

交件前由非主要作者在**全新資料夾**下載固定版本，依 README 重跑。失敗照實記錄，修正後再跑一次並另起一列。

| # | 測試者 | 日期 | 作業系統與軟體版本 | 版本（commit 或 release） | 跑的部分與指令 | 結果 | 失敗與修正 |
|---|---|---|---|---|---|---|---|
| 1 | 沈宥卉（組員 B） | | | | 網站與測試：`node tests/web/test_model.js`、`python tests/web/check_vs_simulation.py`、`python tests/web/check_vs_teamB.py`、開啟 `site/index.htm` | | |
| 2 | 蘇翊瑄（組員 A） | | | | 資料與 R 模擬：下載原始資料、`scripts/01`–`04` | | |

**確定性說明**：網站的數字由精確公式計算，每次相同；R 模擬固定亂數種子 20261212，同一台電腦重跑結果相同，不同 R 版本或平台可能有極小差異（容差見 `tests/test_results.csv` 的 T04、T05）。
