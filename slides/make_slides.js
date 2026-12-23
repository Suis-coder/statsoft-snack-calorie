// 期末簡報（14 張，16:9）。尚待填入處以【待填】標示；配色與網站一致。
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.PPTX_SKILL_DIR + "/scripts/apply_theme.js"); // 由 pptx 技能提供

const THEME = {
  name: "Night Market",
  headFontFace: "Microsoft JhengHei", bodyFontFace: "Microsoft JhengHei",
  colors: { dk1: "1C1433", lt1: "F1ECFA", dk2: "2A1F4A", lt2: "33275A",
    accent1: "FF9A6B", accent2: "B9ADD6", accent3: "FFE3A3", accent4: "5A3A22", accent5: "8C7BC2", accent6: "E8574A",
    hlink: "FF9A6B", folHlink: "B9ADD6" },
};
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = "一份宵夜要運動多久？熱量換算的不確定性與比較可靠度";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "CONTENT", background: { color: "1C1433" },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 34, bold: true, color: "F1ECFA", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "一份宵夜要運動多久？", options: { x: 9.0, y: 7.0, w: 3.7, h: 0.35, fontSize: 12, color: "B9ADD6", align: "right", margin: 0 } } },
  ],
  slideNumber: { x: 0.6, y: 7.0, w: 0.6, h: 0.35, fontSize: 12, color: "B9ADD6" },
});

const TB = (o) => Object.assign({ isTextBox: true, margin: 0, fontSize: 24, color: "F1ECFA", valign: "top" }, o);
const todo = (s) => ({ text: "【待填】" + s, options: { color: "FFE3A3", highlight: "5A3A22" } });
function card(slide, x, y, w, h, name) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.15, fill: { color: "2A1F4A" },
    line: { color: "FF9A6B", transparency: 70, width: 1 }, objectName: name });
}
function section(title, slides) { pres.addSection({ title }); return title; }

// ---------- 1 題目 ----------
let sec = section("題目與動機");
let s = pres.addSlide({ sectionTitle: sec });
s.background = { color: "1C1433" };
s.addText("一份宵夜要運動多久？", TB({ x: 0.8, y: 1.4, w: 6.6, h: 1.1, fontSize: 40, bold: true, color: "FF9A6B" }));
s.addText("熱量換算的不確定性與比較可靠度", TB({ x: 0.8, y: 2.55, w: 6.6, h: 0.8, fontSize: 28, bold: true }));
s.addText("一份宵夜相當於多少運動，答案是一個範圍", TB({ x: 0.8, y: 3.6, w: 6.5, h: 0.6, color: "B9ADD6" }));
// 範圍示意：90% 範圍的橫條＋單點換算的位置（真實資料：雞排（生雞腿肉）、中份、60 公斤、慢跑；數字由網站公式算出）
const R1 = { lo: 16, pt: 31, hi: 54 };
card(s, 7.6, 1.5, 5.1, 3.2, "範圍示意");
s.addText("一份雞排要慢跑幾分鐘？", TB({ x: 7.9, y: 1.75, w: 4.6, h: 0.5, fontSize: 20, color: "B9ADD6" }));
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.2, y: 3.0, w: 3.9, h: 0.38, rectRadius: 0.19, fill: { color: "FF9A6B", transparency: 45 }, line: { color: "FF9A6B", width: 1 }, objectName: "90% 範圍" });
s.addShape(pres.shapes.LINE, { x: 8.2 + 3.9 * (R1.pt - R1.lo) / (R1.hi - R1.lo), y: 2.85, w: 0, h: 0.68, line: { color: "F1ECFA", width: 3 }, objectName: "單點" });
s.addText(String(R1.lo), TB({ x: 7.8, y: 3.5, w: 0.8, h: 0.45, fontSize: 20, color: "FF9A6B", align: "center" }));
s.addText(String(R1.pt), TB({ x: 8.2 + 3.9 * (R1.pt - R1.lo) / (R1.hi - R1.lo) - 0.4, y: 2.38, w: 0.8, h: 0.45, fontSize: 20, bold: true, align: "center" }));
s.addText(String(R1.hi), TB({ x: 11.7, y: 3.5, w: 0.8, h: 0.45, fontSize: 20, color: "FF9A6B", align: "center" }));
s.addText("單點換算 31 分鐘；90% 範圍 16–54 分鐘（食藥署生雞腿肉資料）", TB({ x: 7.9, y: 4.0, w: 4.6, h: 0.6, fontSize: 16, color: "B9ADD6" }));
s.addText([{ text: "115-1 程式設計與統計軟體｜第 18 組｜組員 A 蘇翊瑄、組員 B 沈宥卉", options: {} }],
  TB({ x: 0.8, y: 6.15, w: 12, h: 0.6, fontSize: 20, color: "B9ADD6" }));
