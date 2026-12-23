/* 像素圖示（v2.1）：12×12 格，每個字元代表一格顏色，「.」為透明。
   由 Claude 依組員 A 的像素風決定手寫，不使用影像生成工具。 */
(function () {
  var PAL = {
    k: "#5A3A22", y: "#E8A33D", Y: "#C46F1E", p: "#E9C08A", P: "#B9834A",
    w: "#F2D08A", g: "#5BB55A", m: "#F6F1E7", M: "#D9CFBF", s: "#CDBFA8",
    b: "#B9783F", B: "#8A5228", c: "#D9A877", d: "#2B1A12", o: "#FF9A6B", l: "#FFE3A3",
    t: "#F1ECFA", v: "#7F6BB8"
  };
  var ART = {
    chicken_cutlet: [
      "............", "...kkkkk....", "..kyyyyyk...", ".kyYyyyYyk..", ".kyyyyyyyyk.", "kyyYyyyYyyk.",
      "kyyyyyyyyyk.", "kyYyyyyyYyk.", ".kyyyyyyyk..", "..kyyYyyk...", "...kkkkk....", "............"],
    peanuts: [
      "............", "..kkk.......", ".kpppk......", ".kpPpk......", "..kpk..kkk..", ".kpppk.kpppk",
      ".kpPpk.kpPpk", "..kkk...kpk.", ".......kpppk", ".......kpPpk", "........kkk.", "............"],
    scallion_pancake: [
      "............", "...kkkkkk...", "..kwwwwwwk..", ".kwwgwwwgwk.", ".kwwwwwwwwk.", ".kwgwwwgwwk.",
      ".kwwwwwwwwk.", ".kwwwgwwwgk.", "..kwwwwwwk..", "...kkkkkk...", "............", "............"],
    meat_bun: [
      "............", ".....kk.....", "....kMMk....", "...kmMmMk...", "..kmmmmmmk..", ".kmmmmmmmmk.",
      ".kmmmmmmmmk.", ".kmmmmmmmmk.", "..kssssssk..", "...kkkkkk...", "............", "............"],
    braised_egg_white: [
      "............", "....kkkk....", "...kbbbbk...", "..kbbBbbbk..", "..kbbbbbbk..", ".kbbbbbbbbk.",
      ".kbbBbbbbbk.", ".kbbbbbbBbk.", "..kbbbbbbk..", "...kkkkkk...", "............", "............"],
    bubble_tea: [
      "......kk....", "......kk....", ".kkkkkkkkkk.", ".kcccccccck.", "..kcccccck..", "..kcccccck..",
      "..kcccccck..", "..kcdcdcck..", "...kdcdck...", "...kcdcdk...", "...kkkkkk...", "............"],
    lantern: [
      "....kkkk....", "...kkkkkk...", "..kooooook..", ".kooolloook.", ".koollllook.", ".koollllook.",
      ".kooolloook.", "..kooooook..", "...kkkkkk...", "....kkkk....", ".....kk.....", "............"]
  };
  function svg(rows) {
    var r = "";
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var c = PAL[row[x]];
        if (c) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>';
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges">' + r + "</svg>";
  }
  var out = {};
  Object.keys(ART).forEach(function (k) {
    out[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(ART[k]));
  });
  window.SNACK_SPRITES = out;
  /* 區塊標題前的像素燈籠 */
  try { document.documentElement.style.setProperty("--px-lantern", 'url("' + out.lantern + '")'); } catch (e) {}
})();
