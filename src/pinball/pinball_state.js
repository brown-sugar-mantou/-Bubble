// src/pinball/pinball_state.js
// 層級 2：彈珠台獨立存檔（共用錢包適配）、插槽裝配驗證、零件購買升級與 Stat Resolver 屬性結算器
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const SAVE_KEY = "bubble_pinball_state_v1";

  function createDefaultSave() {
    return {
      version: 1,
      coins: 120,
      themeSkin: "light",
      pegPresetId: "classic_diamond",
      unlockedPegPresets: ["classic_diamond"],
      globalUpgrades: {
        holeRadius: 0,
        magnetForce: 0,
        holeGrowth: 0,
        goalieAssist: 1,
        feverDuration: 0,
      },
      ownedItems: {
        hole_mid_score: { lv: 1, count: 4 },
        hole_mid_split: { lv: 1, count: 1 },
        hole_bottom_basic: { lv: 1, count: 3 },
        hole_bottom_fever: { lv: 1, count: 1 },
        hole_bottom_gold: { lv: 1, count: 1 },
        gadget_rainbow_arch: { lv: 1, count: 1 },
        gadget_soda_vortex: { lv: 1, count: 1 },
      },
      loadout: {
        mh_0: "hole_mid_score",
        mh_1: "hole_mid_score",
        mh_2: "hole_mid_split",
        mh_3: "hole_mid_score",
        mh_4: "hole_mid_score",
        gd_top_l: "gadget_rainbow_arch",
        gd_top_r: null,
        gd_mid_l: null,
        gd_mid_r: "gadget_soda_vortex",
        bh_0: "hole_bottom_basic",
        bh_1: "hole_bottom_basic",
        bh_2: "hole_bottom_gold",
        bh_3: "hole_bottom_basic",
        bh_4: "hole_bottom_fever",
      },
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
        return {
          version: 1,
          coins: typeof p.coins === "number" ? p.coins : def.coins,
          themeSkin: p.themeSkin || def.themeSkin,
          pegPresetId: p.pegPresetId || def.pegPresetId,
          unlockedPegPresets: Array.isArray(p.unlockedPegPresets) ? p.unlockedPegPresets : def.unlockedPegPresets,
          globalUpgrades: Object.assign({}, def.globalUpgrades, p.globalUpgrades || {}),
          ownedItems: Object.assign({}, def.ownedItems, p.ownedItems || {}),
          loadout: Object.assign({}, def.loadout, p.loadout || {}),
        };
      } catch (e) {
        return def;
      }
    }

    persist() {
      try {
        if (global.localStorage) global.localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      } catch (e) {}
    }

    reset() {
      this.data = createDefaultSave();
      this.persist();
      this._notify(true);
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
      const feverDuration = 7 + (g.feverDuration || 0) * Pinball.GLOBAL_UPGRADES.feverDuration.perLv;

      const holes = [];
      const gadgets = [];

      for (const slot of Pinball.ALL_SLOTS) {
        const itemId = this.data.loadout[slot.slotId];
        if (!itemId) continue;
        const def = Pinball.ITEM_CATALOG[itemId];
        if (!def) continue;
        const lv = (this.data.ownedItems[itemId] && this.data.ownedItems[itemId].lv) || 1;

        if (def.kind === "hole") {
          holes.push({
            slotId: slot.slotId,
            group: slot.group,
            itemId: def.id,
            name: def.name,
            shortTag: def.shortTag || "",
            lv,
            x: slot.x,
            y: slot.y,
            radius: def.baseRadius * radiusMult,
            magnetRange: def.magnetRange * Math.sqrt(magnetMult),
            magnetPull: def.magnetPull * magnetMult,
            baseScore: Math.round(def.baseScore + (lv - 1) * def.scorePerLv),
            baseCoins: Math.round(def.baseCoins + (lv - 1) * def.coinsPerLv),
            feverGain: def.feverGain,
            effect: def.effect,
            splitCount: def.splitCount || 0,
            triggerEvery: def.triggerEvery || 0,
            color: def.color,
            runBonusScore: 0,
            runMult: 1,
            bingoLit: false,
            lockedTurns: 0,
            shellOpenUntil: 0,
            hitCount: 0,
            labelDirty: true,
          });
        } else if (def.kind === "gadget") {
          gadgets.push({
            slotId: slot.slotId,
            group: slot.group,
            itemId: def.id,
            name: def.name,
            lv,
            x: slot.x,
            y: slot.y,
            triggerRadius: def.triggerRadius,
            cooldown: def.cooldown,
            effect: def.effect,
            mult: def.baseMult ? def.baseMult + (lv - 1) * def.multPerLv : 1,
            pullStrength: def.pullStrength ? def.pullStrength + (lv - 1) * def.pullPerLv : 0,
            coins: def.baseCoins ? def.baseCoins + (lv - 1) * def.coinsPerLv : 0,
            kickForce: def.kickForce ? def.kickForce + (lv - 1) * def.kickPerLv : 0,
            color: def.color,
            runMultBonus: 0,
            lockedTurns: 0,
            lastPulseAt: -999,
          });
        }
      }

      const pegPreset = Pinball.PEG_PRESETS[this.data.pegPresetId] || Pinball.PEG_PRESETS.classic_diamond;
      const standbyPets = (BubbleGame.PET_IDS || ["cat", "shiba", "rabbit", "hamster"]).filter((p) => p !== this.activePetId);

      return {
        bounds: Pinball.BOARD_BOUNDS,
        themeSkin: this.data.themeSkin,
        standbyPetId: standbyPets[0] || "shiba",
        pegs: pegPreset.pegs.map((p, idx) => ({ id: `peg_${idx}`, x: p.x, y: p.y, r: p.r })),
        holes,
        gadgets,
        rules: { growthStep, goalieChance, feverDuration },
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
