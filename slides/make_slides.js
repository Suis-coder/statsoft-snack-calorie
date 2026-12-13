// 期末簡報骨架（12 張，16:9）。數據處以【待填】標示；配色與網站一致。
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.PPTX_SKILL_DIR + "/scripts/apply_theme.js"); // 由 pptx 技能提供

const A = "/home/claude/statsoft-snack-calorie/site/assets/";
const THEME = {
  name: "Night Market",
  headFontFace: "Microsoft JhengHei", bodyFontFace: "Microsoft JhengHei",
  colors: { dk1: "1C1433", lt1: "F1ECFA", dk2: "2A1F4A", lt2: "33275A",
    accent1: "FF9A6B", accent2: "B9ADD6", accent3: "FFE3A3", accent4: "5A3A22", accent5: "8C7BC2", accent6: "E8574A",
    hlink: "FF9A6B", folHlink: "B9ADD6" },
};
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.title = "雞排要跑多久？宵夜熱量換算可以信多少";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

pres.defineSlideMaster({
  title: "CONTENT", background: { color: "1C1433" },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9, fontSize: 34, bold: true, color: "F1ECFA", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "雞排要跑多久？", options: { x: 9.0, y: 7.0, w: 3.7, h: 0.35, fontSize: 12, color: "B9ADD6", align: "right", margin: 0 } } },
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
s.addImage({ path: A + "art/header.jpg", x: 3.0, y: 0, w: 10.33, h: 5.81, objectName: "頁首插圖",
  altText: "夜市小巷與燈籠精靈" });
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 5.81, w: 13.33, h: 1.69, fill: { color: "1C1433" }, line: { color: "1C1433" } });
s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 4.6, h: 5.81, fill: { color: "1C1433", transparency: 8 }, line: { color: "1C1433", transparency: 100 } });
s.addText("雞排要跑多久？", TB({ x: 0.6, y: 1.6, w: 4.6, h: 1.0, fontSize: 40, bold: true, color: "FF9A6B" }));
s.addText("宵夜熱量換算可以信多少", TB({ x: 0.6, y: 2.6, w: 4.4, h: 1.2, fontSize: 28, bold: true }));
s.addText([{ text: "115-1 程式設計與統計軟體｜", options: {} }, todo("組別、成員姓名")],
  TB({ x: 0.6, y: 6.15, w: 12, h: 0.6, fontSize: 20, color: "B9ADD6" }));
s.addNotes("講者：組員 A（約 20 秒）。介紹題目與成員。");

// ---------- 2 動機 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("換算通常只給一個數字", { placeholder: "title" });
card(s, 0.6, 1.5, 5.6, 3.6, "單點換算");
s.addText("網路上常見的說法", TB({ x: 0.9, y: 1.75, w: 5, h: 0.5, color: "B9ADD6" }));
s.addText("86 分鐘", TB({ x: 0.9, y: 2.4, w: 5, h: 1.3, fontSize: 66, bold: true }));
s.addText("一份炸雞排＝慢跑 86 分鐘", TB({ x: 0.9, y: 3.9, w: 5, h: 0.5 }));
s.addText("（體重 60 公斤、慢跑 MET 7.0，示範數字）", TB({ x: 0.9, y: 4.45, w: 5.1, h: 0.5, fontSize: 18, color: "B9ADD6" }));
card(s, 7.1, 1.5, 5.6, 3.6, "考慮不確定性");
s.addText("考慮熱量與個人差異後", TB({ x: 7.4, y: 1.75, w: 5, h: 0.5, color: "B9ADD6" }));
s.addText("57–129 分鐘", TB({ x: 7.4, y: 2.4, w: 5.1, h: 1.3, fontSize: 60, bold: true, color: "FF9A6B" }));
s.addText([todo("換成真實資料的數字")], TB({ x: 7.4, y: 3.9, w: 5, h: 0.6, fontSize: 20 }));
s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.3, y: 3.0, w: 0.7, h: 0.6, fill: { color: "FF9A6B" }, line: { color: "FF9A6B" } });
s.addText("PACE 標示：把熱量換成運動時間印在食品上。相對於不標示，可能減少點餐熱量（Daley 2020）；但比只標熱量多出的效果不明確（Seyedhamzeh 2018）。",
  TB({ x: 0.6, y: 5.5, w: 12.1, h: 1.0, fontSize: 20, color: "B9ADD6" }));
s.addNotes("講者：組員 A（約 20 秒）。單一數字給人過度精確的印象；目前右側為示範資料的數字。");