s.addNotes("講者：組員 A（約 20 秒）。介紹題目與成員；右側是真實資料算出的範圍示意。");

// ---------- 2 動機 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("換算通常只給一個數字", { placeholder: "title" });
card(s, 0.6, 1.5, 5.6, 3.6, "單點換算");
s.addText("網路上常見的說法", TB({ x: 0.9, y: 1.75, w: 5, h: 0.5, color: "B9ADD6" }));
s.addText("31 分鐘", TB({ x: 0.9, y: 2.4, w: 5, h: 1.3, fontSize: 66, bold: true }));
s.addText("一份雞排＝慢跑 31 分鐘", TB({ x: 0.9, y: 3.9, w: 5, h: 0.5 }));
s.addText("（60 公斤、慢跑 MET 7.5；生雞腿肉）", TB({ x: 0.9, y: 4.45, w: 5.1, h: 0.5, fontSize: 18, color: "B9ADD6" }));
card(s, 7.1, 1.5, 5.6, 3.6, "考慮不確定性");
s.addText("考慮熱量與個人差異後", TB({ x: 7.4, y: 1.75, w: 5, h: 0.5, color: "B9ADD6" }));
s.addText("16–54 分鐘", TB({ x: 7.4, y: 2.4, w: 5.1, h: 1.3, fontSize: 60, bold: true, color: "FF9A6B" }));
s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.3, y: 3.0, w: 0.7, h: 0.6, fill: { color: "FF9A6B" }, line: { color: "FF9A6B" } });
s.addText("PACE 標示：把熱量換成運動時間印在食品上。相對於不標示，可能減少點餐熱量（Daley 2020）；但比只標熱量多出的效果不明確（Seyedhamzeh 2018）。",
  TB({ x: 0.6, y: 5.5, w: 12.1, h: 1.0, fontSize: 20, color: "B9ADD6" }));
s.addNotes("講者：組員 A（約 20 秒）。單一數字給人過度精確的印象；數字來自食藥署「雞排（肉雞）」，是生雞腿肉、未油炸，實際吃到的雞排熱量更高；這裡要講的是範圍有多寬，不是確切分鐘數。");

// ---------- 3 資料 ----------
sec = section("資料與方法");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("資料從哪裡來，怎麼選出 6 種宵夜", { placeholder: "title" });
[["食藥署", "食品營養成分資料集", "熱量與抽驗的標準差"],
 ["Compendium", "2024 成人版", "4 種運動的 MET 值"],
 ["文獻", "Byrne 等人（2005）", "個人代謝差異約 19%"]].forEach(([k, n, d], i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 1.4, 3.8, 1.75, "資料卡 " + k);
  s.addText(k, TB({ x: x + 0.25, y: 1.52, w: 3.4, h: 0.5, bold: true, color: "FF9A6B" }));
  s.addText(n, TB({ x: x + 0.25, y: 2.06, w: 3.4, h: 0.45, fontSize: 20, bold: true }));
  s.addText(d, TB({ x: x + 0.25, y: 2.55, w: 3.4, h: 0.45, fontSize: 20, color: "B9ADD6" }));
});
// 篩選流程：59 → 21 → 6（規則依 scripts/01_screen_foods.py，數量依 data/processed/food_screening.csv）
const FY = 3.5, FH = 3.3;
[[0.6, 3.0, "59 個候選", [["關鍵字搜尋", "雞排、蔥油餅、滷、奶茶、油炸等"]]],
 [4.2, 4.9, "21 項符合規則", [["規則 1：算得出誤差", "蛋白質、脂肪、碳水化合物中，至少 2 種有 2 個以上樣本"], ["規則 2：份量有依據", "食藥署有提供一份的重量"]]],
 [9.7, 3.0, "選出 6 種", [["人工挑選", "同種食物只留一筆，並涵蓋各類宵夜"], ["結果", "雞排、花生、蔥油餅、肉包、滷蛋白、珍奶"]]]].forEach(([x, w, h, rows]) => {
  card(s, x, FY, w, FH, "篩選 " + h);
  s.addText(h, TB({ x: x + 0.25, y: FY + 0.15, w: w - 0.4, h: 0.55, fontSize: 26, bold: true, color: "FFE3A3" }));
  s.addText(rows.flatMap(([r, d], i) => [
    { text: r, options: { bold: true, breakLine: true, paraSpaceBefore: i ? 10 : 0 } },
    { text: d, options: { color: "B9ADD6", breakLine: i < rows.length - 1 } },
  ]), TB({ x: x + 0.25, y: FY + 0.8, w: w - 0.45, h: FH - 0.95, fontSize: 20 }));
});
[3.67, 9.17].forEach((x) => s.addShape(pres.shapes.RIGHT_ARROW, { x, y: FY + 1.4, w: 0.46, h: 0.45, fill: { color: "FF9A6B" }, line: { color: "FF9A6B" }, objectName: "箭頭" }));
s.addNotes("講者：組員 B（約 40 秒）。規則 1：只有 1 個樣本就沒有標準差，無法估計熱量誤差；三大營養素中至少 2 種的樣本數 ≥ 2。規則 2：食藥署的「每單位重」要大於 0 克，一份的克數才有官方依據；冷凍馬鈴薯條是 0 克，所以沒有選入。符合的 21 項有很多是同一種食物的不同版本（例如 6 筆奶茶），所以最後由人工挑選。");

