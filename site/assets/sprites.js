/* 像素圖示（v2.1）：12×12 格，每個字元代表一格顏色，「.」為透明。
   由 Claude 依組員 A 的像素風決定手寫，不使用影像生成工具。 */
(function () {
  var PAL = {
    k: "#5A3A22", y: "#E8A33D", Y: "#C46F1E", p: "#E9C08A", P: "#B9834A",
    w: "#F2D08A", g: "#5BB55A", m: "#F6F1E7", M: "#D9CFBF", s: "#CDBFA8",
    b: "#B9783F", B: "#8A5228", c: "#D9A877", d: "#2B1A12", o: "#FF9A6B", l: "#FFE3A3",
    t: "#F1ECFA", v: "#7F6BB8",
    h: "#F2C79A", n: "#2B1A12", u: "#B9ADD6", x: "#8E8AA8", e: "#1C1433", q: "#F0997B", r: "#D85A30"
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
      ".kooolloook.", "..kooooook..", "...kkkkkk...", "....kkkk....", ".....kk.....", "............"],
    /* 四種運動小人（橘衣紫褲） */
    walk_brisk: [
      "....nnn.....", "....nhh.....", "....hhh.....", ".....h......", "...ooooo....", "..h.ooo.h...",
      "....ooo.....", "....vvv.....", "...vv.vv....", "...v...v....", "..v.....v...", "..dd....dd.."],
    jog: [
      ".....nnn....", ".....nhh....", ".....hhh....", "......h.....", "...ooooo.h..", "..h.oooohh..",
      "..hhooo.....", "....vvv.....", "...vv..vv...", "..vv....v...", ".v.......v..", "dd.......dd."],
    jog2: [
      ".....nnn....", ".....nhh....", ".....hhh....", "......h.....", "....ooooh...", "...hoooo....",
      "....ooo.....", "....vvv.....", "....vv.v....", "....v..v....", "....v.v.....", "...dd.dd...."],
    bike_leisure: [
      "......nnn...", "......nhh...", "......hhh...", ".....oo.....", "....ooooh...", "....ooo..h..",
      "....vvv.xx..", "....v.vvx...", ".uuu...uuu..", "u.x.u.u.x.u.", "u...uxu...u.", ".uuu...uuu.."],
    badminton: [
      "........ll..", ".......l..l.", ".......l..l.", "....nnn.ll..", "....nhh.x...", "....hhh.x...",
      ".....h.h....", "...ooooo....", "..h.ooo.....", "....vvv.....", "...v...v....", "..dd...dd..."],
    /* 首頁吉祥物：抱著雞排的小人（16×18，組員 A 選版本 A） */
    mascot: [
      "................", ".....nnnnnn.....", "....nnnnnnnn....", "...nnhhhhhhnn...", "...nhhhhhhhhn...",
      "...hhehhhhehh...", "...hhehhhhehh...", "...hqhhhhhhqh...", "....hhhrrhhh....", ".....hhhhhh.....",
      "...ookkkkkkoo...", "..hokyyyyyykoh..", "..hkyYyyyYyykh..", "...kyyyYyyyyk...", "....kkkkkkkk....",
      "....vvv..vvv....", "....vvv..vvv....", "...ddd....ddd..."]
  };
  function svg(rows) {
    var r = "", W = rows[0].length, H = rows.length;
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        var c = PAL[row[x]];
        if (c) r += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>';
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" shape-rendering="crispEdges">' + r + "</svg>";
  }
  var out = {};
  Object.keys(ART).forEach(function (k) {
    out[k] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(ART[k]));
  });
  window.SNACK_SPRITES = out;
  /* 區塊標題前的像素燈籠 */
  try {
    ["lantern", "jog", "jog2", "mascot"].forEach(function (k) {
      document.documentElement.style.setProperty("--px-" + k, 'url("' + out[k] + '")');
    });
  } catch (e) {}
})();
