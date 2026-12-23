# 非作者重跑紀錄（指引第 14 章「獨立重跑驗收」）

交件前由非主要作者在**全新資料夾**下載固定版本，依 README 重跑。失敗照實記錄，修正後再跑一次並另起一列。

| # | 測試者 | 日期 | 作業系統與軟體版本 | 版本（commit 或 release） | 跑的部分與指令 | 結果 | 失敗與修正 |
|---|---|---|---|---|---|---|---|
| 1 | 沈宥卉（組員 B）本人執行 | 2026-12-23 | Windows 11（10.0.26200.9974）；Python 3.14.6（Anaconda，新建 `.venv`）、Node.js 26.15.1 | `ff2e57b` | 全新 clone 到新資料夾後執行網站與測試：`node tests/web/test_model.js`、`python tests/web/check_vs_simulation.py`、`python tests/web/check_vs_teamB.py`、開啟 `site/index.htm` | 三個測試全部通過：13 項；公式與模擬最大相對差 0.06%、最大差 0.08 個百分點；與 R 模擬 24 組最大相對差 0.56%、15 組最大差 0.0033。網站六個分頁都正常（組員 B 目視確認） | 執行過程未見失敗；R1 的 Windows 路徑修正在實機確認有效 |
| 2 | 蘇翊瑄（組員 A）本人執行 | 2026-12-23 | Windows 11（10.0.26300.10251）；Python 3.15.2（新建 `.venv`）、R 4.6.1（RStudio）；R 套件實際裝到 ggplot2 4.0.5、jsonlite 2.1.0、ragg 1.6.0（組員 B 為 4.0.3、2.0.0、1.5.2） | 13:15 下載 main 的 ZIP（`3b08423` 或 `c4798bd`，兩者的 `scripts/`、`data/`、`renv.lock` 相同） | 解壓縮到新資料夾 `rerun_A`；自行下載食藥署原始檔放進 `data/raw/`（未比對 SHA256）；`pip install -r requirements.txt`；`scripts/01`、`02`；RStudio 中 `renv::restore()` 後 `system.time(source("scripts/03_simulate.R"))`；`scripts/04` | **通過**。01 讀到 230,152 列 × 17 欄；02 選出 6 項，每 100 克熱量與熱量 CV 和 repo 的 `foods.csv` 相同；03 成功，約 10.6 秒（elapsed），範例抵銷機率 0.996；04 的 T01–T07 全部通過，T04 最大相對差 0.54%、T05 最大差 0.0041，與組員 B 自己跑的結果相同 | 操作：第一次把三行指令一起貼上（黏成一行）、原始檔還沒放進 `data/raw/`，照 README 改正後通過。**程式／文件問題**：R10、R11（見下方） |
| 3 | Claude（AI，由沈宥卉委託；**預跑，不是真人重跑**） | 2026-12-23 | Ubuntu 24.04（雲端 Linux 容器）；Python 3.13.18、Node.js 22.24.0、Playwright 1.66.1、Chrome 159 | `0584e79` | 全新 clone、新建虛擬環境，依 README 安裝後執行：`test_model.js`、`check_vs_simulation.py`、`check_vs_teamB.py`、`test_hidden_states.py`、`test_features.py`、`run_check.py --real`；離線開啟 `site/index.htm` 點過六個分頁 | `test_features.py` **失敗**，其餘通過（數字見下方） | `ModuleNotFoundError: No module named 'PIL'`：`requirements.txt` 與 README 都沒有列出 Pillow。未修改 repo |
| 4 | 同上 | 2026-12-23 | 同上，另手動安裝 Pillow 13.0.0 | `0584e79` | 只重跑 `test_features.py` | 通過（15 項） | 只在測試環境補裝套件；repo 的 `requirements.txt` 尚未修正 |
| 5 | 同上（修正後重跑） | 2026-12-23 | 同第 3 列；依修正後的 `requirements.txt` 新建虛擬環境 | `117056e` | `run_check.py --real`、`test_hidden_states.py`、`test_features.py` | 全部通過 | R1–R5 已修正；R1 的 Windows 實機確認見第 1 列 |
| 6 | 沈宥卉（組員 B）本人執行 | 2026-12-23 | 同第 1 列 | `0b02f48`（像素風格改版；`git pull` 當時 main 的最新版） | 更新後開啟 `site/index.htm`，點過六個分頁（未重跑三個測試） | 六個分頁都正常（組員 B 目視確認） | 無。改版只動外觀，計算程式與資料未變；AI 在同一版重跑 `run_check.py --real`、`test_hidden_states.py`、`test_features.py`，全部通過 |

**確定性說明**：網站的數字由精確公式計算，每次相同；R 模擬固定亂數種子 20261212，同一台電腦重跑結果相同，不同 R 版本或平台可能有極小差異（容差見 `tests/test_results.csv` 的 T04、T05）。

