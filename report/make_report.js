// 期末報告骨架（Word）。組員 A 負責章節為 AI 初稿；組員 B 章節與所有數據處為待填（黃色標示）。
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, LevelFormat, PageNumber, Footer, Header, ImageRun,
} = require("docx");

const FONT = { ascii: "Calibri", hAnsi: "Calibri", eastAsia: "Microsoft JhengHei" };
const t = (text, o = {}) => new TextRun({ text, font: FONT, size: 24, ...o });
const todo = (text) => new TextRun({ text: "【待填】" + text, font: FONT, size: 24, highlight: "yellow" });
const draftB = (text) => new TextRun({ text: "【AI 初稿，待組員 B 審】" + text, font: FONT, size: 20, color: "8A5A00", italics: true });
const draft = (text) => new TextRun({ text: "【AI 初稿，組員 A 修改】" + text, font: FONT, size: 20, color: "8A5A00", italics: true });
const P = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [t(runs)], spacing: { after: 120, line: 360 }, ...o });
const H1 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text: s, font: FONT })] });
const H3 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [new TextRun({ text: s, font: FONT })] });
const H2 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: s, font: FONT })] });
const B = (runs) => new Paragraph({ numbering: { reference: "bul", level: 0 }, children: Array.isArray(runs) ? runs : [t(runs)], spacing: { after: 60, line: 340 } });
const cap = (s) => new Paragraph({ alignment: AlignmentType.CENTER, children: [t(s, { size: 20, bold: true })], spacing: { before: 60, after: 160 } });

// 流程圖：由 docs/diagrams/make_diagrams.py 產生（白底版），寬度配合 A4 內容寬（約 600 px）
const FIG = (file, w, h, alt, dir = "docs/diagrams/") => new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120 }, children: [
  new ImageRun({ type: "png", data: fs.readFileSync(__dirname + "/../" + dir + file),
    transformation: { width: w, height: h }, altText: { title: alt[0], description: alt[1], name: file } }),
] });
const W = 9026; // A4 內容寬度（左右邊界各 1 吋）
const border = { style: BorderStyle.SINGLE, size: 4, color: "999999" };
function table(headers, rows, widths) {
  const cell = (txt, w, head) => new TableCell({
    width: { size: w, type: WidthType.DXA },
    borders: { top: border, bottom: border, left: border, right: border },
    shading: head ? { type: ShadingType.CLEAR, fill: "EDE7F6", color: "auto" } : undefined,
    margins: { top: 60, bottom: 60, left: 100, right: 100 },
    children: [new Paragraph({ children: Array.isArray(txt) ? txt : [t(txt, { size: 21, bold: !!head })] })],
  });
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, widths[i], true)) }),
      ...rows.map((r) => new TableRow({ children: r.map((c, i) => cell(c, widths[i], false)) }))],
  });
}

