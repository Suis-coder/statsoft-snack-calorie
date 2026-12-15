## 資料與程式（組員 B）

### 資料說明
原始資料來源、SHA256 指紋、欄位定義與篩選過程，詳見 [docs/data_dictionary.md](docs/data_dictionary.md)。

### 環境
- Windows 11、R 4.6.1、Python 3.14.6（Anaconda 為本體，套件裝在 .venv）
- R 套件版本見 results/sessionInfo_R.txt；Python 套件見 requirements.txt

### 安裝
R：在 RStudio 開啟專案後，Console 執行 renv::restore()
Python：
    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
（若 RStudio Console 執行 Python 出現找不到 DLL，請直接用 Terminal 執行。）

### 執行順序
1. python scripts/01_screen_foods.py      產生查證表
2. python scripts/02_build_handoff.py     產生 foods.csv、exercises.csv、params.json
3. 在 RStudio Source scripts/03_simulate.R 產生 results/ 與 figures/
4. python scripts/04_check_python.py      產生 tests/test_results.csv

### 最小示例與預期輸出
炸雞排 × 慢跑的中位數約 29.7819219819444 分鐘（90% 區間 16.3687268409929–53.9562698114062），重跑的差距應在 2% 以內。

### 亂數
種子 20261212、模擬 100,000 次；R 與 Python 的亂數不同，用 T04、T05 的容差比對。

### 已知限制
- 食藥署資料多為生的或冷凍未烹調的食品
- 總碳水化合物沒有標準差，以同品項其他營養素的平均 CV 補上
- 熱量 SD 的推算假設三大營養素彼此獨立
- 配速固定，不當作誤差
