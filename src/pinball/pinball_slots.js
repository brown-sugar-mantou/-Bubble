// src/pinball/pinball_slots.js
// 盤面插槽與釘陣結構設定檔（v3：機關插槽傾角微調 + 黃銅貝殼釘陣；釘子只導流、不把球彈回上方）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const BOARD_BOUNDS = Object.freeze({
    width: 10.0,
    height: 14.4,
    left: -4.65,
    right: 4.65,
    top: -6.75,
    bottom: 6.75,
    spawnX: -3.05,
    spawnY: -5.95,
  });

  /** 機關斜板允許切換的三段傾角（-30° / 0° / +30°） */
  const ANGLE_STEPS = Object.freeze([-0.52, 0, 0.52]);

  // 底洞離台子下緣留 0.35 以上的空間；底洞之間的隔板釘（各釘陣最後一排）跟著底洞同高
  const BOARD_SLOTS = Object.freeze({
    midHoles: [
      { slotId: "mh_0", group: "midHoles", label: "左翼懸賞洞", x: -3.15, y: -1.85, accept: ["hole_mid"], required: false, maxHeight: 1.05 },
      { slotId: "mh_1", group: "midHoles", label: "左中懸賞洞", x: -1.55, y: -1.15, accept: ["hole_mid"], required: false, maxHeight: 1.05 },
      { slotId: "mh_2", group: "midHoles", label: "中央核心洞", x:  0.00, y: -2.25, accept: ["hole_mid", "hole_core"], required: false, maxHeight: 1.15 },
      { slotId: "mh_3", group: "midHoles", label: "右中懸賞洞", x:  1.55, y: -1.15, accept: ["hole_mid"], required: false, maxHeight: 1.05 },
      { slotId: "mh_4", group: "midHoles", label: "右翼懸賞洞", x:  3.15, y: -1.85, accept: ["hole_mid"], required: false, maxHeight: 1.05 },
    ],
    gadgets: [
      { slotId: "gd_top_l", group: "gadgets", label: "左上導流槽", x: -2.35, y: -4.15, accept: ["gadget_top", "gadget_any"], required: false, rotatable: true, defaultAngle:  0.52, maxHeight: 1.35 },
      { slotId: "gd_top_r", group: "gadgets", label: "右上導流槽", x:  2.35, y: -4.15, accept: ["gadget_top", "gadget_any"], required: false, rotatable: true, defaultAngle: -0.52, maxHeight: 1.35 },
      { slotId: "gd_mid_l", group: "gadgets", label: "左中機關槽", x: -3.35, y:  1.35, accept: ["gadget_mid", "gadget_any"], required: false, rotatable: true, defaultAngle:  0.52, maxHeight: 1.05 },
      { slotId: "gd_mid_r", group: "gadgets", label: "右中機關槽", x:  3.35, y:  1.35, accept: ["gadget_mid", "gadget_any"], required: false, rotatable: true, defaultAngle: -0.52, maxHeight: 1.05 },
    ],
    bottomHoles: [
      { slotId: "bh_0", group: "bottomHoles", label: "底層洞 1", x: -3.35, y: 5.20, accept: ["hole_bottom"], required: true, maxHeight: 0.75 },
      { slotId: "bh_1", group: "bottomHoles", label: "底層洞 2", x: -1.68, y: 5.43, accept: ["hole_bottom"], required: true, maxHeight: 0.75 },
      { slotId: "bh_2", group: "bottomHoles", label: "底層黃金洞", x:  0.00, y: 5.60, accept: ["hole_bottom", "hole_gold"], required: true, maxHeight: 0.80 },
      { slotId: "bh_3", group: "bottomHoles", label: "底層洞 4", x:  1.68, y: 5.43, accept: ["hole_bottom"], required: true, maxHeight: 0.75 },
      { slotId: "bh_4", group: "bottomHoles", label: "底層洞 5", x:  3.35, y: 5.20, accept: ["hole_bottom"], required: true, maxHeight: 0.75 },
    ],
  });

  const ALL_SLOTS = Object.freeze([
    ...BOARD_SLOTS.midHoles,
    ...BOARD_SLOTS.gadgets,
    ...BOARD_SLOTS.bottomHoles,
  ]);

  const SLOT_BY_ID = Object.freeze(
    ALL_SLOTS.reduce((acc, s) => { acc[s.slotId] = s; return acc; }, {})
  );

  /** 結構層釘陣模板（type: "brass" 黃銅貝殼釘） */
  const PEG_PRESETS = Object.freeze({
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
      desc: "強化左右散射，大幅提高中段 5 顆賓果懸賞洞全亮速度",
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


  /**
   * 空間協同鄰接拓樸表（定義哪些導流機關槽與分數洞相鄰可連成 3D 能量光線）
   */
  const SLOT_ADJACENCY = Object.freeze({
    gd_top_l: ["mh_0", "mh_1", "mh_2"],
    gd_top_r: ["mh_2", "mh_3", "mh_4"],
    gd_mid_l: ["mh_0", "mh_1", "bh_0", "bh_1"],
    gd_mid_r: ["mh_3", "mh_4", "bh_3", "bh_4"],
    mh_0: ["gd_top_l", "gd_mid_l", "mh_1"],
    mh_1: ["gd_top_l", "gd_mid_l", "mh_0", "mh_2"],
    mh_2: ["gd_top_l", "gd_top_r", "mh_1", "mh_3"],
    mh_3: ["gd_top_r", "gd_mid_r", "mh_2", "mh_4"],
    mh_4: ["gd_top_r", "gd_mid_r", "mh_3"],
    bh_0: ["gd_mid_l", "bh_1"],
    bh_1: ["gd_mid_l", "bh_0", "bh_2"],
    bh_2: ["bh_1", "bh_3", "gd_mid_l", "gd_mid_r"],
    bh_3: ["gd_mid_r", "bh_2", "bh_4"],
    bh_4: ["gd_mid_r", "bh_3"],
  });

  Pinball.SLOT_ADJACENCY = SLOT_ADJACENCY;

  Pinball.BOARD_BOUNDS = BOARD_BOUNDS;
  Pinball.ANGLE_STEPS = ANGLE_STEPS;
  Pinball.BOARD_SLOTS = BOARD_SLOTS;
  Pinball.ALL_SLOTS = ALL_SLOTS;
  Pinball.SLOT_BY_ID = SLOT_BY_ID;
  Pinball.PEG_PRESETS = PEG_PRESETS;
})(window);
