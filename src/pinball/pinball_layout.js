// src/pinball/pinball_layout.js
// 自由擺放的規則檢查（純資料運算）：佔地半徑、格點吸附、重疊／出界／擋住發射口判定
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const SNAP = 0.25;
  const ANGLE_STEP = Math.PI / 12; // 15°
  const ANGLE_LIMIT = (75 * Math.PI) / 180;
  const PEG_R = 0.16;

  // 間距規則（邊緣到邊緣；以目前所有模板都能通過為準）
  const RULES = Object.freeze({
    wallMargin: 0.08, // 與左右牆、上牆
    gutterMargin: 0.05, // 與回收槽
    spawnClear: 0.75, // 與發射口
    holeHole: 0.25, // 兩洞之間要留彈珠可通過的縫
    holeGadget: 0.15,
    gadgetGadget: 0.0,
    pegHole: 0.25, // 釘子中心到洞緣
    pegGadget: 0.5, // 釘子中心到機關中心（機關佔地多半是感應範圍，釘子可靠近）
    pegPeg: 0.7, // 釘子中心距
  });

  // 空位（還沒裝零件）用的預設佔地
  const EMPTY_RADIUS = Object.freeze({ mid: 0.56, bottom: 0.66, gadget: 0.8 });

  const snap = (v) => Math.round(v / SNAP) * SNAP;
  const snapAngle = (a) => Math.max(-ANGLE_LIMIT, Math.min(ANGLE_LIMIT, Math.round(a / ANGLE_STEP) * ANGLE_STEP));

  /** 擺放物的佔地半徑 */
  function footprint(pl, radiusMult = 1) {
    const def = pl.itemId ? Pinball.ITEM_CATALOG[pl.itemId] : null;
    if (!def) return EMPTY_RADIUS[pl.kind] || 0.6;
    if (def.kind === "hole") return def.baseRadius * radiusMult;
    if (def.collider === "segment") return (def.segLen || 1.6) / 2;
    if (def.collider === "rotor") return def.triggerRadius;
    return Math.min(def.triggerRadius, 0.8);
  }

  const isHoleKind = (kind) => kind === "mid" || kind === "bottom";

  /**
   * 檢查單一物件放在 (x, y) 是否合法。
   * layout = { placements, pegs, radiusMult }；target = { type: "placement", id } 或 { type: "peg", index }
   * 回傳 { ok, reason }
   */
  function checkAt(layout, target, x, y, overrideItemId, opts = {}) {
    const b = Pinball.BOARD_BOUNDS;
    const rm = layout.radiusMult || 1;
    let self;
    let r;
    let isPeg = target.type === "peg";
    if (isPeg) {
      r = PEG_R;
    } else {
      const pl = layout.placements.find((p) => p.id === target.id);
      if (!pl) return { ok: false, reason: "找不到這個物件" };
      self = overrideItemId === undefined ? pl : Object.assign({}, pl, { itemId: overrideItemId });
      r = footprint(self, rm);
    }

    if (x - r < b.left + RULES.wallMargin || x + r > b.right - RULES.wallMargin) return { ok: false, reason: "超出左右邊界" };
    if (y - r < b.top + RULES.wallMargin) return { ok: false, reason: "太靠近上緣" };
    if (y + r > b.gutterY - RULES.gutterMargin) return { ok: false, reason: "壓到最下方回收槽" };
    if (Math.hypot(x - b.spawnX, y - b.spawnY) < r + RULES.spawnClear) return { ok: false, reason: "擋住發射口" };

    for (const other of layout.placements) {
      if (!isPeg && other.id === target.id) continue;
      const ro = footprint(other, rm);
      const d = Math.hypot(x - other.x, y - other.y);
      if (isPeg) {
        const need = isHoleKind(other.kind) ? ro + RULES.pegHole : RULES.pegGadget;
        if (d < need) return { ok: false, reason: isHoleKind(other.kind) ? "釘子太靠近洞口" : "釘子壓到機關" };
      } else {
        const aHole = isHoleKind(self.kind);
        const bHole = isHoleKind(other.kind);
        const gap = aHole && bHole ? RULES.holeHole : aHole !== bHole ? RULES.holeGadget : RULES.gadgetGadget;
        if (d < r + ro + gap) return { ok: false, reason: aHole && bHole ? "和其他洞太近（彈珠過不去）" : "和其他零件重疊" };
      }
    }

    for (let i = 0; i < (layout.pegs || []).length; i++) {
      if (isPeg && i === target.index) continue;
      if (!isPeg && opts.ignorePegs) continue;
      const p = layout.pegs[i];
      const d = Math.hypot(x - p.x, y - p.y);
      if (isPeg) {
        if (d < RULES.pegPeg) return { ok: false, reason: "和其他釘子太近" };
      } else {
        const need = isHoleKind(self.kind) ? r + RULES.pegHole : RULES.pegGadget;
        if (d < need) return { ok: false, reason: isHoleKind(self.kind) ? "洞口壓到釘子" : "機關壓到釘子" };
      }
    }
    return { ok: true };
  }

  /** 洞／機關放在 (x, y) 時會壓到的釘子（拖過去會自動拔掉） */
  function pegsUnder(layout, target, x, y, overrideItemId) {
    const pl = layout.placements.find((p) => p.id === target.id);
    if (!pl) return [];
    const self = overrideItemId === undefined ? pl : Object.assign({}, pl, { itemId: overrideItemId });
    const r = footprint(self, layout.radiusMult || 1);
    const need = isHoleKind(self.kind) ? r + RULES.pegHole : RULES.pegGadget;
    const out = [];
    (layout.pegs || []).forEach((p, i) => {
      if (Math.hypot(x - p.x, y - p.y) < need) out.push(i);
    });
    return out;
  }

  /** 整個盤面逐一檢查，回傳 { ok, issues: [{ type, id|index, reason }] } */
  function validateLayout(layout) {
    const issues = [];
    for (const pl of layout.placements) {
      const res = checkAt(layout, { type: "placement", id: pl.id }, pl.x, pl.y);
      if (!res.ok) issues.push({ type: "placement", id: pl.id, reason: res.reason });
    }
    (layout.pegs || []).forEach((p, index) => {
      const res = checkAt(layout, { type: "peg", index }, p.x, p.y);
      if (!res.ok) issues.push({ type: "peg", index, reason: res.reason });
    });
    const kinds = Pinball.PLACEMENT_KINDS;
    for (const k of Object.keys(kinds)) {
      const n = layout.placements.filter((p) => p.kind === k && p.itemId).length;
      if (n < (kinds[k].min || 0)) issues.push({ type: "count", kind: k, reason: `${kinds[k].label}至少要 ${kinds[k].min} 個` });
    }
    return { ok: issues.length === 0, issues };
  }

  /** 找一個合法的空位（新增物件用）：從偏好的高度開始，左右交錯往外搜尋格點 */
  function findFreeSpot(layout, target, preferY, overrideItemId) {
    const b = Pinball.BOARD_BOUNDS;
    const ys = [];
    for (let dy = 0; dy <= b.height; dy += SNAP) {
      ys.push(preferY + dy);
      if (dy > 0) ys.push(preferY - dy);
    }
    const xs = [];
    for (let dx = 0; dx <= b.width / 2; dx += SNAP) {
      xs.push(dx);
      if (dx > 0) xs.push(-dx);
    }
    for (const y of ys) {
      if (y < b.top || y > b.bottom) continue;
      for (const x of xs) {
        if (checkAt(layout, target, snap(x), snap(y), overrideItemId).ok) return { x: snap(x), y: snap(y) };
      }
    }
    return null;
  }

  Pinball.Layout = Object.freeze({
    SNAP, ANGLE_STEP, ANGLE_LIMIT, PEG_R, RULES,
    snap, snapAngle, footprint, checkAt, pegsUnder, validateLayout, findFreeSpot,
  });
})(window);
