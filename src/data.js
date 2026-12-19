// World 1 關卡配置、雙機台彈珠／機關／插槽／鄰接協同／得分桶、12 格天賦樹、魔法徽章與 4 隻寵物資料
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const PW = 540; // 彈珠台固定邏輯寬度（3:4，與左機台 600×800 同比例）
  const PH = 720; // 彈珠台固定邏輯高度
  const ADJACENCY_DIST = 165;

  function formatScore(n) {
    const v = Math.floor(Number(n) || 0);
    if (v >= 1e9) return `${(v / 1e9).toFixed(2).replace(/\.?0+$/, "")}B`;
    if (v >= 1e6) return `${(v / 1e6).toFixed(2).replace(/\.?0+$/, "")}M`;
    if (v >= 1e4) return `${(v / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
    return v.toLocaleString();
  }

  // 6 種彈珠（由左側泡泡消除行為轉化）
  const MARBLE_DEFS = {
    basic: {
      id: "basic", name: "基礎蘇打珠", emoji: "🫧",
      base: 16, mult: 1, r: 12,
      color: "#38bdf8", core: "#e0f2fe", glow: "rgba(56, 189, 248, 0.45)",
      bubbleKey: "bubble_blue",
    },
    gold: {
      id: "gold", name: "金色強化珠", emoji: "🌟",
      base: 30, mult: 1.5, r: 13, coinOnHit: 1,
      color: "#fbbf24", core: "#fef9c3", glow: "rgba(251, 191, 36, 0.55)",
      bubbleKey: "bubble_yellow",
    },
    avalanche: {
      id: "avalanche", name: "雪崩瀑布珠", emoji: "🌊",
      base: 20, mult: 1, r: 12,
      color: "#22d3ee", core: "#cffafe", glow: "rgba(34, 211, 238, 0.5)",
      bubbleKey: "bubble_blue",
    },
    bomb: {
      id: "bomb", name: "爆裂彈珠", emoji: "💣",
      base: 30, mult: 1.3, r: 13.5, hasShockwave: true,
      color: "#f97316", core: "#ffedd5", glow: "rgba(249, 115, 22, 0.6)",
      bubbleKey: "bubble_bomb",
    },
    rainbow: {
      id: "rainbow", name: "彩虹充能珠", emoji: "🌈",
      base: 26, mult: 1.3, r: 13, chargesGadget: true,
      color: "#f472b6", core: "#fce7f3", glow: "rgba(244, 114, 182, 0.6)",
      bubbleKey: "bubble_rainbow",
    },
    starfish: {
      id: "starfish", name: "海星大獎珠", emoji: "⭐",
      base: 90, mult: 2.2, r: 15, isJackpot: true,
      color: "#fde047", core: "#ffffff", glow: "rgba(253, 224, 71, 0.72)",
      bubbleKey: "bubble_rescue_starfish",
    },
  };

  // 12 格交錯插槽（4 排：3-4-2-3，座標對應 PW=540, PH=720）
  const PINBALL_SLOTS = [
    // 上層：高流量入口（適合分裂器、倍率門）
    { id: 0, x: 135, y: 152, zone: "top" },
    { id: 1, x: 270, y: 146, zone: "top" },
    { id: 2, x: 405, y: 152, zone: "top" },
    // 中上層：核心反應爐
    { id: 3, x: 96, y: 264, zone: "mid" },
    { id: 4, x: 212, y: 264, zone: "mid" },
    { id: 5, x: 328, y: 264, zone: "mid" },
    { id: 6, x: 444, y: 264, zone: "mid" },
    // 中下層：交匯放大區
    { id: 7, x: 184, y: 374, zone: "mid" },
    { id: 8, x: 356, y: 374, zone: "mid" },
    // 下層：回收與導流區
    { id: 9, x: 122, y: 472, zone: "low" },
    { id: 10, x: 270, y: 476, zone: "low" },
    { id: 11, x: 418, y: 472, zone: "low" },
  ];

  // 預先計算相鄰插槽表（避免每幀算距離）
  const SLOT_NEIGHBORS = PINBALL_SLOTS.map((a) =>
    PINBALL_SLOTS
      .filter((b) => b.id !== a.id && Math.hypot(a.x - b.x, a.y - b.y) <= ADJACENCY_DIST)
      .map((b) => b.id)
  );

  // 6 種可擺放彈珠台機關
  const GADGET_DEFS = [
    {
      id: "bumper", name: "蘇打蘑菇", emoji: "🍄", role: "彈跳得分",
      shape: "circle", r: 28,
      color: "#fb7185", accent: "#fff1f2", badge: "assets/sliced/ui/badges/badge_bomb_1.png",
      maxLv: 5, buyCost: 45, upgradeBase: 40, upgradeScale: 1.7,
      baseScore: (lv) => 32 + (lv - 1) * 20,
      desc: (lv) => `高彈性反彈並使該球基礎分 +${32 + (Math.max(1, lv) - 1) * 20}`,
    },
    {
      id: "splitter", name: "貝殼分裂器", emoji: "🐚", role: "球海核心",
      shape: "gate", w: 72, h: 18,
      color: "#22d3ee", accent: "#ecfeff", badge: "assets/sliced/ui/badges/badge_avalanche_1.png",
      maxLv: 5, buyCost: 80, upgradeBase: 65, upgradeScale: 1.75,
      maxSplits: (lv) => 1 + (lv >= 4 ? 1 : 0),
      inheritRatio: (lv) => Math.min(0.9, 0.55 + (lv - 1) * 0.08),
      desc: (lv) => {
        const l = Math.max(1, lv);
        return `經過時分裂為 2 顆（每球限 ${1 + (l >= 4 ? 1 : 0)} 次，子球繼承 ${Math.round(Math.min(0.9, 0.55 + (l - 1) * 0.08) * 100)}% 倍率）`;
      },
    },
    {
      id: "mult_gate", name: "彩虹倍率門", emoji: "🌈", role: "乘區核心",
      shape: "gate", w: 76, h: 18,
      color: "#e879f9", accent: "#fdf4ff", badge: "assets/sliced/ui/badges/badge_fever_1.png",
      maxLv: 5, buyCost: 85, upgradeBase: 70, upgradeScale: 1.8,
      gateMult: (lv) => Number((1.6 + (lv - 1) * 0.4).toFixed(1)),
      desc: (lv) => `穿過後該球分數倍率 ×${(1.6 + (Math.max(1, lv) - 1) * 0.4).toFixed(1)}（同球冷卻 1.2s，每球限 4 次）`,
    },
    {
      id: "lightning", name: "閃電導線釘", emoji: "⚡", role: "連鎖觸發",
      shape: "circle", r: 22,
      color: "#38bdf8", accent: "#f0f9ff", badge: "assets/sliced/ui/badges/badge_laser_2.png",
      maxLv: 5, buyCost: 90, upgradeBase: 70, upgradeScale: 1.75,
      arcCount: (lv) => 1 + Math.min(3, Math.ceil(lv / 2)),
      baseScore: (lv) => 22 + (lv - 1) * 14,
      desc: (lv) => {
        const l = Math.max(1, lv);
        return `撞擊 +${22 + (l - 1) * 14} 基礎分，並對鄰近 ${1 + Math.min(3, Math.ceil(l / 2))} 個機關放電觸發`;
      },
    },
    {
      id: "coin_wheel", name: "金幣轉輪", emoji: "🪙", role: "經濟核心",
      shape: "circle", r: 25,
      color: "#fbbf24", accent: "#fefce8", badge: "assets/sliced/ui/badges/badge_avalanche_3.png",
      maxLv: 5, buyCost: 70, upgradeBase: 60, upgradeScale: 1.75,
      coins: (lv) => 1 + Math.floor(lv / 2),
      baseScore: (lv) => 18 + (lv - 1) * 10,
      desc: (lv) => {
        const l = Math.max(1, lv);
        return `撞擊旋轉噴出 +${1 + Math.floor(l / 2)} 金幣並 +${18 + (l - 1) * 10} 基礎分`;
      },
    },
    {
      id: "whirlpool", name: "旋風加速軌道", emoji: "🌀", role: "續航核心",
      shape: "gate", w: 68, h: 22,
      color: "#a78bfa", accent: "#f5f3ff", badge: "assets/sliced/ui/badges/badge_fever_2.png",
      maxLv: 5, buyCost: 95, upgradeBase: 75, upgradeScale: 1.8,
      cooldown: (lv) => Math.max(0.6, Number((1.4 - (lv - 1) * 0.18).toFixed(2))),
      maxWarps: (lv) => 2 + (lv >= 4 ? 1 : 0),
      desc: (lv) => {
        const l = Math.max(1, lv);
        return `將彈珠抽回頂部再掉一次（冷卻 ${Math.max(0.6, 1.4 - (l - 1) * 0.18).toFixed(2)}s，每球限 ${2 + (l >= 4 ? 1 : 0)} 次）`;
      },
    },
  ];

  // 6 組鄰接協同加成（相鄰插槽自動亮線）
  const ADJACENCY_SYNERGIES = [
    { id: "gold_bounce", a: "bumper", b: "coin_wheel", color: "#fbbf24", label: "淘金共振：撞蘑菇順帶轉動金幣轉輪" },
    { id: "spark_bounce", a: "bumper", b: "lightning", color: "#38bdf8", label: "電能彈跳：蘑菇基礎分 +50%，每 3 撞放電弧" },
    { id: "prism_split", a: "splitter", b: "mult_gate", color: "#f472b6", label: "稜鏡分裂：子球繼承 100% 倍率" },
    { id: "warp_boost", a: "mult_gate", b: "whirlpool", color: "#c084fc", label: "時空倍增：旋風抽回頂部額外 +1× 倍率" },
    { id: "midas_gate", a: "coin_wheel", b: "mult_gate", color: "#fde047", label: "點金之門：本關每 50 金幣使門倍率 +0.2×" },
    { id: "volt_split", a: "lightning", b: "splitter", color: "#22d3ee", label: "雷鳴裂變：閃電觸發分裂器額外噴 1 顆迷你電珠" },
  ];

  function findSynergy(typeA, typeB) {
    if (!typeA || !typeB || typeA === typeB) return null;
    for (const s of ADJACENCY_SYNERGIES) {
      if ((s.a === typeA && s.b === typeB) || (s.a === typeB && s.b === typeA)) return s;
    }
    return null;
  }

  // 底部 5 個得分桶（中央 3 格固定 ×2 / ×5 / ×2，左右兩格可自訂）
  const BUCKET_DEFS = [
    { id: "x1", label: "×1", mult: 1.0, color: "#64748b", unlockCost: 0, custom: true, desc: "標準基礎結算桶" },
    { id: "x2", label: "×2", mult: 2.0, color: "#0ea5e9", unlockCost: 0, custom: false, desc: "雙倍分數桶" },
    { id: "x5", label: "×5", mult: 5.0, color: "#f59e0b", unlockCost: 0, custom: false, isGold: true, desc: "黃金五倍大獎桶！" },
    { id: "fever", label: "🔥FEV", mult: 1.2, feverGain: 14, color: "#ec4899", unlockCost: 0, custom: true, desc: "結算並額外 +14% Fever 能量" },
    { id: "ammo", label: "🫧+1球", mult: 1.0, ammoEvery: 3, color: "#10b981", unlockCost: 90, custom: true, desc: "每進 3 顆球，返還左側 +1 發射球！" },
    { id: "bomb_feed", label: "💣染炸", mult: 1.2, bombEvery: 2, color: "#f97316", unlockCost: 110, custom: true, desc: "每進 2 顆球，把左盤面 1 顆泡泡變炸彈！" },
    { id: "bounce", label: "🔁彈回", mult: 1.5, bounceChance: 0.5, color: "#8b5cf6", unlockCost: 120, custom: true, desc: "50% 機率將彈珠高彈回盤面（每球限 2 次）" },
    { id: "gold_mine", label: "💰淘金", mult: 1.0, coinBonus: 4, color: "#eab308", unlockCost: 80, custom: true, desc: "每顆彈珠額外噴出 +4 枚金幣" },
  ];

  const DEFAULT_BUCKETS = ["x1", "x2", "x5", "x2", "fever"];

  // 開局預設彈珠台配置（立即展現「稜鏡分裂」與「淘金共振」兩條鄰接亮線！）
  const DEFAULT_PINBALL_LAYOUT = [
    null, "splitter", null,
    "bumper", "mult_gate", "bumper", null,
    "coin_wheel", null,
    null, "bumper", null,
  ];

  const DEFAULT_GADGET_LEVELS = {
    bumper: 1,
    splitter: 1,
    mult_gate: 1,
    lightning: 1,
    coin_wheel: 1,
    whirlpool: 1,
  };

  // World 1：蘇打海灘 10 關（依 v4 終局蒙地卡羅實測曲線校準：120K → 60M）
  const STAGES = [
    {
      id: 1, name: "蘇打沙灘暖身", mode: "score",
      desc: "消除左邊泡泡吸入蘇打管，讓右邊 3D 彈珠台落洞衝分！（壓線扣 3 球）",
      x: 49.5, y: 85.3,
      rows: 4, shots: 22, colorMix: 0.45, targetScore: 120000,
      specials: { bomb: 1, dye: 1 },
    },
    {
      id: 2, name: "海星大獎派對", mode: "score",
      desc: "救出小海星會噴出 ⭐ 海星大獎珠，中段進洞彈起再吃一次洞！",
      x: 38.2, y: 77.4,
      rows: 5, shots: 24, colorMix: 0.50, targetScore: 320000,
      specials: { rescue: 2, bomb: 1 },
    },
    {
      id: 3, name: "彩虹充能狂潮", mode: "score",
      desc: "用染色球造出 🌈 彩虹充能珠，落洞永久替該洞倍率 +1 並觸發協同！",
      x: 60.8, y: 68.5,
      rows: 5, shots: 25, colorMix: 0.54, targetScore: 750000,
      specials: { dye: 3, bomb: 1 },
    },
    {
      id: 4, name: "冰涼蘇打塊", mode: "score",
      desc: "切斷上方冰凍球引發雪崩，一口氣灌進整排彈珠瀑布點亮 BINGO！",
      x: 69.8, y: 58.6,
      rows: 6, shots: 26, colorMix: 0.58, targetScore: 1600000,
      specials: { ice: 4, bomb: 2, dye: 1 },
    },
    {
      id: 5, name: "限時 60 秒狂刷！", mode: "timed",
      desc: "60 秒不限球數！瘋狂連擊觸發滿潮增壓衝刺百萬高分（壓線扣 3 秒）",
      x: 73.2, y: 49.8,
      rows: 5, timeLimit: 60, colorMix: 0.58, targetScore: 3200000,
      specials: { bomb: 3, dye: 2 },
    },
    {
      id: 6, name: "礁岩雪崩陣", mode: "score",
      desc: "繞過岩石球切斷上方，同時送出雪崩瀑布與海星大獎珠！",
      x: 34.8, y: 48.3,
      rows: 6, shots: 28, colorMix: 0.62, targetScore: 6500000,
      specials: { rescue: 3, stone: 3, bomb: 2 },
    },
    {
      id: 7, name: "連鎖爆破祭典", mode: "score",
      desc: "升級解鎖 Lv.5 質變詞條，引爆炸彈造出 💣 爆裂彈珠衝刺千萬！",
      x: 48.8, y: 41.2,
      rows: 6, shots: 26, colorMix: 0.66, targetScore: 14000000,
      specials: { bomb: 5, ice: 3, dye: 2 },
    },
    {
      id: 8, name: "雙重海星營救", mode: "score",
      desc: "善用藍圖 A/B/C 與 6 組協同連線，把每顆落洞球堆成千萬級核爆！",
      x: 32.1, y: 33.7,
      rows: 7, shots: 30, colorMix: 0.70, targetScore: 26000000,
      specials: { rescue: 4, ice: 4, stone: 3, bomb: 2 },
    },
    {
      id: 9, name: "沙堡前哨戰", mode: "timed",
      desc: "60 秒極速測試你的終局藍圖與 Lv.10 構築爆發力！（壓線扣 3 秒）",
      x: 46.5, y: 29.0,
      rows: 6, timeLimit: 60, colorMix: 0.72, targetScore: 42000000,
      specials: { bomb: 4, ice: 3, dye: 3 },
    },
    {
      id: 10, name: "👑 果凍史萊姆王", mode: "boss",
      desc: "彈珠台每累計 2.5M 分發射巨型蘇打重砲！破盾展開 7 秒彩虹彈簧床！",
      x: 56.8, y: 22.4,
      rows: 5, shots: 36, colorMix: 0.68, targetScore: 60000000,
      bossHp: 2400, bossShield: 600, bossCannonThreshold: 2500000, bossCannonDmg: 125,
      specials: { bomb: 2, dye: 2, ice: 2 },
    },
  ];

  // 4 大流派 × 3 階 = 12 格天賦樹（已全面對映為「強化右側彈珠與雙機台連動」）
  const TALENT_PATHS = [
    { id: "bomb", name: "💥 連鎖爆破流", color: "#f97316" },
    { id: "laser", name: "⚡ 彈射雷射流", color: "#38bdf8" },
    { id: "avalanche", name: "🌊 雪崩墜落流", color: "#10b981" },
    { id: "fever", name: "🌈 永動狂熱流", color: "#ec4899" },
  ];

  const lvTag = (lv) => (lv === 0 ? "解鎖後：" : "");

  const TALENT_DEFS = [
    {
      id: "bomb_1", path: "bomb", tier: 1, name: "炸彈充能",
      icon: "assets/sliced/ui/badges/badge_bomb_1.png",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}單次消除 ${Math.max(3, 7 - (lv || 1))} 顆以上即贈送炸彈球`,
    },
    {
      id: "bomb_2", path: "bomb", tier: 2, name: "爆裂強化",
      icon: "assets/sliced/ui/badges/badge_bomb_2.png",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}爆裂彈珠初始倍率 +${((lv || 1) * 0.5).toFixed(1)}×，衝擊波半徑 +${(lv || 1) * 14}%`,
    },
    {
      id: "bomb_3", path: "bomb", tier: 3, name: "超級衝擊波",
      icon: "assets/sliced/ui/badges/badge_bomb_3.png",
      maxLv: 5, baseCost: 70, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}左側炸彈爆炸半徑擴大 +${(lv || 1) * 14}%，可震碎波及的岩石球`,
    },
    {
      id: "laser_1", path: "laser", tier: 1, name: "精準反彈",
      icon: "assets/sliced/ui/badges/badge_laser_1.png",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}瞄準線可反彈 ${2 + Math.min(3, Math.ceil((lv || 1) / 2))} 段，反彈產出的彈珠初始倍率 +${((lv || 1) * 0.3).toFixed(1)}×`,
    },
    {
      id: "laser_2", path: "laser", tier: 2, name: "閃電連鎖",
      icon: "assets/sliced/ui/badges/badge_laser_2.png",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}反彈牆壁落地時觸發閃電，額外劈碎周圍 ${(lv || 1) + 1} 顆泡泡`,
    },
    {
      id: "laser_3", path: "laser", tier: 3, name: "穿透光束",
      icon: "assets/sliced/ui/badges/badge_laser_3.png",
      maxLv: 5, baseCost: 70, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}反彈消除時有 ${Math.min(100, (lv || 1) * 20)}% 機率自落點橫向掃擊 3 顆泡泡`,
    },
    {
      id: "avalanche_1", path: "avalanche", tier: 1, name: "雪崩瀑布",
      icon: "assets/sliced/ui/badges/badge_avalanche_1.png",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}雪崩瀑布珠基礎分 +${(lv || 1) * 25}%，Boss 戰每顆額外 +${(lv || 1) * 2}% 重砲充能`,
    },
    {
      id: "avalanche_2", path: "avalanche", tier: 2, name: "落地衝擊",
      icon: "assets/sliced/ui/badges/badge_avalanche_2.png",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}每次引發雪崩時，額外恢復 +${(lv || 1) * 4}% 寵物技能與 Fever 能量`,
    },
    {
      id: "avalanche_3", path: "avalanche", tier: 3, name: "掉落變金幣",
      icon: "assets/sliced/ui/badges/badge_avalanche_3.png",
      maxLv: 5, baseCost: 65, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}雪崩掉落的金幣收益 ×${(1 + (lv || 1) * 0.45).toFixed(2)}`,
    },
    {
      id: "fever_1", path: "fever", tier: 1, name: "狂熱加速",
      icon: "assets/sliced/ui/badges/badge_fever_1.png",
      maxLv: 5, baseCost: 30, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}所有消除與彈珠累積的 Fever 能量速度 +${(lv || 1) * 18}%`,
    },
    {
      id: "fever_2", path: "fever", tier: 2, name: "時間延長",
      icon: "assets/sliced/ui/badges/badge_fever_2.png",
      maxLv: 5, baseCost: 50, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}Fever 狂熱與彩虹彈簧床延長至 ${(6 + (lv || 1) * 1.2).toFixed(1)} 秒`,
    },
    {
      id: "fever_3", path: "fever", tier: 3, name: "狂熱炸彈雨",
      icon: "assets/sliced/ui/badges/badge_fever_3.png",
      maxLv: 5, baseCost: 75, costScale: 1.8,
      desc: (lv) => `${lvTag(lv)}進入 Fever 瞬間，自動把左盤面 ${Math.min(6, (lv || 1) + 1)} 顆普通球變成炸彈球！`,
    },
  ];

  // 魔法徽章（最多同時裝備 3 顆）
  const BADGE_DEFS = [
    {
      id: "mb_fever_bombs", name: "狂熱煙火徽章",
      icon: "assets/sliced/ui/badges/badge_fever_3.png", unlockCost: 0,
      desc: "進入 Fever 時，額外在左盤面隨機點亮 2 顆星芒炸彈（可與天賦疊加）",
    },
    {
      id: "mb_avalanche_fever", name: "雪崩永動徽章",
      icon: "assets/sliced/ui/badges/badge_avalanche_1.png", unlockCost: 0,
      desc: "只要引發雪崩掉落，立即額外 +15% Fever 能量",
    },
    {
      id: "mb_ricochet_crit", name: "神射手反彈徽章",
      icon: "assets/sliced/ui/badges/badge_laser_1.png", unlockCost: 60,
      desc: "經過牆壁反彈的消除，產出的彈珠直接升級為 🌟 金色強化珠（倍率 ×1.6）",
    },
    {
      id: "mb_pet_cheer", name: "夥伴應援徽章",
      icon: "assets/sliced/ui/badges/badge_fever_1.png", unlockCost: 80,
      desc: "寵物主動技能充能速度 +45%，發動時額外送 1 顆彩虹球",
    },
    {
      id: "mb_golden_combo", name: "連擊淘金徽章",
      icon: "assets/sliced/ui/badges/badge_avalanche_3.png", unlockCost: 100,
      desc: "3 連擊以上時，每次消除額外噴出 +5 枚金幣",
    },
    {
      id: "mb_extra_ammo", name: "滿載彈藥徽章",
      icon: "assets/sliced/ui/badges/badge_bomb_1.png", unlockCost: 120,
      desc: "每關開局額外 +5 顆泡泡（限時關卡改為 +10 秒）",
    },
  ];

  // 4 隻寵物：左側主戰大招 + 右側退居守門被動
  const PET_SKILLS = {
    cat: {
      id: "cat", name: "蘇打白貓", skillName: "🌈 彩虹肉球斬",
      desc: "切斷下方支撐排一整排泡泡，輕鬆引發大片雪崩並讓右側守門員亢奮 3 秒！",
      keeperTitle: "敏捷貓掌",
      keeperDesc: "守門移速最快，成功頂回機率額外 +14%",
      avatar: "assets/sliced/characters/cat/01_idle.png", chargeNeeded: 100,
    },
    shiba: {
      id: "shiba", name: "元氣赤柴", skillName: "💣 星芒爆破球",
      desc: "在左盤面隨機引爆 3 顆星芒炸彈，一口氣送出多顆爆裂彈珠！",
      keeperTitle: "熱血頭錘",
      keeperDesc: "頂回力道更強並 +20 基礎分，35% 機率附加爆裂衝擊波",
      avatar: "assets/sliced/characters/shiba/01_idle.png", chargeNeeded: 100,
    },
    rabbit: {
      id: "rabbit", name: "花朵垂耳兔", skillName: "🎨 魔法同色染",
      desc: "把左盤面下方 12 顆泡泡染成與手中相同顏色，方便打出高 Combo 金珠！",
      keeperTitle: "幸運倍增",
      keeperDesc: "每次成功頂回，該彈珠倍率額外 +0.5×",
      avatar: "assets/sliced/characters/rabbit/01_idle.png", chargeNeeded: 100,
    },
    hamster: {
      id: "hamster", name: "蝴蝶結倉鼠", skillName: "✨ 狂熱黃金雨",
      desc: "立刻補充 +45% Fever 能量、裝填彩虹球並噴出金幣雨！",
      keeperTitle: "雙倍頰囊",
      keeperDesc: "成功頂回時有 20% 機率額外吐出 1 顆迷你蘇打珠",
      avatar: "assets/sliced/characters/hamster/01_idle.png", chargeNeeded: 100,
    },
  };

  BubbleGame.PW = PW;
  BubbleGame.PH = PH;
  BubbleGame.ADJACENCY_DIST = ADJACENCY_DIST;
  BubbleGame.formatScore = formatScore;
  BubbleGame.MARBLE_DEFS = MARBLE_DEFS;
  BubbleGame.PINBALL_SLOTS = PINBALL_SLOTS;
  BubbleGame.SLOT_NEIGHBORS = SLOT_NEIGHBORS;
  BubbleGame.GADGET_DEFS = GADGET_DEFS;
  BubbleGame.ADJACENCY_SYNERGIES = ADJACENCY_SYNERGIES;
  BubbleGame.findSynergy = findSynergy;
  BubbleGame.BUCKET_DEFS = BUCKET_DEFS;
  BubbleGame.DEFAULT_BUCKETS = DEFAULT_BUCKETS;
  BubbleGame.DEFAULT_PINBALL_LAYOUT = DEFAULT_PINBALL_LAYOUT;
  BubbleGame.DEFAULT_GADGET_LEVELS = DEFAULT_GADGET_LEVELS;
  BubbleGame.STAGES = STAGES;
  BubbleGame.TALENT_PATHS = TALENT_PATHS;
  BubbleGame.TALENT_DEFS = TALENT_DEFS;
  BubbleGame.BADGE_DEFS = BADGE_DEFS;
  BubbleGame.PET_SKILLS = PET_SKILLS;
})(window);
