# 一份宵夜要運動多久？熱量換算的不確定性與比較可靠度

115-1 程式設計與統計軟體 期末專題（組別：G18）

> **協作規則**：本專案所有內容都要**先討論、由 AI 提出選項、人決定後才動手**，一切依架構進行，不隨意更動。使用任何 AI 工具時，請先把這條規則告訴它（Claude 系列的 agent 工具會自動讀取 `CLAUDE.md`）。

## 專題問題

一份宵夜相當於多少運動，網路上常給一個數字（例如「一份雞排＝慢跑 30 分鐘」）。我們問兩個問題：

1. **一份宵夜相當於多少運動？** 考慮食物熱量與個人代謝的不確定性後，答案是一個範圍。
2. **兩份宵夜的比較可不可靠？** 「A 比 B 需要更多運動」這個判斷，在多大的熱量誤差內仍成立（臨界誤差）？

- **基準方法**：單點換算（只用標示熱量，不考慮誤差）
- **指標**：運動分鐘數的 90% 範圍、兩兩比較的可靠度與臨界誤差
- **驗證**：精確公式 vs. 蒙地卡羅模擬；Python 與 R 獨立實作交叉驗證；網站畫面數字自動比對

## 目前狀態（2026-12-23）

| 項目 | 狀態 |
|---|---|
| 網站（六個分頁：三個工具＋研究結果＋專題資訊） | 完成（v2.1，12/23），使用真實資料；不使用 AI 圖像 |
| 真實資料（組員 B） | 12/15 交接完成；網站已換成真實資料，與 R 模擬比對一致 |
| 報告、簡報 | 完成（Word／PDF、PPTX／PDF），組員 A 已於 12/23 校對 |
| 影片 | 完成（6:53）；影片檔在成果包的 `media/`，字幕與文字稿在 repo 的 `media/` |

## 成員與分工

| 成員 | 負責項目 | 審查人 |
|---|---|---|
| 組員 A：蘇翊瑄 | 規格書、網站（vibe coding）、README、AI 協作文件、AI skill、簡報、報告摘要與第 1、4、6、8 章 | 組員 B |
| 組員 B：沈宥卉 | 資料處理（Python）、R 模擬與圖表、Python 核對、資料字典、測試 T01–T08、報告第 2、3、5 章 | 組員 A |

報告第 7 章的反思由兩人各自撰寫。

**commit 作者對照：**組員 B 的工作分兩批進入本 repo，GitHub 上顯示的作者名稱與本人帳號不同，對照如下。

| commit | GitHub 顯示的作者 | 實際完成者 | 內容 |
|---|---|---|---|
| `4591dc4`、`5cb19f8` | YuHuei、flora071730 | 組員 B（YuHuei 為本機 git 名稱，flora071730 為 GitHub 帳號；12/23 確認） | 12/15 資料處理、R 模擬、測試與文件（從 `flora071730/snack-exercise` 合併，保留原歷史） |
| `342006a`–`3e72f97`（6 個） | Claude | 組員 B 透過自己的 Claude 工作階段完成，由組員 A 以 PR #1 合併（`b52df1f`） | 12/22–12/23 依審稿清單修改：品名、三張圖、UTF-8、報告第 2、3、5 章、資料字典、簡報第 3 頁 |
| PR #2–#7 的 commit（合併 commit：`f2aca9d`、`f1e940f`、`b15d071`、`ddf8779`、`af31ddb`、`3b08423`） | Claude | 組員 B 透過自己的 Claude 工作階段完成，由組員 A 審查後合併 | 12/23：12/12 會議紀錄、B 的 AI 紀錄與反思、網站測試重跑紀錄與修正、補寫提案、執行時間 |
| 其餘作者為 Claude 的 commit | Claude | 組員 A 的 Claude 工作階段 | 規格書、網站、報告、簡報、AI skill 等 |

## 資料來源與授權

