// 雙機台響應式排版計算器（PC/平板左右並排 vs 手機直立等比 3:4 上下分割）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const LW = 600;
  const LH = 800;

  function computeLayout(viewW, viewH) {
    const PW = BubbleGame.PW || 540;
    const PH = BubbleGame.PH || 720;
    const aspect = viewW / Math.max(1, viewH);

    // 寬螢幕與平板橫向：左右並排（aspect >= 1.12）
    if (aspect >= 1.12 && viewW >= 720) {
      const topPad = 68;
      const botPad = 68;
      const sidePad = Math.max(14, Math.min(36, viewW * 0.025));
      const tubeGap = Math.max(40, Math.min(84, viewW * 0.055));
      const availW = viewW - sidePad * 2 - tubeGap;
      const availH = Math.max(320, viewH - topPad - botPad);

      // 左右皆為 3:4，取等高縮放讓兩台機台視覺對齊
      const cabH = Math.min(availH, (availW * 0.5) / 0.75);
      const cabW = cabH * 0.75;
      const totalW = cabW * 2 + tubeGap;
      const startX = (viewW - totalW) / 2;
      const startY = topPad + (availH - cabH) / 2;

      const left = { x: startX, y: startY, w: cabW, h: cabH, scale: cabW / LW, lw: LW, lh: LH };
      const right = { x: startX + cabW + tubeGap, y: startY, w: cabW, h: cabH, scale: cabW / PW, lw: PW, lh: PH };

      // 蘇打傳送管：從左機台右上吸口 → 弧線 → 右機台頂部中央噴射口
      const sx = left.x + left.w - 6;
      const sy = left.y + left.h * 0.16;
      const ex = right.x + right.w * 0.5;
      const ey = right.y + right.h * 0.045;
      const tube = {
        sx, sy,
        c1x: sx + tubeGap * 0.9, c1y: sy - Math.min(90, cabH * 0.14),
        c2x: ex - right.w * 0.28, c2y: ey - Math.min(54, cabH * 0.08),
        ex, ey,
      };

      // 回流細管：從右機台右下 → 左機台底部砲台旁
      const rsx = right.x + right.w * 0.85;
      const rsy = right.y + right.h - 4;
      const rex = left.x + left.w - 18;
      const rey = left.y + left.h * 0.86;
      const returnTube = {
        sx: rsx, sy: rsy,
        c1x: rsx - right.w * 0.35, c1y: rsy + 38,
        c2x: rex + tubeGap * 0.8, c2y: rey + 28,
        ex: rex, ey: rey,
      };

      return { mode: "side-by-side", left, right, tube, returnTube, isCompact: false };
    }

    // 手機直立／窄螢幕：上方等比 3:4 彈珠台 ＋ 下方等比 3:4 泡泡機台
    const isShort = viewH < 720;
    const isNarrow = viewW <= 520;
    const topPad = isNarrow ? 84 : 68;
    const botPad = isNarrow ? 60 : 68;
    const midGap = isShort ? 6 : 10;
    const sidePad = isNarrow ? 8 : 16;
    const availH = Math.max(320, viewH - topPad - botPad - midGap);

    // 優先確保下方泡泡機台好瞄準（佔約 65%–70%），上方彈珠台維持 3:4 不拉伸
    const topRatio = isShort ? 0.28 : 0.33;
    const maxTopH = availH * topRatio;
    const maxBotH = availH - maxTopH;

    const topH = Math.min(maxTopH, (viewW - sidePad * 2) * 0.62 / 0.75);
    const topW = topH * 0.75;
    const botH = Math.min(maxBotH, (viewW - sidePad * 2) / 0.75);
    const botW = botH * 0.75;

    const usedH = topH + midGap + botH;
    const startY = topPad + (availH - usedH) / 2;

    const right = {
      x: (viewW - topW) / 2,
      y: startY,
      w: topW,
      h: topH,
      scale: topW / PW,
      lw: PW,
      lh: PH,
    };
    const left = {
      x: (viewW - botW) / 2,
      y: startY + topH + midGap,
      w: botW,
      h: botH,
      scale: botW / LW,
      lw: LW,
      lh: LH,
    };

    // 蘇打傳送管：沿左側弧線從泡泡盤面左上角 → 上方彈珠台頂部
    const sx = left.x + 10;
    const sy = left.y + left.h * 0.08;
    const ex = right.x + right.w * 0.5;
    const ey = right.y + right.h * 0.05;
    const tube = {
      sx, sy,
      c1x: Math.max(8, right.x - 42), c1y: sy - 24,
      c2x: Math.max(12, right.x - 28), c2y: ey - 10,
      ex, ey,
    };

    const rsx = right.x + right.w - 4;
    const rsy = right.y + right.h * 0.9;
    const rex = left.x + left.w - 14;
    const rey = left.y + left.h * 0.84;
    const returnTube = {
      sx: rsx, sy: rsy,
      c1x: Math.min(viewW - 8, right.x + right.w + 34), c1y: rsy + 30,
      c2x: Math.min(viewW - 8, left.x + left.w + 18), c2y: rey - 40,
      ex: rex, ey: rey,
    };

    return { mode: "stacked", left, right, tube, returnTube, isCompact: true };
  }

  function evalBezier(t, tube) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * tube.sx + 3 * uu * t * tube.c1x + 3 * u * tt * tube.c2x + ttt * tube.ex,
      y: uuu * tube.sy + 3 * uu * t * tube.c1y + 3 * u * tt * tube.c2y + ttt * tube.ey,
    };
  }

  function pointInRect(px, py, r) {
    return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  }

  function screenToRect(px, py, r) {
    return { x: (px - r.x) / r.scale, y: (py - r.y) / r.scale };
  }

  function rectToScreen(lx, ly, r) {
    return { x: r.x + lx * r.scale, y: r.y + ly * r.scale };
  }

  BubbleGame.Layout = {
    LW, LH, computeLayout, evalBezier, pointInRect, screenToRect, rectToScreen,
  };
})(window);
