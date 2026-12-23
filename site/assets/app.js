/* 網站互動（規格書 v2.0：分頁＋三個獨立工具）。計算全部在 model.js；本檔只負責畫面。不使用任何儲存。
   三個工具各自有宵夜選擇，但共用 state.foodA，所以會記住上一個選擇（只在網頁開著時）。 */
(function () {
  "use strict";
  var SnackModelUI = window.SnackModelUI = {};
  var D = window.SNACK_DATA, M = window.SnackModel;
  var P = D.params, foods = D.foods, exercises = D.exercises;
  var PORTION_NAME = { small: "小份", medium: "中份", large: "大份" };
  var THRESH = P.threshold;

  var state = {
    foodA: foods[0].id,
    foodB: null,
    weight: P.ref_weight_kg,
    weightOk: true,
    portion: "medium",
    minutes: {},
    commonCv: null /* null = 資料估計值；數字 = 滑桿設定的相對誤差 */
  };
  exercises.forEach(function (e) { state.minutes[e.id] = 0; });

  var $ = function (id) { return document.getElementById(id); };
  var r0 = function (x) { return Math.round(x); };
  var pct = function (p) { return Math.round(p * 100) + "%"; };
  /* 機率顯示：避免把極小或極大的機率寫成 0% 或 100%，以免誇大確定性 */
  var prob = function (p) {
    /* 計算值不論多接近 0 或 1 都不寫成 0%／100%；只有數學上確定的情況由呼叫端直接寫 100% */
    if (p < 0.005) return "不到 1%";
    if (p > 0.995) return "超過 99%";
    return pct(p);
  };
  var food = function (id) { return foods.filter(function (f) { return f.id === id; })[0]; };
  var jog = exercises.filter(function (e) { return e.id === "jog"; })[0];
  var REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* 數字滾動（0.3 秒）：文字中的數字從舊值滾到新值；減少動態效果時直接顯示 */
  function setNumbers(el, text) {
    var toks = text.split(/(\d+)/), nums = [];
    for (var i = 1; i < toks.length; i += 2) nums.push(Number(toks[i]));
    var prev = el._nums;
    el._nums = nums;
    if (REDUCED || !prev || prev.length !== nums.length || !nums.length) { el.textContent = text; return; }
    var t0 = performance.now();
    cancelAnimationFrame(el._raf);
    (function frame(now) {
      var k = Math.min(1, (now - t0) / 300), e = 1 - Math.pow(1 - k, 3), out = "";
      for (var j = 0; j < toks.length; j++) {
        out += j % 2 ? Math.round(prev[(j - 1) / 2] + (nums[(j - 1) / 2] - prev[(j - 1) / 2]) * e) : toks[j];
      }
      el.textContent = out;
      if (k < 1) el._raf = requestAnimationFrame(frame);
    })(t0);
  }
  function L(f, portion) { return M.kcal(f, P.portion_multipliers[portion || "medium"]); }

  /* ---------- 共用：圖卡 ---------- */
  function renderCards(box, selected, excluded, onPick) {
    box.innerHTML = "";
    foods.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "snack";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(f.id === selected));
      b.dataset.id = f.id;
      if (f.id === excluded) { b.disabled = true; b.setAttribute("aria-disabled", "true"); }
      var icon = document.createElement("span");
      icon.className = "snack-icon"; icon.setAttribute("aria-hidden", "true");
      var spr = window.SNACK_SPRITES && window.SNACK_SPRITES[f.id];
      if (spr) { icon.classList.add("has-sprite"); icon.style.backgroundImage = 'url("' + spr + '")'; }
      else icon.textContent = f.name.charAt(0); /* 沒有像素圖示（例如示範資料）時用文字 */
      var name = document.createElement("span");
      name.className = "snack-name"; name.textContent = f.name;
      var kc = document.createElement("span");
      kc.className = "snack-kcal"; kc.textContent = "中份約 " + r0(L(f)) + " 大卡";
      b.append(icon, name, kc);
      if (D.meta.is_demo) {
        var dm = document.createElement("span");
        dm.className = "snack-demo"; dm.textContent = "示範";
        b.append(dm);
      }
      b.addEventListener("click", function () { onPick(f.id); });
      box.append(b);
    });
  }

  /* ---------- Chart.js 主題 ---------- */
  var css = getComputedStyle(document.documentElement);
  var C = {
    text: css.getPropertyValue("--text").trim(), muted: css.getPropertyValue("--muted").trim(),
    accent: css.getPropertyValue("--accent").trim(), line: "rgba(241,236,250,0.14)"
  };
  if (window.Chart) {
    Chart.defaults.color = C.muted;
    Chart.defaults.borderColor = C.line;
    Chart.defaults.font.family = css.getPropertyValue("--font");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) Chart.defaults.animation = false;
    /* 像素字型載入後重畫圖表，避免先用替代字型畫好 */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      Object.values(Chart.instances || {}).forEach(function (c) { c.update("none"); });
    });
  }
  var chart1 = null, chart3 = null;

  /* ---------- ① ---------- */
  function renderStep1() {
    var f = food(state.foodA);
    $("assumed-a").hidden = !f.portion_assumed;
    if (!state.weightOk) {
      $("s1-headline").textContent = "請先輸入有效的體重。";
      $("s1-point").textContent = ""; $("s1-note").hidden = true; $("s1-big").textContent = "—";
      $("s1-big")._nums = null; $("s1-big-sub").textContent = ""; return;
    }
    var kc = L(f, state.portion), pname = PORTION_NAME[state.portion];
    var rows = exercises.map(function (e) {
      var r = M.minutesRange(kc, e.met, state.weight, f.kcal_cv, P.person_cv);
      return { e: e, r: r };
    });
    var j = rows.filter(function (x) { return x.e.id === "jog"; })[0].r;
    $("s1-headline").innerHTML = "一份" + pname + f.name + "，慢跑大約 <strong>" + r0(j.lo) + "–" + r0(j.hi) +
      " 分鐘</strong>，最可能是 <strong>" + r0(j.median) + " 分鐘</strong>。";
    $("s1-point").textContent = "常見的單點換算只會告訴你 " + r0(j.point) + " 分鐘。";
    $("s1-note").hidden = !f.note;
    $("s1-note").textContent = f.note ? "資料說明：" + f.note + (f.n_samples ? "；食藥署樣本數 " + f.n_samples : "") + "。" : "";
    setNumbers($("s1-big"), r0(j.lo) + "–" + r0(j.hi));
    $("s1-big-sub").textContent = "最可能 " + r0(j.median) + " 分鐘";
    $("chart1-alt").textContent = "圖表文字說明：" + rows.map(function (x) {
      return x.e.name + " " + r0(x.r.lo) + "–" + r0(x.r.hi) + " 分鐘（最可能 " + r0(x.r.median) + "）";
    }).join("；") + "。";

    if (!window.Chart) return;
    var labels = rows.map(function (x) { return x.e.name; });
    var ranges = rows.map(function (x) { return [x.r.lo, x.r.hi]; });
    var meds = rows.map(function (x) { return { x: x.r.median, y: x.e.name }; });
    if (chart1) {
      chart1.data.datasets[0].data = ranges; chart1.data.datasets[1].data = meds; chart1.update();
      return;
    }
    chart1 = new Chart($("chart1"), {
      data: {
        labels: labels,
        datasets: [
          { type: "bar", label: "90% 範圍", data: ranges, backgroundColor: "rgba(255,154,107,0.45)",
            borderColor: C.accent, borderWidth: 2, borderRadius: 0, barPercentage: 0.55 },
          { type: "scatter", label: "最可能（中位數）", data: meds, backgroundColor: C.text,
            borderColor: C.text, pointStyle: "rect", pointRadius: 6 }
        ]
      },
      options: {
        indexAxis: "y", responsive: true, maintainAspectRatio: false,
        scales: { x: { beginAtZero: true, title: { display: true, text: "分鐘" } }, y: { type: "category" } },
        plugins: {
          legend: { labels: { color: C.text } },
          tooltip: { callbacks: { label: function (c) {
            return c.datasetIndex === 0 ? "90% 範圍：" + r0(c.raw[0]) + "–" + r0(c.raw[1]) + " 分鐘"
                                        : "最可能：" + r0(c.raw.x) + " 分鐘";
          } } }
        }
      }
    });
  }

  /* ---------- ② ---------- */
  function buildExerciseRows() {
    var box = $("ex-list");
    exercises.forEach(function (e) {
      var row = document.createElement("div"); row.className = "ex-row";
      var id = "ex-" + e.id;
      var spr = window.SNACK_SPRITES && window.SNACK_SPRITES[e.id];
      var ico = spr ? '<span class="ex-icon" aria-hidden="true" style="background-image:url(&quot;' + spr + '&quot;)"></span>' : "";
      row.innerHTML = '<label for="' + id + '">' + ico + e.name + '</label>' +
        '<span class="stepper"><button type="button" class="btn" aria-label="' + e.name + '減 5 分鐘">－</button>' +
        '<input id="' + id + '" type="number" min="0" max="180" step="5" value="0" inputmode="numeric">' +
        '<button type="button" class="btn" aria-label="' + e.name + '加 5 分鐘">＋</button></span>' +
        '<span class="ex-unit">分鐘</span>';
      var inp = row.querySelector("input"), btns = row.querySelectorAll("button");
      function set(v, fromTyping) {
        var n = Number(v), msg = "";
        if (v === "" || !isFinite(n) || n < 0) { n = 0; msg = "請輸入 0 到 180 的分鐘數"; }
        if (n > 180) { n = 180; msg = "請輸入 0 到 180 的分鐘數"; }
        state.minutes[e.id] = n;
        if (!fromTyping || msg) inp.value = n;
        $("ex-err").textContent = msg;
        renderStep2();
      }
      btns[0].addEventListener("click", function () { set(Math.max(0, state.minutes[e.id] - 5)); });
      btns[1].addEventListener("click", function () { set(Math.min(180, state.minutes[e.id] + 5)); });
      inp.addEventListener("change", function () { set(inp.value, true); });
      box.append(row);
    });
  }

  function renderStep2() {
    var f = food(state.foodA);
    var items = exercises.map(function (e) { return { met: e.met, minutes: state.minutes[e.id], name: e.name }; })
      .filter(function (x) { return x.minutes > 0; });
    updateCardPrompt(items.length > 0);
    if (!items.length || !state.weightOk) {
      $("s2-headline").textContent = state.weightOk ? "請選擇至少一種運動" : "請先輸入有效的體重。";
      $("s2-bar").hidden = true; $("s2-hint").textContent = "";
      $("s2-big").textContent = "—"; $("s2-big")._nums = null;
      $("s2-bubble").textContent = "輸入各項運動的分鐘數，看機率如何變化。"; return;
    }
    var kc = L(f, state.portion);
    var r = M.comboProbability(kc, f.kcal_cv, P.person_cv, state.weight, items, jog.met);
    var desc = items.map(function (x) { return x.name + " " + x.minutes + " 分鐘"; }).join("＋");
    $("s2-headline").innerHTML = desc + "，相當於一份" + PORTION_NAME[state.portion] + f.name +
      "熱量的機率" + (prob(r.p).length > 4 ? "" : "約") + " <strong>" + prob(r.p) + "</strong>。";
    $("s2-bar").hidden = false;
    setNumbers($("s2-big"), prob(r.p));
    $("s2-bubble").textContent = r.p >= THRESH ? "這個運動量相當於這份宵夜的機率已達 90% 以上。"
      : "機率會隨運動時間逐漸變化；結果為統計推估，僅供參考。";
    $("s2-fill").style.width = Math.max(0, Math.min(100, r.p * 100)) + "%";
    $("s2-bar").setAttribute("aria-label", "機率 " + prob(r.p) + "，參考線在 90%");
    $("s2-hint").innerHTML = r.extraJogMinutes > 0
      ? "再慢跑約 <strong>" + r.extraJogMinutes + " 分鐘</strong>，機率可以達到 90%。"
      : "已達到 90%。";
  }

  /* ---------- ③ ---------- */
  function renderStep3() {
    if ($("card-result")) { $("card-result").hidden = true; }
    renderCards($("snacks-b"), state.foodB, state.foodA, function (id) { state.foodB = id; renderStep3(); });
    var hasB = !!state.foodB;
    $("slider-box").hidden = !hasB;
    if (!hasB) {
      $("s3-headline").textContent = "選一份宵夜來比較。";
      $("s3-critical").textContent = ""; $("s3-note").textContent = "";
      $("chart3-box").hidden = true; $("chart3-alt").textContent = "";
      $("s3-big").textContent = "—"; $("s3-big")._nums = null;
      $("s3-bar").hidden = true; $("s3-bar-note").hidden = true;
      $("s3-bubble").textContent = "選第二份宵夜進行比較。"; return;
    }
    var A = food(state.foodA), B = food(state.foodB);
    var LA = L(A), LB = L(B);
    var c = M.compare(LA, LB, A.kcal_cv, B.kcal_cv, state.commonCv === null ? undefined : state.commonCv);
    var hi = c.heavier === "B" ? B : A, lo = c.heavier === "B" ? A : B;
    if (c.heavier === "same") {
      $("s3-headline").innerHTML = A.name + "和" + B.name + "的熱量相同，<strong>完全分不出來</strong>（可靠度 50%）。";
    } else if (state.commonCv === 0) {
      $("s3-headline").innerHTML = "沒有誤差時，熱量高的一方一定比較重：<strong>" + hi.name + "比" + lo.name + "熱量高</strong>（可靠度 100%）。";
    } else if (c.reliability >= THRESH) {
      $("s3-headline").innerHTML = "<strong>" + hi.name + "比" + lo.name + "熱量高</strong>，這個判斷的可靠度是 <strong>" +
        prob(c.reliability) + "</strong>，可以放心比較。";
    } else {
      $("s3-headline").innerHTML = A.name + "和" + B.name + "<strong>其實分不太出來</strong>，可靠度只有 <strong>" +
        pct(c.reliability) + "</strong>。";
    }
    setNumbers($("s3-big"), state.commonCv === 0 && c.heavier !== "same" ? "100%" : prob(c.reliability));
    /* 可靠度條（v2.1）：白線是 90% 門檻 */
    var rel = state.commonCv === 0 && c.heavier !== "same" ? 1 : c.reliability;
    $("s3-bar").hidden = false; $("s3-bar-note").hidden = false;
    $("s3-fill").style.width = Math.max(0, Math.min(100, rel * 100)) + "%";
    $("s3-bar").setAttribute("role", "img");
    $("s3-bar").setAttribute("aria-label", "可靠度 " + (state.commonCv === 0 && c.heavier !== "same" ? "100%" : prob(c.reliability)) + "，門檻在 90%");
    $("s3-bubble").textContent = c.heavier === "same" ? "兩份熱量相同，無法區分。"
      : (c.reliability >= THRESH ? "熱量差距夠大，比較結果可靠。" : "兩份熱量太接近，少量誤差就無法區分。");
    $("s3-critical").innerHTML = c.heavier === "same" ? "" :
      "熱量誤差要超過約 <strong>" + pct(c.criticalCv) + "</strong>，這個比較才會變得不可靠。";
    $("s3-note").textContent = "兩份都以中份比較。份量相同時，份量大小、體重和個人代謝差異都會互相抵消，所以不影響這一段的結果。";

    /* 滑桿 */
    var label = state.commonCv === null
      ? "熱量誤差：目前使用資料估計值（" + A.name + "約 " + pct(A.kcal_cv) + "、" + B.name + "約 " + pct(B.kcal_cv) + "）"
      : "如果熱量誤差是 " + pct(state.commonCv);
    $("slider-label").textContent = label;
    var mk = $("crit-mark");
    if (c.heavier === "same" || c.criticalCv > 0.40) {
      mk.style.left = "100%";
      mk.classList.add("at-end"); mk.classList.remove("at-start");
      mk.querySelector("span").textContent = c.heavier === "same" ? "熱量相同，任何誤差都分不出來" : "臨界誤差超過 40%";
    } else {
      var pos = c.criticalCv / 0.40 * 100;
      mk.style.left = pos + "%";
      mk.classList.toggle("at-end", pos > 80);
      mk.classList.toggle("at-start", pos < 20);
      mk.querySelector("span").textContent = "超過這裡就分不出來";
    }

    /* 分布曲線 */
    var sA = state.commonCv === null ? A.kcal_cv : state.commonCv;
    var sB = state.commonCv === null ? B.kcal_cv : state.commonCv;
    if (state.commonCv === 0) {
      $("chart3-box").hidden = true;
      $("chart3-alt").textContent = "沒有誤差時，兩份宵夜的熱量都是固定數字，無法畫出分布曲線。";
      return;
    }
    $("chart3-box").hidden = false;
    var z = 2.3263, sgA = M.sigmaFromCv(sA), sgB = M.sigmaFromCv(sB);
    var xmin = Math.min(LA * Math.exp(-z * sgA), LB * Math.exp(-z * sgB));
    var xmax = Math.max(LA * Math.exp(z * sgA), LB * Math.exp(z * sgB));
    var ptsA = [], ptsB = [];
    for (var i = 0; i < 200; i++) {
      var x = xmin + (xmax - xmin) * i / 199;
      ptsA.push({ x: x, y: M.lognormalPdf(x, LA, sA) });
      ptsB.push({ x: x, y: M.lognormalPdf(x, LB, sB) });
    }
    $("chart3-alt").textContent = "圖表文字說明：" + A.name + "的熱量集中在約 " + r0(LA) + " 大卡附近，" + B.name +
      "集中在約 " + r0(LB) + " 大卡附近；兩條曲線重疊越多，越難判斷哪一份比較高。";
    if (!window.Chart) return;
    var ds = [
      { label: A.name, data: ptsA, borderColor: C.accent, backgroundColor: "rgba(255,154,107,0.25)", fill: true, pointRadius: 0, borderWidth: 2, stepped: "middle" },
      { label: B.name, data: ptsB, borderColor: C.muted, backgroundColor: "rgba(185,173,214,0.2)", fill: true, pointRadius: 0, borderWidth: 2, stepped: "middle", borderDash: [6, 4] }
    ];
    if (chart3) { chart3.data.datasets = ds; chart3.update(); return; }
    chart3 = new Chart($("chart3"), {
      type: "line",
      data: { datasets: ds },
      options: {
        responsive: true, maintainAspectRatio: false, parsing: true,
        scales: { x: { type: "linear", title: { display: true, text: "一份的熱量（大卡）" } },
                  y: { display: false, beginAtZero: true } },
        plugins: { legend: { labels: { color: C.text } }, tooltip: { enabled: false } }
      }
    });
  }

  /* ---------- 全品項比較矩陣（4.4） ---------- */
  var cellText = function (p) { return p < 0.005 ? "<1%" : (p > 0.995 ? ">99%" : Math.round(p * 100) + "%"); };
  function renderMatrix() {
    var list = foods.slice().sort(function (a, b) { return L(b) - L(a); });
    var t = $("matrix"), html = '<thead><tr><th scope="col"><span class="sr-only">列比欄</span></th>';
    list.forEach(function (f) { html += '<th scope="col">' + f.name + "</th>"; });
    html += "</tr></thead><tbody>";
    var n = 0, good = 0;
    list.forEach(function (r) {
      html += '<tr><th scope="row">' + r.name + "</th>";
      list.forEach(function (c) {
        if (r.id === c.id) { html += '<td class="diag" aria-hidden="true"></td>'; return; }
        var res = M.compare(L(r), L(c), r.kcal_cv, c.kcal_cv), p = res.pAgtB;
        if (r.id < c.id) { n++; if (res.reliability >= THRESH) good++; }
        /* 兩段配色避開對比不足的中間色：<50% 淡底淺字（對比 ≥ 6.4），≥50% 深橘底深字（對比 ≥ 5.5） */
        var hi = p >= 0.5, a = hi ? 0.75 + 0.25 * (p - 0.5) / 0.5 : 0.06 + 0.29 * p / 0.5;
        var ink = hi ? "var(--accent-ink)" : "var(--text)";
        var label = r.name + "比" + c.name + "熱量高的可靠度 " + prob(p) +
          (res.heavier === "same" ? "" : "；臨界誤差約 " + pct(res.criticalCv));
        html += '<td><button type="button" data-a="' + r.id + '" data-b="' + c.id + '" title="' + label + '" aria-label="' + label +
          '" style="background:rgba(255,154,107,' + a.toFixed(2) + ');color:' + ink + '">' + cellText(p) + "</button></td>";
      });
      html += "</tr>";
    });
    t.innerHTML = html + "</tbody>";
    $("matrix-summary").textContent = "表格文字說明：共 " + n + " 組兩兩比較，其中 " + good +
      " 組的可靠度達 90% 以上；其餘 " + (n - good) + " 組在資料估計的誤差下，難以判斷哪一份熱量較高。";
    t.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-a]");
      if (!b) return;
      state.foodA = b.dataset.a; state.foodB = b.dataset.b; state.commonCv = null;
      $("err-slider").value = 20;
      renderAll();
      $("step3").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
    });
  }

  /* ---------- 結果摘要卡（4.6，v1.6：不使用角色圖與運動風格分類） ---------- */
  var cardCanvas = null, cardText = "";
  function updateCardPrompt(hasItems) {
    $("make-card").hidden = !(hasItems && state.weightOk);
    $("cb-prompt").hidden = hasItems && state.weightOk;
    $("card-result").hidden = true; /* 輸入改變後，舊的卡片不再顯示，避免數字不一致 */
    $("card-status").textContent = "";
  }

  /* 折行：優先在「＋」「，」之後斷開，避免把數字切成兩半；單一片段仍太長時才逐字斷 */
  function wrapLines(ctx, text, maxW) {
    var pieces = text.split(/(?<=[＋，])/), lines = [], cur = "";
    pieces.forEach(function (pc) {
      if (ctx.measureText(cur + pc).width <= maxW) { cur += pc; return; }
      if (cur) { lines.push(cur); cur = ""; }
      if (ctx.measureText(pc).width <= maxW) { cur = pc; return; }
      for (var i = 0; i < pc.length; i++) {
        if (ctx.measureText(cur + pc[i]).width > maxW && cur) { lines.push(cur); cur = pc[i]; } else cur += pc[i];
      }
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function makeCard() {
    var f = food(state.foodA);
    var items = exercises.map(function (e) { return { met: e.met, minutes: state.minutes[e.id], name: e.name }; })
      .filter(function (x) { return x.minutes > 0; });
    if (!items.length) return;
    var kc = L(f, state.portion);
    var r = M.comboProbability(kc, f.kcal_cv, P.person_cv, state.weight, items, jog.met);
    var j = M.minutesRange(kc, jog.met, state.weight, f.kcal_cv, P.person_cv);
    var lines = [
      "宵夜：" + f.name + "（" + PORTION_NAME[state.portion] + "，約 " + r0(kc) + " 大卡）",
      "單做慢跑：約 " + r0(j.lo) + "–" + r0(j.hi) + " 分鐘（90% 範圍）",
      "運動組合：" + items.map(function (x) { return x.name + " " + x.minutes + " 分鐘"; }).join("＋"),
      r.extraJogMinutes > 0 ? "再慢跑約 " + r.extraJogMinutes + " 分鐘，機率可達 90%" : "機率已達 90%"
    ];
    if (state.foodB) {
      var B = food(state.foodB), c = M.compare(L(f), L(B), f.kcal_cv, B.kcal_cv);
      lines.push(c.heavier === "same" ? "比較：" + f.name + "和" + B.name + "熱量相同"
        : (c.reliability >= THRESH ? "比較：" + (c.heavier === "A" ? f.name + "比" + B.name : B.name + "比" + f.name) + "熱量高（可靠度 " + prob(c.reliability) + "）"
          : "比較：" + f.name + "和" + B.name + "其實分不太出來（可靠度 " + pct(c.reliability) + "）"));
    }
    var headline = "相當於這份宵夜的機率：" + prob(r.p);
    cardText = "我的宵夜換算結果\n" + headline + "\n" + lines.join("\n") + "\n體重 " + state.weight + " 公斤" +
      "\n（一份宵夜要運動多久？熱量換算的不確定性與比較可靠度｜結果為統計推估，僅供參考" + (D.meta.is_demo ? "；示範數據" : "") + "）";

    /* 先量好文字需要幾行，再決定畫布高度，避免文字壓到底部註記 */
    var W = 1080, cv = document.createElement("canvas"), x = cv.getContext("2d");
    var font = css.getPropertyValue("--font"), LINE = 56, GAP = 6, TOP = 560;
    cv.width = W;
    x.font = "38px " + font;
    var wrapped = lines.map(function (ln) { return wrapLines(x, ln, W - 220); });
    var textH = wrapped.reduce(function (h, parts) { return h + parts.length * LINE + GAP; }, 0);
    var footerY = TOP + textH + 50;
    var H = Math.max(1080, footerY + 95);
    cv.height = H;
    x = cv.getContext("2d");
    x.fillStyle = "#1C1433"; x.fillRect(0, 0, W, H);
    x.fillStyle = "#2A1F4A"; x.beginPath(); x.roundRect(50, 50, W - 100, H - 100, 40); x.fill();
    x.strokeStyle = "rgba(255,154,107,0.35)"; x.lineWidth = 3; x.stroke();
    x.textAlign = "center";
    x.fillStyle = "#F1ECFA"; x.font = "bold 52px " + font; x.fillText("我的宵夜換算結果", W / 2, 165);
    /* 大數字：相當的機率 */
    x.fillStyle = "#33275A"; x.beginPath(); x.roundRect(110, 215, W - 220, 260, 28); x.fill();
    x.fillStyle = "#B9ADD6"; x.font = "34px " + font; x.fillText("你的運動組合相當於這份宵夜的機率", W / 2, 280);
    x.fillStyle = "#FF9A6B"; x.font = "bold 120px " + font; x.fillText(prob(r.p), W / 2, 420);
    x.textAlign = "left"; x.fillStyle = "#F1ECFA"; x.font = "38px " + font;
    var y = TOP;
    wrapped.forEach(function (parts) {
      parts.forEach(function (part) { x.fillText(part, 110, y); y += LINE; });
      y += GAP;
    });
    x.strokeStyle = "rgba(241,236,250,0.14)"; x.lineWidth = 2;
    x.beginPath(); x.moveTo(110, footerY - 45); x.lineTo(W - 110, footerY - 45); x.stroke();
    x.fillStyle = "#B9ADD6"; x.font = "28px " + font;
    x.fillText("體重 " + state.weight + " 公斤｜統計推估，僅供參考" + (D.meta.is_demo ? "（示範數據）" : ""), 110, footerY);
    x.textAlign = "right"; x.fillText("一份宵夜要運動多久？", W - 110, footerY);
    cardCanvas = cv;
    cardCanvas._footerY = footerY; cardCanvas._lastBaseline = y - LINE - GAP; SnackModelUI.lastCard = cv;
    $("card-img").src = cv.toDataURL("image/png");
    $("card-img").alt = "結果摘要卡：" + cardText.replace(/\n/g, "；");
    $("card-result").hidden = false;
    $("card-status").textContent = "結果摘要已產生。";
  }

  function copyCard() {
    var done = function () { $("card-status").textContent = "已複製文字。"; };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(cardText).then(done, fallback);
    } else fallback();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = cardText; ta.setAttribute("readonly", ""); ta.style.position = "absolute"; ta.style.left = "-9999px";
      document.body.append(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { $("card-status").textContent = "無法自動複製，請手動選取文字。"; }
      ta.remove();
    }
  }

  function downloadCard() {
    if (!cardCanvas || !cardCanvas.toBlob) { $("card-status").textContent = "這個瀏覽器不支援下載圖片，請改用「複製文字」。"; return; }
    cardCanvas.toBlob(function (blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "宵夜結果摘要.png";
      document.body.append(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      $("card-status").textContent = "已下載圖片。";
    }, "image/png");
  }

  /* ---------- 共用設定 ---------- */
  function pickA(id) {
    state.foodA = id;
    if (state.foodB === id) state.foodB = null;
    renderAll();
  }
  function renderAll() {
    /* 三個工具的「第一份宵夜」共用同一個選擇：在任一處選了，其他工具也會帶入 */
    ["snacks-a", "snacks-e", "snacks-ca"].forEach(function (id) { renderCards($(id), state.foodA, null, pickA); });
    renderStep1(); renderStep2(); renderStep3();
  }

  /* 體重與份量在「宵夜換算」「運動夠不夠」各有一組輸入，兩組互相同步 */
  var WEIGHT_IDS = [["weight", "weight-err"], ["weight-e", "weight-e-err"]];
  WEIGHT_IDS.forEach(function (pair) {
    $(pair[0]).addEventListener("input", function (ev) {
      var raw = ev.target.value, v = Number(raw);
      state.weightOk = raw !== "" && isFinite(v) && v >= 30 && v <= 150;
      if (state.weightOk) state.weight = v;
      WEIGHT_IDS.forEach(function (q) {
        if (q[0] !== pair[0]) $(q[0]).value = raw;
        $(q[1]).textContent = state.weightOk ? "" : "請輸入 30 到 150 之間的數字";
      });
      renderStep1(); renderStep2();
    });
  });
  document.querySelectorAll('input[name="portion"], input[name="portion-e"]').forEach(function (r) {
    r.addEventListener("change", function () {
      state.portion = r.value;
      document.querySelectorAll('input[name="portion"], input[name="portion-e"]').forEach(function (o) { o.checked = o.value === state.portion; });
      renderAll();
    });
  });
  $("err-slider").addEventListener("input", function (ev) {
    state.commonCv = Number(ev.target.value) / 100; renderStep3();
  });
  $("slider-reset").addEventListener("click", function () {
    state.commonCv = null; $("err-slider").value = 20; renderStep3();
  });

  /* ---------- 分頁（規格書 v2.0）：網址 #convert 等；指向分頁內區塊的連結（如 #ai）會切到所在分頁再捲動 ---------- */
  var PAGES = ["home", "convert", "enough", "compare", "results", "info"];
  var currentPage = null;
  function showPage() {
    var key = decodeURIComponent(location.hash.replace(/^#/, "")) || "home";
    var target = document.getElementById(key), pageId = "home";
    if (PAGES.indexOf(key) >= 0) pageId = key;
    else if (target && target.closest(".page")) pageId = target.closest(".page").id;
    else target = null;
    var first = currentPage === null, changed = pageId !== currentPage;
    PAGES.forEach(function (id) { $(id).hidden = id !== pageId; });
    document.querySelectorAll("#nav-links a[data-page]").forEach(function (a) {
      if (a.dataset.page === pageId) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    currentPage = pageId;
    if (target && PAGES.indexOf(key) < 0) target.scrollIntoView();
    else if (changed) {
      /* 瀏覽器會先跳到同名的分頁元素，這裡再回到頂端，避免標題被固定導覽列蓋住 */
      window.scrollTo(0, 0);
      requestAnimationFrame(function () { window.scrollTo(0, 0); });
      /* 使用者切換分頁時把焦點移到標題（螢幕閱讀器會念出新分頁）；第一次載入不移動焦點 */
      var h = $(pageId).querySelector("h1, h2");
      if (h && !first) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    }
    if (pageId === "convert" && chart1) chart1.resize();
    if (pageId === "compare" && chart3) chart3.resize();
    SnackModelUI.page = pageId;
  }
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  /* 直接開啟 index.htm#compare 時，瀏覽器在載入完成後才跳到錨點；載入後再回到頂端一次 */
  window.addEventListener("load", function () {
    if (PAGES.indexOf(location.hash.replace(/^#/, "")) >= 0) setTimeout(function () { window.scrollTo(0, 0); }, 0);
  });
  window.addEventListener("hashchange", showPage);
  SnackModelUI.showPage = showPage;

  /* 導覽列（手機） */
  var tg = document.querySelector(".nav-toggle"), nav = $("nav-links");
  tg.addEventListener("click", function () {
    var open = nav.classList.toggle("open"); tg.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("open"); tg.setAttribute("aria-expanded", "false"); }
  });

  /* 頁首關鍵數字：以雞排（若無則第一個品項）、中份、參考體重、慢跑為例，由資料即時計算 */
  (function () {
    var hf = food("chicken_cutlet") || food("fried_chicken_cutlet") || foods[0];
    var hr = M.minutesRange(L(hf), jog.met, P.ref_weight_kg, hf.kcal_cv, P.person_cv);
    $("hero-point").textContent = r0(hr.point);
    $("hero-range").textContent = r0(hr.lo) + "–" + r0(hr.hi);
    $("hero-note").textContent = "以一份中份" + hf.name + "、體重 " + P.ref_weight_kg + " 公斤、慢跑為例" +
      (D.meta.is_demo ? "（示範數據）。" : "。") + (hf.note ? "資料說明：" + hf.note + "。" : "");
  })();

  $("demo-banner").hidden = !D.meta.is_demo;
  $("data-meta").textContent = "網頁資料產生日期：" + D.meta.generated_at + "（commit " + D.meta.source_commit + "）" +
    (D.meta.is_demo ? "；目前為示範數據。" : "");

  buildExerciseRows();
  renderMatrix();
  renderAll();
  showPage();
  $("make-card").addEventListener("click", makeCard);
  $("copy-card").addEventListener("click", copyCard);
  $("download-card").addEventListener("click", downloadCard);

  /* 捲到區塊時淡入（減少動態效果時不啟用） */
  if (!REDUCED && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll(".step, .section > h2").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
    /* 分頁切換後新出現的區塊也要能淡入：observer 在元素顯示時才會觸發，不需另外處理 */
  }
})();