const children = [
  // 封面資訊
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 200 },
    children: [new TextRun({ text: "一份宵夜要運動多久？", font: FONT, size: 44, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 },
    children: [new TextRun({ text: "熱量換算的不確定性與比較可靠度", font: FONT, size: 36, bold: true })] }),
  P([t("115-1 程式設計與統計軟體 期末專題｜組別 "), todo("G__")], { alignment: AlignmentType.CENTER }),
  P([t("成員："), todo("姓名、學號")], { alignment: AlignmentType.CENTER }),
  P([t("成果網站、GitHub repo 與影片連結："), todo("交件版本確定後填入")], { alignment: AlignmentType.CENTER }),

  H1("摘要"),
  P([draft("與網站摘要共用。")]),
  P("常見的「一份宵夜要跑幾分鐘」忽略了熱量誤差與個人代謝差異。本專題以食藥署食品營養成分資料集的 6 種宵夜與 2024 Adult Compendium 的 MET 值，用對數常態模型合併兩種誤差。體重 60 公斤慢跑時，一份雞排（生雞腿肉）的單點換算是 31 分鐘，90% 範圍卻是 16–54 分鐘；6 種宵夜的上下限相差 1.9 到 4.7 倍。15 組比較中有 9 組可靠度達 90%，但都是熱量相差 3 倍以上的組合；熱量在 189–271 大卡的 4 種宵夜彼此比較，可靠度只有 54–73%。限制是多數品項只有 2 筆抽驗、多為未烹調食材、未含份量差異。"),

  H1("1  動機與問題"),
  P([draft("")]),
  P("網路上常把食物熱量換算成運動時間，例如「一份雞排要慢跑多少分鐘」。這種「運動熱量當量」（Physical Activity Calorie Equivalent, PACE）甚至被提議印在食品標示上。Daley 等人（2020）的統合分析發現，與其他標示或不標示相比，附上 PACE 標示時每餐被選擇的熱量平均約少 65 大卡；Seyedhamzeh 等人（2018）則發現，若只跟「只標熱量」比較，PACE 標示沒有顯著的額外效果。也就是說，PACE 可能有助於減少熱量選擇，但相對於熱量標示的額外效果仍不明確。"),
  P("不論效果如何，這類換算幾乎都只給一個數字，忽略了兩種不確定性：同一種食物每次的熱量並不相同（Urban 等人在 2011 年實測 269 項餐廳餐點，整體平均與標示接近，但有 19% 的餐點比標示多出 100 大卡以上），以及每個人運動時的消耗也不同。單一數字因此可能給人過度精確的印象。"),
  P("本專題提出兩個問題："),
  B("一份宵夜相當於多少運動？考慮食物熱量與個人代謝的不確定性後，答案應該是一個範圍，範圍有多大？"),
  B("兩份宵夜的比較可不可靠？「A 比 B 需要更多運動」這個判斷，在多大的熱量誤差內仍然成立？"),
  P("基準方法是常見的單點換算（只用標示熱量、不考慮誤差）；主要指標是運動分鐘數的 90% 範圍、兩兩比較的可靠度，以及使可靠度掉到 90% 以下的「臨界誤差」。"),

  H2("1.1  題目怎麼來的：比較過的方案"),
  P("題目經過幾次轉折，每次都由組員的質疑或可行性檢查引發（過程記錄在 docs/ai-log/01）："),
  B([t("起點：", { bold: true }), t("最初的構想是「宵夜運動債機器人」：輸入宵夜，回答要運動多久。檢查後發現這只是套公式換算，拿掉統計也一樣能做，不符合期末專題要以統計為核心的要求，因此拿掉機器人，改成分析加互動網站。")]),
  B([t("研究問題的轉向：", { bold: true }), t("AI 起初假設「一般人都把熱量換算當成精確數字」，但沒有查證。組員 A 質疑：「誤差本來就很大，應該沒人會這樣想」。這個質疑讓問題從「換算準不準」改成「兩份宵夜的比較可不可靠」，是本專題的轉捩點。")]),
  B([t("放棄的方案：", { bold: true }), t("自行秤重測量熱量（沒有設備，做不到）；改做其他題目（組員希望保留食物與運動的主題）；「最佳運動組合」（答案必然是全做 MET 最高的運動，統計上沒有意義）；「單點換算低估的機率」（分布是自己設定的，答案也被設定決定，屬於循環論證）。")]),
  B([t("最後的方案：", { bold: true }), t("以食藥署資料庫中多次抽驗的標準差估計熱量誤差，並用「臨界誤差」反過來問：誤差要多大，結論才會失效。這樣即使不知道真實誤差，也能判斷結論穩不穩。")]),

  H1("2  資料"),
  P([t("負責：組員 B。", { bold: true }), todo("依 docs/handbook_data_analysis.md 步驟 1–3 撰寫。")]),
  B([t("食藥署「食品營養成分資料集」：下載日期、選入品項與篩選規則（三大營養素樣本數 ≥ 2）、"), todo("選入的品項與理由")]),
  B([t("熱量 CV 的計算：熱量＝4×蛋白質＋9×脂肪＋4×碳水，標準差由三大營養素的標準差推算（假設彼此獨立）；碳水沒有標準差時，以同品項其他營養素的平均 CV 補上；自算熱量與食藥署公布值相差在 2.3% 以內。"), todo("組員 B 補充遇到的資料問題與處理方式")]),
  B([t("每份克數：食藥署「每單位重」或自訂標準份（小、中、大＝0.75、1.00、1.25 倍）；"), todo("各品項來源")]),
  B([t("2024 Adult Compendium：四種運動的 MET 值與代碼；"), todo("查詢日期與數值")]),
  B("個人代謝差異：Byrne 等人（2005）安靜能量消耗 0.84 ± 0.16 kcal/kg/h，CV 約 19%。"),
  cap("表 1　資料來源、用途與授權【待填】"),

  H1("3  方法與假設"),
  P([t("負責：組員 B。", { bold: true }), todo("撰寫以下內容，並附公式推導。")]),
  H2("3.1  方法上的選擇與理由"),
  P([draftB("以下依 AI 協作紀錄整理。")]),
  B([t("為什麼用對數常態：", { bold: true }), t("熱量的誤差是「乘上去的」（多一成、少兩成），而且熱量不會是負數，對數常態剛好符合這兩點；也讓運動時間、機率都有精確公式。")]),
  B([t("意外的發現：", { bold: true }), t("最早用 Python 與 R 跑模擬時發現，同一個人比較兩份宵夜，個人代謝差異會完全抵消。因此比較的可靠度有精確公式，可以拿模擬來驗證，而不只是相信模擬。")]),
  B([t("平均數還是中位數：", { bold: true }), t("規格書原本把標示熱量當中位數，組員 B 的 R 模擬則當平均數。12/15 合併資料時才發現兩邊對不上；討論後統一用平均數，理由是食藥署的數值本來就是多次抽驗的平均，Byrne 等人的數字也是平均 ± 標準差。改完後網站與 R 的結果一致，用舊定義比對則有 28 項不符。")]),
  B([t("為什麼網頁用公式、報告用模擬：", { bold: true }), t("兩條路線由不同成員、用不同語言與方法計算，結果一致才代表兩邊都算對（第 6 章）。")]),
  B([t("參數只用有出處的：", { bold: true }), t("另一個 AI 曾給出一組參數，查證後只保留有原始文獻的 Byrne 等人（2005）；沒有來源的 PERT 設定不採用。")]),
  H2("3.2  模型與公式"),
  B("誤差模型：實際熱量＝標示熱量 × exp(σ_f Z − σ_f²／2)；運動消耗＝MET × 體重 × 時間 × exp(σ_p Z − σ_p²／2)；σ＝√ln(1＋CV²)。兩個誤差因子的平均都是 1，也就是把標示熱量與個人消耗率當作平均數：食藥署的數值是多次抽驗的平均，Byrne 等人的 0.84 ± 0.16 也是平均與標準差。運動消耗以毛 MET 計算（含安靜代謝），與常見的換算方式一致。"),
  B("問題一的精確解：運動時間為對數常態，中位數＝T₀ × exp((σ_p² − σ_f²)／2)，90% 範圍＝中位數 × exp(±1.645 √(σ_f² ＋ σ_p²))；T₀＝熱量 ÷（MET × 體重）× 60 為常見的單點換算。"),
  B("有用的性質：同一人做同一種運動比較兩份宵夜時，體重、個人代謝倍率與 MET 同時出現在兩邊而抵消，因此 P(A＞B)＝Φ((ln(L_A／L_B) − (σ_A² − σ_B²)／2)／√(σ_A²＋σ_B²))，與體重無關。兩份誤差相同時平移項為 0；熱量相同但 A 的誤差較大時，A 的中位數較低，P(A＞B) 會略低於 50%。式中 σ_A、σ_B 只含食物熱量的誤差 σ_f；個人差異 σ_p 已經抵消。"),
  B("臨界誤差：σ*＝|ln(L_A／L_B)|／(√2 × 1.2816)，並換算成相對誤差 √(exp(σ*²)−1)。此式假設兩份食物的誤差相同（σ_A＝σ_B），此時平移項為 0。"),
  B([t("R 與 Python 分工（組員 B 實際做法）：Python 篩選食藥署資料並產生資料檔，R 執行 10 萬次模擬並繪圖，Python 再獨立重算核對；結果見第 6 章。"), todo("組員 B 確認文字")]),

  H1("4  系統設計"),
  P([draft("依「需求 → 理念 → 功能 → 架構」的順序撰寫（12/22 組員 A 決定）。")]),
  H2("4.1  使用者與問題"),
  P("主要使用者是想知道「一份宵夜要運動多久」的一般人，以及評分與互評的老師和同學。常見的換算只給一個數字，例如「一份雞排要跑 30 分鐘」，讓人以為很精確；實際上熱量有抽驗差異，每個人的代謝也不同。使用者真正會問的有三個問題：我吃的這份要運動多久？今天的運動夠不夠？兩份宵夜哪一份熱量比較高？網站就以這三個問題設計三個工具，各放在一個分頁。"),
  H2("4.2  設計理念"),
  B([t("誠實呈現不確定性：", { bold: true }), t("結果一律給範圍或機率。計算出的機率不寫成 0% 或 100%，而寫「不到 1%」「超過 99%」，避免誇大確定性。")]),
  B([t("即時且可重現：", { bold: true }), t("網頁只用第 3 章的精確公式，不在瀏覽器中跑模擬；同樣的輸入永遠得到同樣的數字，因此能和 R 模擬逐一核對。")]),
  B([t("打開就能用：", { bold: true }), t("單一 index.htm，解壓縮後雙擊即可離線使用；不連外部網路，不使用 cookie 或任何儲存，體重只在瀏覽器中計算。")]),
  B([t("一頁一件事：", { bold: true }), t("每個工具一個分頁，可以單獨使用；工具之間記住上一個選的宵夜，切換時不必重選。")]),
  B([t("只講統計，不給建議：", { bold: true }), t("用「相當於」而不用「抵掉」「還債」；每頁註明結果是統計推估，不是醫療或營養建議。")]),
  B([t("可驗證：", { bold: true }), t("公式（model.js）和畫面（app.js）分開，公式可以單獨測試；網頁資料由程式從資料檔產生，不可手改。")]),
  H2("4.3  功能"),
  P("以下每個功能列出它回答的問題、使用者怎麼操作、顯示什麼、背後的計算，以及對應的設計理念。"),
  H3("宵夜換算（#convert）"),
  B([t("問題：", { bold: true }), t("我吃的這份宵夜，要運動多久？")]),
  B([t("操作：", { bold: true }), t("選宵夜，輸入體重（30–150 公斤），選份量（小、中、大份）。")]),
  B([t("顯示：", { bold: true }), t("慢跑分鐘數的 90% 範圍與最可能的分鐘數，並列出常見的單點換算作對照；四種運動的範圍長條圖；品項的資料說明，例如「生肉未油炸」與食藥署樣本數。")]),
  B([t("計算：", { bold: true }), t("第 3 章問題一的精確解（中位數與 90% 分位數）。")]),
  B([t("理念：", { bold: true }), t("誠實呈現不確定性：用單點換算對照，讓使用者看到範圍有多寬。")]),
  H3("運動夠不夠（#enough）"),
  B([t("問題：", { bold: true }), t("今天做的運動，相當於這份宵夜嗎？還差多少？")]),
  B([t("操作：", { bold: true }), t("選宵夜，輸入四種運動各幾分鐘（0–180，每次加減 5）。")]),
  B([t("顯示：", { bold: true }), t("「相當於這份宵夜」的機率、機率條與 90% 參考線，以及要達到 90% 還需慢跑幾分鐘。可以把結果整理成一張只有數字的摘要卡，複製文字或下載圖片，離線也能用。")]),
  B([t("計算：", { bold: true }), t("運動消耗與宵夜熱量兩個對數常態分布的比較；達標分鐘數由 90% 的分位數反推。")]),
  B([t("理念：", { bold: true }), t("誠實呈現不確定性：給機率，而不是「夠／不夠」；只講統計：用詞中性。")]),
  H3("兩份比較（#compare）"),
  B([t("問題：", { bold: true }), t("A 真的比 B 熱量高嗎？")]),
  B([t("操作：", { bold: true }), t("選 A 與 B；可以拖動誤差滑桿（0–40%），看誤差變大時可靠度怎麼下降。")]),
  B([t("顯示：", { bold: true }), t("可靠度、判斷句（可靠度達 90% 才寫「可以放心比較」）、臨界誤差、兩份熱量的分布曲線；下方是全品項比較矩陣，點一格就把那兩份帶入 A 與 B。")]),
  B([t("計算：", { bold: true }), t("P(A＞B) 的精確公式與臨界誤差。體重和個人差異在比較時會抵消，所以這個工具不需要輸入體重。")]),
  B([t("理念：", { bold: true }), t("誠實呈現不確定性與可驗證：矩陣讓評分者一次看到全部 15 組比較。")]),
  H3("首頁、研究結果與專題資訊"),
  P("首頁讓人 10 秒內看懂重點：題目、關鍵數字（單點 31 分鐘 vs. 範圍 16–54 分鐘）、摘要與五張入口卡片。「研究結果」放組員 B 的圖與結論；「專題資訊」集中指引要求的其餘六個區塊，評分者不用猜位置。指向區塊的網址（例如 #ai）會自動切到所在的分頁。"),
  FIG("site_convert.png", 600, 375, ["網站畫面：宵夜換算分頁", "上方是六個分頁；宵夜換算分頁選了雞排（生雞腿肉），右側顯示慢跑 16–54 分鐘（90% 範圍）、最可能 30 分鐘，並列出單點換算 31 分鐘。"], "report/assets/"),
  cap("圖 1　網站畫面：「宵夜換算」分頁（體重 60 公斤、中份）"),
  H2("4.4  系統架構"),
  P("網站分成資料、公式、畫面三層，每一層各自有對應的檢查（表 2）。瀏覽器以本機檔案開啟網頁時不允許讀取 CSV 或 JSON，因此資料改成由程式產生的 JavaScript 檔載入。"),
  table(["檔案", "負責什麼", "怎麼檢查"], [["index.htm", "六個分頁的結構與文字", "—"], ["assets/style.css", "版面、配色、手機版", "—"], ["assets/data.js", "6 種宵夜、4 種運動與參數；由 python/06_make_datajs.py 從組員 B 的資料檔產生", "不可手改；AI skill 檢查與資料檔一致"], ["assets/model.js", "全部公式：Φ、運動範圍、組合機率、兩份比較、臨界誤差", "13 項單元測試；與 40 萬次模擬及組員 B 的 R 結果比對"], ["assets/app.js", "畫面、分頁切換、三個工具共用的選擇、結果摘要卡", "瀏覽器自動測試，比對 420 項畫面數字"], ["assets/chart.umd.min.js", "Chart.js 4.6.3（MIT），放在網站資料夾中", "—"]], [2200, 4026, 2800]),
  cap("表 2　網站的模組與檢查方式"),
  FIG("system_flow_light.png", 600, 340, ["系統流程與 R／Python 分工",
    "資料來源經 Python 整理成三個資料檔；分析線由組員 B 用 R 模擬並畫圖、Python 獨立重算核對；網站線由組員 A 轉成 data.js，網頁以精確公式計算；AI skill 核對兩者。虛線為規劃中。"]),
  cap("圖 2　系統流程與 R／Python 分工（虛線為尚未完成的步驟；狀態截至 12/15）"),
  P("圖 2 顯示兩條獨立的路線：分析線用模擬產生報告的結果，網站線只用精確公式即時計算。兩條路線讀同一組資料檔、彼此不共用程式，因此可以互相核對；AI skill 負責把網頁的數字與模擬結果比對。"),
  H2("4.5  不做的事"),
  B([t("不在瀏覽器中跑模擬：", { bold: true }), t("精確公式更快，而且每次結果一樣，才能逐項核對。")]),
  B([t("不使用伺服器與外部網路：", { bold: true }), t("成果要能放在老師的雲端硬碟並離線開啟。")]),
  B([t("不儲存任何輸入：", { bold: true }), t("保護隱私；工具之間的「記住選擇」只在網頁開著時有效。")]),
  B([t("不給飲食或減重建議：", { bold: true }), t("本工具只呈現統計推估。")]),
  B([t("不做多份宵夜加總：", { bold: true }), t("兩份以上加總沒有精確公式，需要近似或模擬，會破壞「即時且可重現」的理念。")]),

  H2("4.6  設計怎麼演變"),
  P("網站經過四次主要的調整，每次都由組員 A 審查後決定（規格書變更紀錄 v0.1–v2.0）：v0.1 功能完整但「有點陽春」，於是加入大數字卡、提示文字與輕量動畫；中期加入組員 A 構想的「角色卡」與 AI 生成的插圖；完成後重新評估，認為插圖風格不夠專業、會分散對統計的注意，改成只有數字的結果摘要卡；最後因為所有內容混在同一頁、功能沒有分開，改成六個分頁、三個獨立工具。"),

  H1("5  結果"),
  P([t("負責：組員 B。", { bold: true }), draftB("數字取自組員 B 的 results/ 與 figures/；體重 60 公斤、中份。圖中的「炸雞排」即雞排（生雞腿肉），待組員 B 更新圖。")]),
  H2("5.1  一份宵夜相當於多少運動"),
  P("圖 3 是 6 種宵夜換算成 4 種運動的分鐘數，點是中位數，線是 90% 範圍。以慢跑為例，雞排（生雞腿肉）的單點換算是 31 分鐘，90% 範圍是 16–54 分鐘。範圍最寬的是蔥油餅，15–73 分鐘，上下限相差約 4.7 倍，因為它的熱量 CV 最高（45%）。"),
  FIG("fig1_minutes.png", 600, 375, ["各宵夜換算成運動的分鐘數", "6 種宵夜、4 種運動；點為中位數，線為 90% 範圍。慢跑時雞排約 16–54 分鐘，油炸花生仁約 92–174 分鐘，滷蛋白約 3–5 分鐘。"], "figures/"),
  cap("圖 3　各宵夜換算成運動的分鐘數（體重 60 公斤、中份；點＝中位數，線＝90% 範圍；6 品項 × 4 運動）"),
  P("資料：食藥署食品營養成分資料集（2026-12-15 下載）、2024 Adult Compendium、Byrne 等人（2005）；組員 B 以 R 模擬 10 萬次（亂數種子 20261212）", { alignment: AlignmentType.CENTER }),
  P("範圍有一個下限：即使熱量完全沒有誤差，光是個人代謝差異（CV 19%）就讓上下限相差約 1.9 倍。油炸花生仁與滷蛋白的熱量 CV 只有 4% 和 0.5%，範圍幾乎全來自個人差異，上下限都約差 1.9 倍。"),
  P("個人差異這個假設的影響（10%–25%）與份量情境見附圖 1。"),
  H2("5.2  兩份宵夜的比較可不可靠"),
  P("以各品項自己的熱量 CV 計算 15 組兩兩比較（完整列表見附表 1），9 組的可靠度達 90% 以上，6 組未達。可靠的 9 組都包含油炸花生仁（935 大卡）或滷蛋白（28 大卡），熱量相差 3 倍以上。未達的 6 組全是熱量在 189–271 大卡之間的 4 種宵夜彼此比較，可靠度只有 54–73%；即使蔥油餅比肉包多 44% 熱量，可靠度也只有 73%。"),
  P("圖 4 假設兩份宵夜的熱量 CV 相同，把 CV 從 0% 掃到 40%。可靠的 9 組在整個範圍內都維持 90% 以上；另外 6 組的臨界 CV 介於 2% 到 22%，其中 5 組不超過 20%。食藥署資料推算的平均 CV 約 20%（圖中藍色點線），所以這 5 組在一般的誤差水準下就已經分不出來。"),
  FIG("fig2_critical_scan.png", 600, 375, ["臨界誤差掃描", "15 組比較的可靠度隨熱量 CV 從 0% 到 40% 下降；紅色虛線為 90% 門檻，藍色點線為資料平均 CV 約 20%。熱量幾乎相同的肉包與珍珠奶茶在 CV 2% 時就降到約 55%。"], "figures/"),
  cap("圖 4　熱量誤差多大時比較就不可靠（每條線為一組比較；紅虛線＝90% 門檻，藍點線＝資料平均 CV）"),
  P("例如肉包（189 大卡）與珍珠奶茶（190 大卡）的可靠度只有 54%，等於擲硬幣；蔥油餅標示比雞排（生雞腿肉）多 18%，但雞排實際比較高的機率仍有 41%；油炸花生仁與蔥油餅熱量差 3.4 倍，可靠度超過 99%。"),
  P("小結：熱量差好幾倍的比較不受誤差影響；但常見宵夜的熱量往往很接近，這時「A 比 B 要多跑幾分鐘」的說法並不可信。"),

  H1("6  測試與 AI 驗證"),
  P([draft("以下為 12/15 換成組員 B 真實資料後的結果。")]),
  P("數字的正確性以三層互相獨立的方式驗證："),
  table(["層次", "方法", "結果"], [
    ["公式", "網站精確公式與 40 萬次蒙地卡羅模擬比較", "分位數相對差 < 0.1%；機率差 < 0.1 個百分點"],
    ["語言", "組員 B：R 模擬 vs. Python 獨立重算（T04、T05）", "分位數最大相對差 0.54%；機率最大差 0.0041"],
    ["網站 vs. R", "網站精確公式 vs. 組員 B 的 R 模擬（24 組分鐘數、15 組比較）", "分位數最大相對差 0.56%；機率最大差 0.0033"],
    ["畫面", "瀏覽器自動點擊所有組合，畫面數字與 Python 獨立計算比對", "420 項，0 項不符"],
  ], [1500, 4826, 2700]),
  cap("表 3　三層驗證"),
  P("「測試通過」不代表程式正確，也可能是測試寫錯，因此另做突變測試：故意把網頁公式的係數 1.645 改成 1.60，比對測試抓到 96 項不符；把中位數改回舊的定義（標示熱量當中位數），與 R 的比對抓到 28 項不符。兩者都證明測試確實有效。"),
  P("自動測試全部通過後，組員 A 實際操作網站仍發現三個問題，例如還沒選第二份宵夜時誤差滑桿就提早出現。原因是自動測試與程式出自同一個 AI，帶著相同的假設；修正後都已補進自動測試。AI 自行查核另修正了八個問題，包括極端機率被顯示成 100%、比較矩陣的顏色對比不足等。"),
  P("我們把數值核對的流程整理成一個 AI skill（skills/web-sim-crosscheck），並做了兩次使用：一次為正常情境；另一次模擬 CSV 已更新但網頁資料沒有重新產生，技能在第 2 步就停止並指出是哪一筆資料不一致，而不是只回報 64 項數字對不上。"),
  FIG("ai_workflow_light.png", 600, 287, ["AI 協作流程與人工決策點",
    "Define、Plan、Review、Code、Test、Reflect 六個階段，各列出 AI 的產出、人工決策與證據檔案；測試失敗時回到實作修正後重跑。"]),
  cap("圖 5　AI 協作流程與人工決策點（★ 為人工決策；證據檔案見 GitHub repo）"),
  P([t("AI 協作方面，研究問題的轉向、規格書 12 項決定中有 8 項未照 AI 建議，以及上述手動測試，都記錄在 docs/ai-log/。"), todo("組員 B 的 AI 使用與 T01–T06 結果")]),

  H1("7  限制與反思"),
  P([draft("")]),
  B("每份克數部分為假設值，不同店家份量差異可能大於我們的設定。"),
  B("樣本數：6 個品項中有 5 個在食藥署只有 2 筆抽驗（珍珠奶茶 4 筆），這是資料來源本身的限制。樣本數 2 時，標準差的 90% 信賴區間約為估計值的 0.5 到 16 倍，因此資料算出的 CV 只當參考點；結論以臨界誤差為主：組員 B 的掃描顯示，15 組比較中有 9 組即使兩份的 CV 都高到 40%（掃描上限），可靠度仍在 90% 以上，不受 CV 估計不準的影響；其餘 6 組的臨界 CV 介於 2% 到 22%，結論取決於 CV 的大小。"),
  B("食藥署資料多為生的或未烹調的食品，例如「雞排」是生雞腿肉、未裹粉油炸，蔥油餅未煎；實際吃到的熱量通常更高，分鐘數應視為偏低的估計。網站把該品項標為「雞排（生雞腿肉）」並顯示資料說明。"),
  B("MET 是族群平均；個人差異以一篇文獻的安靜代謝資料近似，未必能代表運動中的差異。"),
  B("份量：σ_f 只包含每 100 克成分的抽驗差異，不包含份量差異（份量由使用者選小、中、大），因此運動時間範圍偏窄，「資料估計誤差下的可靠度」偏樂觀，應視為下限估計。臨界誤差不受影響，因為它問的是誤差多大會使結論失效，不依賴 σ_f 的估計值；但圖 5 標出的資料 CV 範圍同樣未含份量差異，判讀時應考慮實際誤差可能更大。"),
  B("毛 MET：毛 MET 包含不運動也會消耗的安靜代謝；若只計算額外消耗（MET − 1），分鐘數會更長。毛 MET 算出的分鐘數比淨 MET 少約 14%（慢跑）到 23%（快走）。"),
  B("Byrne 等人（2005）發現實際安靜消耗平均比 1 MET 的標準值低約 20%。我們只採用其個人變異（CV 約 19%）作為近似，並未校正平均偏差；這個偏差對運動消耗換算的影響方向與大小不確定。此外，個人差異與身體組成相關，但模型假設它與體重無關。"),
  B("三大營養素的標準差假設彼此獨立；實際上可能正相關（例如水分含量）也可能負相關（例如配方取捨），方向無法確定。"),
  B("本工具的結果只供參考，不是醫療或營養建議。"),
  B([todo("兩人各自的 AI 協作反思（各 2–3 句）")]),

  H1("8  分工"),
  table(["成員", "負責項目", "審查人"], [
    [[todo("組員 A 姓名")], "規格書、網站（vibe coding）、README、AI 協作文件、AI skill、簡報；報告第 1、4、6、8 章", "組員 B"],
    [[todo("組員 B 姓名")], "資料處理（Python）、模擬與圖表（Python＋R）、資料字典、測試 T01–T06；報告第 2、3、5 章", "組員 A"],
  ], [2000, 5526, 1500]),
  cap("表 4　分工"),

  H1("參考資料"),
  P("Byrne, N. M., Hills, A. P., Hunter, G. R., Weinsier, R. L., & Schutz, Y. (2005). Metabolic equivalent: One size does not fit all. Journal of Applied Physiology, 99(3), 1112–1119."),
  P("Daley, A. J., McGee, E., Bayliss, S., Coombe, A., & Parretti, H. M. (2020). Effects of physical activity calorie equivalent food labelling to reduce food selection and consumption: Systematic review and meta-analysis of randomised controlled studies. Journal of Epidemiology and Community Health, 74(3), 269–275."),
  P("Seyedhamzeh, S., Bagheri, M., Keshtkar, A. A., Qorbani, M., & Viera, A. J. (2018). Physical activity equivalent labeling vs. calorie labeling: A systematic review and meta-analysis. International Journal of Behavioral Nutrition and Physical Activity, 15, 88."),
  P("Urban, L. E., et al. (2011). Accuracy of stated energy contents of restaurant foods. JAMA, 306(3), 287–293."),
  P([t("衛生福利部食品藥物管理署。食品營養成分資料集。政府資料開放平臺，資料集 8543。"), todo("下載日期")]),
  P([t("2024 Adult Compendium of Physical Activities。"), todo("網址與查詢日期")]),
  H1("附錄"),
  H2("A. 補充結果"),
  table(["甲", "乙", "甲（大卡）", "乙（大卡）", "可靠度", "≥ 90%", "臨界 CV"], [["肉包", "珍珠奶茶", "189", "190", "54%", "否", "2%"], ["雞排（生雞腿肉）", "蔥油餅", "230", "271", "59%", "否", "10%"], ["雞排（生雞腿肉）", "珍珠奶茶", "230", "190", "67%", "否", "12%"], ["雞排（生雞腿肉）", "肉包", "230", "189", "68%", "否", "12%"], ["蔥油餅", "珍珠奶茶", "271", "190", "72%", "否", "22%"], ["蔥油餅", "肉包", "271", "189", "73%", "否", "20%"], ["油炸花生仁", "蔥油餅", "935", "271", "超過 99%", "是", "40% 內不會"], ["雞排（生雞腿肉）", "滷蛋白", "230", "28", "超過 99%", "是", "40% 內不會"], ["油炸花生仁", "滷蛋白", "935", "28", "超過 99%", "是", "40% 內不會"], ["油炸花生仁", "肉包", "935", "189", "超過 99%", "是", "40% 內不會"], ["雞排（生雞腿肉）", "油炸花生仁", "230", "935", "超過 99%", "是", "40% 內不會"], ["油炸花生仁", "珍珠奶茶", "935", "190", "超過 99%", "是", "40% 內不會"], ["蔥油餅", "滷蛋白", "271", "28", "超過 99%", "是", "40% 內不會"], ["肉包", "滷蛋白", "189", "28", "超過 99%", "是", "40% 內不會"], ["滷蛋白", "珍珠奶茶", "28", "190", "超過 99%", "是", "40% 內不會"]], [1900, 1500, 1050, 1050, 1150, 900, 1476]),
  cap("附表 1　15 組兩兩比較（可靠度＝較確定方向的機率；臨界 CV 假設兩份誤差相同，掃描 0–40%）"),
  P("附圖 1 檢查個人差異這個假設的影響。個人差異從 10% 提高到 25% 時，雞排的慢跑 90% 範圍寬度從 33 分鐘增加到 42 分鐘；油炸花生仁則從 45 分鐘增加到 109 分鐘。熱量誤差越小的品項，結果越受個人差異的假設影響。份量改為小份（0.75 倍）或大份（1.25 倍）時，雞排的慢跑中位數分別為 22 與 37 分鐘。"),
  FIG("fig3_sensitivity.png", 600, 375, ["個人差異的敏感度", "個人代謝 CV 從 10% 到 25%，各宵夜慢跑分鐘數 90% 範圍的寬度都變寬；油炸花生仁增加最多。"], "figures/"),
  cap("附圖 1　個人差異的敏感度（慢跑分鐘數 90% 範圍的寬度；個人代謝 CV 10%、15%、19%、25%）"),
  H2("B. 資料、測試與紀錄"),
  B("資料字典：docs/data_dictionary.md；原始資料指紋：docs/sha256.txt"),
  B("測試：tests/test_results.csv（組員 B 的 T01–T08）、tests/web/README.md（網站測試紀錄）"),
  B("AI 協作紀錄與 prompt：docs/ai-log/；AI skill：skills/web-sim-crosscheck/"),
  B([t("交件版本："), todo("GitHub release 與 commit")]),
];

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 32, bold: true, color: "3A2A6B" }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 26, bold: true }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 24, bold: true, color: "3A2A6B" }, paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [{ reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
    style: { paragraph: { indent: { left: 480, hanging: 280 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [t("一份宵夜要運動多久？熱量換算的不確定性與比較可靠度", { size: 18, color: "888888" })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] }) },
    children,
  }],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(process.argv[2] || "report.docx", buf); console.log("ok"); });
