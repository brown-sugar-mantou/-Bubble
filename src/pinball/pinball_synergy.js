// src/pinball/pinball_synergy.js
// 空間協同引擎（純資料運算）：機關與洞的實際距離在 LINK_RANGE 內就算相鄰，產生 6 組落洞空間協同與 3D 能量連線
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const SYNERGY_DEFS = Object.freeze({
    prism_guide: {
      id: "prism_guide",
      emoji: "🌈",
      name: "稜鏡導流",
      color: 0xf472b6,
      colorHex: "#d98ea0",
      desc: "穿過彩虹拱門後 2 秒內掉進連線洞口，該洞本關永久成長值翻倍！",
    },
    vortex_magnet: {
      id: "vortex_magnet",
      emoji: "🌀",
      name: "漩渦聚寶",
      color: 0x06b6d4,
      colorHex: "#6eb2ba",
      desc: "蘇打漩渦強化連線的黃金／大獎／電容洞，磁吸範圍 +35%、引力 +25%",
    },
    split_corridor: {
      id: "split_corridor",
      emoji: "🐚",
      name: "裂變迴廊",
      color: 0x22d3ee,
      colorHex: "#6eb2ba",
      desc: "貝殼分裂洞與相鄰機關共振：子球繼承 100% 倍率且 0.5s 穿釘無阻",
    },
    arc_preheat: {
      id: "arc_preheat",
      emoji: "⚡",
      name: "電弧預熱",
      color: 0x38bdf8,
      colorHex: "#75b3b8",
      desc: "彈珠撞擊水晶斜板時，隔空向連線中段洞放電預熱（下次落洞分數 ×1.5）",
    },
    gold_tide: {
      id: "gold_tide",
      emoji: "🪙",
      name: "淘金潮汐",
      color: 0xfbbf24,
      colorHex: "#d9a441",
      desc: "黃金水車每撥球 3 次，自動推進連線功能洞（回充／炸彈）觸發進度 +1",
    },
    rainbow_bingo_matrix: {
      id: "rainbow_bingo_matrix",
      emoji: "👑",
      name: "彩虹賓果矩陣",
      color: 0xfde047,
      colorHex: "#ebd18a",
      desc: "中段裝配 3 種以上不同類型洞口：達成 BINGO 時額外觸發左側雙機台共振波！",
    },
  });

  /** 機關與洞口中心距離在此範圍內就能產生協同連線（自由擺放後取代固定插槽鄰接表） */
  const LINK_RANGE = 4.0;

  /**
   * 分析盤面並回傳 { links, activeRules, holeModifiers, gadgetLinks, hasBingoMatrix }
   */
  function analyzeBoard(holes, gadgets) {
    const holeBySlot = new Map();
    const gadgetBySlot = new Map();
    holes.forEach((h) => holeBySlot.set(h.slotId, h));
    gadgets.forEach((g) => gadgetBySlot.set(g.slotId, g));

    const links = [];
    const seenPair = new Set();
    const activeRuleIds = new Set();

    // 每個洞口／機關附加的協同快取
    const holeSynergy = {};
    const gadgetTargets = {}; // gadgetSlotId -> [{ holeSlotId, ruleId }]

    const ensureHole = (sid) => {
      if (!holeSynergy[sid]) {
        holeSynergy[sid] = {
          prismSources: [],
          vortexBoost: false,
          splitCorridor: false,
          arcPreheatEnabled: false,
          goldTideEnabled: false,
        };
      }
      return holeSynergy[sid];
    };

    const addLink = (ruleId, fromSlotId, toSlotId) => {
      const key = `${ruleId}:${[fromSlotId, toSlotId].sort().join("-")}`;
      if (seenPair.has(key)) return;
      seenPair.add(key);
      const def = SYNERGY_DEFS[ruleId];
      const sA = gadgetBySlot.get(fromSlotId) || holeBySlot.get(fromSlotId);
      const sB = holeBySlot.get(toSlotId) || gadgetBySlot.get(toSlotId);
      if (!def || !sA || !sB) return;
      activeRuleIds.add(ruleId);
      links.push({
        id: key,
        ruleId,
        name: def.name,
        emoji: def.emoji,
        color: def.color,
        colorHex: def.colorHex,
        fromSlotId,
        toSlotId,
        ax: sA.x, ay: sA.y,
        bx: sB.x, by: sB.y,
      });
    };

    // 掃描每個機關與相鄰分數洞的配對
    for (const gd of gadgets) {
      for (const hole of holes) {
        if (Math.hypot(hole.x - gd.x, hole.y - gd.y) > LINK_RANGE) continue;

        // 1. 🌈 稜鏡導流：彩虹倍率拱門 × 鄰近分數洞
        if (gd.itemId === "gadget_rainbow_arch") {
          addLink("prism_guide", gd.slotId, hole.slotId);
          ensureHole(hole.slotId).prismSources.push(gd.slotId);
        }

        // 2. 🌀 漩渦聚寶：蘇打漩渦 × 黃金洞／貝殼大獎洞／蓄能電容洞
        if (gd.itemId === "gadget_soda_vortex" && (hole.effect === "gold" || hole.effect === "jackpot" || hole.effect === "capacitor")) {
          addLink("vortex_magnet", gd.slotId, hole.slotId);
          ensureHole(hole.slotId).vortexBoost = true;
        }

        // 3. 🐚 裂變迴廊：貝殼分裂洞 × 任一鄰近機關
        if (hole.effect === "split") {
          addLink("split_corridor", gd.slotId, hole.slotId);
          ensureHole(hole.slotId).splitCorridor = true;
        }

        // 4. ⚡ 電弧預熱：水晶斜板 × 鄰近中段懸賞洞
        if (gd.itemId === "gadget_crystal_ramp" && hole.group === "midHoles") {
          addLink("arc_preheat", gd.slotId, hole.slotId);
          ensureHole(hole.slotId).arcPreheatEnabled = true;
          if (!gadgetTargets[gd.slotId]) gadgetTargets[gd.slotId] = [];
          gadgetTargets[gd.slotId].push({ holeSlotId: hole.slotId, ruleId: "arc_preheat" });
        }

        // 5. 🪙 淘金潮汐：黃金水車 × 回充氣泡洞／炸彈補給洞
        if (gd.itemId === "gadget_coin_wheel" && (hole.effect === "ammo" || hole.effect === "bomb_feed")) {
          addLink("gold_tide", gd.slotId, hole.slotId);
          ensureHole(hole.slotId).goldTideEnabled = true;
          if (!gadgetTargets[gd.slotId]) gadgetTargets[gd.slotId] = [];
          gadgetTargets[gd.slotId].push({ holeSlotId: hole.slotId, ruleId: "gold_tide" });
        }
      }
    }

    // 6. 👑 彩虹賓果矩陣：盤面上的中段洞裝備 >= 3 種不同類型洞
    const midHoles = holes.filter((h) => h.group === "midHoles");
    const uniqueMidTypes = new Set(midHoles.map((h) => h.itemId));
    const hasBingoMatrix = midHoles.length >= 3 && uniqueMidTypes.size >= 3;
    if (hasBingoMatrix) {
      activeRuleIds.add("rainbow_bingo_matrix");
    }

    const activeRules = Array.from(activeRuleIds).map((id) => SYNERGY_DEFS[id]).filter(Boolean);

    return {
      links,
      activeRules,
      holeSynergy,
      gadgetTargets,
      hasBingoMatrix,
    };
  }

  Pinball.SYNERGY_DEFS = SYNERGY_DEFS;
  Pinball.LINK_RANGE = LINK_RANGE;
  Pinball.Synergy = { analyzeBoard, SYNERGY_DEFS };
})(window);
