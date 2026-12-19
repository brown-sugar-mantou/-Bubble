// src/pinball/pinball_state.js
// 層級 2：存檔管理（v4：3 組構築藍圖 A/B/C、機台外框皮膚、光柱特效風格、畫質分級與 v1-v3 自動遷移）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const SAVE_KEY = "bubble_pinball_state_v1";

  function cloneObj(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultBlueprints() {
    const baseLoadoutA = {
      mh_0: "hole_mid_score",
      mh_1: "hole_mid_score",
      mh_2: "hole_mid_split",
      mh_3: "hole_mid_cannon",
      mh_4: "hole_mid_score",
      gd_top_l: "gadget_rainbow_arch",
      gd_top_r: "gadget_coin_wheel",
      gd_mid_l: "gadget_crystal_ramp",
      gd_mid_r: "gadget_soda_vortex",
      bh_0: "hole_bottom_basic",
      bh_1: "hole_bottom_capacitor",
      bh_2: "hole_bottom_gold",
      bh_3: "hole_bottom_basic",
      bh_4: "hole_bottom_fever",
    };
    const baseAnglesA = { gd_top_l: 0.52, gd_top_r: -0.52, gd_mid_l: 0.52, gd_mid_r: -0.52 };

    // 藍圖 B（球海賓果流）：裂變核心居中、拱門與斜板外擴打中段 5 洞
    const baseLoadoutB = {
      mh_0: "hole_mid_score",
      mh_1: "hole_mid_cannon",
      mh_2: "hole_mid_split",
      mh_3: "hole_mid_score",
      mh_4: "hole_mid_score",
      gd_top_l: "gadget_rainbow_arch",
      gd_top_r: "gadget_soda_vortex",
      gd_mid_l: "gadget_coin_wheel",
      gd_mid_r: "gadget_crystal_ramp",
      bh_0: "hole_bottom_fever",
      bh_1: "hole_bottom_basic",
      bh_2: "hole_bottom_gold",
      bh_3: "hole_bottom_capacitor",
      bh_4: "hole_bottom_basic",
    };
    const baseAnglesB = { gd_top_l: 0.52, gd_top_r: -0.52, gd_mid_l: 0, gd_mid_r: -0.52 };

    // 藍圖 C（重砲電容流）：兩側斜板與漩渦全力集中導流向黃金洞與電容洞
    const baseLoadoutC = {
      mh_0: "hole_mid_score",
      mh_1: "hole_mid_split",
      mh_2: "hole_mid_cannon",
      mh_3: "hole_mid_score",
      mh_4: "hole_mid_score",
      gd_top_l: "gadget_crystal_ramp",
      gd_top_r: "gadget_rainbow_arch",
      gd_mid_l: "gadget_soda_vortex",
      gd_mid_r: "gadget_coin_wheel",
      bh_0: "hole_bottom_basic",
      bh_1: "hole_bottom_capacitor",
      bh_2: "hole_bottom_gold",
      bh_3: "hole_bottom_fever",
      bh_4: "hole_bottom_basic",
    };
    const baseAnglesC = { gd_top_l: 0.52, gd_top_r: -0.52, gd_mid_l: 0.52, gd_mid_r: -0.52 };

    return {
      A: { name: "均衡協同", loadout: baseLoadoutA, slotAngles: baseAnglesA, pegPresetId: "classic_diamond" },
      B: { name: "球海賓果", loadout: baseLoadoutB, slotAngles: baseAnglesB, pegPresetId: "classic_diamond" },
      C: { name: "重砲電容", loadout: baseLoadoutC, slotAngles: baseAnglesC, pegPresetId: "classic_diamond" },
    };
  }

  function createDefaultSave() {
    const blueprints = createDefaultBlueprints();
    return {
      version: 4,
      coins: 120,
      themeSkin: "light",
      cabinetSkin: "default",
      unlockedCabinetSkins: ["default"],
      vfxStyle: "classic",
      unlockedVfxStyles: ["classic"],
      quality: "auto",
      activeBlueprint: "A",
      blueprints,
      pegPresetId: blueprints.A.pegPresetId,
      unlockedPegPresets: ["classic_diamond"],
      globalUpgrades: {
        holeRadius: 0,
        magnetForce: 0,
        holeGrowth: 0,
        goalieAssist: 1,
        feverDuration: 0,
      },
      ownedItems: {
        hole_mid_score: { lv: 1, count: 3 },
        hole_mid_split: { lv: 1, count: 1 },
        hole_mid_cannon: { lv: 1, count: 1 },
        hole_bottom_basic: { lv: 1, count: 2 },
        hole_bottom_capacitor: { lv: 1, count: 1 },
        hole_bottom_fever: { lv: 1, count: 1 },
        hole_bottom_gold: { lv: 1, count: 1 },
        gadget_rainbow_arch: { lv: 1, count: 1 },
        gadget_coin_wheel: { lv: 1, count: 1 },
        gadget_crystal_ramp: { lv: 1, count: 1 },
        gadget_soda_vortex: { lv: 1, count: 1 },
      },
      loadout: cloneObj(blueprints.A.loadout),
      slotAngles: cloneObj(blueprints.A.slotAngles),
    };
  }

  class PinballState {
    constructor({ bus, walletAdapter = null } = {}) {
      this.bus = bus;
      this.wallet = walletAdapter;
      this.activePetId = "cat";
      this.data = this.load();
    }

    load() {
      const def = createDefaultSave();
      try {
        const raw = global.localStorage && global.localStorage.getItem(SAVE_KEY);
        if (!raw) return def;
        const p = JSON.parse(raw);
        const ownedItems = Object.assign({}, p.ownedItems || {});
        const loadout = Object.assign({}, def.loadout, p.loadout || {});
        if ((p.version || 1) < 2) {
          if (!ownedItems.hole_mid_cannon) ownedItems.hole_mid_cannon = { lv: 1, count: 1 };
          if (!ownedItems.hole_bottom_capacitor) ownedItems.hole_bottom_capacitor = { lv: 1, count: 1 };
          if (!ownedItems.gadget_crystal_ramp) ownedItems.gadget_crystal_ramp = { lv: 1, count: 1 };
          if (!ownedItems.gadget_coin_wheel) ownedItems.gadget_coin_wheel = { lv: 1, count: 1 };
          if (!loadout.gd_mid_l) loadout.gd_mid_l = "gadget_crystal_ramp";
          if (!loadout.gd_top_r) loadout.gd_top_r = "gadget_coin_wheel";
        }
        for (const itemId of Object.values(loadout)) {
          if (!itemId || !Pinball.ITEM_CATALOG[itemId]) continue;
          const used = Object.values(loadout).filter((x) => x === itemId).length;
          if (!ownedItems[itemId]) ownedItems[itemId] = { lv: 1, count: used };
          else if (ownedItems[itemId].count < used) ownedItems[itemId].count = used;
        }

        const slotAngles = Object.assign({}, def.slotAngles, p.slotAngles || {});
        const pegPresetId = p.pegPresetId || def.pegPresetId;
        const unlockedPegPresets = Array.isArray(p.unlockedPegPresets) ? p.unlockedPegPresets : def.unlockedPegPresets;

        // 遷移或還原 3 組藍圖
        const defBps = createDefaultBlueprints();
        const blueprints = {};
        for (const key of ["A", "B", "C"]) {
          const savedBp = p.blueprints && p.blueprints[key];
          if (savedBp && savedBp.loadout) {
            blueprints[key] = {
              name: savedBp.name || defBps[key].name,
              loadout: Object.assign({}, defBps[key].loadout, savedBp.loadout),
              slotAngles: Object.assign({}, defBps[key].slotAngles, savedBp.slotAngles || {}),
              pegPresetId: savedBp.pegPresetId || "classic_diamond",
            };
          } else {
            blueprints[key] = cloneObj(defBps[key]);
          }
        }
        const activeBlueprint = ["A", "B", "C"].includes(p.activeBlueprint) ? p.activeBlueprint : "A";
        if (!p.blueprints) {
          // 從 v1-v3 升級時，把玩家當前盤面保留到藍圖 A
          blueprints.A.loadout = cloneObj(loadout);
          blueprints.A.slotAngles = cloneObj(slotAngles);
          blueprints.A.pegPresetId = pegPresetId;
        }

        return {
          version: 4,
          coins: typeof p.coins === "number" ? p.coins : def.coins,
          themeSkin: p.themeSkin || def.themeSkin,
          cabinetSkin: (Pinball.CABINET_SKINS && Pinball.CABINET_SKINS[p.cabinetSkin]) ? p.cabinetSkin : "default",
          unlockedCabinetSkins: Array.isArray(p.unlockedCabinetSkins)
            ? Array.from(new Set(["default", ...p.unlockedCabinetSkins]))
            : ["default"],
          vfxStyle: (Pinball.VFX_STYLES && Pinball.VFX_STYLES[p.vfxStyle]) ? p.vfxStyle : "classic",
          unlockedVfxStyles: Array.isArray(p.unlockedVfxStyles)
            ? Array.from(new Set(["classic", ...p.unlockedVfxStyles]))
            : ["classic"],
          quality: ["auto", "high", "medium", "low"].includes(p.quality) ? p.quality : "auto",
          activeBlueprint,
          blueprints,
          pegPresetId,
          unlockedPegPresets,
          globalUpgrades: Object.assign({}, def.globalUpgrades, p.globalUpgrades || {}),
          ownedItems,
          loadout,
          slotAngles,
        };
      } catch (e) {
        return def;
      }
    }

    persist() {
      try {
        // 同步寫回目前藍圖快照
        const bp = this.data.blueprints && this.data.blueprints[this.data.activeBlueprint];
        if (bp) {
          bp.loadout = cloneObj(this.data.loadout);
          bp.slotAngles = cloneObj(this.data.slotAngles);
          bp.pegPresetId = this.data.pegPresetId;
        }
        if (global.localStorage) global.localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      } catch (e) {}
    }

    reset() {
      this.data = createDefaultSave();
      this.persist();
      this._notify(true);
    }

    // --- 3 組構築藍圖切換與複製 ---
    _sanitizeLoadout(rawLoadout) {
      const out = {};
      const usedCount = {};
      for (const slot of Pinball.ALL_SLOTS) {
        const wanted = rawLoadout[slot.slotId];
        if (!wanted) {
          out[slot.slotId] = slot.required ? "hole_bottom_basic" : null;
          continue;
        }
        const owned = this.data.ownedItems[wanted];
        const maxC = owned ? owned.count : 0;
        const used = usedCount[wanted] || 0;
        if (used < maxC) {
          out[slot.slotId] = wanted;
          usedCount[wanted] = used + 1;
        } else {
          out[slot.slotId] = slot.required ? "hole_bottom_basic" : null;
        }
      }
      return out;
    }

    switchBlueprint(bpId) {
      if (!["A", "B", "C"].includes(bpId)) return { ok: false, reason: "無效藍圖" };
      // 先存當前藍圖
      const curBp = this.data.blueprints[this.data.activeBlueprint];
      if (curBp) {
        curBp.loadout = cloneObj(this.data.loadout);
        curBp.slotAngles = cloneObj(this.data.slotAngles);
        curBp.pegPresetId = this.data.pegPresetId;
      }
      this.data.activeBlueprint = bpId;
      const target = this.data.blueprints[bpId];
      this.data.loadout = this._sanitizeLoadout(target.loadout);
      this.data.slotAngles = cloneObj(target.slotAngles || {});
      if (this.data.unlockedPegPresets.includes(target.pegPresetId)) {
        this.data.pegPresetId = target.pegPresetId;
      } else {
        this.data.pegPresetId = "classic_diamond";
      }
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.BLUEPRINT_CHANGED, { blueprintId: bpId });
      this._notify(true);
      return { ok: true, blueprintId: bpId, name: target.name };
    }

    copyBlueprintTo(targetId) {
      if (!["A", "B", "C"].includes(targetId)) return { ok: false, reason: "無效目標藍圖" };
      const dst = this.data.blueprints[targetId];
      if (!dst) return { ok: false, reason: "找不到目標藍圖" };
      dst.loadout = cloneObj(this.data.loadout);
      dst.slotAngles = cloneObj(this.data.slotAngles);
      dst.pegPresetId = this.data.pegPresetId;
      this.persist();
      return { ok: true, targetId };
    }

    getBlueprintsInfo() {
      const meta = Pinball.BLUEPRINT_META || {};
      return ["A", "B", "C"].map((id) => ({
        id,
        active: this.data.activeBlueprint === id,
        name: (this.data.blueprints[id] && this.data.blueprints[id].name) || (meta[id] && meta[id].tag) || `藍圖 ${id}`,
        emoji: (meta[id] && meta[id].emoji) || id,
        desc: (meta[id] && meta[id].desc) || "",
      }));
    }

    // --- 外觀與光柱特效商店 ---
    selectCabinetSkin(skinId, totalStars = 0) {
      const def = Pinball.CABINET_SKINS && Pinball.CABINET_SKINS[skinId];
      if (!def) return { ok: false, reason: "無效外觀" };
      const already = this.data.unlockedCabinetSkins.includes(skinId);
      if (!already) {
        if (def.unlockStars > 0 && totalStars >= def.unlockStars) {
          this.data.unlockedCabinetSkins.push(skinId);
        } else {
          if (!this.spendCoins(def.unlockCost)) {
            return { ok: false, reason: `金幣不足（或累積 ${def.unlockStars} 顆星免費解鎖）` };
          }
          this.data.unlockedCabinetSkins.push(skinId);
        }
      }
      this.data.cabinetSkin = skinId;
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.SKIN_CHANGED, { skinId });
      this._notify(false);
      return { ok: true, skinId, unlockedNow: !already };
    }

    selectVfxStyle(styleId, totalStars = 0) {
      const def = Pinball.VFX_STYLES && Pinball.VFX_STYLES[styleId];
      if (!def) return { ok: false, reason: "無效特效" };
      const already = this.data.unlockedVfxStyles.includes(styleId);
      if (!already) {
        if (def.unlockStars > 0 && totalStars >= def.unlockStars) {
          this.data.unlockedVfxStyles.push(styleId);
        } else {
          if (!this.spendCoins(def.unlockCost)) {
            return { ok: false, reason: `金幣不足（或累積 ${def.unlockStars} 顆星免費解鎖）` };
          }
          this.data.unlockedVfxStyles.push(styleId);
        }
      }
      this.data.vfxStyle = styleId;
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.VFX_STYLE_CHANGED, { styleId });
      this._notify(false);
      return { ok: true, styleId, unlockedNow: !already };
    }

    // --- 畫質與金幣 ---
    getEffectiveQuality() {
      if (this.data.quality && this.data.quality !== "auto") return this.data.quality;
      const w = global.innerWidth || 1024;
      const isTouch = ("ontouchstart" in global) || (global.navigator && global.navigator.maxTouchPoints > 0);
      if (w <= 520 || (isTouch && w <= 900)) return "medium";
      return "high";
    }

    setQuality(quality) {
      if (!["auto", "high", "medium", "low"].includes(quality)) return false;
      this.data.quality = quality;
      this.persist();
      if (this.bus) {
        this.bus.emit(Pinball.EVENTS.QUALITY_CHANGED, {
          quality: this.getEffectiveQuality(),
          setting: quality,
        });
      }
      return true;
    }

    getCoins() {
      return this.wallet ? this.wallet.getCoins() : this.data.coins;
    }

    addCoins(n) {
      if (n <= 0) return;
      if (this.wallet) this.wallet.add(n);
      else { this.data.coins += n; this.persist(); }
      this._notify(false);
    }

    spendCoins(n) {
      if (n <= 0) return true;
      if (this.getCoins() < n) return false;
      if (this.wallet) this.wallet.spend(n);
      else { this.data.coins -= n; this.persist(); }
      return true;
    }

    getEquippedCount(itemId) {
      return Object.values(this.data.loadout).filter((id) => id === itemId).length;
    }

    getAvailableCount(itemId) {
      const owned = this.data.ownedItems[itemId];
      if (!owned) return 0;
      return Math.max(0, owned.count - this.getEquippedCount(itemId));
    }

    getSlotAngle(slotId) {
      const slot = Pinball.SLOT_BY_ID[slotId];
      if (typeof this.data.slotAngles[slotId] === "number") return this.data.slotAngles[slotId];
      return (slot && typeof slot.defaultAngle === "number") ? slot.defaultAngle : 0;
    }

    rotateSlot(slotId) {
      const slot = Pinball.SLOT_BY_ID[slotId];
      if (!slot || !slot.rotatable) return { ok: false, reason: "此插槽不支援旋轉" };
      const steps = Pinball.ANGLE_STEPS || [-0.52, 0, 0.52];
      const cur = this.getSlotAngle(slotId);
      let bestIdx = 0;
      let minDiff = Infinity;
      steps.forEach((a, i) => {
        const d = Math.abs(a - cur);
        if (d < minDiff) { minDiff = d; bestIdx = i; }
      });
      const nextAngle = steps[(bestIdx + 1) % steps.length];
      this.data.slotAngles[slotId] = nextAngle;
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.SLOT_ROTATED, { slotId, angle: nextAngle });
      this._notify(true);
      return { ok: true, angle: nextAngle, deg: Math.round((nextAngle * 180) / Math.PI) };
    }

    canEquip(slotId, itemId) {
      const slot = Pinball.SLOT_BY_ID[slotId];
      if (!slot) return { ok: false, reason: "無效的插槽" };
      if (itemId === null) {
        if (slot.required) return { ok: false, reason: "底層結算洞不可卸空" };
        return { ok: true };
      }
      const def = Pinball.ITEM_CATALOG[itemId];
      if (!def) return { ok: false, reason: "無效零件" };
      if (!def.tags.some((t) => slot.accept.includes(t))) return { ok: false, reason: "類型不符此插槽" };
      if (this.data.loadout[slotId] === itemId) return { ok: true };
      if (this.getAvailableCount(itemId) <= 0) return { ok: false, reason: "庫存不足，請先購買或卸下其他槽位" };
      return { ok: true };
    }

    equipSlot(slotId, itemId) {
      const check = this.canEquip(slotId, itemId);
      if (!check.ok) return check;
      this.data.loadout[slotId] = itemId;
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    buyItemCopy(itemId) {
      const def = Pinball.ITEM_CATALOG[itemId];
      if (!def) return { ok: false, reason: "無效零件" };
      if (!this.spendCoins(def.buyCost)) return { ok: false, reason: "金幣不足" };
      if (!this.data.ownedItems[itemId]) this.data.ownedItems[itemId] = { lv: 1, count: 1 };
      else this.data.ownedItems[itemId].count += 1;
      this.persist();
      this._notify(false);
      return { ok: true };
    }

    getItemUpgradeCost(itemId) {
      const def = Pinball.ITEM_CATALOG[itemId];
      const owned = this.data.ownedItems[itemId];
      if (!def || !owned) return Infinity;
      return Math.round(def.upgradeBaseCost * Math.pow(def.upgradeCostScale, owned.lv - 1));
    }

    upgradeItem(itemId) {
      const def = Pinball.ITEM_CATALOG[itemId];
      const owned = this.data.ownedItems[itemId];
      if (!def || !owned) return { ok: false, reason: "尚未擁有" };
      if (owned.lv >= def.maxLv) return { ok: false, reason: "已滿級" };
      const cost = this.getItemUpgradeCost(itemId);
      if (!this.spendCoins(cost)) return { ok: false, reason: "金幣不足" };
      owned.lv += 1;
      this.persist();
      this._notify(true);
      return { ok: true, lv: owned.lv };
    }

    getGlobalUpgradeCost(upgradeId) {
      const def = Pinball.GLOBAL_UPGRADES[upgradeId];
      if (!def) return Infinity;
      const lv = this.data.globalUpgrades[upgradeId] || 0;
      return Math.round(def.baseCost * Math.pow(def.costScale, lv));
    }

    upgradeGlobal(upgradeId) {
      const def = Pinball.GLOBAL_UPGRADES[upgradeId];
      if (!def) return { ok: false, reason: "無效升級" };
      const lv = this.data.globalUpgrades[upgradeId] || 0;
      if (lv >= def.maxLv) return { ok: false, reason: "已滿級" };
      const cost = this.getGlobalUpgradeCost(upgradeId);
      if (!this.spendCoins(cost)) return { ok: false, reason: "金幣不足" };
      this.data.globalUpgrades[upgradeId] = lv + 1;
      this.persist();
      this._notify(true);
      return { ok: true, lv: lv + 1 };
    }

    setThemeSkin(themeId) {
      if (!Pinball.THEME_SKINS[themeId]) return false;
      this.data.themeSkin = themeId;
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.THEME_CHANGED, { themeId });
      return true;
    }

    setActivePet(petId) {
      if (this.activePetId === petId) return;
      this.activePetId = petId;
      this._notify(true);
    }

    selectPegPreset(presetId) {
      const preset = Pinball.PEG_PRESETS[presetId];
      if (!preset) return { ok: false, reason: "無效釘陣" };
      if (!this.data.unlockedPegPresets.includes(presetId)) {
        if (!this.spendCoins(preset.unlockCost)) return { ok: false, reason: "金幣不足" };
        this.data.unlockedPegPresets.push(presetId);
      }
      this.data.pegPresetId = presetId;
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    buildRuntimeBoard() {
      const g = this.data.globalUpgrades;
      const radiusMult = 1 + (g.holeRadius || 0) * Pinball.GLOBAL_UPGRADES.holeRadius.perLv;
      const magnetMult = 1 + (g.magnetForce || 0) * Pinball.GLOBAL_UPGRADES.magnetForce.perLv;
      const growthStep = 40 + (g.holeGrowth || 0) * Pinball.GLOBAL_UPGRADES.holeGrowth.perLv;
      const goalieLv = g.goalieAssist || 0;
      const goalieChance = goalieLv > 0 ? Math.min(0.88, 0.24 + goalieLv * Pinball.GLOBAL_UPGRADES.goalieAssist.perLv) : 0;
      const goalieCount = goalieLv >= 7 ? 3 : goalieLv >= 4 ? 2 : goalieLv >= 1 ? 1 : 0;
      const feverDuration = 7 + (g.feverDuration || 0) * Pinball.GLOBAL_UPGRADES.feverDuration.perLv;

      const holes = [];
      const gadgets = [];

      for (const slot of Pinball.ALL_SLOTS) {
        const itemId = this.data.loadout[slot.slotId];
        if (!itemId) continue;
        const def = Pinball.ITEM_CATALOG[itemId];
        if (!def) continue;
        const lv = (this.data.ownedItems[itemId] && this.data.ownedItems[itemId].lv) || 1;
        const hasLv5 = lv >= 5;
        const hasLv10 = lv >= 10;

        if (def.kind === "hole") {
          const extraR = (def.id === "hole_bottom_basic" && hasLv5) ? 1.12 : 1.0;
          const chargeMax = def.effect === "capacitor" ? (hasLv5 ? 4 : (def.chargeMax || 5)) : 0;
          const burstMult = def.effect === "capacitor" ? (hasLv10 ? 4.2 : (def.burstMult || 3.2)) : 1;
          const splitCount = def.effect === "split" ? (hasLv5 ? 3 : (def.splitCount || 2)) : 0;
          const portalMult = def.effect === "portal" ? (hasLv5 ? 1.75 : (def.portalMult || 1.35)) : 1;
          const cannonMult = def.effect === "cannon" ? (hasLv5 ? 2.1 : (def.cannonMult || 1.6)) : 1;
          const triggerEvery = (def.effect === "ammo" || def.effect === "bomb_feed")
            ? (hasLv10 ? 1 : (def.triggerEvery || 2))
            : 0;
          const feverGain = def.feverGain + (def.id === "hole_mid_score" && hasLv5 ? 3 : 0) + (def.id === "hole_bottom_fever" && hasLv5 ? 8 : 0);

          holes.push({
            slotId: slot.slotId,
            group: slot.group,
            category: def.category,
            collider: def.collider || "hole",
            itemId: def.id,
            name: def.name,
            shortTag: def.shortTag || "",
            lv, hasLv5, hasLv10,
            x: slot.x, y: slot.y,
            maxHeight: slot.maxHeight || 1.0,
            radius: def.baseRadius * radiusMult * extraR,
            magnetRange: def.magnetRange * Math.sqrt(magnetMult),
            magnetPull: def.magnetPull * magnetMult,
            baseScore: Math.round(def.baseScore + (lv - 1) * def.scorePerLv),
            baseCoins: Math.round(def.baseCoins + (lv - 1) * def.coinsPerLv) + (def.id === "hole_bottom_basic" && hasLv10 ? 2 : 0),
            feverGain,
            effect: def.effect,
            splitCount, portalMult, cannonMult,
            aimDuration: def.aimDuration || 0.32,
            chargeMax, burstMult, triggerEvery,
            color: def.color,
            state: "IDLE",
            chargeCount: 0, chargeRatio: 0, storedScore: 0,
            aimAngle: Math.PI / 2, aimTargetSlotId: null, cannonQueue: null, stateTimer: 0,
            preheatMult: 1,
            runBonusScore: 0, runMult: 1,
            bingoLit: false, lockedTurns: 0, shellOpenUntil: 0, ammoGrantedCount: 0, hitCount: 0,
            labelDirty: true,
          });
        } else if (def.kind === "gadget") {
          const rangeScale = (def.id === "gadget_soda_vortex" && hasLv10) ? 1.22 : 1.0;
          const multBonus = (def.id === "gadget_rainbow_arch" && hasLv10 ? 0.8 : 0) + (def.id === "gadget_crystal_ramp" && hasLv5 ? 0.25 : 0);
          const rotorOmega = (def.rotorOmega || 0) * (def.id === "gadget_coin_wheel" && hasLv5 ? 1.35 : 1.0);
          gadgets.push({
            slotId: slot.slotId,
            group: slot.group,
            category: def.category,
            collider: def.collider || "sensor",
            rotatable: Boolean(def.rotatable),
            itemId: def.id,
            name: def.name,
            lv, hasLv5, hasLv10,
            x: slot.x, y: slot.y,
            angle: def.rotatable ? this.getSlotAngle(slot.slotId) : 0,
            maxHeight: slot.maxHeight || 1.2,
            triggerRadius: def.triggerRadius * rangeScale,
            segLen: def.segLen || 1.6,
            segHalfThick: def.segHalfThick || 0.14,
            rotorOmega, rotorAngle: 0, rotorHits: 0,
            cooldown: def.cooldown,
            effect: def.effect,
            mult: (def.baseMult ? def.baseMult + (lv - 1) * def.multPerLv : 1) + multBonus,
            pullStrength: def.pullStrength ? def.pullStrength + (lv - 1) * def.pullPerLv : 0,
            coins: (def.baseCoins ? def.baseCoins + (lv - 1) * def.coinsPerLv : 0) + (def.id === "gadget_coin_wheel" && hasLv5 ? 1 : 0),
            kickForce: def.kickForce ? def.kickForce + (lv - 1) * def.kickPerLv : 0,
            color: def.color,
            state: "IDLE", stateTimer: 0, runMultBonus: 0, lockedTurns: 0, lastPulseAt: -999,
          });
        }
      }

      const synergies = Pinball.Synergy
        ? Pinball.Synergy.analyzeBoard(holes, gadgets)
        : { links: [], activeRules: [], holeSynergy: {}, gadgetTargets: {}, hasBingoMatrix: false };

      for (const h of holes) {
        const hs = synergies.holeSynergy[h.slotId];
        if (hs && hs.vortexBoost) {
          h.magnetRange *= 1.35;
          h.magnetPull *= 1.25;
        }
      }

      const pegPreset = Pinball.PEG_PRESETS[this.data.pegPresetId] || Pinball.PEG_PRESETS.classic_diamond;
      const standbyPets = (BubbleGame.PET_IDS || ["cat", "shiba", "rabbit", "hamster"]).filter((p) => p !== this.activePetId);

      return {
        bounds: Pinball.BOARD_BOUNDS,
        themeSkin: this.data.themeSkin,
        cabinetSkin: this.data.cabinetSkin || "default",
        vfxStyle: this.data.vfxStyle || "classic",
        activeBlueprint: this.data.activeBlueprint || "A",
        quality: this.getEffectiveQuality(),
        standbyPetId: standbyPets[0] || "shiba",
        standbyPets,
        pegs: pegPreset.pegs.map((p, idx) => ({ id: `peg_${idx}`, x: p.x, y: p.y, r: p.r, type: p.type || "brass" })),
        holes,
        gadgets,
        synergies,
        rules: { growthStep, goalieChance, goalieCount, feverDuration },
      };
    }

    _notify(rebuild = false) {
      if (!this.bus) return;
      this.bus.emit(Pinball.EVENTS.STATE_UPDATED, { state: this.data, coins: this.getCoins() });
      if (rebuild) {
        this.bus.emit(Pinball.EVENTS.BOARD_REBUILT, { runtimeBoard: this.buildRuntimeBoard() });
      }
    }
  }

  Pinball.PinballState = PinballState;
  Pinball.createDefaultSave = createDefaultSave;
})(window);