| 資料 | 提供者 | 取得方式／日期 | 授權 |
|---|---|---|---|
| 食品營養成分資料集 | 衛生福利部食品藥物管理署 | data.gov.tw 資料集 8543，下載日期：2026-12-15 | 政府資料開放授權條款-第1版 |
| 2024 Adult Compendium of Physical Activities | Compendium 研究團隊 | 官方網站，查詢日期：2026-12-15 | 依官網條款，引用出處 |
| 個人代謝差異參數 | Byrne et al. (2005) | 期刊論文 | 引用 |
| Chart.js 4.6.3 | Chart.js 貢獻者 | npm | MIT（`site/assets/licenses/`） |
| Fusion Pixel 12px Proportional TC 字型（未修改） | TakWolf | npm（@fontsource 5.3.1） | SIL OFL 1.1（`site/assets/licenses/`） |

**本專題的授權：**程式碼採 MIT（`LICENSE`）；報告、簡報、網站文字與圖表採 CC BY 4.0（`LICENSE-CONTENT.md`），轉載請標示出處。第三方資料與套件依上表各自的授權。

參考文獻：

- Byrne NM, et al. (2005). Metabolic equivalent: one size does not fit all. *J Appl Physiol*, 99(3), 1112–1119.
- Urban LE, et al. (2011). Accuracy of stated energy contents of restaurant foods. *JAMA*, 306(3), 287–293.

## 環境

網站與網站測試在以下環境執行過（組員 A 端，Linux）；組員 B 的資料處理與 R 模擬環境見下方〈資料處理與模擬〉的「環境」：

| 工具 | 版本 | 用途 |
|---|---|---|
| Python | 3.13 | 網站資料產生、Python 模擬核對、測試 |
| R | 4.6.1 | 組員 B 的模擬與圖表（套件版本以 `renv.lock` 為準） |
| Node.js | 22 | 網站計算模組的單元測試 |
| Playwright（Python） | 1.63 | 以瀏覽器自動測試網站 |
| 瀏覽器 | Chrome 最新版 | 開啟網站 |

安裝：

```bash
pip install -r requirements.txt
pip install playwright           # 只有要跑網站自動測試時才需要
playwright install chromium      # 電腦沒有 Chrome 時才需要
```

R 套件：在 R 中先執行 `install.packages("renv")`（只需一次；repo 只附 `renv.lock`，不含 renv 套件本身），再執行 `renv::restore()`。第一次執行時會問要不要啟用專案，選 `1`；R 重新啟動後**再執行一次** `renv::restore()`，問是否繼續時輸入 `y`。Windows 出現「Rtools is required」的警告可以忽略（安裝的是已編譯好的套件）。

## 執行順序

```bash
# 1. 資料處理與模擬（組員 B；細節見下方「資料與程式（組員 B）」）
python scripts/01_screen_foods.py      # 產生查證表
python scripts/02_build_handoff.py     # 產生 foods.csv、exercises.csv、params.json
Rscript scripts/03_simulate.R          # 產生 results/ 與 figures/（或在 RStudio Source）
python scripts/04_check_python.py      # 產生 tests/test_results.csv

# 2. 產生網站資料（真實資料不加 --demo）
python python/06_make_datajs.py

# 3. 核對網站數字（AI skill，見 skills/web-sim-crosscheck/SKILL.md）
python skills/web-sim-crosscheck/run_check.py --real
```

亂數種子：20261212（`data/processed/params.json`；網站示範資料另用 20261128）。Python 與 R 的亂數序列不同，比對的是結果是否在模擬誤差內一致。

## 最小範例

1. 下載成果包並**完整解壓縮**（不要在壓縮檔裡直接開啟）。
2. 打開解壓縮後的資料夾，雙擊 `index.htm`（直接從 GitHub 下載時，檔案在 `site/` 裡）。不需要網路。
3. 點上方的「宵夜換算」分頁，選「雞排（生雞腿肉）」，右側會顯示慢跑約 16–54 分鐘的 90% 範圍、最可能 30 分鐘（中份、60 公斤；網頁用精確公式，每次結果相同）。

核對網站數字：`python skills/web-sim-crosscheck/run_check.py --real`，應顯示「全部通過」（約 5 分鐘）。示範模式需先執行 `python python/06_make_datajs.py --demo`，跑完記得改回真實資料。

## 測試