## 第 3、4 列（AI 預跑）的細節

第 3、4 列是 AI 在雲端 Linux 執行的結果，只用來提早找出問題，**不能代替第 1 列的真人重跑**。

| 測試 | 實際輸出 |
|---|---|
| `test_model.js` | 全部 13 項通過 |
| `check_vs_simulation.py` | 全部通過；① 最大相對差 0.06%，②③ 最大差 0.08 個百分點 |
| `check_vs_teamB.py` | 全部通過；分鐘數 24 組最大相對差 0.56%（容差 2%），兩兩比較 15 組最大差 0.0033（容差 0.01） |
| `test_hidden_states.py` | 全部通過 |
| `test_features.py` | 第一次失敗（缺 Pillow）；補裝後 15 項通過 |
| `run_check.py --real` | 6 步全部通過，畫面數字 420 項、0 項不符（`skills/web-sim-crosscheck/reports/報告_20261223_033204.md`） |
| 六個分頁 | 都能開啟，圖片都有載入，沒有 JavaScript 錯誤 |

### 發現的問題

R1–R5 的修正與本紀錄在同一個 PR，由組員 A 審查後才生效；R8、R9 已由組員 A 在 `0cbbe55` 用新的連結解決；R6、R7 沒有修改，待組員決定。

| # | 問題 | 位置 | 依據 |
|---|---|---|---|
| R1 | `check_vs_simulation.py` 在 Windows 上預期會失敗：路徑的反斜線直接放進 JavaScript 字串，會被當成跳脫字元 | `tests/web/check_vs_simulation.py` 第 27 行 | 在 Linux 上把 Windows 格式的路徑代入同一行程式，node 回報 `Cannot find module`；修正後由組員 B 在 Windows 實機執行通過（第 1 列） |
| R2 | 缺少 Pillow | `requirements.txt`、README「環境」 | 第 3 列的失敗 |
| R3 | 網站寫毛 MET 的分鐘數少約「14%（慢跑）到 23%（快走）」，與目前資料不符；應為 13%（慢跑）到 25%（騎腳踏車），README 是對的 | `site/index.htm` 第 380 行 | 1/MET：慢跑 1/7.5 = 13.3%，騎腳踏車 1/4.0 = 25%（`data/processed/exercises.csv`） |
| R4 | 網站說明寫「圖中的『炸雞排』即雞排（生雞腿肉）」，但圖上已改名，這句過時 | `site/index.htm` 第 255 行 | 目視圖片 |
| R5 | README「已知問題」仍寫「網站目前使用示範數據」；「最小範例」寫雙擊根目錄的 `index.htm`，實際在 `site/`；組別仍是 `G__`；測試表寫 608 項，真實資料是 420 項 | `README.md` | 對照 `site/`、`data.js` 與測試輸出 |
| R6 | 網站仍有待填：報告、簡報、影片連結、交件版本與 commit。（組員 A 已補上公開範圍與更新日期（`1731c41`）、報告與簡報連結（`8590d1d`）；開工會議方式由組員 B 確認後補上；對話紀錄見 R8） | `site/index.htm`「專題資訊」分頁 | 目視頁面 |
| R7 | 「運動夠不夠」直接打字輸入分鐘數時，要離開輸入格才會更新結果；按＋／－會立即更新 | `site/assets/app.js` 第 177–179 行 | 打字為瀏覽器實測，按鈕為閱讀程式（是否要改由組員決定） |
| R8 | 網站仍寫「對話紀錄（去識別化）：【待補連結】」，但組員 A 已決定只交教師私密收件區 | `site/index.htm` 第 351 行 | `docs/ai-log/01_topic_and_method.md` 第 10 行 |
| R10 | `renv.lock` 只記錄 renv 本身，沒有 ggplot2、jsonlite、ragg 及其相依套件；在乾淨的電腦上 `renv::restore()` 顯示「已同步」卻沒有安裝任何套件，03 因找不到 ggplot2 停止。組員 B 的電腦原本就裝有這些套件，所以沒發現。**已修正**：組員 A 以 `renv::install(c("ggplot2","jsonlite","ragg"))` 安裝後 `renv::snapshot()`，新的 `renv.lock`（24 個套件）已放回 repo | `renv.lock` | 第 2 列的實際失敗 |
| R11 | repo 沒有附 renv 的啟動檔，第一次 `renv::restore()` 會先問要不要啟用專案；選 1 後 R 會重新啟動，需要再執行一次 `renv::restore()`。README 沒寫。**已修正**：README 補上這個步驟 | README「環境」「安裝」 | 第 2 列的實際操作 |
| R9 | 合作歷程的「會議紀錄」連結打不開（GitHub 回應 400） | `site/index.htm` 第 311 行 | 以 curl 測試；組員 A 已改連到協作紀錄總表 |
