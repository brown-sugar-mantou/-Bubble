// World 1 關卡配置、雙機台彈珠、12 格天賦樹、魔法徽章與 4 隻寵物資料
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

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
      color: "#75b3b8", core: "#e4efe8", glow: "rgba(117, 179, 184, 0.45)",
      bubbleKey: "bubble_blue",
    },
    gold: {
      id: "gold", name: "金色強化珠", emoji: "🌟",
      base: 30, mult: 1.5, r: 13, coinOnHit: 1,
      color: "#d9a441", core: "#f6e0a0", glow: "rgba(217, 164, 65, 0.55)",
      bubbleKey: "bubble_yellow",
    },
    avalanche: {
      id: "avalanche", name: "雪崩瀑布珠", emoji: "🌊",
      base: 20, mult: 1, r: 12,
      color: "#6eb2ba", core: "#d6ece8", glow: "rgba(110, 178, 186, 0.5)",
      bubbleKey: "bubble_blue",
    },
    bomb: {
      id: "bomb", name: "爆裂彈珠", emoji: "💣",
      base: 30, mult: 1.3, r: 13.5, hasShockwave: true,
      color: "#d97745", core: "#f4dfd2", glow: "rgba(217, 119, 69, 0.6)",
      bubbleKey: "bubble_bomb",
    },
    rainbow: {
      id: "rainbow", name: "彩虹充能珠", emoji: "🌈",
      base: 26, mult: 1.3, r: 13, chargesGadget: true,
      color: "#d98ea0", core: "#f4dfd2", glow: "rgba(217, 142, 160, 0.6)",
      bubbleKey: "bubble_rainbow",
    },
    starfish: {
      id: "starfish", name: "海星大獎珠", emoji: "⭐",
      base: 90, mult: 2.2, r: 15, isJackpot: true,
      color: "#ebd18a", core: "#ffffff", glow: "rgba(235, 209, 138, 0.72)",
      bubbleKey: "bubble_rescue_starfish",
    },
  };

  // World 1：蘇打海灘 10 關（全部統一為「右側 3D 落洞彈珠台目標分數」通關！）
  const STAGES = [
    {
      id: 1, name: "蘇打沙灘暖身", mode: "score",
      desc: "消除左邊泡泡吸入蘇打管，讓右邊 3D 彈珠台落洞衝分！（壓線扣 3 球）",
      x: 43.0, y: 76.0,
      rows: 4, shots: 22, colorMix: 0.45, targetScore: 10000,
      specials: { bomb: 1, dye: 1 },
    },
    {
      id: 2, name: "海星大獎派對", mode: "score",
      desc: "救出小海星會噴出 ⭐ 海星大獎珠，中段進洞彈起再吃一次洞！",
      x: 27.5, y: 66.2,
      rows: 5, shots: 24, colorMix: 0.50, targetScore: 18000,
      specials: { rescue: 2, bomb: 1 },
    },
    {
      id: 3, name: "彩虹充能狂潮", mode: "score",
      desc: "用染色球造出 🌈 彩虹充能珠，落洞永久替該洞倍率 +1！",
      x: 44.0, y: 59.8,
      rows: 5, shots: 25, colorMix: 0.54, targetScore: 30000,
      specials: { dye: 3, bomb: 1 },
    },
    {
      id: 4, name: "冰涼蘇打塊", mode: "score",
      desc: "切斷上方冰凍球引發雪崩，一口氣灌進整排彈珠瀑布點亮 BINGO！",
      x: 63.5, y: 54.0,
      rows: 6, shots: 26, colorMix: 0.58, targetScore: 48000,
      specials: { ice: 4, bomb: 2, dye: 1 },
    },
    {
      id: 5, name: "限時 60 秒狂刷！", mode: "timed",
      desc: "60 秒不限球數！瘋狂製造彈珠瀑布衝刺落洞高分與金幣（壓線扣 3 秒）",
      x: 72.2, y: 47.8,
      rows: 5, timeLimit: 60, colorMix: 0.58, targetScore: 72000,
      specials: { bomb: 3, dye: 2 },
    },
    {
      id: 6, name: "礁岩雪崩陣", mode: "score",
      desc: "繞過岩石球切斷上方，同時送出雪崩瀑布與海星大獎珠！",
      x: 54.5, y: 40.5,
      rows: 6, shots: 28, colorMix: 0.62, targetScore: 105000,
      specials: { rescue: 3, stone: 3, bomb: 2 },
    },
    {
      id: 7, name: "連鎖爆破祭典", mode: "score",
      desc: "引爆炸彈造出 💣 爆裂彈珠，落洞同時引爆鄰近所有分數洞！",
      x: 34.0, y: 38.8,
      rows: 6, shots: 26, colorMix: 0.66, targetScore: 155000,
      specials: { bomb: 5, ice: 3, dye: 2 },
    },
    {
      id: 8, name: "雙重海星營救", mode: "score",
      desc: "搭配升級後的彩虹拱門與黃金洞，把每顆落洞球堆成破萬分！",
      x: 25.5, y: 32.0,
      rows: 7, shots: 30, colorMix: 0.70, targetScore: 225000,
      specials: { rescue: 4, ice: 4, stone: 3, bomb: 2 },
    },
    {
      id: 9, name: "沙堡前哨戰", mode: "timed",
      desc: "60 秒極速測試你的雙機台 3D 落洞構築爆發力！（壓線扣 3 秒）",
      x: 51.0, y: 27.4,
      rows: 6, timeLimit: 60, colorMix: 0.72, targetScore: 320000,
      specials: { bomb: 4, ice: 3, dye: 3 },
    },
    {
      id: 10, name: "👑 果凍史萊姆王", mode: "boss",
      desc: "彈珠台每落洞累計 12K 分發射巨型蘇打重砲！破盾展開 7 秒彩虹彈簧床！",
      x: 57.5, y: 19.8,
      rows: 5, shots: 36, colorMix: 0.68, targetScore: 450000,
      bossHp: 1800, bossShield: 450, bossCannonThreshold: 12000, bossCannonDmg: 125,
      specials: { bomb: 2, dye: 2, ice: 2 },
    },
  ];

  // 4 大流派 × 3 階 = 12 格天賦樹（已全面對映為「強化右側彈珠與雙機台連動」）
  const TALENT_PATHS = [
    { id: "bomb", name: "💥 連鎖爆破流", color: "#d97745" },
    { id: "laser", name: "⚡ 彈射雷射流", color: "#75b3b8" },
    { id: "avalanche", name: "🌊 雪崩墜落流", color: "#74a67d" },
    { id: "fever", name: "🌈 永動狂熱流", color: "#d4736c" },
  ];

  const lvTag = (lv) => (lv === 0 ? "解鎖後：" : "");

  const TALENT_DEFS = [
    {
      id: "bomb_1", path: "bomb", tier: 1, name: "炸彈充能",
      icon: "assets/sliced/ui/badges/badge_bomb_1.webp",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}單次消除 ${Math.max(3, 7 - (lv || 1))} 顆以上即贈送炸彈球`,
    },
    {
      id: "bomb_2", path: "bomb", tier: 2, name: "爆裂強化",
      icon: "assets/sliced/ui/badges/badge_bomb_2.webp",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}爆裂彈珠初始倍率 +${((lv || 1) * 0.5).toFixed(1)}×，衝擊波半徑 +${(lv || 1) * 14}%`,
    },
    {
      id: "bomb_3", path: "bomb", tier: 3, name: "超級衝擊波",
      icon: "assets/sliced/ui/badges/badge_bomb_3.webp",
      maxLv: 5, baseCost: 70, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}左側炸彈爆炸半徑擴大 +${(lv || 1) * 14}%，可震碎波及的岩石球`,
    },
    {
      id: "laser_1", path: "laser", tier: 1, name: "精準反彈",
      icon: "assets/sliced/ui/badges/badge_laser_1.webp",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}瞄準線可反彈 ${2 + Math.min(3, Math.ceil((lv || 1) / 2))} 段，反彈產出的彈珠初始倍率 +${((lv || 1) * 0.3).toFixed(1)}×`,
    },
    {
      id: "laser_2", path: "laser", tier: 2, name: "閃電連鎖",
      icon: "assets/sliced/ui/badges/badge_laser_2.webp",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}反彈牆壁落地時觸發閃電，額外劈碎周圍 ${(lv || 1) + 1} 顆泡泡`,
    },
    {
      id: "laser_3", path: "laser", tier: 3, name: "穿透光束",
      icon: "assets/sliced/ui/badges/badge_laser_3.webp",
      maxLv: 5, baseCost: 70, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}反彈消除時有 ${Math.min(100, (lv || 1) * 20)}% 機率自落點橫向掃擊 3 顆泡泡`,
    },
    {
      id: "avalanche_1", path: "avalanche", tier: 1, name: "雪崩瀑布",
      icon: "assets/sliced/ui/badges/badge_avalanche_1.webp",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}雪崩瀑布珠基礎分 +${(lv || 1) * 25}%，Boss 戰每顆額外 +${(lv || 1) * 2}% 重砲充能`,
    },
    {
      id: "avalanche_2", path: "avalanche", tier: 2, name: "落地衝擊",
      icon: "assets/sliced/ui/badges/badge_avalanche_2.webp",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}每次引發雪崩時，額外恢復 +${(lv || 1) * 4}% 寵物技能與 Fever 能量`,
    },
    {
      id: "avalanche_3", path: "avalanche", tier: 3, name: "掉落變金幣",
      icon: "assets/sliced/ui/badges/badge_avalanche_3.webp",
      maxLv: 5, baseCost: 65, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}雪崩掉落的金幣收益 ×${(1 + (lv || 1) * 0.45).toFixed(2)}`,
    },
    {
      id: "fever_1", path: "fever", tier: 1, name: "狂熱加速",
      icon: "assets/sliced/ui/badges/badge_fever_1.webp",
      maxLv: 5, baseCost: 30, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}所有消除與彈珠累積的 Fever 能量速度 +${(lv || 1) * 18}%`,
    },
    {
      id: "fever_2", path: "fever", tier: 2, name: "時間延長",
      icon: "assets/sliced/ui/badges/badge_fever_2.webp",
      maxLv: 5, baseCost: 50, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}Fever 狂熱與彩虹彈簧床延長至 ${(6 + (lv || 1) * 1.2).toFixed(1)} 秒`,
    },
    {
      id: "fever_3", path: "fever", tier: 3, name: "狂熱炸彈雨",
      icon: "assets/sliced/ui/badges/badge_fever_3.webp",
      maxLv: 5, baseCost: 75, costScale: 1.8,
      desc: (lv) => `${lvTag(lv)}進入 Fever 瞬間，自動把左盤面 ${Math.min(6, (lv || 1) + 1)} 顆普通球變成炸彈球！`,
    },
  ];

  // 魔法徽章（最多同時裝備 3 顆）
  const BADGE_DEFS = [
    {
      id: "mb_fever_bombs", name: "狂熱煙火徽章",
      icon: "assets/sliced/ui/badges/badge_fever_3.webp", unlockCost: 0,
      desc: "進入 Fever 時，額外在左盤面隨機點亮 2 顆星芒炸彈（可與天賦疊加）",
    },
    {
      id: "mb_avalanche_fever", name: "雪崩永動徽章",
      icon: "assets/sliced/ui/badges/badge_avalanche_1.webp", unlockCost: 0,
      desc: "只要引發雪崩掉落，立即額外 +15% Fever 能量",
    },
    {
      id: "mb_ricochet_crit", name: "神射手反彈徽章",
      icon: "assets/sliced/ui/badges/badge_laser_1.webp", unlockCost: 60,
      desc: "經過牆壁反彈的消除，產出的彈珠直接升級為 🌟 金色強化珠（倍率 ×1.6）",
    },
    {
      id: "mb_pet_cheer", name: "夥伴應援徽章",
      icon: "assets/sliced/ui/badges/badge_fever_1.webp", unlockCost: 80,
      desc: "寵物主動技能充能速度 +45%，發動時額外送 1 顆彩虹球",
    },
    {
      id: "mb_golden_combo", name: "連擊淘金徽章",
      icon: "assets/sliced/ui/badges/badge_avalanche_3.webp", unlockCost: 100,
      desc: "3 連擊以上時，每次消除額外噴出 +5 枚金幣",
    },
    {
      id: "mb_extra_ammo", name: "滿載彈藥徽章",
      icon: "assets/sliced/ui/badges/badge_bomb_1.webp", unlockCost: 120,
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
      avatar: "assets/sliced/characters/cat/01_idle.webp", chargeNeeded: 100,
    },
    shiba: {
      id: "shiba", name: "元氣赤柴", skillName: "💣 星芒爆破球",
      desc: "在左盤面隨機引爆 3 顆星芒炸彈，一口氣送出多顆爆裂彈珠！",
      keeperTitle: "熱血頭錘",
      keeperDesc: "頂回力道更強並 +20 基礎分，35% 機率附加爆裂衝擊波",
      avatar: "assets/sliced/characters/shiba/01_idle.webp", chargeNeeded: 100,
    },
    rabbit: {
      id: "rabbit", name: "花朵垂耳兔", skillName: "🎨 魔法同色染",
      desc: "把左盤面下方 12 顆泡泡染成與手中相同顏色，方便打出高 Combo 金珠！",
      keeperTitle: "幸運倍增",
      keeperDesc: "每次成功頂回，該彈珠倍率額外 +0.5×",
      avatar: "assets/sliced/characters/rabbit/01_idle.webp", chargeNeeded: 100,
    },
    hamster: {
      id: "hamster", name: "蝴蝶結倉鼠", skillName: "✨ 狂熱黃金雨",
      desc: "立刻補充 +45% Fever 能量、裝填彩虹球並噴出金幣雨！",
      keeperTitle: "雙倍頰囊",
      keeperDesc: "成功頂回時有 20% 機率額外吐出 1 顆迷你蘇打珠",
      avatar: "assets/sliced/characters/hamster/01_idle.webp", chargeNeeded: 100,
    },
  };

  BubbleGame.formatScore = formatScore;
  BubbleGame.MARBLE_DEFS = MARBLE_DEFS;
  BubbleGame.STAGES = STAGES;
  BubbleGame.TALENT_PATHS = TALENT_PATHS;
  BubbleGame.TALENT_DEFS = TALENT_DEFS;
  BubbleGame.BADGE_DEFS = BADGE_DEFS;
  BubbleGame.PET_SKILLS = PET_SKILLS;
})(window);
