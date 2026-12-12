/*
 * 統計模型（規格書第 4 節）。純函數，不碰畫面，可在 Node 中測試。
 * 所有計算都是精確公式，不在瀏覽器裡跑模擬。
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

  /* 第 ① 段：運動分鐘數的中位數與 90% 範圍 */
  function minutesRange(L, met, weight, cvFood, cvPerson) {
    var t0 = L / (met * weight) * 60;
    var s = Math.sqrt(Math.pow(sigmaFromCv(cvFood), 2) + Math.pow(sigmaFromCv(cvPerson), 2));
    return { point: t0, median: t0, lo: t0 * Math.exp(Z05 * s), hi: t0 * Math.exp(Z95 * s) };
  }

  /* 第 ② 段：運動組合相當於這份宵夜的機率，以及達到 90% 還需慢跑幾分鐘 */
  function comboProbability(L, cvFood, cvPerson, weight, items, jogMet) {
    var b0 = 0;
    items.forEach(function (it) { b0 += it.met * it.minutes / 60; });
    b0 *= weight;
    var s = Math.sqrt(Math.pow(sigmaFromCv(cvFood), 2) + Math.pow(sigmaFromCv(cvPerson), 2));
    var p = b0 > 0 ? Phi(Math.log(b0 / L) / s) : 0;
    var b90 = L * Math.exp(Z90 * s);
    var extraJog = Math.ceil(Math.max(0, b90 - b0) / (weight * jogMet) * 60);
    return { burn: b0, p: p, extraJogMinutes: extraJog };
  }

  /* 第 ③ 段：P(A > B)。commonCv 有給時，兩者用同一個相對誤差（誤差滑桿） */
  function compare(LA, LB, cvA, cvB, commonCv) {
    var d = Math.log(LA / LB), p;
    if (d === 0) {
      p = 0.5; /* 熱量相同：完全分不出來（避免 erf 近似的 5e-10 誤差） */
    } else if (commonCv === 0) {
      p = d > 0 ? 1 : (d < 0 ? 0 : 0.5);
    } else if (typeof commonCv === "number") {
      p = Phi(d / (Math.SQRT2 * sigmaFromCv(commonCv)));
    } else {
      p = Phi(d / Math.sqrt(Math.pow(sigmaFromCv(cvA), 2) + Math.pow(sigmaFromCv(cvB), 2)));
    }
    var sigmaStar = Math.abs(d) / (Math.SQRT2 * Z90);
    return {
      pAgtB: p,
      reliability: Math.max(p, 1 - p),
      heavier: d > 0 ? "A" : (d < 0 ? "B" : "same"),
      criticalCv: cvFromSigma(sigmaStar)
    };
  }

  /* 對數常態機率密度（第 ③ 段分布曲線） */
  function lognormalPdf(x, median, cv) {
    var s = sigmaFromCv(cv), z = (Math.log(x) - Math.log(median)) / s;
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
