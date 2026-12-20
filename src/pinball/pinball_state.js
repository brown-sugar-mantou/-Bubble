// src/pinball/pinball_state.js
// 層級 2：存檔管理（v5：洞／機關／釘子以座標自由擺放、3 組構築藍圖 A/B/C、外框皮膚、特效風格、畫質分級；v1-v4 自動遷移到加長盤面）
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

    // 藍圖 B（球海賓果流）：裂變核心居中、拱門與斜板外擴打中段洞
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

    const bp = (name, loadout, angles) => ({
      name,
      placements: Pinball.placementsFromLegacy(loadout, angles),
      pegs: clonePegs("classic_diamond"),
      pegPresetId: "classic_diamond",
    });
    return {
      A: bp("均衡協同", baseLoadoutA, baseAnglesA),
      B: bp("球海賓果", baseLoadoutB, baseAnglesB),
      C: bp("重砲電容", baseLoadoutC, baseAnglesC),
    };
  }

  function clonePegs(presetId) {
    const preset = Pinball.PEG_PRESETS[presetId] || Pinball.PEG_PRESETS.classic_diamond;
    return preset.pegs.map((p) => ({ x: p.x, y: p.y, r: p.r }));
  }

  const num = (v, d) => (typeof v === "number" && isFinite(v) ? v : d);

  /** 讀存檔時清理擺放清單：丟掉未知道具與壞資料，種類以道具為準 */
  function cleanPlacements(list) {
    if (!Array.isArray(list)) return null;
    const seen = new Set();
    const out = [];
    for (const p of list) {
      if (!p || typeof p.id !== "string" || seen.has(p.id)) continue;
      const def = p.itemId ? Pinball.ITEM_CATALOG[p.itemId] : null;
      const kind = def ? Pinball.kindOfItem(def) : (Pinball.PLACEMENT_KINDS[p.kind] ? p.kind : null);
      if (!kind) continue;
      seen.add(p.id);
      out.push({ id: p.id, kind, itemId: def ? def.id : null, x: num(p.x, 0), y: num(p.y, 0), angle: num(p.angle, 0) });
    }
    return out;
  }

  function cleanPegs(list) {
    if (!Array.isArray(list)) return null;
    return list
      .filter((p) => p && isFinite(p.x) && isFinite(p.y))
      .slice(0, Pinball.MAX_PEGS)
      .map((p) => ({ x: +p.x, y: +p.y, r: num(p.r, 0.16) }));
  }

  function createDefaultSave() {
    const blueprints = createDefaultBlueprints();
    return {
      version: 5,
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
        hole_mid_score: { lv: 1, count: 5 },
        hole_mid_ammo: { lv: 1, count: 1 },
        hole_mid_split: { lv: 1, count: 1 },
        hole_mid_cannon: { lv: 1, count: 1 },
        hole_bottom_basic: { lv: 1, count: 2 },
        hole_bottom_capacitor: { lv: 1, count: 1 },
        hole_bottom_fever: { lv: 1, count: 1 },
        hole_bottom_gold: { lv: 1, count: 1 },
        gadget_rainbow_arch: { lv: 1, count: 1 },
        gadget_coin_wheel: { lv: 1, count: 1 },
        gadget_crystal_ramp: { lv: 1, count: 3 },
        gadget_soda_vortex: { lv: 1, count: 1 },
      },
      placements: cloneObj(blueprints.A.placements),
      pegs: cloneObj(blueprints.A.pegs),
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
        const legacyDefault = {};
        for (const pl of def.placements) if (Pinball.LEGACY_SLOTS[pl.id]) legacyDefault[pl.id] = pl.itemId;
        const loadout = Object.assign(legacyDefault, p.loadout || {});
        if ((p.version || 1) < 2) {
          if (!ownedItems.hole_mid_cannon) ownedItems.hole_mid_cannon = { lv: 1, count: 1 };
          if (!ownedItems.hole_bottom_capacitor) ownedItems.hole_bottom_capacitor = { lv: 1, count: 1 };
          if (!ownedItems.gadget_crystal_ramp) ownedItems.gadget_crystal_ramp = { lv: 1, count: 1 };
          if (!ownedItems.gadget_coin_wheel) ownedItems.gadget_coin_wheel = { lv: 1, count: 1 };
          if (!loadout.gd_mid_l) loadout.gd_mid_l = "gadget_crystal_ramp";
          if (!loadout.gd_top_r) loadout.gd_top_r = "gadget_coin_wheel";
        }
        for (const itemId of (p.version || 1) < 5 ? Object.values(loadout) : []) {
          if (!itemId || !Pinball.ITEM_CATALOG[itemId]) continue;
          const used = Object.values(loadout).filter((x) => x === itemId).length;
          if (!ownedItems[itemId]) ownedItems[itemId] = { lv: 1, count: used };
          else if (ownedItems[itemId].count < used) ownedItems[itemId].count = used;
        }

        const slotAngles = Object.assign({}, p.slotAngles || {});
        const pegPresetId = Pinball.PEG_PRESETS[p.pegPresetId] ? p.pegPresetId : def.pegPresetId;
        const unlockedPegPresets = Array.isArray(p.unlockedPegPresets) ? p.unlockedPegPresets : def.unlockedPegPresets;
        const isV5 = (p.version || 1) >= 5;

        // v5：擺放清單；v4 以前：把插槽 loadout 搬到加長盤面，並放上中層預設道具（贈送）
        const legacyToBp = (src) => ({
          placements: Pinball.placementsFromLegacy(src.loadout || {}, src.slotAngles || {}),
          pegs: clonePegs(src.pegPresetId || "classic_diamond"),
          pegPresetId: Pinball.PEG_PRESETS[src.pegPresetId] ? src.pegPresetId : "classic_diamond",
        });
        const defBps = createDefaultBlueprints();
        const blueprints = {};
        for (const key of ["A", "B", "C"]) {
          const savedBp = p.blueprints && p.blueprints[key];
          let bp = null;
          if (savedBp && isV5) {
            const placements = cleanPlacements(savedBp.placements);
            if (placements) {
              bp = {
                placements,
                pegs: cleanPegs(savedBp.pegs) || clonePegs(savedBp.pegPresetId),
                pegPresetId: Pinball.PEG_PRESETS[savedBp.pegPresetId] ? savedBp.pegPresetId : "classic_diamond",
              };
            }
          } else if (savedBp && savedBp.loadout) {
            bp = legacyToBp({ loadout: Object.assign({}, cloneObj(defBps[key].placements.reduce((m, x) => { m[x.id] = x.itemId; return m; }, {})), savedBp.loadout), slotAngles: savedBp.slotAngles, pegPresetId: savedBp.pegPresetId });
          }
          blueprints[key] = bp ? Object.assign({ name: (savedBp && savedBp.name) || defBps[key].name }, bp) : cloneObj(defBps[key]);
        }
        const activeBlueprint = ["A", "B", "C"].includes(p.activeBlueprint) ? p.activeBlueprint : "A";

        let placements;
        let pegs;
        if (isV5) {
          placements = cleanPlacements(p.placements) || cloneObj(blueprints[activeBlueprint].placements);
          pegs = cleanPegs(p.pegs) || clonePegs(pegPresetId);
        } else {
          const cur = legacyToBp({ loadout, slotAngles, pegPresetId });
          placements = cur.placements;
          pegs = cur.pegs;
          if (!p.blueprints) {
            // 從 v1-v3 升級：玩家當前盤面保留到藍圖 A
            blueprints.A.placements = cloneObj(placements);
            blueprints.A.pegs = cloneObj(pegs);
            blueprints.A.pegPresetId = pegPresetId;
          }
          // 中層 5 個預設道具直接贈送，升級後不會看到空位
          for (const itemId of Object.values(Pinball.MIDDLE_TIER_ITEMS)) {
            if (!ownedItems[itemId]) ownedItems[itemId] = { lv: 1, count: 0 };
            ownedItems[itemId].count += 1;
          }
        }
        for (const pl of placements) {
          if (!pl.itemId) continue;
          const used = placements.filter((x) => x.itemId === pl.itemId).length;
          if (!ownedItems[pl.itemId]) ownedItems[pl.itemId] = { lv: 1, count: used };
          else if (ownedItems[pl.itemId].count < used) ownedItems[pl.itemId].count = used;
        }

        return {
          version: 5,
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
          placements,
          pegs,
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
          bp.placements = cloneObj(this.data.placements);
          bp.pegs = cloneObj(this.data.pegs);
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
    /** 套用藍圖前檢查庫存：超出擁有數量的道具改成空位；結算洞不足下限時補上基礎小屋 */
    _sanitizePlacements(rawList) {
      const out = cloneObj(rawList || []);
      const usedCount = {};
      for (const pl of out) {
        if (!pl.itemId) continue;
        const owned = this.data.ownedItems[pl.itemId];
        const used = usedCount[pl.itemId] || 0;
        if (owned && used < owned.count) usedCount[pl.itemId] = used + 1;
        else pl.itemId = null;
      }
      const minBottom = Pinball.PLACEMENT_KINDS.bottom.min;
      let filled = out.filter((pl) => pl.kind === "bottom" && pl.itemId).length;
      for (const pl of out) {
        if (filled >= minBottom) break;
        if (pl.kind === "bottom" && !pl.itemId) { pl.itemId = "hole_bottom_basic"; filled++; }
      }
      return out;
    }

    switchBlueprint(bpId) {
      if (!["A", "B", "C"].includes(bpId)) return { ok: false, reason: "無效藍圖" };
      // 先存當前藍圖
      const curBp = this.data.blueprints[this.data.activeBlueprint];
      if (curBp) {
        curBp.placements = cloneObj(this.data.placements);
        curBp.pegs = cloneObj(this.data.pegs);
        curBp.pegPresetId = this.data.pegPresetId;
      }
      this.data.activeBlueprint = bpId;
      this.clearUndo();
      const target = this.data.blueprints[bpId];
      this.data.placements = this._sanitizePlacements(target.placements);
      this.data.pegs = cloneObj(target.pegs || clonePegs(target.pegPresetId));
      this.data.pegPresetId = this.data.unlockedPegPresets.includes(target.pegPresetId) ? target.pegPresetId : "classic_diamond";
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.BLUEPRINT_CHANGED, { blueprintId: bpId });
      this._notify(true);
      return { ok: true, blueprintId: bpId, name: target.name };
    }

    copyBlueprintTo(targetId) {
      if (!["A", "B", "C"].includes(targetId)) return { ok: false, reason: "無效目標藍圖" };
      const dst = this.data.blueprints[targetId];
      if (!dst) return { ok: false, reason: "找不到目標藍圖" };
      dst.placements = cloneObj(this.data.placements);
      dst.pegs = cloneObj(this.data.pegs);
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
      return this.data.placements.filter((pl) => pl.itemId === itemId).length;
    }

    getAvailableCount(itemId) {
      const owned = this.data.ownedItems[itemId];
      if (!owned) return 0;
      return Math.max(0, owned.count - this.getEquippedCount(itemId));
    }

    getPlacement(id) {
      return this.data.placements.find((pl) => pl.id === id) || null;
    }

    /** 給編輯介面用的擺放資訊（取代舊版固定插槽表） */
    getPlacementInfo(id) {
      const pl = this.getPlacement(id);
      if (!pl) return null;
      const kind = Pinball.PLACEMENT_KINDS[pl.kind];
      const sameKind = this.data.placements.filter((x) => x.kind === pl.kind);
      const def = pl.itemId ? Pinball.ITEM_CATALOG[pl.itemId] : null;
      const filledBottom = this.data.placements.filter((x) => x.kind === "bottom" && x.itemId).length;
      return {
        slotId: pl.id,
        kind: pl.kind,
        label: `${kind.label} ${sameKind.indexOf(pl) + 1}`,
        accept: kind.accept,
        rotatable: pl.kind === "gadget",
        required: pl.kind === "bottom" && Boolean(pl.itemId) && filledBottom <= kind.min,
        itemId: pl.itemId,
        def,
        x: pl.x,
        y: pl.y,
        angle: pl.angle,
      };
    }

    getSlotAngle(id) {
      const pl = this.getPlacement(id);
      return pl ? pl.angle || 0 : 0;
    }

    rotateSlot(id) {
      const pl = this.getPlacement(id);
      const def = pl && pl.itemId ? Pinball.ITEM_CATALOG[pl.itemId] : null;
      if (!pl || pl.kind !== "gadget" || !def || !def.rotatable) return { ok: false, reason: "此機關不支援旋轉" };
      const steps = Pinball.ANGLE_STEPS || [-0.52, 0, 0.52];
      let bestIdx = 0;
      let minDiff = Infinity;
      steps.forEach((a, i) => {
        const d = Math.abs(a - (pl.angle || 0));
        if (d < minDiff) { minDiff = d; bestIdx = i; }
      });
      pl.angle = steps[(bestIdx + 1) % steps.length];
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.SLOT_ROTATED, { slotId: id, angle: pl.angle });
      this._notify(true);
      return { ok: true, angle: pl.angle, deg: Math.round((pl.angle * 180) / Math.PI) };
    }

    canEquip(id, itemId) {
      const info = this.getPlacementInfo(id);
      if (!info) return { ok: false, reason: "無效的位置" };
      if (itemId === null) {
        if (info.required) return { ok: false, reason: `結算洞至少要保留 ${Pinball.PLACEMENT_KINDS.bottom.min} 個` };
        return { ok: true };
      }
      const def = Pinball.ITEM_CATALOG[itemId];
      if (!def) return { ok: false, reason: "無效零件" };
      if (!def.tags.some((t) => info.accept.includes(t))) return { ok: false, reason: "類型不符此位置" };
      if (info.itemId === itemId) return { ok: true };
      if (this.getAvailableCount(itemId) <= 0) return { ok: false, reason: "庫存不足，請先購買或卸下其他位置" };
      const pl = this.getPlacement(id);
      const fit = Pinball.Layout.checkAt(this._layout(), { type: "placement", id }, pl.x, pl.y, itemId, { ignorePegs: true });
      if (!fit.ok) return { ok: false, reason: `這裡放不下：${fit.reason}` };
      return { ok: true };
    }

    equipSlot(id, itemId) {
      const check = this.canEquip(id, itemId);
      if (!check.ok) return check;
      this._pushUndo();
      const pl = this.getPlacement(id);
      pl.itemId = itemId;
      if (itemId) this._removePegs(Pinball.Layout.pegsUnder(this._layout(), { type: "placement", id }, pl.x, pl.y));
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    // ===== 自由擺放編輯 =====

    _layout() {
      const g = this.data.globalUpgrades;
      const radiusMult = 1 + (g.holeRadius || 0) * Pinball.GLOBAL_UPGRADES.holeRadius.perLv;
      return { placements: this.data.placements, pegs: this.data.pegs, radiusMult };
    }

    _pushUndo() {
      if (!this.undoStack) this.undoStack = [];
      this.undoStack.push(JSON.stringify({ placements: this.data.placements, pegs: this.data.pegs }));
      if (this.undoStack.length > 40) this.undoStack.shift();
    }

    canUndo() {
      return Boolean(this.undoStack && this.undoStack.length);
    }

    undoLayout() {
      if (!this.canUndo()) return { ok: false, reason: "沒有可以復原的步驟" };
      const snap = JSON.parse(this.undoStack.pop());
      this.data.placements = snap.placements;
      this.data.pegs = snap.pegs;
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    clearUndo() {
      this.undoStack = [];
    }

    getLayoutSnapshot() {
      return JSON.parse(JSON.stringify({ placements: this.data.placements, pegs: this.data.pegs }));
    }

    /** 還原成某個快照（例如進入編輯前），可再用復原撤回 */
    restoreLayout(snap) {
      if (!snap || !Array.isArray(snap.placements)) return { ok: false, reason: "沒有可還原的配置" };
      this._pushUndo();
      const c = JSON.parse(JSON.stringify(snap));
      this.data.placements = c.placements;
      this.data.pegs = c.pegs || [];
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    /** 編輯介面用的數量統計 */
    getLayoutCounts() {
      const kinds = Pinball.PLACEMENT_KINDS;
      const out = {};
      for (const k of Object.keys(kinds)) {
        out[k] = { n: this.data.placements.filter((p) => p.kind === k).length, min: kinds[k].min || 0, max: kinds[k].max, label: kinds[k].label };
      }
      out.peg = { n: this.data.pegs.length, min: 0, max: Pinball.MAX_PEGS, label: "釘子" };
      return out;
    }

    validateLayout() {
      return Pinball.Layout.validateLayout(this._layout());
    }

    /**
     * 拖曳中即時檢查（會先吸附格點）；回傳 { ok, reason, x, y, displaced }
     * 洞與機關可以蓋過釘子：被壓到的釘子在放下時自動拔掉（displaced 是那些釘子的索引）
     */
    checkMove(target, x, y) {
      const L = Pinball.Layout;
      const sx = L.snap(x);
      const sy = L.snap(y);
      const layout = this._layout();
      const isPeg = target.type === "peg";
      const res = L.checkAt(layout, target, sx, sy, undefined, { ignorePegs: !isPeg });
      const displaced = !isPeg && res.ok ? L.pegsUnder(layout, target, sx, sy) : [];
      return Object.assign({ x: sx, y: sy, displaced }, res);
    }

    _removePegs(indices) {
      if (!indices || !indices.length) return;
      const drop = new Set(indices);
      this.data.pegs = this.data.pegs.filter((_, i) => !drop.has(i));
    }

    moveEntity(target, x, y) {
      const res = this.checkMove(target, x, y);
      if (!res.ok) return res;
      const obj = target.type === "peg" ? this.data.pegs[target.index] : this.getPlacement(target.id);
      if (!obj) return { ok: false, reason: "找不到這個物件" };
      if (obj.x === res.x && obj.y === res.y) return res;
      this._pushUndo();
      obj.x = res.x;
      obj.y = res.y;
      this._removePegs(res.displaced);
      this.persist();
      this._notify(true);
      return res;
    }

    /** 機關每次轉 15°（dir = 1 順時針、-1 逆時針） */
    turnPlacement(id, dir) {
      const pl = this.getPlacement(id);
      const def = pl && pl.itemId ? Pinball.ITEM_CATALOG[pl.itemId] : null;
      if (!pl || pl.kind !== "gadget" || !def || !def.rotatable) return { ok: false, reason: "此機關不支援旋轉" };
      const L = Pinball.Layout;
      const next = L.snapAngle((pl.angle || 0) + dir * L.ANGLE_STEP);
      if (Math.abs(next - (pl.angle || 0)) < 1e-6) return { ok: false, reason: "已經轉到最大角度" };
      this._pushUndo();
      pl.angle = next;
      this.persist();
      if (this.bus) this.bus.emit(Pinball.EVENTS.SLOT_ROTATED, { slotId: id, angle: pl.angle });
      this._notify(true);
      return { ok: true, angle: pl.angle, deg: Math.round((pl.angle * 180) / Math.PI) };
    }

    /** 新增一個空位（之後再從下方清單裝零件），自動找合法的位置 */
    addPlacement(kind) {
      const k = Pinball.PLACEMENT_KINDS[kind];
      if (!k) return { ok: false, reason: "無效的類型" };
      const n = this.data.placements.filter((p) => p.kind === kind).length;
      if (n >= k.max) return { ok: false, reason: `${k.label}最多 ${k.max} 個` };
      let seq = 1;
      while (this.getPlacement(`p_${kind}_${seq}`)) seq++;
      const id = `p_${kind}_${seq}`;
      const preferY = kind === "bottom" ? 7.0 : kind === "mid" ? -1.5 : 2.0;
      const tmp = { id, kind, itemId: null, x: 0, y: preferY, angle: 0 };
      const layout = this._layout();
      const spot = Pinball.Layout.findFreeSpot(
        Object.assign({}, layout, { placements: layout.placements.concat([tmp]) }),
        { type: "placement", id },
        preferY
      );
      if (!spot) return { ok: false, reason: "盤面已經沒有空間" };
      this._pushUndo();
      tmp.x = spot.x;
      tmp.y = spot.y;
      this.data.placements.push(tmp);
      this.persist();
      this._notify(true);
      return { ok: true, id };
    }

    /** 收回整個位置（零件回到庫存） */
    removePlacement(id) {
      const pl = this.getPlacement(id);
      if (!pl) return { ok: false, reason: "找不到這個位置" };
      const k = Pinball.PLACEMENT_KINDS[pl.kind];
      if (pl.itemId && k.min) {
        const filled = this.data.placements.filter((p) => p.kind === pl.kind && p.itemId).length;
        if (filled <= k.min) return { ok: false, reason: `${k.label}至少要保留 ${k.min} 個` };
      }
      this._pushUndo();
      this.data.placements = this.data.placements.filter((p) => p.id !== id);
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    addPeg(x, y) {
      if (this.data.pegs.length >= Pinball.MAX_PEGS) return { ok: false, reason: `釘子最多 ${Pinball.MAX_PEGS} 根` };
      const L = Pinball.Layout;
      const index = this.data.pegs.length;
      const peg = { x: L.snap(x), y: L.snap(y), r: L.PEG_R };
      const layout = this._layout();
      const res = L.checkAt(Object.assign({}, layout, { pegs: layout.pegs.concat([peg]) }), { type: "peg", index }, peg.x, peg.y);
      if (!res.ok) return res;
      this._pushUndo();
      this.data.pegs.push(peg);
      this.persist();
      this._notify(true);
      return { ok: true, index };
    }

    removePeg(index) {
      if (!this.data.pegs[index]) return { ok: false, reason: "找不到這根釘子" };
      this._pushUndo();
      this.data.pegs.splice(index, 1);
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    /** 回到模板：舊插槽與中層預設位置回原位、釘子換回目前釘陣模板；放不下的自訂位置收回庫存 */
    resetLayout() {
      this._pushUndo();
      const tmpl = Pinball.placementsFromLegacy({}, {});
      const byId = new Map(tmpl.map((t) => [t.id, t]));
      for (const pl of this.data.placements) {
        const t = byId.get(pl.id);
        if (t) { pl.x = t.x; pl.y = t.y; pl.angle = t.angle; }
      }
      this.data.pegs = clonePegs(this.data.pegPresetId);
      // 自訂位置若跟模板衝突就收回（模板本身一定合法）
      for (let pass = 0; pass < 2; pass++) {
        const issues = this.validateLayout().issues.filter((i) => i.type === "placement" && !byId.has(i.id));
        if (!issues.length) break;
        const bad = new Set(issues.map((i) => i.id));
        this.data.placements = this.data.placements.filter((p) => !bad.has(p.id));
      }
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
      // 套用模板會把目前的釘子換成模板配置（第二期起可再逐根調整）
      this._pushUndo();
      this.data.pegPresetId = presetId;
      this.data.pegs = clonePegs(presetId);
      this.persist();
      this._notify(true);
      return { ok: true };
    }

    /** layout 可傳 { placements, pegs } 用另一份配置建盤面（試跑用），不會改到存檔 */
    buildRuntimeBoard(layout) {
      if (layout && layout.placements) {
        const keep = { placements: this.data.placements, pegs: this.data.pegs };
        this.data.placements = layout.placements;
        this.data.pegs = layout.pegs || keep.pegs;
        try {
          return this._buildRuntimeBoard();
        } finally {
          this.data.placements = keep.placements;
          this.data.pegs = keep.pegs;
        }
      }
      return this._buildRuntimeBoard();
    }

    _buildRuntimeBoard() {
      const g = this.data.globalUpgrades;
      const radiusMult = 1 + (g.holeRadius || 0) * Pinball.GLOBAL_UPGRADES.holeRadius.perLv;
      const magnetMult = 1 + (g.magnetForce || 0) * Pinball.GLOBAL_UPGRADES.magnetForce.perLv;
      const growthStep = 40 + (g.holeGrowth || 0) * Pinball.GLOBAL_UPGRADES.holeGrowth.perLv;
      // 存檔沿用舊升級 id：goalieAssist → 🔗 連續落洞、feverDuration → 🌊 破盾大潮時長
      const comboStep = 0.05 + (g.goalieAssist || 0) * Pinball.GLOBAL_UPGRADES.goalieAssist.perLv;
      const tideDuration = 7 + (g.feverDuration || 0) * Pinball.GLOBAL_UPGRADES.feverDuration.perLv;

      const holes = [];
      const gadgets = [];

      for (const pl of this.data.placements) {
        const itemId = pl.itemId;
        if (!itemId) continue;
        const def = Pinball.ITEM_CATALOG[itemId];
        if (!def) continue;
        const kind = Pinball.PLACEMENT_KINDS[pl.kind];
        const label = this.getPlacementInfo(pl.id).label;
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
            slotId: pl.id,
            group: kind.group,
            label,
            category: def.category,
            collider: def.collider || "hole",
            itemId: def.id,
            name: def.name,
            shortTag: def.shortTag || "",
            lv, hasLv5, hasLv10,
            x: pl.x, y: pl.y,
            maxHeight: kind.maxHeight,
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
            slotId: pl.id,
            group: kind.group,
            label,
            category: def.category,
            collider: def.collider || "sensor",
            rotatable: Boolean(def.rotatable),
            itemId: def.id,
            name: def.name,
            lv, hasLv5, hasLv10,
            x: pl.x, y: pl.y,
            angle: def.rotatable ? pl.angle || 0 : 0,
            maxHeight: kind.maxHeight,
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
        pegs: this.data.pegs.map((p, idx) => ({ id: `peg_${idx}`, x: p.x, y: p.y, r: p.r, type: "brass" })),
        placements: this.data.placements.map((pl) => ({ id: pl.id, kind: pl.kind, itemId: pl.itemId, x: pl.x, y: pl.y })),
        holes,
        gadgets,
        synergies,
        rules: { growthStep, comboStep, tideDuration, skipMult: 1 + (g.magnetForce || 0) * 0.03 },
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