// ---------- 3 資料 ----------
sec = section("資料與方法");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("資料從哪裡來", { placeholder: "title" });
[["食藥署", "食品營養成分資料集", "每 100 克熱量、多次抽驗的標準差"],
 ["Compendium", "2024 成人版", "快走、慢跑、騎車、羽球的 MET 值"],
 ["文獻", "Byrne 等人（2005）", "個人代謝差異，變異係數約 19%"]].forEach(([k, n, d], i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 1.6, 3.85, 3.9, "資料卡 " + k);
  s.addText(k, TB({ x: x + 0.3, y: 1.9, w: 3.3, h: 0.7, fontSize: 30, bold: true, color: "FF9A6B" }));
  s.addText(n, TB({ x: x + 0.3, y: 2.7, w: 3.3, h: 1.0, bold: true }));
  s.addText(d, TB({ x: x + 0.3, y: 3.8, w: 3.3, h: 1.5, color: "B9ADD6" }));
});
s.addText([todo("選入的品項數與篩選規則")], TB({ x: 0.6, y: 5.9, w: 12.1, h: 0.6 }));
s.addNotes("講者：組員 B（約 20 秒）。");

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
s.addText("中位數 T₀＝熱量 ÷（MET × 體重）× 60", TB({ x: 7.1, y: 2.9, w: 5.3, h: 0.9, color: "B9ADD6" }));
s.addText("90% 範圍＝T₀ × exp(±1.645 σ)", TB({ x: 7.1, y: 3.9, w: 5.3, h: 0.9, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 20 秒）。兩種誤差都以對數常態分布表示。");

// ---------- 5 發現 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("有用的性質：比較時，體重和代謝差異都會抵消", { placeholder: "title" });
s.addImage({ path: A + "characters/base.jpg", x: 0.6, y: 1.7, w: 3.6, h: 3.6, rounding: false, objectName: "燈籠精靈", altText: "燈籠精靈角色" });
s.addText("同一個人做同一種運動比較兩份宵夜時，體重、代謝快慢和 MET 同時出現在兩邊，互相抵消。",
  TB({ x: 4.7, y: 1.7, w: 8.0, h: 1.5 }));
card(s, 4.7, 3.4, 8.0, 1.5, "公式");
s.addText("P(A＞B)＝Φ( ln(L_A ÷ L_B) ÷ √(σ_A² ＋ σ_B²) )", TB({ x: 5.0, y: 3.75, w: 7.5, h: 0.8, fontSize: 22, bold: true, color: "FF9A6B" }));
s.addText("所以比較的可靠度有精確公式，可以拿模擬驗證；式中 σ 只含食物熱量的誤差。", TB({ x: 4.7, y: 5.3, w: 8.0, h: 0.8, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 20 秒）。這是代數上必然成立的性質（不是實證發現），讓網頁可以不跑模擬、直接用公式。");

// ---------- 6 結果一 ----------
sec = section("展示與成果");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("一份宵夜相當於多少運動", { placeholder: "title" });
card(s, 0.6, 1.5, 7.6, 5.0, "圖 3 位置");
s.addText([todo("放圖 3：各宵夜慢跑分鐘數的 90% 範圍（R 產生）")], TB({ x: 0.9, y: 3.6, w: 7.0, h: 0.8, align: "center" }));
s.addText([todo("主要發現一句")], TB({ x: 8.6, y: 1.7, w: 4.1, h: 2.0 }));
s.addText([todo("範圍寬度約為單點的幾成")], TB({ x: 8.6, y: 4.0, w: 4.1, h: 2.0, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 40 秒）。");

// ---------- 7 結果二 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("哪些比較可以相信", { placeholder: "title" });
card(s, 0.6, 1.5, 7.6, 5.0, "矩陣位置");
s.addText([todo("放比較矩陣或臨界誤差圖")], TB({ x: 0.9, y: 3.6, w: 7.0, h: 0.8, align: "center" }));
s.addText("？／28", TB({ x: 8.6, y: 1.6, w: 4.1, h: 1.2, fontSize: 60, bold: true, color: "FF9A6B" }));
s.addText("組的可靠度 ≥ 90%", TB({ x: 8.6, y: 2.9, w: 4.1, h: 0.6 }));
s.addText([todo("填入組數")], TB({ x: 8.6, y: 3.6, w: 4.1, h: 0.5, fontSize: 18 }));
s.addText([todo("哪些組合分不出來、原因")], TB({ x: 8.6, y: 4.5, w: 4.1, h: 1.8, color: "B9ADD6" }));
s.addNotes("講者：組員 B（約 40 秒）。");

// ---------- 8 網站 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("網站：一條故事線", { placeholder: "title" });
[["①", "選一份宵夜", "看運動時間範圍"], ["②", "運動組合", "相當的機率"], ["③", "跟另一份比", "可靠度與滑桿"], ["④", "角色卡", "5 種運動風格"]]
  .forEach(([n, h, d], i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.5, 2.85, 2.4, "步驟 " + n);
    s.addText(n + " " + h, TB({ x: x + 0.25, y: 1.75, w: 2.4, h: 0.6, bold: true, color: "FF9A6B" }));
    s.addText(d, TB({ x: x + 0.25, y: 2.5, w: 2.4, h: 1.2, color: "B9ADD6" }));
  });
["walk", "jog", "cycle", "badminton", "mix"].forEach((k, i) => {
  s.addImage({ path: A + "characters/" + k + ".jpg", x: 0.6 + i * 2.5, y: 4.3, w: 2.1, h: 2.1, objectName: "角色 " + k, altText: "燈籠精靈角色：" + k });
});
s.addNotes("講者：組員 A 實際操作網站示範（約 40 秒）。");

// ---------- 9 驗證 ----------
sec = section("驗證與 AI 協作");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("怎麼確定數字是對的", { placeholder: "title" });
[["0.06", "個百分點", "精確公式 vs. 40 萬次模擬的最大差距"], ["608", "項 0 不符", "瀏覽器點過所有組合，畫面 vs. Python"],
 ["127", "項被抓到", "故意改錯公式，證明測試有效（突變測試）"]].forEach(([big, unit, d], i) => {
  const x = 0.6 + i * 4.15;
  card(s, x, 1.6, 3.85, 4.2, "驗證 " + big);
  s.addText(big, TB({ x: x + 0.3, y: 1.9, w: 3.3, h: 1.2, fontSize: 60, bold: true, color: "FF9A6B" }));
  s.addText(unit, TB({ x: x + 0.3, y: 3.1, w: 3.3, h: 0.6, bold: true }));
  s.addText(d, TB({ x: x + 0.3, y: 3.9, w: 3.3, h: 1.7, color: "B9ADD6" }));
});
s.addText([todo("換成真實資料後的結果；Python vs. R 比對")], TB({ x: 0.6, y: 6.1, w: 12.1, h: 0.6, fontSize: 20 }));
s.addNotes("講者：組員 A（約 50 秒）。目前數字為示範資料階段。");

// ---------- 10 AI 協作 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("人在 AI 協作中做了什麼", { placeholder: "title" });
[["研究問題轉向", "質疑 AI 未查證的前提，改問「比較可不可靠」"], ["8／12", "規格書決定中，8 項沒照 AI 建議"], ["3 個 bug", "自動測試全過後，人工操作仍找到的問題"]]
  .forEach(([h, d], i) => {
    const y = 1.55 + i * 1.75;
    card(s, 0.6, y, 12.1, 1.5, h);
    s.addText(h, TB({ x: 0.95, y: y + 0.4, w: 3.4, h: 0.7, fontSize: 30, bold: true, color: "FF9A6B", valign: "middle" }));
    s.addText(d, TB({ x: 4.5, y: y + 0.4, w: 7.9, h: 0.7, valign: "middle" }));
  });
s.addNotes("講者：組員 A（約 50 秒）。細節見 docs/ai-log。");

// ---------- 11 結論 ----------
sec = section("結論與限制");
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("結論與限制", { placeholder: "title" });
card(s, 0.6, 1.5, 6.0, 5.0, "結論");
s.addText("結論", TB({ x: 0.9, y: 1.75, w: 5.4, h: 0.6, bold: true, color: "FF9A6B" }));
s.addText([todo("問題一的答案"), { text: "", options: { breakLine: true } }, todo("問題二的答案")], TB({ x: 0.9, y: 2.5, w: 5.4, h: 3.6 }));
card(s, 6.9, 1.5, 5.8, 5.0, "限制");
s.addText("限制", TB({ x: 7.2, y: 1.75, w: 5.2, h: 0.6, bold: true, color: "FF9A6B" }));
s.addText([
  { text: "誤差未含份量，可靠度偏樂觀", options: { bullet: true, breakLine: true } },
  { text: "部分品項樣本數小", options: { bullet: true, breakLine: true } },
  { text: "MET 是族群平均", options: { bullet: true, breakLine: true } },
  { text: "不是醫療或營養建議", options: { bullet: true } },
], TB({ x: 7.2, y: 2.5, w: 5.2, h: 3.6, paraSpaceAfter: 10 }));
s.addNotes("講者：兩人各一段（約 40 秒）。");

// ---------- 12 入口 ----------
s = pres.addSlide({ masterName: "CONTENT", sectionTitle: sec });
s.addText("成果入口與參考資料", { placeholder: "title" });
s.addText([
  { text: "成果網站：", options: { bold: true } }, todo("交件資料夾的 index.htm"), { text: "", options: { breakLine: true } },
  { text: "GitHub：", options: { bold: true } }, { text: "github.com/Suis-coder/statsoft-snack-calorie", options: { breakLine: true } },
  { text: "影片：", options: { bold: true } }, todo("雲端連結"),
], TB({ x: 0.6, y: 1.6, w: 12.1, h: 1.9, paraSpaceAfter: 8 }));
s.addText([
  { text: "Byrne et al. (2005) J Appl Physiol 99(3):1112–1119", options: { breakLine: true } },
  { text: "Daley et al. (2020) J Epidemiol Community Health 74(3):269–275", options: { breakLine: true } },
  { text: "Seyedhamzeh et al. (2018) Int J Behav Nutr Phys Act 15:88", options: { breakLine: true } },
  { text: "Urban et al. (2011) JAMA 306(3):287–293", options: { breakLine: true } },
  { text: "食藥署食品營養成分資料集；2024 Adult Compendium；Chart.js（MIT）；插圖由 Google Gemini 生成" },
], TB({ x: 0.6, y: 3.8, w: 12.1, h: 2.8, fontSize: 18, color: "B9ADD6", paraSpaceAfter: 6 }));
s.addNotes("講者：兩人。");

(async () => {
  const out = process.argv[2] || "slides.pptx";
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("ok", out);
})();
