/*
 * 統計模型（規格書第 4 節）。純函數，不碰畫面，可在 Node 中測試。
 * 所有計算都是精確公式，不在瀏覽器裡跑模擬。
 *
 * v1.8 起：標示熱量 L 與個人消耗率都當「平均數」（食藥署數值是抽驗平均、Byrne 是平均±標準差）。
 * 誤差因子 = exp(σZ − σ²/2)，平均為 1；因此中位數 = 平均 × exp(−σ²/2)。
 */
(function (root) {
  "use strict";

  var Z05 = -1.6448536270, Z95 = 1.6448536270, Z90 = 1.2815515655;

  /* Abramowitz & Stegun 7.1.26，誤差 < 1.5e-7（規格書 4.7） */
  function erf(x) {
    var s = x < 0 ? -1 : 1;
    x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t
      - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }
  function Phi(x) { return 0.5 * (1 + erf(x / Math.SQRT2)); }

  /* 相對誤差（CV）→ 對數尺度 σ */
  function sigmaFromCv(cv) { return Math.sqrt(Math.log(1 + cv * cv)); }
  /* 對數尺度 σ → 相對誤差（規格書 12-13） */
  function cvFromSigma(s) { return Math.sqrt(Math.exp(s * s) - 1); }

  /* 一份宵夜的熱量 L */
  function kcal(food, multiplier) {
    return food.serving_g * food.kcal_per_100g / 100 * (multiplier || 1);
  }

  /* 第 ① 段：運動分鐘數的中位數與 90% 範圍
     分鐘數 = T0 × 食物因子 ÷ 個人因子，ln(分鐘數) ~ N(ln T0 + (σp² − σf²)/2, σf² + σp²) */
  function minutesRange(L, met, weight, cvFood, cvPerson) {
    var t0 = L / (met * weight) * 60;
    var sf2 = Math.pow(sigmaFromCv(cvFood), 2), sp2 = Math.pow(sigmaFromCv(cvPerson), 2);
    var s = Math.sqrt(sf2 + sp2), med = t0 * Math.exp((sp2 - sf2) / 2);
    return { point: t0, median: med, lo: med * Math.exp(Z05 * s), hi: med * Math.exp(Z95 * s) };
  }

  /* 第 ② 段：運動組合相當於這份宵夜的機率，以及達到 90% 還需慢跑幾分鐘 */
  function comboProbability(L, cvFood, cvPerson, weight, items, jogMet) {
    var b0 = 0;
    items.forEach(function (it) { b0 += it.met * it.minutes / 60; });
    b0 *= weight;
    /* 消耗 = B0 × 個人因子，實際熱量 = L × 食物因子
       ln(消耗 ÷ 實際熱量) ~ N(ln(B0/L) + (σf² − σp²)/2, σf² + σp²) */
    var sf2 = Math.pow(sigmaFromCv(cvFood), 2), sp2 = Math.pow(sigmaFromCv(cvPerson), 2);
    var s = Math.sqrt(sf2 + sp2), shift = (sf2 - sp2) / 2;
    var p = b0 > 0 ? Phi((Math.log(b0 / L) + shift) / s) : 0;
    var b90 = L * Math.exp(Z90 * s - shift);
    var extraJog = Math.ceil(Math.max(0, b90 - b0) / (weight * jogMet) * 60);
    return { burn: b0, p: p, extraJogMinutes: extraJog };
  }

  /* 第 ③ 段：P(A > B)。commonCv 有給時，兩者用同一個相對誤差（誤差滑桿）
     ln(實際A ÷ 實際B) ~ N(ln(LA/LB) − (σA² − σB²)/2, σA² + σB²)；兩者誤差相同時平移項為 0 */
  function compare(LA, LB, cvA, cvB, commonCv) {
    var d = Math.log(LA / LB), p;
    var useCommon = typeof commonCv === "number";
    var a2 = Math.pow(sigmaFromCv(useCommon ? commonCv : cvA), 2);
    var b2 = Math.pow(sigmaFromCv(useCommon ? commonCv : cvB), 2);
    var m = d - (a2 - b2) / 2;
    if (m === 0) {
      p = 0.5; /* 完全分不出來（避免 erf 近似的 5e-10 誤差） */
    } else if (a2 + b2 === 0) {
      p = m > 0 ? 1 : 0;
    } else {
      p = Phi(m / Math.sqrt(a2 + b2));
    }
    var sigmaStar = Math.abs(d) / (Math.SQRT2 * Z90);
    return {
      pAgtB: p,
      reliability: Math.max(p, 1 - p),
      heavier: d > 0 ? "A" : (d < 0 ? "B" : "same"),
      criticalCv: cvFromSigma(sigmaStar)
    };
  }

  /* 對數常態機率密度（第 ③ 段分布曲線）；mean 為標示熱量（平均數） */
  function lognormalPdf(x, mean, cv) {
    var s = sigmaFromCv(cv), z = (Math.log(x) - Math.log(mean) + s * s / 2) / s;
    return Math.exp(-0.5 * z * z) / (x * s * Math.sqrt(2 * Math.PI));
  }

  var api = {
    erf: erf, Phi: Phi, sigmaFromCv: sigmaFromCv, cvFromSigma: cvFromSigma,
    kcal: kcal, minutesRange: minutesRange, comboProbability: comboProbability,
    compare: compare, lognormalPdf: lognormalPdf, Z05: Z05, Z95: Z95, Z90: Z90
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  else { root.SnackModel = api; }
})(this);
