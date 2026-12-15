// 網站計算模組的單元測試（規格書 W01、W05、W10）。執行：node tests/web/test_model.js
const assert = require("assert");
const M = require("../../site/assets/model.js");
let n = 0;
function ok(name, fn) { fn(); n++; console.log("PASS", name); }

ok("W01 Phi(0)=0.5", () => assert(Math.abs(M.Phi(0) - 0.5) < 1e-6));
ok("W01 Phi(1.2816)≈0.9", () => assert(Math.abs(M.Phi(1.2816) - 0.9) < 1e-4));
ok("W01 Phi(-1.6449)≈0.05", () => assert(Math.abs(M.Phi(-1.6449) - 0.05) < 1e-4));
ok("W01 Phi 對稱", () => { for (let x = -4; x <= 4; x += 0.5) assert(Math.abs(M.Phi(x) + M.Phi(-x) - 1) < 1e-6); });

ok("σ 與 CV 互為反函數", () => { for (const c of [0.05, 0.2, 0.4]) assert(Math.abs(M.cvFromSigma(M.sigmaFromCv(c)) - c) < 1e-12); });

ok("① 中位數 = 單點換算 × exp((σp² − σf²)/2)（標示熱量為平均數，v1.8）", () => {
  const r = M.minutesRange(600, 7, 60, 0.15, 0.19);
  const t0 = 600 / (7 * 60) * 60, sf2 = Math.log(1 + 0.15 ** 2), sp2 = Math.log(1 + 0.19 ** 2);
  assert(Math.abs(r.point - t0) < 1e-9);
  assert(Math.abs(r.median - t0 * Math.exp((sp2 - sf2) / 2)) < 1e-9);
  assert(r.lo < r.median && r.median < r.hi);
});
ok("① 誤差全為 0 → 範圍收斂成單點", () => {
  const r = M.minutesRange(600, 7, 60, 0, 0);
  assert(Math.abs(r.lo - r.point) < 1e-9 && Math.abs(r.hi - r.point) < 1e-9);
});

ok("W05 兩份熱量與誤差都相同 → 可靠度 50%", () => {
  const c = M.compare(400, 400, 0.2, 0.2);
  assert(Math.abs(c.reliability - 0.5) < 1e-12);
});
ok("熱量相同、A 誤差較大 → P(A>B) 略低於 50%（A 的中位數較低）", () => {
  const c = M.compare(400, 400, 0.3, 0.1);
  assert(c.pAgtB < 0.5 && c.pAgtB > 0.4, c.pAgtB);
});
ok("W05 誤差 0 → 可靠度 100%", () => assert.strictEqual(M.compare(500, 400, 0.2, 0.2, 0).reliability, 1));
ok("W11 滑桿拉到臨界誤差 → 可靠度 ≈ 90%", () => {
  const c = M.compare(600, 450, 0.15, 0.2);
  const atCrit = M.compare(600, 450, 0, 0, c.criticalCv);
  assert(Math.abs(atCrit.reliability - 0.9) < 0.001, atCrit.reliability);
});
ok("W05 運動全為 0 → 機率 0", () => {
  const r = M.comboProbability(600, 0.15, 0.19, 60, [{ met: 7, minutes: 0 }], 7);
  assert.strictEqual(r.p, 0);
});
ok("W10 加上提示分鐘數 ≥ 90%，少 1 分鐘 < 90%", () => {
  for (const base of [0, 10, 30, 60]) {
    const items = [{ met: 4.3, minutes: base }];
    const r = M.comboProbability(600, 0.15, 0.19, 60, items, 7);
    if (r.extraJogMinutes === 0) continue;
    const full = M.comboProbability(600, 0.15, 0.19, 60, items.concat([{ met: 7, minutes: r.extraJogMinutes }]), 7);
    const less = M.comboProbability(600, 0.15, 0.19, 60, items.concat([{ met: 7, minutes: r.extraJogMinutes - 1 }]), 7);
    assert(full.p >= 0.9, "full " + full.p);
    assert(less.p < 0.9, "less " + less.p);
  }
});
console.log(`\n全部 ${n} 項通過`);
