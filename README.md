# 宵夜熱量換算的比較可靠度分析

115-1 程式設計與統計軟體 期末專題（組別：G__）

## 專題問題

在食品熱量存在不確定性的情況下，兩種宵夜的運動換算比較（「A 比 B 需要更多運動」），
誤差要大到多少才會變得不可靠？以食藥署資料推估的實際誤差範圍來看，有多少比較仍然可靠？

- **基準方法**：單點換算（只用標示熱量，不考慮誤差）
- **指標**：每組比較的臨界誤差、實際誤差範圍內仍可靠的比較比例
- **驗證**：模擬 vs. 理論公式；Python 與 R 獨立實作交叉驗證

## 成員與分工

| 成員 | 負責項目 | 審查人 |
|---|---|---|
| | 問題與統計設計 | |
| | 資料取得與清理 | |
| | 模擬、測試與 AI 協作 | |
| | 網站、報告與簡報 | |

## 資料來源與授權

| 資料 | 提供者 | 取得方式 / 日期 | 授權 |
|---|---|---|---|
| 食品營養成分資料集 | 衛生福利部食品藥物管理署 | data.gov.tw/dataset/8543，下載日期：____ | 政府資料開放授權條款-第1版 |
| 連鎖店營養成分表 | 各業者官網 | 網址與擷取日期：____ | 待確認 |
| Adult Compendium of Physical Activities | Compendium 研究團隊 | ____ | 待確認 |

參考文獻：
- Urban LE, et al. (2011). Accuracy of stated energy contents of restaurant foods. *JAMA*, 306(3), 287–293.
- Byrne NM, et al. (2005). Metabolic equivalent: one size does not fit all. *J Appl Physiol*, 99(3), 1112–1119.

## 資料夾結構

```
data/raw/         原始資料（唯讀，不手動修改）
data/processed/   由程式產生的清理後資料
data/reference/   MET 值、對應規則等參考表
python/           Python：資料清理、食物名稱對照
R/                R：分析、敏感度圖表
sim/              模擬程式（Python 與 R 獨立實作）
tests/            測試程式與測試紀錄
skills/           AI skill（SKILL.md 與使用案例）
docs/meetings/    會議紀錄
docs/ai-log/      AI 使用紀錄與除錯紀錄
site/             成果網站 index.htm 與資源
report/  slides/  書面報告與簡報
```

## 環境與執行

- 作業系統：____
- Python：____（`pip install -r requirements.txt`）
- R：____（`renv::restore()`）

```bash
python sim/critical_error.py
Rscript sim/critical_error.R
```

亂數種子：20261128。兩種語言的亂數序列不同，比對的是結果是否在模擬誤差內一致。

## 已知問題與限制

- 目前 `sim/` 內的食物熱量為示範數字，尚未換成實際資料。