| 指令 | 內容 |
|---|---|
| `node tests/web/test_model.js` | 計算模組單元測試 |
| `python tests/web/check_vs_simulation.py` | 精確公式 vs. 蒙地卡羅模擬 |
| `python tests/web/test_numbers_vs_python.py` | 網站畫面數字 vs. Python 獨立計算（真實資料 420 項，示範資料 608 項） |
| `python tests/web/check_vs_teamB.py` | 網站公式 vs. 組員 B 的 R 模擬結果 |
| `python tests/web/test_hidden_states.py` | 未選擇時應隱藏的元件 |
| `python tests/web/test_features.py` | 比較矩陣、結果摘要卡、下載、頁面不含 AI 圖像 |

結果與修正紀錄見 `tests/web/README.md`；資料與模擬的測試 T01–T08 見 `tests/test_results.csv`（組員 B）。請人實際試用網站的結果見 [docs/user_trial.md](docs/user_trial.md)。

## 資料與程式（組員 B）

> 本節由組員 B 撰寫，12/15 從 `flora071730/snack-exercise` 合併進來（保留原 commit 歷史）。

#### 資料說明
原始資料來源、SHA256 指紋、欄位定義與篩選過程，詳見 [docs/data_dictionary.md](docs/data_dictionary.md)。

#### 原始資料（不在 repo 裡，需自行下載）
食藥署的原始檔有 23 萬列，沒有放進 repo。只有重跑 01、02 才需要；`data/processed/` 已附上處理好的檔案，可以直接從 03 開始。

1. 下載 CSV：https://data.fda.gov.tw/data/opendata/export/20/csv （資料集頁面：https://data.gov.tw/dataset/8543 ）
2. 改名為 `tfda_nutrition_20261214.csv`，放進 `data/raw/`。檔名是原訂計畫的日期，**實際下載日是 2026-12-15**。
3. 不要用 Excel 開啟後再存檔，否則編碼和內容可能改變。
4. 算出指紋，和 `docs/sha256.txt` 比對：
   - Windows：`certutil -hashfile data\raw\tfda_nutrition_20261214.csv SHA256`
   - Mac：`shasum -a 256 data/raw/tfda_nutrition_20261214.csv`

指紋應為 `8f6ce23302a929326786824e988c1a874811e01cc71a3f169dee97d6173d414b`。如果不同，代表食藥署更新過資料，重跑的數字可能和報告不同。

#### 環境
- Windows 11、R 4.6.1、Python 3.14.6（Anaconda 為本體，套件裝在 .venv）
- R 套件版本見 results/sessionInfo_R.txt；Python 套件見 requirements.txt

#### 安裝
R：在 RStudio 開啟專案後，Console 先執行 install.packages("renv")（只需一次），再執行 renv::restore()；第一次會問要不要啟用專案，選 1，R 重新啟動後再執行一次 renv::restore()
Python：
    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
（若 RStudio Console 執行 Python 出現找不到 DLL，請直接用 Terminal 執行。）

#### 執行順序
1. python scripts/01_screen_foods.py      產生查證表
2. python scripts/02_build_handoff.py     產生 foods.csv、exercises.csv、params.json
3. 在 RStudio Source scripts/03_simulate.R 產生 results/ 與 figures/
4. python scripts/04_check_python.py      產生 tests/test_results.csv

#### 大致執行時間
| 步驟 | 時間 | 量測環境 |
|---|---|---|
| 01、02 | 未量測 | — |
| 03 模擬與圖表 | 約 7 秒 | 組員 B 的電腦（Windows 11、R 4.6.1），12/23 以 `system.time()` 量測 |
| 03 模擬與圖表 | 約 11 秒 | 組員 A 的電腦（Windows 11、R 4.6.1），12/23 非作者重跑時以 `system.time()` 量測 |
| 04 核對 | 約 1 秒 | 雲端 Linux，12/23 由 Claude 量測 |

03 的時間是用 12/22 改圖前的版本量的；模擬計算和現在相同，只有圖表的畫法不同。現在的版本在雲端 Linux 也約 7 秒。實際時間依電腦而異。

#### 最小示例與預期輸出
雞排（生雞腿肉）× 慢跑的中位數約 29.8 分鐘（90% 範圍 16.4–54.0），重跑的差距應在 2% 以內。

