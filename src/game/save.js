// src/game/save.js
// GameEngine 方法群組：存檔讀寫與 v1→v3 遷移、天賦、魔法徽章、主題、寵物與金幣
// 由 engine.js 掛到 GameEngine.prototype（方法內的 this 即遊戲引擎本體）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const { SAVE_KEY_V3, SAVE_KEY_V2, SAVE_KEY_V1 } = BubbleGame.GameConst;

  BubbleGame.EngineParts = BubbleGame.EngineParts || {};
  BubbleGame.EngineParts.save = {
    // --- Save & Migration (v3 with v2/v1 auto-migration) ---
    defaultTalents() {
      const t = {};
      BubbleGame.TALENT_DEFS.forEach((d) => (t[d.id] = 0));
      return t;
    },

    loadSave() {
      try {
        const raw3 = localStorage.getItem(SAVE_KEY_V3);
        if (raw3) {
          const p = JSON.parse(raw3);
          return {
            coins: p.coins ?? 120,
            unlockedStage: p.unlockedStage || 1,
            stageStars: p.stageStars || {},
            theme: p.theme || "light",
            petId: p.petId || "cat",
            sfxEnabled: p.sfxEnabled !== false,
            bgmEnabled: Boolean(p.bgmEnabled),
            talents: Object.assign(this.defaultTalents(), p.talents || {}),
            unlockedBadges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges : ["mb_fever_bombs", "mb_avalanche_fever"],
            equippedBadges: Array.isArray(p.equippedBadges) ? p.equippedBadges : ["mb_fever_bombs"],
          };
        }
        // Migrate from v2
        const raw2 = localStorage.getItem(SAVE_KEY_V2);
        if (raw2) {
          const p = JSON.parse(raw2);
          return Object.assign({
            coins: (p.coins ?? 60) + 60,
            unlockedStage: p.unlockedStage || 1,
            stageStars: p.stageStars || {},
            theme: p.theme || "light",
            petId: p.petId || "cat",
            sfxEnabled: p.sfxEnabled !== false,
            bgmEnabled: Boolean(p.bgmEnabled),
            talents: Object.assign(this.defaultTalents(), p.talents || {}),
            unlockedBadges: Array.isArray(p.unlockedBadges) ? p.unlockedBadges : ["mb_fever_bombs", "mb_avalanche_fever"],
            equippedBadges: Array.isArray(p.equippedBadges) ? p.equippedBadges : ["mb_fever_bombs"],
          });
        }
        // Migrate from v1
        const raw1 = localStorage.getItem(SAVE_KEY_V1);
        if (raw1) {
          const p1 = JSON.parse(raw1);
          const talents = this.defaultTalents();
          if (p1.upgrades) {
            talents.bomb_1 = p1.upgrades.bomb || 0;
            talents.laser_2 = p1.upgrades.laser || 0;
            talents.avalanche_3 = p1.upgrades.avalanche || 0;
            talents.fever_2 = p1.upgrades.fever || 0;
          }
          return Object.assign({
            coins: (p1.coins || 0) + 100,
            unlockedStage: Math.min(10, p1.stageNum || 1),
            stageStars: {},
            theme: p1.theme || "light",
            petId: p1.petId || "cat",
            sfxEnabled: true,
            bgmEnabled: false,
            talents,
            unlockedBadges: ["mb_fever_bombs", "mb_avalanche_fever"],
            equippedBadges: ["mb_fever_bombs"],
          });
        }
      } catch (e) {}
      return Object.assign({
        coins: 120,
        unlockedStage: 1,
        stageStars: {},
        theme: "light",
        petId: "cat",
        sfxEnabled: true,
        bgmEnabled: false,
        talents: this.defaultTalents(),
        unlockedBadges: ["mb_fever_bombs", "mb_avalanche_fever"],
        equippedBadges: ["mb_fever_bombs"],
      });
    },

    persist() {
      try {
        this._persistDirty = false;
        this._persistTimer = 0;
        this.save.theme = this.theme;
        this.save.petId = this.petId;
        this.save.sfxEnabled = this.sound.sfxEnabled;
        this.save.bgmEnabled = this.sound.bgmEnabled;
        localStorage.setItem(SAVE_KEY_V3, JSON.stringify(this.save));
      } catch (e) {}
    },

    tLv(id) {
      return this.save.talents[id] || 0;
    },

    hasBadge(id) {
      return this.save.equippedBadges.includes(id);
    },

    getTotalStars() {
      return Object.values(this.save.stageStars).reduce((a, b) => a + b, 0);
    },

    getTalentCost(def) {
      const lv = this.tLv(def.id);
      return Math.round(def.baseCost * Math.pow(def.costScale, lv));
    },

    buyTalent(id) {
      const def = BubbleGame.TALENT_DEFS.find((u) => u.id === id);
      if (!def) return false;
      const lv = this.tLv(id);
      if (lv >= def.maxLv) return false;
      const cost = this.getTalentCost(def);
      if (this.save.coins < cost) return false;
      this.save.coins -= cost;
      this.save.talents[id] = lv + 1;
      if (this.pinball) this.syncPinballConfig();
      this.sound.playUpgrade();
      this.persist();
      this.syncHUD();
      return true;
    },

    unlockOrToggleBadge(id) {
      const def = BubbleGame.BADGE_DEFS.find((b) => b.id === id);
      if (!def) return false;
      if (!this.save.unlockedBadges.includes(id)) {
        if (this.save.coins < def.unlockCost) return false;
        this.save.coins -= def.unlockCost;
        this.save.unlockedBadges.push(id);
        if (this.save.equippedBadges.length < 3) {
          this.save.equippedBadges.push(id);
        }
        this.sound.playUpgrade();
        this.persist();
        this.syncHUD();
        return true;
      }
      const idx = this.save.equippedBadges.indexOf(id);
      if (idx >= 0) {
        this.save.equippedBadges.splice(idx, 1);
      } else {
        if (this.save.equippedBadges.length >= 3) {
          this.save.equippedBadges.shift();
        }
        this.save.equippedBadges.push(id);
      }
      this.sound.playSwap();
      this.persist();
      return true;
    },

    // --- Theme & Pet ---
    setTheme(theme) {
      this.theme = theme;
      this.applyThemeUI();
      this.persist();
    },

    toggleTheme() {
      this.setTheme(this.theme === "light" ? "dark" : "light");
    },

    applyThemeUI() {
      document.body.classList.toggle("theme-dark", this.theme === "dark");
      if (this.pinball) this.pinball.setTheme(this.theme);
      if (this.ui && this.ui.onThemeChange) this.ui.onThemeChange(this.theme);
    },

    setPet(petId) {
      if (BubbleGame.PET_IDS.includes(petId)) {
        this.petId = petId;
        this.setPetPose("04_combo", 0.7);
        if (this.pinball) this.syncPinballConfig();
        this.persist();
        this.syncHUD(true);
      }
    },

    addCoins(amount) {
      if (!amount) return;
      this.stageCoins += amount;
      this.save.coins += amount;
      this.schedulePersist();
    },

    schedulePersist() {
      this._persistDirty = true;
    },

    flushPersist() {
      if (!this._persistDirty) return;
      this._persistDirty = false;
      this._persistTimer = 0;
      this.persist();
    },
  };
})(window);
