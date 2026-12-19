// src/layout.js
// 雙機台響應式佈局引擎：桌機寬螢幕「左 2D 泡泡 × 右 3D 彈珠台」、手機直立「上 3D 彈珠台 × 下 2D 泡泡」
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const LEFT_W = 600;
  const LEFT_H = 800;
  const RIGHT_W = 540;
  const RIGHT_H = 720;

  function computeLayout(vw, vh) {
    const isNarrow = vw <= 520;
    const isSideBySide = vw >= 760 && vw / vh >= 1.02;

    if (isSideBySide) {
      const topPad = 68;
      const botPad = 68;
      const sidePad = 18;
      const gap = Math.max(32, Math.min(72, vw * 0.045));
      const availW = Math.max(320, vw - sidePad * 2 - gap);
      const availH = Math.max(320, vh - topPad - botPad);

      // 左右皆為 3:4，並排總寬比例 = 0.75 + 0.75 = 1.5
      const hFromW = availW / 1.5;
      const stageH = Math.min(availH, hFromW);
      const leftScale = stageH / LEFT_H;
      const leftW = LEFT_W * leftScale;
      const leftH = LEFT_H * leftScale;

      const rightScale = stageH / RIGHT_H;
      const rightW = RIGHT_W * rightScale;
      const rightH = RIGHT_H * rightScale;

      const totalW = leftW + gap + rightW;
      const startX = (vw - totalW) / 2;
      const startY = topPad + (availH - stageH) / 2;

      const left = { x: startX, y: startY, w: leftW, h: leftH, scale: leftScale };
      const right = { x: startX + leftW + gap, y: startY, w: rightW, h: rightH, scale: rightScale };

      // 左→右 蘇打傳送管（由左盤面右上方接到右 3D 機台左上進球口）
      const tube = {
        sx: left.x + left.w * 0.94,
        sy: left.y + left.h * 0.24,
        c1x: left.x + left.w + gap * 0.45,
        c1y: left.y + left.h * 0.04,
        c2x: right.x - gap * 0.15,
        c2y: right.y + right.h * 0.02,
        ex: right.x + right.w * 0.22,
        ey: right.y + right.h * 0.12,
      };

      // 右→左 回流管（底部回充 +1 球／染炸彈）
      const returnTube = {
        sx: right.x + right.w * 0.18,
        sy: right.y + right.h * 0.86,
        c1x: right.x - gap * 0.2,
        c1y: right.y + right.h * 0.96,
        c2x: left.x + left.w + gap * 0.2,
        c2y: left.y + left.h * 0.94,
        ex: left.x + left.w * 0.78,
        ey: left.y + left.h * 0.84,
      };

      return { mode: "side", isCompact: false, left, right, tube, returnTube };
    }

    // 手機／直立平板：上 33% 3D 彈珠台 ＋ 下 67% 2D 泡泡射擊區
    const topPad = isNarrow ? 94 : 74;
    const botPad = isNarrow ? 64 : 70;
    const midGap = 10;
    const availH = Math.max(360, vh - topPad - botPad - midGap);

    const rightH = Math.max(150, Math.min(availH * 0.34, 290));
    const rightW = Math.min(vw - 24, rightH * 1.08);
    const rightScale = rightH / RIGHT_H;
    const right = {
      x: (vw - rightW) / 2,
      y: topPad,
      w: rightW,
      h: rightH,
      scale: rightScale,
    };

    const leftAvailH = availH - rightH;
    const leftScale = Math.min((vw - 12) / LEFT_W, leftAvailH / LEFT_H);
    const leftW = LEFT_W * leftScale;
    const leftH = LEFT_H * leftScale;
    const left = {
      x: (vw - leftW) / 2,
      y: topPad + rightH + midGap + (leftAvailH - leftH) / 2,
      w: leftW,
      h: leftH,
      scale: leftScale,
    };

    const tube = {
      sx: left.x + left.w * 0.88,
      sy: left.y + left.h * 0.10,
      c1x: Math.min(vw - 10, left.x + left.w + 20),
      c1y: left.y - 10,
      c2x: right.x + right.w * 0.12,
      c2y: right.y + right.h * 0.65,
      ex: right.x + right.w * 0.24,
      ey: right.y + right.h * 0.16,
    };

    const returnTube = {
      sx: right.x + right.w * 0.78,
      sy: right.y + right.h * 0.88,
      c1x: right.x + right.w + 14,
      c1y: right.y + right.h + 18,
      c2x: left.x + left.w * 0.92,
      c2y: left.y + left.h * 0.52,
      ex: left.x + left.w * 0.75,
      ey: left.y + left.h * 0.85,
    };

    return { mode: "stacked", isCompact: true, left, right, tube, returnTube };
  }

  function evalBezier(t, b) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * b.sx + 3 * uu * t * b.c1x + 3 * u * tt * b.c2x + ttt * b.ex,
      y: uuu * b.sy + 3 * uu * t * b.c1y + 3 * u * tt * b.c2y + ttt * b.ey,
    };
  }

  function rectToScreen(lx, ly, rect) {
    return {
      x: rect.x + lx * rect.scale,
      y: rect.y + ly * rect.scale,
    };
  }

  BubbleGame.Layout = { computeLayout, evalBezier, rectToScreen, LEFT_W, LEFT_H, RIGHT_W, RIGHT_H };
})(window);
