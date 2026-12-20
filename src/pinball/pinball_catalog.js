// src/pinball/pinball_catalog.js
// 層級 1：靜態規格目錄（v5 歐式繪本微縮沙盤版：四大職能分類、4 種碰撞原語、Lv.5/Lv.10 詞條、全 2.5D 微縮立牌與 .glb 熱切換）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  /** 模組四大職能分類（供商店分組與規格檢索） */
  const MODULE_CATEGORIES = Object.freeze([
    { id: "scoring_hole", name: "🕳️ A. 得分結算洞", color: "#c98b3e", desc: "吃球計分並使彈珠消失，涵蓋海濱小屋、黃金沙堡、風車電容與回流工坊" },
    { id: "relay_hole",   name: "🚀 B. 繁殖與接力洞", color: "#d4736c", desc: "進洞得分後觸發珍珠干貝分裂、潮汐符文傳送或古銅砲台精準接力" },
    { id: "routing_gadget", name: "⚡ C. 軌跡與乘區機關", color: "#5b9ea6", desc: "不吃球！專職海堤擋板導向、水彩彩虹拱門疊乘、漩渦穩球與古銅水車淘金" },
  ]);

  const BALL_TYPES = Object.freeze({
    soda: {
      id: "soda", name: "海玻璃蘇打珠", emoji: "🫧",
      radius: 0.30, scoreMult: 1.0, coinBonus: 0,
      color: 0x7ec4bc, glowHex: "#7ec4bc",
      spritePath: "assets/sliced/pinball/ball_soda.webp",
    },
    gold: {
      id: "gold", name: "鍛造古銅金珠", emoji: "🌟",
      radius: 0.31, scoreMult: 2.0, coinBonus: 2,
      color: 0xd9a441, glowHex: "#d9a441",
      spritePath: "assets/sliced/pinball/ball_gold.webp",
    },
    aqua: {
      id: "aqua", name: "白沫海浪瀑布珠", emoji: "🌊",
      radius: 0.29, scoreMult: 1.2, coinBonus: 1,
      color: 0x5ba4b5, glowHex: "#5ba4b5",
      spritePath: "assets/sliced/pinball/ball_aqua.webp",
    },
    bomb: {
      id: "bomb", name: "黑鐵金星爆裂珠", emoji: "💣",
      radius: 0.33, scoreMult: 1.6, coinBonus: 2,
      splashAdjacentHoles: true,
      color: 0x57534e, glowHex: "#d97745",
      spritePath: "assets/sliced/pinball/ball_bomb.webp",
    },
    rainbow: {
      id: "rainbow", name: "粉彩稜鏡充能珠", emoji: "🌈",
      radius: 0.31, scoreMult: 1.6, coinBonus: 1,
      permanentCharge: 1,
      color: 0xdba0b8, glowHex: "#dba0b8",
      spritePath: "assets/sliced/pinball/ball_rainbow.webp",
    },
    starfish: {
      id: "starfish", name: "琥珀海星大獎珠", emoji: "⭐",
      radius: 0.33, scoreMult: 2.6, coinBonus: 4,
      extraLivesInHole: 1, isJackpot: true,
      color: 0xe6a15c, glowHex: "#e8b44c",
      spritePath: "assets/sliced/pinball/ball_starfish.webp",
    },
  });

  const BALL_ALIAS = Object.freeze({
    basic: "soda",
    avalanche: "aqua",
    soda: "soda",
    gold: "gold",
    aqua: "aqua",
    bomb: "bomb",
    rainbow: "rainbow",
    starfish: "starfish",
  });

  /** A & B 類：分數洞與繁殖接力洞（collider: "hole"） */
  const HOLE_CATALOG = Object.freeze({
    // --- A. 得分結算洞 ---
    hole_mid_score: {
      id: "hole_mid_score", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_mid"], emoji: "🪣", name: "古銅沙灘許願井",
      desc: "中段標準分數洞，點亮全部中段洞即觸發 BINGO 大獎！",
      buyCost: 40, maxLv: 10, upgradeBaseCost: 25, upgradeCostScale: 1.55,
      baseScore: 260, scorePerLv: 90, baseCoins: 2, coinsPerLv: 0.6,
      baseRadius: 0.56, magnetRange: 1.18, magnetPull: 4.8, feverGain: 7,
      color: 0x6ba7b0, effect: "score", shortTag: "",
      perks: {
        5: "Lv.5 詞條：每次落洞額外 +3% Fever 能量",
        10: "Lv.10 覺醒：本洞落洞成長步幅 ×1.5",
      },
    },
    hole_mid_shell_jackpot: {
      id: "hole_mid_shell_jackpot", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_core"], emoji: "👑", name: "海盜寶箱大獎洞",
      desc: "開關狀態洞：左側連擊或 Fever 時寶箱大開並暴增磁吸！",
      buyCost: 130, maxLv: 10, upgradeBaseCost: 55, upgradeCostScale: 1.68,
      baseScore: 950, scorePerLv: 300, baseCoins: 5, coinsPerLv: 1.4,
      baseRadius: 0.62, magnetRange: 1.45, magnetPull: 6.5, feverGain: 15,
      color: 0xd9a441, effect: "jackpot", shortTag: "👑",
      perks: {
        5: "Lv.5 詞條：寶箱開蓋持續時間額外 +2.5 秒",
        10: "Lv.10 覺醒：開蓋期間落洞分數額外 ×1.5",
      },
    },
    hole_mid_ammo: {
      id: "hole_mid_ammo", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_mid"], emoji: "🫧", name: "瓶中信氣泡浮標",
      desc: "每落入 2 顆彈珠，透過回流管返還左側 +1 發射球（限時 +2s）",
      buyCost: 95, maxLv: 10, upgradeBaseCost: 45, upgradeCostScale: 1.6,
      baseScore: 220, scorePerLv: 75, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.56, magnetRange: 1.20, magnetPull: 5.0, feverGain: 8,
      triggerEvery: 2, color: 0x6ea889, effect: "ammo", shortTag: "🫧+1",
      perks: {
        5: "Lv.5 詞條：觸發回充時額外獲得 +250 獎勵分",
        10: "Lv.10 覺醒：回充門檻縮短為每 1 顆即返還（單關最多回 10 球）",
      },
    },
    hole_bottom_basic: {
      id: "hole_bottom_basic", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "🏠", name: "海濱漁夫小屋",
      desc: "底層標準結算小屋，穩定累積分數與金幣（左右呈現不同屋瓦造型）",
      buyCost: 30, maxLv: 10, upgradeBaseCost: 20, upgradeCostScale: 1.5,
      baseScore: 260, scorePerLv: 90, baseCoins: 1, coinsPerLv: 0.4,
      baseRadius: 0.66, magnetRange: 1.15, magnetPull: 5.6, feverGain: 5,
      color: 0x628ea3, effect: "score", shortTag: "",
      perks: {
        5: "Lv.5 詞條：捕獲半徑額外 +12%",
        10: "Lv.10 覺醒：每次落洞額外附帶 +2 金幣",
      },
    },
    hole_bottom_capacitor: {
      id: "hole_bottom_capacitor", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "🔋", name: "風車水晶儲能塔",
      desc: "前 4 球各給 50% 分並存進水晶塔；第 5 球觸發 ×3.2 全場光柱大爆發！",
      buyCost: 110, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.66,
      baseScore: 420, scorePerLv: 140, baseCoins: 2, coinsPerLv: 0.7,
      baseRadius: 0.68, magnetRange: 1.28, magnetPull: 6.2, feverGain: 10,
      chargeMax: 5, burstMult: 3.2,
      color: 0x5fa8b8, effect: "capacitor", shortTag: "🔋",
      perks: {
        5: "Lv.5 詞條：蓄能爆發門檻從 5 球縮短為 4 球！",
        10: "Lv.10 覺醒：爆發倍率升至 ×4.2 並額外震響相鄰底層小屋",
      },
    },
    hole_bottom_fever: {
      id: "hole_bottom_fever", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "🔭", name: "星象觀測狂熱屋",
      desc: "落洞提供 +22% 大量 Fever 能量，快速點燃雙機台狂熱",
      buyCost: 70, maxLv: 10, upgradeBaseCost: 35, upgradeCostScale: 1.6,
      baseScore: 300, scorePerLv: 100, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.66, magnetRange: 1.22, magnetPull: 5.8, feverGain: 22,
      color: 0x9b7eb5, effect: "fever", shortTag: "🔥",
      perks: {
        5: "Lv.5 詞條：Fever 能量獲得量提升至 +30%",
        10: "Lv.10 覺醒：Fever 期間本洞落洞分數額外 ×1.6",
      },
    },
    hole_bottom_gold: {
      id: "hole_bottom_gold", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom", "hole_gold"], emoji: "🏰", name: "黃金沙堡燈塔",
      desc: "底層中央最高地標！超高分數倍率與古銅金幣回饋",
      buyCost: 115, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.68,
      baseScore: 850, scorePerLv: 280, baseCoins: 5, coinsPerLv: 1.5,
      baseRadius: 0.72, magnetRange: 1.38, magnetPull: 6.8, feverGain: 12,
      color: 0xd99f3b, effect: "gold", shortTag: "👑",
      perks: {
        5: "Lv.5 詞條：落洞有 22% 機率透過回流管返還 +1 發射球",
        10: "Lv.10 覺醒：本洞最終結算分數額外 ×1.45",
      },
    },
    hole_bottom_bomb_feed: {
      id: "hole_bottom_bomb_feed", kind: "hole", category: "scoring_hole", collider: "hole",
      tags: ["hole_bottom"], emoji: "💣", name: "海盜火藥工坊",
      desc: "每落入 2 顆彈珠，透過回流管把左盤面 1 顆泡泡變成炸彈！",
      buyCost: 100, maxLv: 10, upgradeBaseCost: 45, upgradeCostScale: 1.62,
      baseScore: 220, scorePerLv: 75, baseCoins: 2, coinsPerLv: 0.5,
      baseRadius: 0.66, magnetRange: 1.20, magnetPull: 5.8, feverGain: 7,
      triggerEvery: 2, color: 0xc96b4b, effect: "bomb_feed", shortTag: "💣",
      perks: {
        5: "Lv.5 詞條：每次落洞額外波及鄰近洞口 30% 基礎分",
        10: "Lv.10 覺醒：補給門檻縮短為每 1 球即送 1 顆左盤炸彈",
      },
    },

    // --- B. 繁殖與接力洞 ---
    hole_mid_split: {
      id: "hole_mid_split", kind: "hole", category: "relay_hole", collider: "hole",
      tags: ["hole_mid", "hole_core"], emoji: "🐚", name: "珍珠干貝分流洞",
      desc: "落洞得分消失後，立刻從木質分流槽兩側噴出 2 顆高速子球！",
      buyCost: 85, maxLv: 10, upgradeBaseCost: 45, upgradeCostScale: 1.65,
      baseScore: 320, scorePerLv: 110, baseCoins: 2, coinsPerLv: 0.6,
      baseRadius: 0.60, magnetRange: 1.28, magnetPull: 5.5, feverGain: 10,
      splitCount: 2, color: 0xd98a8c, effect: "split", shortTag: "⚡×2",
      perks: {
        5: "Lv.5 詞條：每次分裂改為噴出 3 顆子球！",
        10: "Lv.10 覺醒：子球繼承母球 100% 倍率且獲得 0.55s 穿釘無阻",
      },
    },
    hole_mid_portal: {
      id: "hole_mid_portal", kind: "hole", category: "relay_hole", collider: "hole",
      tags: ["hole_mid", "hole_core"], emoji: "🌀", name: "潮汐符文傳送井",
      desc: "進洞得分並 ×1.35 倍率，隨後從配對的另一個符文井高速射出（單顆則高彈再戰）",
      buyCost: 115, maxLv: 10, upgradeBaseCost: 50, upgradeCostScale: 1.66,
      baseScore: 360, scorePerLv: 120, baseCoins: 3, coinsPerLv: 0.7,
      baseRadius: 0.58, magnetRange: 1.30, magnetPull: 5.6, feverGain: 10,
      portalMult: 1.35, color: 0x7b96b8, effect: "portal", shortTag: "🌀",
      perks: {
        5: "Lv.5 詞條：傳送出來時彈珠倍率強化至 ×1.75",
        10: "Lv.10 覺醒：傳送瞬間額外從出口多噴 1 顆海浪珠",
      },
    },
    hole_mid_cannon: {
      id: "hole_mid_cannon", kind: "hole", category: "relay_hole", collider: "hole",
      tags: ["hole_mid", "hole_core"], emoji: "🎯", name: "古銅海盜小砲台",
      desc: "吞球得分後砲台自動鎖定場上「最高分洞」，將 ×1.6 倍率球精準砲射過去！",
      buyCost: 135, maxLv: 10, upgradeBaseCost: 55, upgradeCostScale: 1.68,
      baseScore: 420, scorePerLv: 135, baseCoins: 3, coinsPerLv: 0.8,
      baseRadius: 0.60, magnetRange: 1.32, magnetPull: 5.8, feverGain: 12,
      cannonMult: 1.6, aimDuration: 0.32,
      color: 0xc26348, effect: "cannon", shortTag: "🎯",
      perks: {
        5: "Lv.5 詞條：砲射彈珠倍率強化至 ×2.1",
        10: "Lv.10 覺醒：砲射球獲得 0.65s 穿釘無阻，直貫目標超級洞！",
      },
    },
  });

  /** C 類：軌跡與乘區機關（不吃球；含 segment / sensor / rotor 三種碰撞原語） */
  const GADGET_CATALOG = Object.freeze({
    gadget_crystal_ramp: {
      id: "gadget_crystal_ramp", kind: "gadget", category: "routing_gadget", collider: "segment",
      tags: ["gadget_top", "gadget_mid", "gadget_any"], rotatable: true,
      emoji: "🪵", name: "古銅木質海堤擋板",
      desc: "實體線段反彈擋板！編輯模式可旋轉 -30°／0°／+30° 精準控球導流並 ×1.25 倍率",
      buyCost: 65, maxLv: 10, upgradeBaseCost: 30, upgradeCostScale: 1.55,
      triggerRadius: 0.82, segLen: 1.65, segHalfThick: 0.14, cooldown: 0.14,
      kickForce: 9.8, kickPerLv: 0.8, baseMult: 1.25, multPerLv: 0.08,
      effect: "segment_ramp", color: 0x6ea8b0,
      perks: {
        5: "Lv.5 詞條：反彈倍率提升 +0.25× 並附帶微幅加速",
        10: "Lv.10 覺醒：撞擊有 30% 機率把彈珠鍍成古銅金珠屬性！",
      },
    },
    gadget_rainbow_arch: {
      id: "gadget_rainbow_arch", kind: "gadget", category: "routing_gadget", collider: "sensor",
      tags: ["gadget_top", "gadget_any"], rotatable: false,
      emoji: "🌈", name: "船錨水彩彩虹拱門",
      desc: "純感應無阻力穿過！不干擾彈道，直接將經過的彈珠落洞倍率 ×2",
      buyCost: 75, maxLv: 10, upgradeBaseCost: 40, upgradeCostScale: 1.65,
      triggerRadius: 0.88, cooldown: 0.45, baseMult: 2.0, multPerLv: 0.35,
      effect: "multiply", color: 0xde8e9b,
      perks: {
        5: "Lv.5 詞條：穿過後 1.5 秒內該球受洞口磁吸力 ×1.6",
        10: "Lv.10 覺醒：拱門基礎倍率額外 +0.8×",
      },
    },
    gadget_soda_vortex: {
      id: "gadget_soda_vortex", kind: "gadget", category: "routing_gadget", collider: "sensor",
      tags: ["gadget_mid", "gadget_any"], rotatable: false,
      emoji: "🌀", name: "海浪墨線大漩渦",
      desc: "連續切線＋向心穩球力場，穩住高速彈珠並柔和導入中下層高分洞",
      buyCost: 65, maxLv: 10, upgradeBaseCost: 35, upgradeCostScale: 1.6,
      triggerRadius: 1.15, cooldown: 0.25, pullStrength: 7.5, pullPerLv: 1.3,
      effect: "vortex_center", color: 0x5ea5ad,
      perks: {
        5: "Lv.5 詞條：經過穩球力場額外賦予 +0.35× 彈珠倍率",
        10: "Lv.10 覺醒：力場半徑擴大 +22%",
      },
    },
    gadget_coin_wheel: {
      id: "gadget_coin_wheel", kind: "gadget", category: "routing_gadget", collider: "rotor",
      tags: ["gadget_top", "gadget_mid", "gadget_any"], rotatable: false,
      emoji: "🛞", name: "復古木製古銅水車",
      desc: "持續旋轉的 3D 實體葉片！撞擊時注入切線撥球力並噴出金幣與 +0.25× 倍率",
      buyCost: 80, maxLv: 10, upgradeBaseCost: 40, upgradeCostScale: 1.62,
      triggerRadius: 0.82, rotorOmega: 3.4, cooldown: 0.28,
      baseCoins: 2, coinsPerLv: 0.6,
      effect: "coin_spin", color: 0xd49b42,
      perks: {
        5: "Lv.5 詞條：每次撥球金幣 +1 且水車轉速加快 35%",
        10: "Lv.10 覺醒：每撥球 4 次自動從水車額外噴出 1 顆古銅金珠！",
      },
    },
  });

  const ITEM_CATALOG = Object.freeze(Object.assign({}, HOLE_CATALOG, GADGET_CATALOG));

  const GLOBAL_UPGRADES = Object.freeze({
    holeRadius: {
      id: "holeRadius", name: "🕳️ 擴大洞口",
      maxLv: 10, baseCost: 30, costScale: 1.6, perLv: 0.04,
      desc: (lv) => `所有分數洞捕獲半徑 +${Math.round(lv * 4)}%`,
    },
    magnetForce: {
      id: "magnetForce", name: "⛳ 洞緣斜坡",
      maxLv: 10, baseCost: 35, costScale: 1.65, perLv: 0.14,
      desc: (lv) => `洞口邊緣坡度更陡，壓到洞緣的彈珠更容易滾進去 +${Math.round(lv * 14)}%；快球也較不會從中段洞上滑過（+${lv * 3}%）`,
    },
    holeGrowth: {
      id: "holeGrowth", name: "📈 落洞疊加成長",
      maxLv: 10, baseCost: 40, costScale: 1.7, perLv: 30,
      desc: (lv) => `每落洞 1 球，該洞本關永久額外 +${40 + lv * 30} 基礎分`,
    },
    // id 沿用舊存檔欄位（原「寵物守門反彈」），已投入的等級直接換成連續落洞
    goalieAssist: {
      id: "goalieAssist", name: "🔗 連續落洞",
      maxLv: 8, baseCost: 45, costScale: 1.72, perLv: 0.03,
      desc: (lv) => `0.6 秒內接連落洞可疊加連擊（最多 4 層），每層得分 +${5 + Math.round(lv * 3)}%`,
    },
    // id 沿用舊存檔欄位（原「彩虹彈簧床時長」）
    feverDuration: {
      id: "feverDuration", name: "🌊 破盾大潮時長",
      maxLv: 8, baseCost: 50, costScale: 1.75, perLv: 1.2,
      desc: (lv) => `Boss 破盾掀起大潮：所有洞口擴大、快球也能落進中段洞、得分 ×1.25，持續 ${(7 + lv * 1.2).toFixed(1)} 秒`,
    },
  });

  /**
   * 視覺工廠註冊表（全套歐式繪本 2.5D 微縮立牌，仍完整支援 GLB 熱替換）
   */
  const VISUAL_REGISTRY = {
    // 中段 6 功能／接力洞
    hole_mid_score:         { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_mid_score.webp", glbPath: null, scale: 1.18, crestOffsetZ: -0.34, tiltX: -0.52 },
    hole_mid_split:         { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_mid_split.webp", glbPath: null, scale: 1.16, crestOffsetZ: -0.38, tiltX: -0.50 },
    hole_mid_cannon:        { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_mid_cannon.webp", glbPath: null, scale: 1.20, crestOffsetZ: -0.36, tiltX: -0.50 },
    hole_mid_portal:        { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_mid_portal.webp", glbPath: null, scale: 1.18, crestOffsetZ: -0.34, tiltX: -0.52 },
    hole_mid_shell_jackpot: { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_mid_shell_jackpot.webp", glbPath: null, scale: 1.22, crestOffsetZ: -0.38, tiltX: -0.50 },
    hole_mid_ammo:          { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_mid_ammo.webp", glbPath: null, scale: 1.16, crestOffsetZ: -0.36, tiltX: -0.52 },

    // 底層 5 結算洞（微縮海濱小屋＆黃金沙堡燈塔）
    hole_bottom_basic:      { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_bottom_basic.webp", altSpritePath: "assets/sliced/pinball/hole_bottom_basic_alt.webp", glbPath: null, scale: 1.22, crestOffsetZ: -0.44, tiltX: -0.46 },
    hole_bottom_capacitor:  { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_bottom_capacitor.webp", glbPath: null, scale: 1.28, crestOffsetZ: -0.46, tiltX: -0.44 },
    hole_bottom_fever:      { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_bottom_fever.webp", glbPath: null, scale: 1.22, crestOffsetZ: -0.44, tiltX: -0.46 },
    hole_bottom_gold:       { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_bottom_gold.webp", glbPath: null, scale: 1.38, crestOffsetZ: -0.48, tiltX: -0.42 },
    hole_bottom_bomb_feed:  { mode: "sprite25d", spritePath: "assets/sliced/pinball/hole_bottom_bomb_feed.webp", glbPath: null, scale: 1.22, crestOffsetZ: -0.44, tiltX: -0.46 },

    // 4 款導流與乘區機關
    gadget_rainbow_arch:    { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_rainbow_arch.webp", glbPath: null, scale: 1.18 },
    gadget_soda_vortex:     { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_soda_vortex.webp", glbPath: null, scale: 1.16 },
    gadget_coin_wheel:      { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_coin_wheel.webp", glbPath: null, scale: 1.18 },
    gadget_crystal_ramp:    { mode: "sprite25d", spritePath: "assets/sliced/pinball/gadget_crystal_ramp.webp", glbPath: null, scale: 1.05 },

    // 2 款微縮釘陣立牌
    peg_shell:              { mode: "sprite25d", spritePath: "assets/sliced/pinball/peg_shell.webp", scale: 1.0 },
  };

  /** 日／夜歐式繪本基礎主題（暖陽羊皮紙海灣 vs 古董月夜航海圖） */
  const THEME_SKINS = Object.freeze({
    light: {
      id: "light", name: "暖陽羊皮紙海灣",
      frameHex: 0x7a5436, trimHex: 0xc2954d, outlineHex: 0x4a3525,
      pegHex: 0xf4e3c1, pipeHex: 0x7cb8b5,
      ambientIntensity: 1.08, dirIntensity: 0.92, emissiveBoost: 0.18,
    },
    dark: {
      id: "dark", name: "古董月夜航海圖",
      frameHex: 0x2c2438, trimHex: 0xb08c54, outlineHex: 0x161121,
      pegHex: 0xc9d8e3, pipeHex: 0x5c9ead,
      ambientIntensity: 0.88, dirIntensity: 0.82, emissiveBoost: 0.42,
    },
  });

  Pinball.MODULE_CATEGORIES = MODULE_CATEGORIES;
  Pinball.BALL_TYPES = BALL_TYPES;
  Pinball.BALL_ALIAS = BALL_ALIAS;
  Pinball.HOLE_CATALOG = HOLE_CATALOG;
  Pinball.GADGET_CATALOG = GADGET_CATALOG;
  Pinball.ITEM_CATALOG = ITEM_CATALOG;
  Pinball.GLOBAL_UPGRADES = GLOBAL_UPGRADES;
  Pinball.VISUAL_REGISTRY = VISUAL_REGISTRY;
  Pinball.FLOOR_TEXTURE_PATH = "assets/sliced/pinball/floor_beach.webp";
  Pinball.THEME_SKINS = THEME_SKINS;

  /** 3 組構築藍圖預設名稱與說明 */
  const BLUEPRINT_META = Object.freeze({
    A: { id: "A", name: "藍圖 A", tag: "均衡協同", emoji: "🅰️", desc: "預設全方位盤面：兼具干貝分裂、海盜砲台、風車電容與多組協同連線" },
    B: { id: "B", name: "藍圖 B", tag: "球海賓果", emoji: "🅱️", desc: "專為快速點亮中段賓果與球海分裂打造的刷分流派" },
    C: { id: "C", name: "藍圖 C", tag: "重砲極限", emoji: "🇨", desc: "集中導流向黃金沙堡與風車電容塔，適合 Boss 戰與單球核爆流" },
  });

  /** 機台外觀皮膚（4 款繪本桌遊木框皮膚） */
  const CABINET_SKINS = Object.freeze({
    default: {
      id: "default", name: "🪵 海灣橡木沙盤（預設）", emoji: "🪵",
      desc: "隨白晝羊皮紙／月夜航海圖自動切換舊橡木與古銅配色",
      unlockCost: 0, unlockStars: 0,
      previewGrad: "linear-gradient(135deg, #8b623f, #e8d5b2)",
      override: null,
    },
    coral_candy: {
      id: "coral_candy", name: "🐚 珊瑚粉釉工坊", emoji: "🐚",
      desc: "暖珊瑚陶釉木框＋象牙古銅飾條＋粉彩珊瑚造景",
      unlockCost: 160, unlockStars: 6,
      previewGrad: "linear-gradient(135deg, #c97a74, #f4dfd2)",
      override: {
        frameHex: 0xb56d68, trimHex: 0xe6cfa8, outlineHex: 0x542c2a,
        pipeHex: 0xd98a8c, gemHex: 0xe8b44c,
        castleHex: 0xf2dfd0, roofHex: 0xc96b64, palmHex: 0x73a688, coralHex: 0xd98a8c,
      },
    },
    aurora_crystal: {
      id: "aurora_crystal", name: "🌌 月夜星圖航海", emoji: "🌌",
      desc: "深靛青航海木框＋古銀星紋鑲邊＋海玻璃月光導管",
      unlockCost: 220, unlockStars: 12,
      previewGrad: "linear-gradient(135deg, #273452, #6eb2ba)",
      override: {
        frameHex: 0x24314d, trimHex: 0xb8a378, outlineHex: 0x101729,
        pipeHex: 0x6eaeb8, gemHex: 0x8cc7cc,
        castleHex: 0x455678, roofHex: 0x6eaeb8, palmHex: 0x52827c, coralHex: 0x9b82b8,
      },
    },
    deep_gold: {
      id: "deep_gold", name: "👑 海盜古銅寶庫", emoji: "👑",
      desc: "黑胡桃木船長框＋鍛造古銅金鑲邊＋黃金沙堡與紅寶石飾釘",
      unlockCost: 300, unlockStars: 18,
      previewGrad: "linear-gradient(135deg, #3b2a1e, #d4a146)",
      override: {
        frameHex: 0x3b2a1e, trimHex: 0xd4a146, outlineHex: 0x1c120b,
        pipeHex: 0xc9923e, gemHex: 0xc45848,
        castleHex: 0xd9b366, roofHex: 0xa8463a, palmHex: 0x7c9658, coralHex: 0xd48752,
      },
    },
  });

  /** 落洞光柱與拖尾特效風格（4 款水彩手繪特效） */
  const VFX_STYLES = Object.freeze({
    classic: {
      id: "classic", name: "✨ 水彩星塵光柱", emoji: "✨",
      desc: "依各洞口繪本色呈現溫潤光柱、水波漣漪與星塵粒子",
      unlockCost: 0, unlockStars: 0,
      previewGrad: "linear-gradient(135deg, #7ec4bc, #ebd18a)",
      beamScale: 1.0, sparkBonus: 0,
    },
    prism_rainbow: {
      id: "prism_rainbow", name: "🌈 粉彩水彩彩虹", emoji: "🌈",
      desc: "每次落洞迸發柔和七彩水彩光柱與粉彩稜鏡星屑",
      unlockCost: 150, unlockStars: 9,
      previewGrad: "linear-gradient(135deg, #e098a8, #8cc4c0, #ebd18a)",
      beamScale: 1.15, sparkBonus: 4,
    },
    solar_flare: {
      id: "solar_flare", name: "🔥 琥珀暖陽爆發", emoji: "🔥",
      desc: "暖金琥珀與珊瑚橘衝擊波，落洞慶典氛圍滿點",
      unlockCost: 200, unlockStars: 15,
      previewGrad: "linear-gradient(135deg, #d97a4a, #ebd18a)",
      beamScale: 1.25, sparkBonus: 6,
    },
    cyber_neon: {
      id: "cyber_neon", name: "🌙 極光星塵脈衝", emoji: "🌙",
      desc: "柔和海沫青與星夜薰衣草雙色極光波紋",
      unlockCost: 250, unlockStars: 21,
      previewGrad: "linear-gradient(135deg, #9b82b8, #6eb2ba)",
      beamScale: 1.2, sparkBonus: 5,
    },
  });

  Pinball.BLUEPRINT_META = BLUEPRINT_META;
  Pinball.CABINET_SKINS = CABINET_SKINS;
  Pinball.VFX_STYLES = VFX_STYLES;

})(window);