// ---------- 4 系統流程（新增）----------
// 圖由 docs/diagrams/make_diagrams.py 產生（深色版），與網站、報告同一份來源
const DG = __dirname + "/../docs/diagrams/";
const FGB = __dirname + "/../figures/";  // 組員 B 的 R 圖

s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("資料怎麼變成結果：兩條路線互相核對", { placeholder: "title" });
s.addImage({ path: DG + "system_flow_dark.png", x: 1.77, y: 1.35, w: 9.79, h: 5.55,
  altText: "系統流程圖：資料來源經 Python 整理成三個資料檔；分析線由組員 B 用 R 模擬並畫圖、Python 獨立重算核對；網站線由組員 A 轉成 data.js，網頁以精確公式計算；AI skill 核對兩者。" });
s.addNotes("講者：組員 B（約 25 秒）。分析線用模擬、網站線用精確公式，兩邊讀同一組資料檔但不共用程式，所以能互相核對。圖中各步驟都已完成。");

// ---------- 4 模型 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("誤差怎麼進入模型", { placeholder: "title" });
[["食物熱量誤差", "同一品項每次抽驗不同"], ["個人代謝差異", "每個人消耗不同"]].forEach(([h, d], i) => {
  const y = 1.7 + i * 2.2;
  card(s, 0.6, y, 4.6, 1.8, h);
  s.addText(h, TB({ x: 0.9, y: y + 0.25, w: 4.0, h: 0.6, bold: true, color: "FF9A6B" }));
  s.addText(d, TB({ x: 0.9, y: y + 0.95, w: 4.0, h: 0.6, color: "B9ADD6" }));
});
s.addShape(pres.shapes.RIGHT_ARROW, { x: 5.5, y: 3.2, w: 1.0, h: 0.8, fill: { color: "FF9A6B" }, line: { color: "FF9A6B" } });
card(s, 6.8, 1.7, 5.9, 4.0, "結果是範圍");
s.addText("運動時間是一個範圍", TB({ x: 7.1, y: 2.0, w: 5.3, h: 0.6, bold: true }));
s.addText("單點 T₀＝熱量÷(MET×體重)×60", TB({ x: 7.1, y: 2.9, w: 5.3, h: 0.9, fontSize: 22, color: "B9ADD6" }));
s.addText("90% 範圍＝中位數×exp(±1.645σ)", TB({ x: 7.1, y: 3.9, w: 5.3, h: 0.9, fontSize: 22, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 20 秒）。兩種誤差都以對數常態分布表示，標示熱量與個人消耗率都當平均數，所以中位數＝T₀ × exp((σp² − σf²)/2)，和 T₀ 差不到幾個百分點。");

// ---------- 5 發現 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("有用的性質：比較時，體重和代謝差異都會抵消", { placeholder: "title" });
s.addText("同一個人做同一種運動比較兩份宵夜時，體重、代謝快慢和 MET 同時出現在兩邊，互相抵消。",
  TB({ x: 0.6, y: 1.45, w: 12.1, h: 0.9 }));
[["A", "L_A"], ["B", "L_B"]].forEach(([h, Lx], i) => {
  const x = 0.6 + i * 6.25;
  card(s, x, 2.55, 5.85, 1.5, h + " 的分鐘數");
  s.addText(h + " 的分鐘數", TB({ x: x + 0.3, y: 2.7, w: 5.3, h: 0.45, fontSize: 18, color: "B9ADD6" }));
  s.addText(Lx + " ÷（MET×體重×代謝）", TB({ x: x + 0.3, y: 3.2, w: 5.3, h: 0.6, fontSize: 24, bold: true }));
});
s.addText("括號內兩邊相同 → 比較時只剩 L_A 與 L_B 的不確定性", TB({ x: 0.6, y: 4.2, w: 12.1, h: 0.5, fontSize: 20, color: "FFE3A3", align: "center" }));
card(s, 0.6, 4.85, 12.1, 1.1, "公式");
s.addText("P(A＞B)＝Φ( (ln(L_A÷L_B) − (σ_A²−σ_B²)/2) ÷ √(σ_A²＋σ_B²) )", TB({ x: 0.9, y: 5.15, w: 11.5, h: 0.6, fontSize: 24, bold: true, color: "FF9A6B", align: "center" }));
s.addText("式中 σ 只含食物熱量的誤差；可以拿模擬驗證。", TB({ x: 0.6, y: 6.15, w: 12.1, h: 0.5, fontSize: 20, color: "B9ADD6", align: "center" }));
s.addNotes("講者：組員 B（約 20 秒）。這是代數上必然成立的性質（不是實證發現），讓網頁可以不跑模擬、直接用公式。");

// ---------- 6 結果一 ----------
sec = section("展示與成果");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("一份宵夜相當於多少運動", { placeholder: "title" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.5, w: 7.6, h: 4.95, rectRadius: 0.12, fill: { color: "FFFFFF" }, line: { color: "FFFFFF" }, objectName: "圖底" });
s.addImage({ path: FGB + "fig1_minutes.png", x: 0.75, y: 1.6, w: 7.3, h: 4.56,
  altText: "各宵夜換算成 4 種運動的分鐘數，點為中位數、線為 90% 範圍；慢跑時雞排約 16–54 分鐘。" });
s.addText("同一份宵夜，運動分鐘數是一個範圍", TB({ x: 8.6, y: 1.6, w: 4.1, h: 1.3, bold: true }));
s.addText("1.9–4.7 倍", TB({ x: 8.6, y: 3.0, w: 4.1, h: 0.9, fontSize: 44, bold: true, color: "FF9A6B" }));
s.addText("6 種宵夜的上下限相差倍數；即使熱量完全準確，光是個人差異就差約 1.9 倍", TB({ x: 8.6, y: 3.95, w: 4.1, h: 1.9, fontSize: 20, color: "B9ADD6" }));
s.addText("圖：組員 B 以 R 模擬；體重 60 公斤、中份", TB({ x: 0.6, y: 6.5, w: 7.6, h: 0.4, fontSize: 14, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 40 秒）。點是中位數、線是 90% 範圍。蔥油餅的範圍最寬（15–73 分鐘），因為熱量 CV 最高；花生和滷蛋白的熱量誤差很小，範圍幾乎全來自個人差異。雞排的資料是生雞腿肉，不是裹粉油炸的雞排。花生一份是 150 克，可能是一整包。");

// ---------- 7 結果二 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("哪些比較可以相信", { placeholder: "title" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.5, w: 7.6, h: 4.95, rectRadius: 0.12, fill: { color: "FFFFFF" }, line: { color: "FFFFFF" }, objectName: "圖底" });
s.addImage({ path: FGB + "fig2_critical_scan.png", x: 0.75, y: 1.6, w: 7.3, h: 4.56,
  altText: "長條圖，長度為可靠度首次低於 90% 時的熱量 CV：肉包與珍珠奶茶 2%、雞排與蔥油餅 10%、雞排與珍珠奶茶 12%、雞排與肉包 12%、蔥油餅與肉包 20%、蔥油餅與珍珠奶茶 22%；含花生或滷蛋白的 9 組超過 40%。虛線為資料平均 CV 約 20%。" });
s.addText("9／15", TB({ x: 8.6, y: 1.5, w: 4.1, h: 1.1, fontSize: 60, bold: true, color: "FF9A6B" }));
s.addText("組的可靠度 ≥ 90%，但都是熱量差 3 倍以上的組合", TB({ x: 8.6, y: 2.65, w: 4.1, h: 1.2 }));
s.addText("熱量在 189–271 大卡的 4 種宵夜彼此比較：可靠度只有 54–73%", TB({ x: 8.6, y: 4.0, w: 4.1, h: 1.9, fontSize: 20, color: "B9ADD6" }));
s.addText("圖：組員 B 以 R 模擬；兩份誤差設為相同，CV 0–40%", TB({ x: 0.6, y: 6.5, w: 7.6, h: 0.4, fontSize: 14, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 40 秒）。每一列是一組比較，長條越長，代表能容忍的誤差越大、比較越可信；藍色是會變得不可靠的 6 組。肉包與珍珠奶茶熱量幾乎相同（189 vs 190 大卡），2% 的誤差就分不出來；蔥油餅比肉包多 44% 熱量，可靠度也只有 73%。資料平均 CV 約 20%（虛線）：6 組中有 4 組在 12% 以下就分不出來，蔥油餅的 2 組剛好在 20% 附近。最上面灰色的 9 組都含花生或滷蛋白，熱量差 3 倍以上；花生如果只吃 30 克，就不再是這樣了。");

// ---------- 8 網站 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("網站：三個工具，各一個分頁", { placeholder: "title" });
[["宵夜換算", "要運動多久？", "四種運動的範圍"], ["運動夠不夠", "今天的運動夠嗎？", "機率＋還差幾分鐘"], ["兩份比較", "A 真的比 B 高嗎？", "可靠度＋比較矩陣"], ["研究結果", "整體發現", "R 圖表與驗證"]]
  .forEach(([h, q, d], i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.5, 2.85, 2.4, "分頁 " + h);
    s.addText(h, TB({ x: x + 0.25, y: 1.7, w: 2.4, h: 0.6, bold: true, color: "FF9A6B" }));
    s.addText(q, TB({ x: x + 0.25, y: 2.35, w: 2.4, h: 0.6, fontSize: 20 }));
    s.addText(d, TB({ x: x + 0.25, y: 2.95, w: 2.4, h: 0.8, fontSize: 18, color: "B9ADD6" }));
  });
s.addImage({ path: __dirname + "/assets/site_convert_result.png", x: 0.6, y: 4.15, w: 12.1, h: 2.45,
  altText: "網站截圖：「宵夜換算」分頁選了雞排（生雞腿肉），右側顯示慢跑 16–54 分鐘的 90% 範圍。" });
s.addNotes("講者：組員 A 實際操作網站示範（約 40 秒）：依序點三個工具分頁；在比較矩陣點一格，示範帶入兩份比較；切回宵夜換算，示範會記住上一個選的宵夜。");

// ---------- 9 驗證 ----------
sec = section("驗證與 AI 協作");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("怎麼確定數字是對的", { placeholder: "title" });
[["0.56%", "最大相對差", "網站精確公式 vs. 組員 B 的 R 模擬（24 組分鐘數）"], ["420", "項 0 不符", "瀏覽器點過所有組合，畫面 vs. Python"],
 ["96", "項被抓到", "故意改錯公式，證明測試有效（突變測試）"]].forEach(([big, unit, d], i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 1.6, 3.85, 4.2, "驗證 " + big);
  s.addText(big, TB({ x: x + 0.3, y: 1.9, w: 3.3, h: 1.2, fontSize: 60, bold: true, color: "FF9A6B" }));
  s.addText(unit, TB({ x: x + 0.3, y: 3.1, w: 3.3, h: 0.6, bold: true }));
  s.addText(d, TB({ x: x + 0.3, y: 3.9, w: 3.3, h: 1.7, color: "B9ADD6" }));
});
s.addText("另外：公式 vs. 40 萬次模擬相對差 < 0.1%；組員 B 的 R vs. Python 0.54%", TB({ x: 0.6, y: 5.95, w: 12.1, h: 0.45, fontSize: 18, color: "B9ADD6" }));
s.addText([{ text: "錯誤修正：", options: { bold: true, color: "FF9A6B" } }, { text: "非作者重跑時發現 renv.lock 漏記 R 套件，乾淨電腦跑不起來；已補齊並更新 README" }], TB({ x: 0.6, y: 6.4, w: 12.1, h: 0.45, fontSize: 18 }));
s.addNotes("講者：組員 A（約 50 秒）。數字為 12/15 換成真實資料後的結果。最後一行：組員 A 在自己電腦從全新資料夾重跑 scripts/01–04，03 因 renv.lock 只記了 renv 而找不到 ggplot2；補裝並重新 snapshot 後全部通過，結果與組員 B 相同。");

// ---------- 10 AI 協作 ----------
// ---------- 可重用的 AI skill（12/23 新增，指引 p.13：簡報須介紹可重用 skill）----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("可重用的 AI skill：網站數字核對", { placeholder: "title" });
s.addText("web-sim-crosscheck｜換資料、改公式、交件前執行；一個指令跑完六項檢查", TB({ x: 0.6, y: 1.35, w: 12.1, h: 0.5, fontSize: 22, color: "B9ADD6" }));
["前置檢查", "資料一致", "單元測試", "公式對模擬", "畫面對 Python", "網站對 R"].forEach((t, i) => {
  const x = 0.6 + i * 2.05;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 2.05, w: 1.8, h: 0.95, rectRadius: 0.1,
    fill: { color: i === 1 ? "4A2E3A" : "2A1F4A" }, line: { color: i === 1 ? "FF9A6B" : "8E80B8", width: 1 }, objectName: "步驟 " + (i + 1) });
  s.addText([{ text: "步驟 " + (i + 1), options: { fontSize: 14, color: "B9ADD6", breakLine: true } }, { text: t, options: { fontSize: 18, bold: true } }], TB({ x: x + 0.05, y: 2.05, w: 1.7, h: 0.95, align: "center", valign: "middle" }));
  if (i < 5) s.addShape(pres.shapes.LINE, { x: x + 1.82, y: 2.52, w: 0.2, h: 0, line: { color: "8E80B8", width: 1.5, endArrowType: "triangle" }, objectName: "箭頭" });
});
s.addText("第 2 步不通過就停止，後面的比對沒有意義", TB({ x: 0.6, y: 3.1, w: 12.1, h: 0.4, fontSize: 18, color: "FF9A6B" }));
card(s, 0.6, 3.7, 5.95, 2.3, "案例 1 正常");
s.addText("案例 1：正常資料", TB({ x: 0.9, y: 3.85, w: 5.4, h: 0.5, bold: true }));
s.addText("六項全部通過，約 12 秒；換成真實資料後第 6 步與組員 B 的 R 結果比對，最大相對差 0.56%", TB({ x: 0.9, y: 4.45, w: 5.4, h: 1.4, fontSize: 20, color: "B9ADD6" }));
card(s, 6.75, 3.7, 5.95, 2.3, "案例 2 異常");
s.addText("案例 2：資料改了、網頁沒更新", TB({ x: 7.05, y: 3.85, w: 5.4, h: 0.5, bold: true, color: "FF9A6B" }));
s.addText("在第 2 步停止，並指出是哪一項、哪個欄位不一致；沒有這個 skill 時，只會看到 64 項數字對不上，找不出原因", TB({ x: 7.05, y: 4.45, w: 5.4, h: 1.4, fontSize: 20, color: "B9ADD6" }));
s.addText("說明文件與兩次使用紀錄：skills/web-sim-crosscheck/", TB({ x: 0.6, y: 6.2, w: 12.1, h: 0.4, fontSize: 16, color: "B9ADD6" }));
s.addNotes("講者：組員 A（約 30 秒）。這個 skill 把前一頁的核對流程整理成可以重複使用的工具，放在 skills/web-sim-crosscheck，有說明文件和兩次使用紀錄。重點是第 2 步：資料和網頁不一致時會停下來指出原因，不會繼續產生看起來正常的結果。skill 只負責提醒與檢查，不能宣告統計結論正確。");

s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("人在 AI 協作中做了什麼", { placeholder: "title" });
s.addImage({ path: DG + "ai_workflow_dark.png", x: 0.8, y: 1.3, w: 11.72, h: 5.6,
  altText: "AI 協作流程圖：Define、Plan、Review、Code、Test、Reflect 六個階段，各列出 AI 的產出、人工決策與證據檔案；測試失敗時回到實作修正後重跑，共修正 11 個問題。" });
s.addNotes("講者：組員 A（約 50 秒）。重點講橘色的人工決策列：研究問題轉向、12 項中 8 項沒照 AI 建議、手動找出 3 個 bug、不採用 AI 插圖。細節見 docs/ai-log。");

// ---------- 11 結論 ----------
sec = section("結論與限制");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("結論與限制", { placeholder: "title" });
card(s, 0.6, 1.5, 6.0, 5.0, "結論");
s.addText("結論", TB({ x: 0.9, y: 1.75, w: 5.4, h: 0.6, bold: true, color: "FF9A6B" }));
s.addText([
  { text: "一份宵夜換算成運動是一個範圍，上下限差 1.9–4.7 倍（雞排慢跑 16–54 分鐘）", options: { bullet: true, breakLine: true } },
  { text: "熱量差 3 倍以上的比較可信；常見宵夜熱量接近時分不出來（可靠度 54–73%）", options: { bullet: true } },
], TB({ x: 0.9, y: 2.5, w: 5.4, h: 3.6, paraSpaceAfter: 14 }));
card(s, 6.9, 1.5, 5.8, 5.0, "限制");
s.addText("限制", TB({ x: 7.2, y: 1.75, w: 5.2, h: 0.6, bold: true, color: "FF9A6B" }));
s.addText([
  { text: "誤差未含份量，可靠度偏樂觀", options: { bullet: true, breakLine: true } },
  { text: "多數品項只有 2 筆抽驗，結論以臨界誤差為主", options: { bullet: true, breakLine: true } },
  { text: "食藥署多為生食材，分鐘數偏低", options: { bullet: true, breakLine: true } },
  { text: "MET 是族群平均", options: { bullet: true, breakLine: true } },
  { text: "不是醫療或營養建議", options: { bullet: true } },
], TB({ x: 7.2, y: 2.5, w: 5.2, h: 3.6, paraSpaceAfter: 10 }));
s.addNotes("講者：兩人各一段（約 40 秒）。");

// ---------- 12 入口 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("成果入口與參考資料", { placeholder: "title" });
s.addText([
  { text: "成果網站：", options: { bold: true } }, { text: "交件資料夾 G18/index.htm（離線雙擊即可開啟）" }, { text: "", options: { breakLine: true } },
  { text: "GitHub：", options: { bold: true } }, { text: "github.com/Suis-coder/statsoft-snack-calorie", options: { breakLine: true } },
  { text: "影片：", options: { bold: true } }, { text: "G18 資料夾的 media/G18_Video.mp4（附字幕與文字稿）", options: { breakLine: true } },
  { text: "AI 使用：", options: { bold: true } }, { text: "Claude 寫初稿、組員審閱修改；Gemini 插圖未採用｜見 docs/ai-log" },
], TB({ x: 0.6, y: 1.5, w: 12.1, h: 2.3, paraSpaceAfter: 8 }));
s.addText([
  { text: "Byrne et al. (2005) J Appl Physiol 99(3):1112–1119", options: { breakLine: true } },
  { text: "Daley et al. (2020) J Epidemiol Community Health 74(3):269–275", options: { breakLine: true } },
  { text: "Seyedhamzeh et al. (2018) Int J Behav Nutr Phys Act 15:88", options: { breakLine: true } },
  { text: "Urban et al. (2011) JAMA 306(3):287–293", options: { breakLine: true } },
  { text: "食藥署食品營養成分資料集；2024 Adult Compendium；Chart.js（MIT）；Fusion Pixel 字型（OFL 1.1）｜本專題：程式 MIT、文字與圖 CC BY 4.0" },
], TB({ x: 0.6, y: 4.0, w: 12.1, h: 2.7, fontSize: 18, color: "B9ADD6", paraSpaceAfter: 4 }));
s.addNotes("講者：兩人。");

(async () => {
  const out = process.argv[2] || "slides.pptx";
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("ok", out);
})();
