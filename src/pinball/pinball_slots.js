// src/pinball/pinball_slots.js
// 盤面尺寸、自由擺放規則與釘陣模板（v4：加長盤面，洞／機關／釘子都以座標擺放，不再有固定插槽）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  // 加長盤面：比舊版長 1/3，中間多出一段「中層」；最下方是回收槽，沒進洞的球滾進去算漏球
  const BOARD_BOUNDS = Object.freeze({
    width: 10.0,
    height: 19.2,
    left: -4.65,
    right: 4.65,
    top: -9.15,
    bottom: 9.15,
    spawnX: -3.05,
    spawnY: -8.35,
    gutterY: 8.4,
  });

  /** 舊短盤面 → 加長盤面：上半部往上移、下半部往下移，中間空出 4.8 */
  const STRETCH = 2.4;
  // 舊底部區（結算洞與分隔釘）再往上提 0.6，讓出最下方的回收槽
  const BOTTOM_LIFT = 0.6;
  const toLongY = (y) => (y < 0 ? y - STRETCH : y + STRETCH - (y >= 3.0 ? BOTTOM_LIFT : 0));

  /** 機關傾角三段（第二期改成自由角度前沿用） */
  const ANGLE_STEPS = Object.freeze([-0.52, 0, 0.52]);

  /** 擺放種類：決定能放哪些道具、數量上下限與預設高度 */
  const PLACEMENT_KINDS = Object.freeze({
    mid:    { id: "mid",    label: "中段洞", accept: ["hole_mid", "hole_core"], min: 0, max: 8, maxHeight: 1.05, group: "midHoles" },
    bottom: { id: "bottom", label: "結算洞", accept: ["hole_bottom", "hole_gold"], min: 3, max: 5, maxHeight: 0.78, group: "bottomHoles" },
    gadget: { id: "gadget", label: "機關",   accept: ["gadget_top", "gadget_mid", "gadget_any"], min: 0, max: 6, maxHeight: 1.2, group: "gadgets" },
  });
  const MAX_PEGS = 40;

  /** 道具屬於哪一種擺放 */
  function kindOfItem(def) {
    if (!def) return null;
    if (def.kind === "gadget") return "gadget";
    return def.tags.includes("hole_bottom") ? "bottom" : "mid";
  }

  /** 舊版 14 格插槽（只用來把舊存檔搬到加長盤面） */
  const LEGACY_SLOTS = Object.freeze({
    mh_0: { kind: "mid", x: -3.15, y: -1.85 }, mh_1: { kind: "mid", x: -1.55, y: -1.15 }, mh_2: { kind: "mid", x: 0.0, y: -2.25 },
    mh_3: { kind: "mid", x: 1.55, y: -1.15 }, mh_4: { kind: "mid", x: 3.15, y: -1.85 },
    gd_top_l: { kind: "gadget", x: -2.35, y: -4.15, angle: 0.52 }, gd_top_r: { kind: "gadget", x: 2.35, y: -4.15, angle: -0.52 },
    gd_mid_l: { kind: "gadget", x: -3.35, y: 1.35, angle: 0.52 }, gd_mid_r: { kind: "gadget", x: 3.35, y: 1.35, angle: -0.52 },
    bh_0: { kind: "bottom", x: -3.35, y: 5.2 }, bh_1: { kind: "bottom", x: -1.68, y: 5.43 }, bh_2: { kind: "bottom", x: 0.0, y: 5.6 },
    bh_3: { kind: "bottom", x: 1.68, y: 5.43 }, bh_4: { kind: "bottom", x: 3.35, y: 5.2 },
  });

  /** 加長後新增的中層預設位置（新存檔與舊存檔升級都會放上預設道具） */
  const MIDDLE_TIER = Object.freeze([
    { id: "lh_0", kind: "mid", x: -2.3, y: 0.1 },
    { id: "lh_1", kind: "mid", x: 0.0, y: 0.75 },
    { id: "lh_2", kind: "mid", x: 2.3, y: 0.1 },
    { id: "gd_low_l", kind: "gadget", x: -3.6, y: -1.4, angle: 0.52 },
    { id: "gd_low_r", kind: "gadget", x: 3.6, y: -1.4, angle: -0.52 },
  ]);
  const MIDDLE_TIER_ITEMS = Object.freeze({
    lh_0: "hole_mid_ammo", lh_1: "hole_mid_score", lh_2: "hole_mid_score",
    gd_low_l: "gadget_crystal_ramp", gd_low_r: "gadget_crystal_ramp",
  });

  /** 舊插槽 loadout（slotId → itemId）＋角度 → 加長盤面的擺放清單 */
  function placementsFromLegacy(loadout, slotAngles) {
    const out = [];
    for (const [id, pos] of Object.entries(LEGACY_SLOTS)) {
      const itemId = loadout ? loadout[id] || null : null;
      const angle = slotAngles && typeof slotAngles[id] === "number" ? slotAngles[id] : pos.angle || 0;
      out.push({ id, kind: pos.kind, itemId, x: pos.x, y: toLongY(pos.y), angle });
    }
    for (const t of MIDDLE_TIER) {
      out.push({ id: t.id, kind: t.kind, itemId: MIDDLE_TIER_ITEMS[t.id], x: t.x, y: t.y, angle: t.angle || 0 });
    }
    return out;
  }

  /** 釘陣模板（舊短盤面座標；載入時換算到加長盤面並補上中層釘林） */
  const LEGACY_PEG_PRESETS = Object.freeze({
    classic_diamond: {
      id: "classic_diamond",
      name: "經典菱形釘陣",
      desc: "均勻分流，中段懸賞洞與底層洞落點平衡",
      unlockCost: 0,
      pegs: [
        { x: -3.2, y: -5.0, r: 0.16, type: "brass" }, { x: -1.6, y: -5.2, r: 0.16, type: "brass" }, { x: 0.0, y: -5.0, r: 0.16, type: "brass" }, { x: 1.6, y: -5.2, r: 0.16, type: "brass" }, { x: 3.2, y: -5.0, r: 0.16, type: "brass" },
        { x: -0.9, y: -3.45, r: 0.16, type: "brass" }, { x: 0.9, y: -3.45, r: 0.16, type: "brass" },
        { x: -2.4, y: -2.75, r: 0.16, type: "brass" }, { x: 2.4, y: -2.75, r: 0.16, type: "brass" },
        { x: -0.8, y: -0.15, r: 0.16, type: "brass" }, { x: 0.8, y: -0.15, r: 0.16, type: "brass" },
        { x: -2.45, y: 0.25, r: 0.16, type: "brass" }, { x: 2.45, y: 0.25, r: 0.16, type: "brass" },
        { x: -3.55, y: 2.6, r: 0.16, type: "brass" }, { x: -1.75, y: 2.25, r: 0.17, type: "brass" }, { x: 0.0, y: 2.55, r: 0.16, type: "brass" }, { x: 1.75, y: 2.25, r: 0.17, type: "brass" }, { x: 3.55, y: 2.6, r: 0.16, type: "brass" },
        { x: -2.65, y: 3.55, r: 0.16, type: "brass" }, { x: -0.9, y: 3.45, r: 0.16, type: "brass" }, { x: 0.9, y: 3.45, r: 0.16, type: "brass" }, { x: 2.65, y: 3.55, r: 0.16, type: "brass" },
        { x: -2.52, y: 4.80, r: 0.19, type: "brass" }, { x: -0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 2.52, y: 4.80, r: 0.19, type: "brass" },
      ],
    },
    center_funnel: {
      id: "center_funnel",
      name: "中央漏斗聚焦陣",
      desc: "兩側斜釘將彈珠集中導向中央核心洞與底層黃金洞",
      unlockCost: 90,
      pegs: [
        { x: -3.8, y: -4.8, r: 0.18, type: "brass" }, { x: -2.9, y: -4.2, r: 0.18, type: "brass" }, { x: 2.9, y: -4.2, r: 0.18, type: "brass" }, { x: 3.8, y: -4.8, r: 0.18, type: "brass" },
        { x: -1.25, y: -3.2, r: 0.16, type: "brass" }, { x: 1.25, y: -3.2, r: 0.16, type: "brass" },
        { x: -3.6, y: -0.35, r: 0.18, type: "brass" }, { x: -2.55, y: 0.45, r: 0.18, type: "brass" }, { x: 2.55, y: 0.45, r: 0.18, type: "brass" }, { x: 3.6, y: -0.35, r: 0.18, type: "brass" },
        { x: -1.45, y: 1.95, r: 0.16, type: "brass" }, { x: 0.0, y: 1.55, r: 0.16, type: "brass" }, { x: 1.45, y: 1.95, r: 0.16, type: "brass" },
        { x: -2.15, y: 3.35, r: 0.17, type: "brass" }, { x: -1.05, y: 3.75, r: 0.17, type: "brass" }, { x: 1.05, y: 3.75, r: 0.17, type: "brass" }, { x: 2.15, y: 3.35, r: 0.17, type: "brass" },
        { x: -2.52, y: 4.80, r: 0.19, type: "brass" }, { x: -0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 2.52, y: 4.80, r: 0.19, type: "brass" },
      ],
    },
    wide_bingo: {
      id: "wide_bingo",
      name: "賓果廣域散射陣",
      desc: "強化左右散射，讓彈珠走遍各個中段洞，提高賓果全亮速度",
      unlockCost: 140,
      pegs: [
        { x: -2.0, y: -5.1, r: 0.17, type: "brass" }, { x: 0.0, y: -5.4, r: 0.20, type: "brass" }, { x: 2.0, y: -5.1, r: 0.17, type: "brass" },
        { x: -3.5, y: -3.6, r: 0.16, type: "brass" }, { x: -1.1, y: -3.6, r: 0.16, type: "brass" }, { x: 1.1, y: -3.6, r: 0.16, type: "brass" }, { x: 3.5, y: -3.6, r: 0.16, type: "brass" },
        { x: 0.0, y: -0.4, r: 0.18, type: "brass" }, { x: -2.2, y: 0.4, r: 0.16, type: "brass" }, { x: 2.2, y: 0.4, r: 0.16, type: "brass" },
        { x: -3.3, y: 2.4, r: 0.16, type: "brass" }, { x: -1.2, y: 2.5, r: 0.16, type: "brass" }, { x: 1.2, y: 2.5, r: 0.16, type: "brass" }, { x: 3.3, y: 2.4, r: 0.16, type: "brass" },
        { x: -2.2, y: 3.6, r: 0.16, type: "brass" }, { x: 0.0, y: 3.5, r: 0.16, type: "brass" }, { x: 2.2, y: 3.6, r: 0.16, type: "brass" },
        { x: -2.52, y: 4.80, r: 0.19, type: "brass" }, { x: -0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 2.52, y: 4.80, r: 0.19, type: "brass" },
      ],
    },
    // id 沿用舊存檔（原「果凍超彈迴廊陣」）
    jelly_bounce: {
      id: "jelly_bounce",
      name: "密釘迴廊陣",
      desc: "中下層佈滿密集貝殼釘，彈珠左右折返、在中段懸賞洞附近停留更久",
      unlockCost: 180,
      pegs: [
        { x: -3.0, y: -5.0, r: 0.16, type: "brass" }, { x: -1.0, y: -5.1, r: 0.16, type: "brass" }, { x: 1.0, y: -5.1, r: 0.16, type: "brass" }, { x: 3.0, y: -5.0, r: 0.16, type: "brass" },
        { x: -2.2, y: -2.9, r: 0.17, type: "brass" }, { x: 2.2, y: -2.9, r: 0.17, type: "brass" },
        { x: -0.9, y: -0.2, r: 0.18, type: "brass" }, { x: 0.9, y: -0.2, r: 0.18, type: "brass" },
        { x: -3.1, y: 2.5, r: 0.18, type: "brass" }, { x: -1.4, y: 2.7, r: 0.19, type: "brass" }, { x: 0.0, y: 2.3, r: 0.19, type: "brass" }, { x: 1.4, y: 2.7, r: 0.19, type: "brass" }, { x: 3.1, y: 2.5, r: 0.18, type: "brass" },
        { x: -2.0, y: 3.7, r: 0.17, type: "brass" }, { x: 2.0, y: 3.7, r: 0.17, type: "brass" },
        { x: -2.52, y: 4.80, r: 0.19, type: "brass" }, { x: -0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 0.84, y: 4.90, r: 0.19, type: "brass" }, { x: 2.52, y: 4.80, r: 0.19, type: "brass" },
      ],
    },
  });



  /** 中層釘林：避開模板本身的釘子與中層預設洞／機關，間距不足的自動略過 */
  const MIDDLE_FOREST = [
    [-1.15, -1.55], [1.15, -1.55], [0, -0.75],
    [-1.15, 1.75], [1.15, 1.75], [-3.4, 1.75], [3.4, 1.75],
    [-2.3, 2.35], [0, 2.35], [2.3, 2.35],
  ];
  const PEG_MIN_GAP = 0.95;

  function buildLongPreset(legacy) {
    const pegs = legacy.pegs.map((p) => ({ x: p.x, y: +toLongY(p.y).toFixed(2), r: p.r }));
    for (const [x, y] of MIDDLE_FOREST) {
      const clearPegs = pegs.every((p) => Math.hypot(p.x - x, p.y - y) >= PEG_MIN_GAP);
      const clearTier = MIDDLE_TIER.every((t) => Math.hypot(t.x - x, t.y - y) >= (t.kind === "gadget" ? 1.5 : 1.25));
      if (clearPegs && clearTier) pegs.push({ x, y, r: 0.16 });
    }
    return Object.freeze(Object.assign({}, legacy, { pegs: Object.freeze(pegs) }));
  }

  const PEG_PRESETS = Object.freeze(
    Object.keys(LEGACY_PEG_PRESETS).reduce((acc, k) => { acc[k] = buildLongPreset(LEGACY_PEG_PRESETS[k]); return acc; }, {})
  );

  Pinball.BOARD_BOUNDS = BOARD_BOUNDS;
  Pinball.ANGLE_STEPS = ANGLE_STEPS;
  Pinball.PLACEMENT_KINDS = PLACEMENT_KINDS;
  Pinball.MAX_PEGS = MAX_PEGS;
  Pinball.kindOfItem = kindOfItem;
  Pinball.LEGACY_SLOTS = LEGACY_SLOTS;
  Pinball.MIDDLE_TIER_ITEMS = MIDDLE_TIER_ITEMS;
  Pinball.placementsFromLegacy = placementsFromLegacy;
  Pinball.PEG_PRESETS = PEG_PRESETS;
})(window);
