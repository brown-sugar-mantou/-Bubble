// World 1 關卡配置、12 格天賦樹、魔法徽章與 4 隻寵物主動技能資料
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  // World 1：蘇打海灘 10 關（座標對應 w1_island_map_light/dark.jpg 的 10 顆圓形石階）
  const STAGES = [
    {
      id: 1,
      name: "蘇打沙灘暖身",
      mode: "clear",
      desc: "消除全部泡泡，或在未壓線且球數用完前達標分數！",
      x: 49.5, y: 85.3,
      rows: 4, shots: 22, colorMix: 0.45, targetScore: 1800,
      specials: { bomb: 1, dye: 1 },
    },
    {
      id: 2,
      name: "海星小救援",
      mode: "rescue",
      desc: "救出被泡泡包住的所有小海星！",
      x: 38.2, y: 77.4,
      rows: 5, shots: 24, colorMix: 0.50, targetScore: 2200,
      specials: { rescue: 2, bomb: 1 },
    },
    {
      id: 3,
      name: "彩虹染色派對",
      mode: "clear",
      desc: "善用三色染色球，一發連鎖大片消除！",
      x: 60.8, y: 68.5,
      rows: 5, shots: 25, colorMix: 0.54, targetScore: 2800,
      specials: { dye: 3, bomb: 1 },
    },
    {
      id: 4,
      name: "冰涼蘇打塊",
      mode: "clear",
      desc: "冰凍球需波及 2 次才會碎裂，切斷上方更快！",
      x: 69.8, y: 58.6,
      rows: 6, shots: 26, colorMix: 0.58, targetScore: 3400,
      specials: { ice: 4, bomb: 2, dye: 1 },
    },
    {
      id: 5,
      name: "限時 60 秒狂刷！",
      mode: "timed",
      desc: "60 秒內不限球數！瘋狂連擊衝刺高分與金幣（壓線扣 3 秒）",
      x: 73.2, y: 49.8,
      rows: 5, timeLimit: 60, colorMix: 0.58, targetScore: 5000,
      specials: { bomb: 3, dye: 2 },
    },
    {
      id: 6,
      name: "礁岩雪崩陣",
      mode: "rescue",
      desc: "繞過岩石阻礙球，切斷上方讓海星雪崩墜落！",
      x: 34.8, y: 48.3,
      rows: 6, shots: 28, colorMix: 0.62, targetScore: 4000,
      specials: { rescue: 3, stone: 3, bomb: 2 },
    },
    {
      id: 7,
      name: "連鎖爆破祭典",
      mode: "clear",
      desc: "盤面藏著滿滿星芒炸彈，享受連環引爆爽感！",
      x: 48.8, y: 41.2,
      rows: 6, shots: 26, colorMix: 0.66, targetScore: 5200,
      specials: { bomb: 5, ice: 3, dye: 2 },
    },
    {
      id: 8,
      name: "雙重海星大營救",
      mode: "rescue",
      desc: "在冰凍與岩石之間救出 4 隻可愛小海星",
      x: 32.1, y: 33.7,
      rows: 7, shots: 30, colorMix: 0.70, targetScore: 5800,
      specials: { rescue: 4, ice: 4, stone: 3, bomb: 2 },
    },
    {
      id: 9,
      name: "沙堡前哨戰",
      mode: "timed",
      desc: "60 秒極速挑戰！測試你的流派構築爆發力（壓線扣 3 秒）",
      x: 46.5, y: 29.0,
      rows: 6, timeLimit: 60, colorMix: 0.72, targetScore: 7500,
      specials: { bomb: 4, ice: 3, dye: 3 },
    },
    {
      id: 10,
      name: "👑 果凍史萊姆王",
      mode: "boss",
      desc: "消除泡泡發射追蹤星星砸暈 Boss，打破護盾迎向勝利！",
      x: 56.8, y: 22.4,
      rows: 5, shots: 36, colorMix: 0.68, targetScore: 9000,
      bossHp: 960, bossShield: 220,
      specials: { bomb: 2, dye: 2, ice: 2 },
    },
  ];

  // 4 大流派 × 3 階 = 12 格完整天賦樹
  const TALENT_PATHS = [
    { id: "bomb", name: "💥 連鎖爆破流", color: "#f97316" },
    { id: "laser", name: "⚡ 彈射雷射流", color: "#38bdf8" },
    { id: "avalanche", name: "🌊 雪崩墜落流", color: "#10b981" },
    { id: "fever", name: "🌈 永動狂熱流", color: "#ec4899" },
  ];

  const lvTag = (lv) => (lv === 0 ? "解鎖後：" : "");

  const TALENT_DEFS = [
    // Bomb Path
    {
      id: "bomb_1", path: "bomb", tier: 1, name: "炸彈充能",
      icon: "assets/sliced/ui/badges/badge_bomb_1.png",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}單次消除 ${Math.max(3, 7 - (lv || 1))} 顆以上即贈送炸彈球`,
    },
    {
      id: "bomb_2", path: "bomb", tier: 2, name: "連鎖引爆",
      icon: "assets/sliced/ui/badges/badge_bomb_2.png",
      maxLv: 5, baseCost: 45, costScale: 1.7,
      desc: (lv) => `${lvTag(lv)}炸彈爆炸分數額外 +${(lv || 1) * 25}%，波及每顆泡泡對 Boss 額外 +${(lv || 1) * 4} 傷害`,
    },
    {
      id: "bomb_3", path: "bomb", tier: 3, name: "超級衝擊波",
      icon: "assets/sliced/ui/badges/badge_bomb_3.png",
      maxLv: 5, baseCost: 70, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}炸彈爆炸半徑擴大 +${(lv || 1) * 14}%，可震碎波及的岩石球`,
    },
    // Laser Path
    {
      id: "laser_1", path: "laser", tier: 1, name: "精準反彈",
      icon: "assets/sliced/ui/badges/badge_laser_1.png",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}瞄準線可反彈 ${2 + Math.min(3, Math.ceil((lv || 1) / 2))} 段，反彈牆壁後分數 +${(lv || 1) * 20}%`,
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
    // Avalanche Path
    {
      id: "avalanche_1", path: "avalanche", tier: 1, name: "雪崩瀑布",
      icon: "assets/sliced/ui/badges/badge_avalanche_1.png",
      maxLv: 5, baseCost: 25, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}雪崩墜落分數 +${(lv || 1) * 30}%，Boss 戰每顆墜落球轉為 2 顆追蹤星`,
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
    // Fever Path
    {
      id: "fever_1", path: "fever", tier: 1, name: "狂熱加速",
      icon: "assets/sliced/ui/badges/badge_fever_1.png",
      maxLv: 5, baseCost: 30, costScale: 1.65,
      desc: (lv) => `${lvTag(lv)}所有消除累積的 Fever 能量速度 +${(lv || 1) * 18}%`,
    },
    {
      id: "fever_2", path: "fever", tier: 2, name: "時間延長",
      icon: "assets/sliced/ui/badges/badge_fever_2.png",
      maxLv: 5, baseCost: 50, costScale: 1.75,
      desc: (lv) => `${lvTag(lv)}Fever 狂熱時間延長至 ${(6 + (lv || 1) * 1.2).toFixed(1)} 秒`,
    },
    {
      id: "fever_3", path: "fever", tier: 3, name: "狂熱炸彈雨",
      icon: "assets/sliced/ui/badges/badge_fever_3.png",
      maxLv: 5, baseCost: 75, costScale: 1.8,
      desc: (lv) => `${lvTag(lv)}進入 Fever 瞬間，自動把場上 ${Math.min(6, (lv || 1) + 1)} 顆普通球變成炸彈球！`,
    },
  ];

  // 魔法徽章（最多同時裝備 3 顆，自由切換流派連動）
  const BADGE_DEFS = [
    {
      id: "mb_fever_bombs",
      name: "狂熱煙火徽章",
      icon: "assets/sliced/ui/badges/badge_fever_3.png",
      unlockCost: 0,
      desc: "進入 Fever 時，額外在盤面隨機點亮 2 顆星芒炸彈（可與天賦疊加）",
    },
    {
      id: "mb_avalanche_fever",
      name: "雪崩永動徽章",
      icon: "assets/sliced/ui/badges/badge_avalanche_1.png",
      unlockCost: 0,
      desc: "只要引發雪崩掉落，立即額外 +15% Fever 能量",
    },
    {
      id: "mb_ricochet_crit",
      name: "神射手反彈徽章",
      icon: "assets/sliced/ui/badges/badge_laser_1.png",
      unlockCost: 60,
      desc: "經過牆壁反彈的消除，分數與對 Boss 傷害 ×1.6",
    },
    {
      id: "mb_pet_cheer",
      name: "夥伴應援徽章",
      icon: "assets/sliced/ui/badges/badge_fever_1.png",
      unlockCost: 80,
      desc: "寵物主動技能充能速度 +45%，發動時額外送 1 顆彩虹球",
    },
    {
      id: "mb_golden_combo",
      name: "連擊淘金徽章",
      icon: "assets/sliced/ui/badges/badge_avalanche_3.png",
      unlockCost: 100,
      desc: "3 連擊以上時，每次消除額外噴出 +5 枚金幣",
    },
    {
      id: "mb_extra_ammo",
      name: "滿載彈藥徽章",
      icon: "assets/sliced/ui/badges/badge_bomb_1.png",
      unlockCost: 120,
      desc: "每關開局額外 +5 顆泡泡（限時關卡改為 +10 秒）",
    },
  ];

  // 4 隻寵物專屬主動技能
  const PET_SKILLS = {
    cat: {
      id: "cat",
      name: "蘇打白貓",
      skillName: "🌈 彩虹肉球斬",
      desc: "切斷下方支撐排一整排泡泡，輕鬆引發大片雪崩！",
      avatar: "assets/sliced/characters/cat/01_idle.png",
      chargeNeeded: 100,
    },
    shiba: {
      id: "shiba",
      name: "元氣赤柴",
      skillName: "💣 星芒爆破球",
      desc: "在盤面隨機引爆 3 顆星芒炸彈，對 Boss 傷害超高！",
      avatar: "assets/sliced/characters/shiba/01_idle.png",
      chargeNeeded: 100,
    },
    rabbit: {
      id: "rabbit",
      name: "花朵垂耳兔",
      skillName: "🎨 魔法同色染",
      desc: "把盤面下方 12 顆泡泡全部染成和手中一樣的顏色！",
      avatar: "assets/sliced/characters/rabbit/01_idle.png",
      chargeNeeded: 100,
    },
    hamster: {
      id: "hamster",
      name: "蝴蝶結倉鼠",
      skillName: "✨ 狂熱黃金雨",
      desc: "立刻補充 +45% Fever 能量、裝填彩虹球並噴出金幣雨！",
      avatar: "assets/sliced/characters/hamster/01_idle.png",
      chargeNeeded: 100,
    },
  };

  BubbleGame.STAGES = STAGES;
  BubbleGame.TALENT_PATHS = TALENT_PATHS;
  BubbleGame.TALENT_DEFS = TALENT_DEFS;
  BubbleGame.BADGE_DEFS = BADGE_DEFS;
  BubbleGame.PET_SKILLS = PET_SKILLS;
})(window);