#### 網路、API 與成本
- 只有第 1 步下載食藥署原始檔需要網路；`data/processed/` 已附處理好的檔案，離線時可直接從第 3 步開始。
- 不使用任何 API 或付費服務；網站開啟後不發出網路請求。
- AI 只用在開發與撰寫過程（見 `docs/ai-log/`），重跑結果不需要 AI。

#### 亂數
種子 20261212、模擬 100,000 次；R 與 Python 的亂數不同，用 T04、T05 的容差比對。

#### 已知限制
- 食藥署資料多為生的或冷凍未烹調的食品
- 總碳水化合物沒有標準差，以同品項其他營養素的平均 CV 補上
- 熱量 SD 的推算假設三大營養素彼此獨立
- 配速固定，不當作誤差
- 油炸花生仁一份 150 克（食藥署每單位重）可能是一整包；只吃 30 克時，它和雞排、蔥油餅、肉包、珍奶的比較會變得不可靠
- 滷蛋白的熱量 CV 只有 0.5%，是 2 筆抽驗剛好接近，不代表熱量真的這麼固定

## 系統流程

![系統流程與 R／Python 分工](docs/diagrams/system_flow_light.svg)

圖中各步驟都已完成。AI 協作流程與人工決策點見 [`docs/diagrams/ai_workflow_light.svg`](docs/diagrams/ai_workflow_light.svg)。修改圖的內容只改 `docs/diagrams/make_diagrams.py`，再執行 `python docs/diagrams/make_diagrams.py`。

## 資料夾結構

```
data/raw/          原始資料（唯讀，不在 repo；下載步驟見「資料與程式（組員 B）」）
data/processed/    由程式產生的資料檔：foods.csv、exercises.csv、params.json 與篩選紀錄
data/demo/         網站開發用的示範資料
scripts/           組員 B：01、02 資料處理（Python）、03 模擬與圖表（R）、04 核對（Python）
python/            組員 A：06 產生網站資料、snackdata.py 讀檔
sim/               11/28 最早驗證「個人差異抵消」的 Python 與 R 模擬
results/ figures/  模擬結果與圖表
site/              成果網站（index.htm 與 assets/）
skills/            AI skill
tests/             測試與紀錄
docs/              規格書、手冊、大綱、會議紀錄、AI 協作紀錄
docs/diagrams/     流程圖（make_diagrams.py 產生，網站／報告／簡報共用）
```

## AI 使用

本專案大量使用 AI（Claude；Gemini 曾用於生成插圖，12/15 決定不採用），所有使用都記錄在 `docs/ai-log/`，總表見 `docs/ai-log/00_summary.md`。AI 產出皆經人工審查與測試驗證；人工決策與修正案例見 `02_spec_decisions.md`、`04_testing_debugging.md`。

## 已知問題與限制

- 每份克數取自食藥署「每單位重」；網站的小、中、大份是 0.75、1.00、1.25 倍的假設情境。油炸花生仁一份 150 克（935 大卡），可能是一整包的量。
- 食藥署資料多為未烹調的食材（例如「雞排」是生雞腿肉、未油炸），實際吃到的熱量通常更高。
- 食藥署資料樣本數小（6 項中 5 項只有 2 筆抽驗），CV 估計不穩定；總碳水化合物沒有標準差，以同品項其他營養素的平均 CV 補上。
- MET 值是族群平均，個人差異以文獻參數近似；未校正 Byrne (2005) 所報告的平均偏差（安靜消耗比 1 MET 低約 20%），這個偏差對運動消耗換算的影響方向與大小不確定；且假設個人差異與體重無關。
- 食物熱量的誤差只含成分抽驗差異、不含份量差異，範圍與可靠度應視為樂觀（下限）估計；臨界誤差本身不受影響，但用來對照的資料誤差範圍同樣未含份量差異。
- 運動消耗以毛 MET 計算（含安靜代謝），分鐘數比淨 MET（MET − 1）少約 13%（慢跑）到 25%（騎腳踏車）。
- 三大營養素的標準差假設彼此獨立。
- 結果僅供參考，不是醫療或營養建議。

## 交件版本

- 最終版本標籤：`final-v1.0`（交件前建立）
- 對應 commit：見 [release 頁面](https://github.com/Suis-coder/statsoft-snack-calorie/releases)
