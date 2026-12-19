// 泡泡連環爆 × 狂熱升級 - Phase 2 深度核心引擎
// 包含：10 關小島進度、4 種關卡模式、果凍史萊姆王 Boss 戰、12 格天賦樹、3 格魔法徽章、4 隻寵物主動技能
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const W = 600;
  const H = 800;
  const BOARD_LEFT = 36;
  const BOARD_RIGHT = 564;
  const BOARD_W = BOARD_RIGHT - BOARD_LEFT;
  const R = 29;
  const DIAM = R * 2;
  const COLLISION_DIST = DIAM * 0.87;
  const ROW_H = R * Math.sqrt(3);
  const GRID_X0 = BOARD_LEFT + (BOARD_W - 9 * DIAM) / 2 + R;
  const MAX_ROWS = 11;

  const LAUNCHER_X = 300;
  const LAUNCHER_Y = 690;
  const PET_HOME_X = 116;
  const PET_HOME_Y = 758;
  const NEXT_SLOT_X = 442;
  const NEXT_SLOT_Y = 690;
  const FEVER_BAR_X = 524;
  const FEVER_BAR_Y = 690;

  const COLORS = ["red", "yellow", "blue"];
  const COLOR_HEX = {
    red: "#ef4444",
    yellow: "#f59e0b",
    blue: "#3b82f6",
    bomb: "#fbbf24",
    rainbow: "#f472b6",
    dye: "#a855f7",
  };

  const SAVE_KEY_V3 = "bubble_incremental_save_v3";
  const SAVE_KEY_V2 = "bubble_incremental_save_v2";
  const SAVE_KEY_V1 = "bubble_incremental_phase1_save_v1";

  class GameEngine {
    constructor(canvas, assets, sound, uiCallbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.assets = assets;
      this.sound = sound;
      this.ui = uiCallbacks;

      this.viewW = W;
      this.viewH = H;
      this.scale = 1;
      this.offsetX = 0;
      this.offsetY = 0;
      this.layout = null;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this._persistDirty = false;
      this._persistTimer = 0;
      this._lastHudAt = 0;
      this._lastHudShots = -1;
      this._lastHudState = "";
      this._lastHudSettling = false;

      // 雙機台狀態
      this.tubeQueue = [];
      this.tubeParticles = [];
      this.returnParticles = [];
      this.bossCannons = [];
      this.bossCannonCharge = 0;
      this._tubeEmitCd = 0;
      this.settling = false;
      this.settlingTimer = 0;
      this.settlingFast = false;

      this.save = this.loadSave();
      this.theme = this.save.theme || "light";
      this.petId = this.save.petId || "cat";
      this.sound.sfxEnabled = this.save.sfxEnabled !== false;
      this.sound.bgmEnabled = Boolean(this.save.bgmEnabled);
      this.pinballEditMode = false;

      // 3D 落洞彈珠台（四層解耦模組，掛載於 #pinball-3d-stage）
      this.pinballStageEl = document.getElementById("pinball-3d-stage");
      this.pinball = (BubbleGame.Pinball && BubbleGame.Pinball.PinballModule)
        ? new BubbleGame.Pinball.PinballModule({
            container: this.pinballStageEl,
            THREE: global.THREE || null,
            walletAdapter: {
              getCoins: () => this.save.coins,
              add: (n) => this.addCoins(n),
              spend: (n) => {
                this.save.coins = Math.max(0, this.save.coins - n);
                this.persist();
                this.syncHUD(true);
              },
            },
            onSlotClick: (slotId) => {
              if (this.ui && this.ui.onPinballSlotClick) this.ui.onPinballSlotClick(slotId);
            },
          })
        : null;

      if (this.pinball) {
        const EV = BubbleGame.Pinball.EVENTS;
        this.pinball.on(EV.HOLE_SCORED, ({ hole, gainedScore, gainedCoins, feverGain, isGold }) => {
          if (this.state !== "playing") return;
          this.score += gainedScore;
          if (isGold) this.hitstop = Math.max(this.hitstop, 0.032);
          if (this.boss && this.boss.hp > 0) this.addBossCannonCharge(gainedScore);
          if (gainedCoins > 0) this.addCoins(gainedCoins);
          if (feverGain > 0) {
            const rate = 1 + this.tLv("fever_1") * 0.18;
            this.addFever(feverGain * rate);
          }
          if (this.sound) this.sound.playBucket(isGold ? "gold" : hole.effect, isGold ? 5 : 2);
          this.syncHUD();
        });
        this.pinball.on(EV.BINGO_COMPLETED, ({ coins }) => {
          if (this.state !== "playing") return;
          if (coins > 0) this.addCoins(coins);
          if (this.sound) this.sound.playJackpot();
          this.triggerShake(8, 0.25);
          this.spawnPopText("🎉 BINGO 連線大獎!", W / 2, 260, "#fde047", 26);
          this.syncHUD(true);
        });
        this.pinball.on(EV.BALL_PEG_HIT, ({ ball }) => {
          if (this.sound) this.sound.playBumper(ball.scoreMult || 1);
        });
        this.pinball.on(EV.GADGET_TRIGGERED, ({ ball, gadget, coinOut }) => {
          if (coinOut > 0) this.addCoins(coinOut);
          if (!this.sound) return;
          if (gadget.effect === "multiply") this.sound.playMultGate(ball.scoreMult || 2);
          else if (gadget.effect === "coin_spin") this.sound.playCoin(1);
          else if (gadget.effect === "vortex_center") this.sound.playWarp();
          else this.sound.playLightning();
        });
        this.pinball.on(EV.GOALIE_SAVED, () => {
          if (this.sound) this.sound.playKeeperBounce();
        });
        this.pinball.on(EV.RETURN_EFFECT, ({ kind }) => {
          this.returnParticles.push({ kind, t: 0 });
        });
        this.pinball.on(EV.JACKPOT, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playJackpot();
          this.addCoins(16);
          this.shatterAllIceOneLayer();
          this.grantSpecialBubble("rainbow");
          this.spawnPopText("⭐ JACKPOT! 送彩虹球!", LAUNCHER_X, LAUNCHER_Y - 90, "#fde047", 24);
          this.syncHUD(true);
        });
        this.pinball.on(EV.CAPACITOR_BURST, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playJackpot();
          this.triggerShake(9, 0.28);
          this.spawnPopText("🔋 電容滿能爆發!", W / 2, 290, "#22d3ee", 24);
        });
        this.pinball.on(EV.PORTAL_TELEPORTED, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playWarp();
        });
        this.pinball.on(EV.CANNON_FIRED, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playCannon();
          this.triggerShake(5, 0.14);
        });
        this.pinball.on(EV.SYNERGY_TRIGGERED, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playMultGate(4);
        });
        this.pinball.on(EV.SYNERGY_BINGO_RESONANCE, () => {
          if (this.state !== "playing") return;
          this.triggerResonanceWave();
        });
      }

      this.resizeCanvas();
      window.addEventListener("resize", () => this.resizeCanvas());
      window.addEventListener("orientationchange", () => setTimeout(() => this.resizeCanvas(), 120));
      document.addEventListener("fullscreenchange", () => setTimeout(() => this.resizeCanvas(), 60));
      document.addEventListener("webkitfullscreenchange", () => setTimeout(() => this.resizeCanvas(), 60));
      window.addEventListener("pagehide", () => this.flushPersist());
      if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", () => this.resizeCanvas());
      }

      // Stage runtime
      this.stageCfg = BubbleGame.STAGES[0];
      this.gridTop = 92;
      this.dangerRow = 9;
      this.grid = [];
      this.score = 0;
      this.shotsLeft = 26;
      this.timeLeft = 60;
      this.combo = 0;
      this.maxCombo = 0;
      this.stageCoins = 0;
      this.rescueTotal = 0;
      this.rescueSaved = 0;
      this.state = "title"; // title | map | playing | victory | gameover
      this.paused = false;
      this._lastHudKey = "";

      // Boss runtime
      this.boss = null;
      this.homingStars = [];

      // Shooter & Queue
      this.aimAngle = -Math.PI / 2;
      this.isPointerDown = false;
      this.aimCanceled = false;
      this.currentBubble = "red";
      this.queue = ["yellow", "blue", "red"];
      this.flying = null;
      this.barrelRecoil = 0;

      // Fever & Pet Skill
      this.fever = 0;
      this.feverActive = false;
      this.feverTimer = 0;
      this.feverDuration = 7;
      this.feverBlend = 0;
      this.petSkillCharge = 0; // 0..100

      // Pet animation
      this.pet = {
        x: PET_HOME_X,
        y: PET_HOME_Y,
        pose: "01_idle",
        poseTimer: 0,
        facing: 1,
      };

      // Effects
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.hitstop = 0;
      this.wallFlashL = 0;
      this.wallFlashR = 0;
      this.wallHitYL = 0;
      this.wallHitYR = 0;
      this.fallingBubbles = [];
      this.beachCoins = [];
      this.vfxList = [];
      this.popTexts = [];
      this.time = 0;
      this.lastTs = 0;

      this.bindInputs();
      this.setupStage(this.save.unlockedStage || 1, true);
      this.applyThemeUI();
      this.syncPinballStageVisibility();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }


    resizeCanvas() {
      const parent = this.canvas.parentElement;
      const cw = Math.max(320, parent ? parent.clientWidth : window.innerWidth);
      const ch = Math.max(400, parent ? parent.clientHeight : window.innerHeight);
      this.viewW = cw;
      this.viewH = ch;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(cw * this.dpr);
      this.canvas.height = Math.round(ch * this.dpr);
      if (BubbleGame.Layout) {
        this.layout = BubbleGame.Layout.computeLayout(cw, ch);
        this.scale = this.layout.left.scale;
        this.offsetX = this.layout.left.x;
        this.offsetY = this.layout.left.y;
        if (this.pinballStageEl) {
          const rr = this.layout.right;
          this.pinballStageEl.style.left = `${Math.round(rr.x)}px`;
          this.pinballStageEl.style.top = `${Math.round(rr.y)}px`;
          this.pinballStageEl.style.width = `${Math.round(rr.w)}px`;
          this.pinballStageEl.style.height = `${Math.round(rr.h)}px`;
        }
        if (this.pinball) this.pinball.resize();
      } else {
        this.scale = Math.min(cw / W, ch / H);
        this.offsetX = (cw - W * this.scale) / 2;
        this.offsetY = (ch - H * this.scale) / 2;
      }
    }

    drawCoverImage(ctx, img, vw, vh) {
      if (!img || !img.width || !img.height) return;
      const imgRatio = img.width / img.height;
      const viewRatio = vw / vh;
      let dw, dh, dx, dy;
      if (viewRatio > imgRatio) {
        dw = vw;
        dh = vw / imgRatio;
        dx = 0;
        dy = (vh - dh) * 0.72;
      } else {
        dh = vh;
        dw = vh * imgRatio;
        dx = (vw - dw) / 2;
        dy = 0;
      }
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    // --- Save & Migration (v3 with v2/v1 auto-migration) ---
    defaultTalents() {
      const t = {};
      BubbleGame.TALENT_DEFS.forEach((d) => (t[d.id] = 0));
      return t;
    }

    defaultPinballSave() {
      const layout = (BubbleGame.DEFAULT_PINBALL_LAYOUT || []).slice(0, 12);
      while (layout.length < 12) layout.push(null);
      const owned = { bumper: 0, splitter: 0, mult_gate: 0, lightning: 0, coin_wheel: 0, whirlpool: 0 };
      for (const id of layout) if (id && owned[id] != null) owned[id]++;
      return {
        pinballLayout: layout,
        gadgetOwned: owned,
        gadgetLevels: Object.assign({}, BubbleGame.DEFAULT_GADGET_LEVELS),
        buckets: (BubbleGame.DEFAULT_BUCKETS || ["x1", "x2", "x5", "x2", "fever"]).slice(0, 5),
        unlockedBuckets: ["x1", "fever"],
        keeperLv: 1,
      };
    }

    loadSave() {
      const pbDef = this.defaultPinballSave();
      try {
        const raw3 = localStorage.getItem(SAVE_KEY_V3);
        if (raw3) {
          const p = JSON.parse(raw3);
          const layout = Array.isArray(p.pinballLayout) && p.pinballLayout.length === 12 ? p.pinballLayout.slice() : pbDef.pinballLayout;
          const owned = Object.assign({}, pbDef.gadgetOwned, p.gadgetOwned || {});
          // 確保已擺放數量不超過擁有數量
          for (const id of layout) {
            if (!id) continue;
            const placed = layout.filter((x) => x === id).length;
            if ((owned[id] || 0) < placed) owned[id] = placed;
          }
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
            pinballLayout: layout,
            gadgetOwned: owned,
            gadgetLevels: Object.assign({}, pbDef.gadgetLevels, p.gadgetLevels || {}),
            buckets: Array.isArray(p.buckets) && p.buckets.length === 5 ? p.buckets.slice() : pbDef.buckets,
            unlockedBuckets: Array.isArray(p.unlockedBuckets) ? Array.from(new Set(["x1", "fever", ...p.unlockedBuckets])) : pbDef.unlockedBuckets,
            keeperLv: Math.max(1, Math.min(5, p.keeperLv || 1)),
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
          }, pbDef);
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
          }, pbDef);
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
      }, pbDef);
    }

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
    }

    tLv(id) {
      return this.save.talents[id] || 0;
    }

    hasBadge(id) {
      return this.save.equippedBadges.includes(id);
    }

    getTotalStars() {
      return Object.values(this.save.stageStars).reduce((a, b) => a + b, 0);
    }

    getTalentCost(def) {
      const lv = this.tLv(def.id);
      return Math.round(def.baseCost * Math.pow(def.costScale, lv));
    }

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
    }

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
    }

    // --- Theme & Pet ---
    setTheme(theme) {
      this.theme = theme;
      this.applyThemeUI();
      this.persist();
    }

    toggleTheme() {
      this.setTheme(this.theme === "light" ? "dark" : "light");
    }

    applyThemeUI() {
      document.body.classList.toggle("theme-dark", this.theme === "dark");
      if (this.pinball) this.pinball.setTheme(this.theme);
      if (this.ui && this.ui.onThemeChange) this.ui.onThemeChange(this.theme);
    }

    setPet(petId) {
      if (BubbleGame.PET_IDS.includes(petId)) {
        this.petId = petId;
        this.setPetPose("04_combo", 0.7);
        if (this.pinball) this.syncPinballConfig();
        this.persist();
        this.syncHUD(true);
      }
    }

    // --- Dual-Cabinet Transfer & Feedback ---
    queueMarbles(type, count = 1, opts = {}) {
      const n = Math.max(0, Math.min(40, Math.floor(count)));
      if (n <= 0) return;
      for (let i = 0; i < n; i++) {
        this.tubeQueue.push({ type, opts: Object.assign({}, opts) });
      }
      this.sound && this.sound.playTubeSuck();
    }

    applyReturnEffect(kind) {
      if (this.state !== "playing") return;
      if (kind === "ammo") {
        if (this.stageCfg.mode === "timed") {
          this.timeLeft += 2;
          this.spawnPopText("🫧 +2 秒!", LAUNCHER_X, LAUNCHER_Y - 82, "#34d399", 22);
        } else {
          this.shotsLeft += 1;
          this.settling = false;
          this.settlingTimer = 0;
          this.settlingFast = false;
          if (this.pinball) this.pinball.setRushMode(false, false);
          this.spawnPopText("🫧 回充 +1 球!", LAUNCHER_X, LAUNCHER_Y - 82, "#34d399", 22);
        }
        this.syncHUD(true);
      } else if (kind === "bomb_feed") {
        const normals = [];
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (this.grid[r][c] && COLORS.includes(this.grid[r][c].type)) normals.push([r, c]);
          }
        }
        if (normals.length > 0) {
          const [br, bc] = normals[Math.floor(Math.random() * normals.length)];
          this.grid[br][bc] = { type: "bomb", hp: 1, offsetX: 0, offsetY: 0, scale: 1.35 };
          const ctr = this.cellCenter(br, bc);
          this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 100, 0.35);
          this.spawnPopText("💣 送達!", ctr.x, ctr.y - 16, "#fb923c", 20);
        }
      }
    }

    triggerResonanceWave() {
      if (this.state !== "playing") return;
      // 橫掃左盤面最底排最多 2 顆非岩石泡泡
      const lowest = [];
      for (let r = MAX_ROWS - 1; r >= 0 && lowest.length < 2; r--) {
        for (let c = 0; c < this.rowCols(r) && lowest.length < 2; c++) {
          const cell = this.grid[r][c];
          if (cell && cell.type !== "stone") lowest.push([r, c]);
        }
      }
      if (lowest.length === 0) return;
      const set = new Set(lowest.map(([r, c]) => `${r},${c}`));
      this.spawnPopText("⚡ 雙機台共振!", W / 2, 320, "#38bdf8", 24);
      const stars = this.clearPoppedSet(set, false);
      if (stars > 0) this.queueMarbles("starfish", stars);
      this.queueMarbles("basic", Math.max(1, lowest.length - stars));
      this.dropDisconnected();
    }

    shatterAllIceOneLayer() {
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell || cell.type !== "ice") continue;
          const ctr = this.cellCenter(r, c);
          this.spawnVFX("vfx_ice_shatter", ctr.x, ctr.y, 90, 0.35);
          if (cell.hp > 1) cell.hp--;
          else this.grid[r][c] = { type: COLORS[Math.floor(Math.random() * 3)], hp: 1, offsetX: 0, offsetY: 0, scale: 1.2 };
        }
      }
    }

    // --- Pinball Board-Building API ---
    syncPinballConfig() {
      if (!this.pinball) return;
      this.pinball.setActivePet(this.petId);
      this.pinball.setTheme(this.theme);
    }

    syncPinballStageVisibility() {
      if (!this.pinballStageEl) return;
      const visible = this.state !== "title" && this.state !== "map";
      this.pinballStageEl.classList.toggle("hidden", !visible);
      if (visible && this.pinball) {
        setTimeout(() => this.pinball.resize(), 30);
      }
    }

    setPinballEditMode(active) {
      this.pinballEditMode = Boolean(active);
      if (this.pinballEditMode) {
        this.isPointerDown = false;
        this.aimCanceled = false;
      }
      if (this.pinball) {
        this.pinball.setMode(this.pinballEditMode ? "edit" : (this.paused ? "paused" : "play"));
      }
      if (this.pinballStageEl) {
        this.pinballStageEl.classList.toggle("editing", this.pinballEditMode);
      }
    }

    getGadgetOwned(id) {
      return (this.save.gadgetOwned && this.save.gadgetOwned[id]) || 0;
    }

    getGadgetPlacedCount(id) {
      return (this.save.pinballLayout || []).filter((x) => x === id).length;
    }

    getGadgetBuyCost(id) {
      const def = BubbleGame.GADGET_DEFS.find((d) => d.id === id);
      if (!def) return 9999;
      const owned = this.getGadgetOwned(id);
      return Math.round(def.buyCost * Math.pow(1.42, owned));
    }

    getGadgetUpgradeCost(id) {
      const def = BubbleGame.GADGET_DEFS.find((d) => d.id === id);
      if (!def) return 9999;
      const lv = (this.save.gadgetLevels && this.save.gadgetLevels[id]) || 1;
      return Math.round(def.upgradeBase * Math.pow(def.upgradeScale, lv - 1));
    }

    buyGadget(id) {
      const def = BubbleGame.GADGET_DEFS.find((d) => d.id === id);
      if (!def) return false;
      const totalPlaced = this.save.pinballLayout.filter(Boolean).length;
      if (this.getGadgetOwned(id) >= 6) return false;
      const cost = this.getGadgetBuyCost(id);
      if (this.save.coins < cost) return false;
      this.save.coins -= cost;
      this.save.gadgetOwned[id] = this.getGadgetOwned(id) + 1;
      // 若有空插槽，自動放進第一個空槽
      if (totalPlaced < 12) {
        const emptyIdx = this.save.pinballLayout.indexOf(null);
        if (emptyIdx >= 0) this.save.pinballLayout[emptyIdx] = id;
      }
      this.syncPinballConfig();
      this.sound && this.sound.playUpgrade();
      this.persist();
      this.syncHUD(true);
      return true;
    }

    upgradeGadget(id) {
      const def = BubbleGame.GADGET_DEFS.find((d) => d.id === id);
      if (!def) return false;
      const lv = this.save.gadgetLevels[id] || 1;
      if (lv >= def.maxLv) return false;
      const cost = this.getGadgetUpgradeCost(id);
      if (this.save.coins < cost) return false;
      this.save.coins -= cost;
      this.save.gadgetLevels[id] = lv + 1;
      this.syncPinballConfig();
      this.sound && this.sound.playUpgrade();
      this.persist();
      this.syncHUD(true);
      return true;
    }

    swapPinballSlots(a, b) {
      if (a === b || a < 0 || b < 0 || a >= 12 || b >= 12) return false;
      const tmp = this.save.pinballLayout[a];
      this.save.pinballLayout[a] = this.save.pinballLayout[b];
      this.save.pinballLayout[b] = tmp;
      this.syncPinballConfig();
      this.sound && this.sound.playSwap();
      this.persist();
      return true;
    }

    assignGadgetToSlot(slotIdx, gadgetId) {
      if (slotIdx < 0 || slotIdx >= 12) return false;
      if (gadgetId === null) {
        this.save.pinballLayout[slotIdx] = null;
      } else {
        const spare = this.getGadgetOwned(gadgetId) - this.getGadgetPlacedCount(gadgetId);
        if (spare <= 0 && this.save.pinballLayout[slotIdx] !== gadgetId) return false;
        this.save.pinballLayout[slotIdx] = gadgetId;
      }
      this.syncPinballConfig();
      this.sound && this.sound.playSwap();
      this.persist();
      return true;
    }

    buyOrEquipBucket(slotIdx, bucketId) {
      if (slotIdx !== 0 && slotIdx !== 4) return false;
      const def = BubbleGame.BUCKET_DEFS.find((b) => b.id === bucketId && b.custom);
      if (!def) return false;
      if (!this.save.unlockedBuckets.includes(bucketId)) {
        if (this.save.coins < def.unlockCost) return false;
        this.save.coins -= def.unlockCost;
        this.save.unlockedBuckets.push(bucketId);
        this.sound && this.sound.playUpgrade();
      } else {
        this.sound && this.sound.playSwap();
      }
      this.save.buckets[slotIdx] = bucketId;
      this.syncPinballConfig();
      this.persist();
      this.syncHUD(true);
      return true;
    }

    getKeeperUpgradeCost() {
      const lv = this.save.keeperLv || 1;
      return Math.round(55 * Math.pow(1.75, lv - 1));
    }

    upgradeKeeper() {
      const lv = this.save.keeperLv || 1;
      if (lv >= 5) return false;
      const cost = this.getKeeperUpgradeCost();
      if (this.save.coins < cost) return false;
      this.save.coins -= cost;
      this.save.keeperLv = lv + 1;
      this.syncPinballConfig();
      this.sound && this.sound.playUpgrade();
      this.persist();
      this.syncHUD(true);
      return true;
    }

    setPetPose(pose, duration = 0.6) {
      this.pet.pose = pose;
      this.pet.poseTimer = duration;
    }

    setPaused(flag) {
      this.paused = Boolean(flag);
      if (this.paused) { this.isPointerDown = false; this.aimCanceled = false; }
      if (this.pinball && !this.pinballEditMode) {
        this.pinball.setMode(this.paused ? "paused" : "play");
      }
    }

    openMap() {
      this.state = "map";
      this.paused = false;
      this.setPinballEditMode(false);
      this.isPointerDown = false;
      this.aimCanceled = false;
      this.feverActive = false;
      this.sound.setFever(false);
      this.syncPinballStageVisibility();
      if (this.ui && this.ui.onOpenMap) this.ui.onOpenMap();
    }

    startStage(stageId) {
      this.sound.ensureContext();
      this.paused = false;
      this.setPinballEditMode(false);
      this.isPointerDown = false;
      this.aimCanceled = false;
      this._lastHudKey = "";
      this.setupStage(stageId, true);
      this.state = "playing";
      this.syncPinballStageVisibility();
      this.setPetPose("04_combo", 0.75);
      this.syncHUD(true);
    }

    restartStage() {
      this.startStage(this.stageCfg.id);
    }

    nextStage() {
      const nextId = Math.min(BubbleGame.STAGES.length, this.stageCfg.id + 1);
      this.startStage(nextId);
    }

    // --- Hex Grid Helpers ---
    rowCols(r) {
      return r % 2 === 0 ? 9 : 8;
    }

    cellCenter(r, c) {
      const x = GRID_X0 + (r % 2 === 1 ? R : 0) + c * DIAM;
      const y = this.gridTop + r * ROW_H;
      return { x, y };
    }

    dangerY() {
      return this.gridTop + (this.dangerRow - 0.15) * ROW_H;
    }

    neighbors(r, c) {
      const isOdd = r % 2 === 1;
      const dirs = isOdd
        ? [[0, -1], [0, 1], [-1, 0], [-1, 1], [1, 0], [1, 1]]
        : [[0, -1], [0, 1], [-1, -1], [-1, 0], [1, -1], [1, 0]];
      const res = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < MAX_ROWS && nc >= 0 && nc < this.rowCols(nr)) {
          res.push([nr, nc]);
        }
      }
      return res;
    }

    setupStage(stageId, resetFever = true) {
      const cfg = BubbleGame.STAGES.find((s) => s.id === stageId) || BubbleGame.STAGES[0];
      this.stageCfg = cfg;
      this.gridTop = cfg.mode === "boss" ? 186 : 94;
      this.dangerRow = cfg.mode === "boss" ? 8 : (cfg.rows || 5) >= 7 ? 10 : 9;

      this.grid = Array.from({ length: MAX_ROWS }, (_, r) =>
        Array.from({ length: this.rowCols(r) }, () => null)
      );
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.stageCoins = 0;
      const extraAmmo = this.hasBadge("mb_extra_ammo");
      this.shotsLeft = cfg.mode === "timed" ? 999 : (cfg.shots || 28) + (extraAmmo ? 5 : 0);
      this.timeLeft = (cfg.timeLimit || 60) + (extraAmmo ? 10 : 0);
      this.flying = null;
      this.fallingBubbles = [];
      this.beachCoins = [];
      this.homingStars = [];
      this.tubeQueue = [];
      this.tubeParticles = [];
      this.returnParticles = [];
      this.bossCannons = [];
      this.bossCannonCharge = 0;
      this._tubeEmitCd = 0;
      this.settling = false;
      this.settlingTimer = 0;
      this.settlingFast = false;
      this.vfxList = [];
      this.popTexts = [];
      this.wallFlashL = 0;
      this.wallFlashR = 0;
      this.rescueTotal = 0;
      this.rescueSaved = 0;
      this.petSkillCharge = 15;

      if (resetFever) {
        this.fever = 0;
        this.feverActive = false;
        this.feverTimer = 0;
        this.sound.setFever(false);
      }

      // Boss setup
      if (cfg.mode === "boss") {
        this.boss = {
          x: W / 2,
          y: 146,
          hp: cfg.bossHp || 2000,
          maxHp: cfg.bossHp || 2000,
          shield: cfg.bossShield || 500,
          maxShield: cfg.bossShield || 500,
          state: "idle", // idle | hit | charge | cry
          stateTimer: 0,
          vulnerableTimer: 0,
          shotsUntilMischief: 4,
        };
      } else {
        this.boss = null;
      }

      if (this.pinball) {
        this.syncPinballConfig();
        this.pinball.resetRun();
      }

      // Fill rows with progressive per-stage cluster density
      const rows = cfg.rows || 5;
      const mix = cfg.colorMix ?? 0.55;
      for (let r = 0; r < rows; r++) {
        const cols = this.rowCols(r);
        let streakColor = COLORS[(r + cfg.id) % 3];
        for (let c = 0; c < cols; c++) {
          if (Math.random() < mix) streakColor = COLORS[Math.floor(Math.random() * 3)];
          this.grid[r][c] = { type: streakColor, hp: 1, offsetX: 0, offsetY: 0, scale: 1 };
        }
      }

      // Place specials from stage config
      const sp = cfg.specials || {};
      const placeSpecial = (type, count, minRow, maxRow, hp = 1) => {
        const candidates = [];
        for (let r = minRow; r <= Math.min(rows - 1, maxRow); r++) {
          for (let c = 1; c < this.rowCols(r) - 1; c++) {
            if (this.grid[r][c] && COLORS.includes(this.grid[r][c].type)) {
              candidates.push([r, c]);
            }
          }
        }
        for (let i = 0; i < count && candidates.length > 0; i++) {
          const idx = Math.floor(Math.random() * candidates.length);
          const [rr, cc] = candidates.splice(idx, 1)[0];
          this.grid[rr][cc] = { type, hp, offsetX: 0, offsetY: 0, scale: 1 };
          if (type === "rescue_starfish") this.rescueTotal++;
        }
      };

      if (sp.rescue) placeSpecial("rescue_starfish", sp.rescue, 1, 2);
      if (sp.bomb) placeSpecial("bomb", sp.bomb, 1, rows - 1);
      if (sp.ice) placeSpecial("ice", sp.ice, 2, rows - 1, 2);
      if (sp.stone) placeSpecial("stone", sp.stone, 2, rows - 2);
      if (sp.dye) placeSpecial("dye", sp.dye, 2, rows - 1);

      this.currentBubble = this.pickNextShooterBubble();
      this.queue = [this.pickNextShooterBubble(), this.pickNextShooterBubble(), this.pickNextShooterBubble()];
      this.pet.x = PET_HOME_X;
      this.setPetPose("01_idle", 0);
      this.syncHUD();
    }

    refillTopRows(count = 2) {
      // Shift by 2 rows at a time so even (9-col) / odd (8-col) hex parity is preserved without dropping edge bubbles
      const shift = count >= 2 ? 2 : 1;
      const loops = Math.max(1, Math.ceil(count / shift));
      for (let step = 0; step < loops; step++) {
        for (let r = MAX_ROWS - 1; r >= shift; r--) {
          const cols = this.rowCols(r);
          const prevCols = this.rowCols(r - shift);
          for (let c = 0; c < cols; c++) {
            this.grid[r][c] = c < prevCols ? this.grid[r - shift][c] : null;
          }
        }
        for (let r = 0; r < shift; r++) {
          const cols = this.rowCols(r);
          let col = COLORS[Math.floor(Math.random() * 3)];
          const mix = this.stageCfg?.colorMix ?? 0.55;
          for (let c = 0; c < cols; c++) {
            if (Math.random() < mix) col = COLORS[Math.floor(Math.random() * 3)];
            const isBomb = Math.random() < 0.09;
            this.grid[r][c] = { type: isBomb ? "bomb" : col, hp: 1, offsetX: 0, offsetY: -20, scale: 1 };
          }
        }
      }
    }

    grantSpecialBubble(type) {
      if (this.currentBubble && this.currentBubble !== type) {
        this.queue.unshift(this.currentBubble);
        this.queue.length = 3;
      }
      this.currentBubble = type;
    }

    pickNextShooterBubble() {
      const present = new Set();
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (cell && COLORS.includes(cell.type)) present.add(cell.type);
        }
      }
      const pool = present.size > 0 ? Array.from(present) : COLORS;
      if (Math.random() < 0.05) return "rainbow";
      return pool[Math.floor(Math.random() * pool.length)];
    }

    swapBubble() {
      if (this.state !== "playing" || this.paused || this.flying) return;
      const tmp = this.currentBubble;
      this.currentBubble = this.queue[0];
      this.queue[0] = tmp;
      this.sound.playSwap();
    }

    // --- Pet Active Skill ---
    triggerPetSkill() {
      if (this.state !== "playing" || this.paused || this.petSkillCharge < 100) return;
      this.petSkillCharge = 0;
      this.sound.playPetSkill();
      this.setPetPose("05_fever", 1.1);
      this.triggerShake(9, 0.25);

      const skillInfo = BubbleGame.PET_SKILLS[this.petId];
      this.spawnPopText(skillInfo.skillName + "!", W / 2, 300, "#fde047", 28);
      this.spawnVFX("vfx_rainbow_ring", this.pet.x, this.pet.y - 70, 220, 0.6);

      // Capture original held color before mb_pet_cheer replaces currentBubble with rainbow
      const heldColor = COLORS.includes(this.currentBubble) ? this.currentBubble : COLORS[0];
      if (this.hasBadge("mb_pet_cheer")) {
        this.grantSpecialBubble("rainbow");
      }

      if (this.petId === "cat") {
        // 彩虹肉球斬：從最下方往上切斷支撐排（至少 3 排時砍倒數第 3 排），引發大片雪崩
        let lowestRow = -1;
        for (let r = MAX_ROWS - 1; r >= 0; r--) {
          if (this.grid[r].some((cell) => cell !== null)) {
            lowestRow = r;
            break;
          }
        }
        const targetRow = lowestRow >= 3 ? lowestRow - 2 : lowestRow >= 2 ? 1 : lowestRow;
        if (targetRow >= 0) {
          let count = 0;
          let stars = 0;
          for (let c = 0; c < this.rowCols(targetRow); c++) {
            if (!this.grid[targetRow][c]) continue;
            const ctr = this.cellCenter(targetRow, c);
            if (this.grid[targetRow][c].type === "rescue_starfish") { this.rescueSaved++; stars++; }
            this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 110, 0.45);
            this.grid[targetRow][c] = null;
            count++;
          }
          if (stars > 0) this.queueMarbles("starfish", stars);
          if (count - stars > 0) this.queueMarbles("avalanche", count - stars);
          if (this.pinball) this.pinball.boostKeepers(3.0);
          this.addCoins(count * 2);
          this.dropDisconnected();
        }
      } else if (this.petId === "shiba") {
        // 星芒爆破球：隨機引爆 3 個點並送出爆裂彈珠
        const filled = [];
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (this.grid[r][c]) filled.push([r, c]);
          }
        }
        const popped = new Set();
        for (let i = 0; i < 3 && filled.length > 0; i++) {
          const [br, bc] = filled.splice(Math.floor(Math.random() * filled.length), 1)[0];
          this.detonateBomb(br, bc, popped);
        }
        this.sound.playBomb();
        const stars = this.clearPoppedSet(popped, true);
        if (stars > 0) this.queueMarbles("starfish", stars);
        this.queueMarbles("bomb", Math.max(2, Math.min(5, Math.ceil(popped.size / 3))), { multAdd: this.tLv("bomb_2") * 0.5 });
        this.dropDisconnected();
      } else if (this.petId === "rabbit") {
        // 魔法同色染：把下方最多 12 顆普通泡泡染成原本手中顏色
        const targetCol = heldColor;
        let dyed = 0;
        for (let r = MAX_ROWS - 1; r >= 0 && dyed < 12; r--) {
          for (let c = 0; c < this.rowCols(r) && dyed < 12; c++) {
            const cell = this.grid[r][c];
            if (cell && COLORS.includes(cell.type) && cell.type !== targetCol) {
              cell.type = targetCol;
              cell.scale = 1.3;
              const ctr = this.cellCenter(r, c);
              this.spawnVFX("vfx_pop_splash", ctr.x, ctr.y, 80, 0.35);
              dyed++;
            }
          }
        }
      } else if (this.petId === "hamster") {
        // 狂熱黃金雨：+45% Fever + 彩虹球 + 15 金幣
        this.grantSpecialBubble("rainbow");
        this.addCoins(15);
        this.addFever(45);
        this.spawnVFX("vfx_confetti", W / 2, 340, 380, 0.8);
        for (let i = 0; i < 5; i++) {
          this.beachCoins.push({ x: 160 + i * 70, y: PET_HOME_Y - 16, collected: false, bob: i });
        }
      }

      this.checkStageEnd();
      this.syncHUD();
    }

    // --- Input Handling ---
    getScreenPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      const clientX = touch ? touch.clientX : e.clientX;
      const clientY = touch ? touch.clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    getCanvasPoint(e) {
      const sp = this.getScreenPoint(e);
      return {
        x: (sp.x - this.offsetX) / this.scale,
        y: (sp.y - this.offsetY) / this.scale,
      };
    }

    updateAimFromPoint(pt) {
      const dx = pt.x - LAUNCHER_X;
      const dy = pt.y - LAUNCHER_Y;
      let angle = Math.atan2(dy, dx);
      const minA = -Math.PI + 0.22;
      const maxA = -0.22;
      if (angle > 0) angle = dx < 0 ? minA : maxA;
      else angle = Math.max(minA, Math.min(maxA, angle));
      this.aimAngle = angle;
    }

    bindInputs() {
      const onDown = (e) => {
        if (this.sound && this.sound.unlock) this.sound.unlock();
        if (this.state !== "playing" || this.paused || this.pinballEditMode) return;
        if (e.touches && e.touches.length > 1) {
          this.isPointerDown = false;
          this.aimCanceled = false;
          return;
        }
        // 手機直立模式點擊上方彈珠台區域（含右側提示鈕）→ 暫停並開啟編輯器
        if (this.layout && this.layout.mode === "stacked") {
          const sp = this.getScreenPoint(e);
          const rr = this.layout.right;
          if (sp.y >= rr.y && sp.y <= rr.y + rr.h && sp.x >= rr.x) {
            if (this.ui && this.ui.onOpenPinballEditor) this.ui.onOpenPinballEditor();
            return;
          }
        }
        if (this.settling) return;
        const pt = this.getCanvasPoint(e);
        if (Math.hypot(pt.x - NEXT_SLOT_X, pt.y - NEXT_SLOT_Y) < 64) {
          this.swapBubble();
          return;
        }
        // 點擊寵物本體也可以發動滿能大招
        if (this.petSkillCharge >= 100 && Math.hypot(pt.x - this.pet.x, pt.y - (this.pet.y - 60)) < 70) {
          this.triggerPetSkill();
          return;
        }
        this.isPointerDown = true;
        this.aimCanceled = Boolean(e.touches) && pt.y > LAUNCHER_Y + 55;
        if (!this.aimCanceled) this.updateAimFromPoint(pt);
        if (this.pet.poseTimer <= 0 && !this.feverActive) this.pet.pose = "02_aim";
      };

      const onMove = (e) => {
        if (this.state !== "playing" || this.paused || this.settling) return;
        if (e.touches && e.touches.length > 1) {
          this.isPointerDown = false;
          this.aimCanceled = false;
          return;
        }
        const pt = this.getCanvasPoint(e);
        if (this.isPointerDown && e.touches) {
          this.aimCanceled = pt.y > LAUNCHER_Y + 55;
        }
        if ((this.isPointerDown && !this.aimCanceled) || !e.touches) {
          this.updateAimFromPoint(pt);
        }
      };

      const onUp = () => {
        if (!this.isPointerDown) return;
        const canceled = this.aimCanceled;
        this.isPointerDown = false;
        this.aimCanceled = false;
        if (!canceled && this.state === "playing" && !this.paused && !this.settling) this.fireBubble();
      };

      const onCancel = () => {
        this.isPointerDown = false;
        this.aimCanceled = false;
      };

      this.canvas.addEventListener("mousedown", onDown);
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      window.addEventListener("blur", onCancel);
      this.canvas.addEventListener("contextmenu", (e) => { e.preventDefault(); this.swapBubble(); });
      this.canvas.addEventListener("touchstart", (e) => { e.preventDefault(); onDown(e); }, { passive: false });
      this.canvas.addEventListener("touchmove", (e) => { e.preventDefault(); onMove(e); }, { passive: false });
      this.canvas.addEventListener("touchend", (e) => { e.preventDefault(); onUp(e); }, { passive: false });
      this.canvas.addEventListener("touchcancel", (e) => { e.preventDefault(); onCancel(); }, { passive: false });
      window.addEventListener("keydown", (e) => {
        const tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (this.state !== "playing" || this.paused || this.pinballEditMode) return;
        if (e.code === "Space") { e.preventDefault(); this.swapBubble(); }
        if (e.code === "KeyE" && this.petSkillCharge >= 100) this.triggerPetSkill();
      });
    }

    fireBubble() {
      if (this.flying || this.paused || this.settling) return;
      if (this.stageCfg.mode !== "timed" && this.shotsLeft <= 0) return;

      const speed = 1180;
      const shotType = this.feverActive && COLORS.includes(this.currentBubble) ? "rainbow" : this.currentBubble;
      const muzzleDist = 52;
      this.flying = {
        x: LAUNCHER_X + Math.cos(this.aimAngle) * muzzleDist,
        y: LAUNCHER_Y + Math.sin(this.aimAngle) * muzzleDist,
        vx: Math.cos(this.aimAngle) * speed,
        vy: Math.sin(this.aimAngle) * speed,
        type: shotType,
        bounces: 0,
        trail: [],
      };
      this.barrelRecoil = 14;
      if (!this.feverActive && this.stageCfg.mode !== "timed") {
        this.shotsLeft--;
      }
      this.currentBubble = this.queue.shift();
      this.queue.push(this.pickNextShooterBubble());
      this.sound.playShoot();
      if (!this.feverActive) this.setPetPose("03_shoot", 0.35);
      this.syncHUD();
    }

    computeAimPath() {
      const pts = [];
      let x = LAUNCHER_X + Math.cos(this.aimAngle) * 52;
      let y = LAUNCHER_Y + Math.sin(this.aimAngle) * 52;
      let dx = Math.cos(this.aimAngle);
      let dy = Math.sin(this.aimAngle);
      pts.push({ x, y });

      const step = 7;
      const maxSteps = 230 + this.tLv("laser_1") * 30;
      let bounces = 0;
      const maxBounces = 2 + Math.min(3, Math.ceil(this.tLv("laser_1") / 2));

      for (let i = 0; i < maxSteps; i++) {
        x += dx * step;
        y += dy * step;
        if (x < BOARD_LEFT + R) {
          x = BOARD_LEFT + R;
          dx = Math.abs(dx);
          bounces++;
          pts.push({ x, y });
          if (bounces > maxBounces) break;
        } else if (x > BOARD_RIGHT - R) {
          x = BOARD_RIGHT - R;
          dx = -Math.abs(dx);
          bounces++;
          pts.push({ x, y });
          if (bounces > maxBounces) break;
        }
        if (y <= this.gridTop) {
          pts.push({ x, y: this.gridTop });
          break;
        }
        let hit = false;
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (!this.grid[r][c]) continue;
            const ctr = this.cellCenter(r, c);
            if (Math.hypot(x - ctr.x, y - ctr.y) <= COLLISION_DIST) { hit = true; break; }
          }
          if (hit) break;
        }
        if (hit) { pts.push({ x, y }); break; }
      }
      return pts;
    }

    // --- Snap & Resolution ---
    snapFlyingBubble() {
      const f = this.flying;
      this.flying = null;

      let best = null;
      let bestDist = Infinity;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          if (this.grid[r][c]) continue;
          const ctr = this.cellCenter(r, c);
          const d = Math.hypot(f.x - ctr.x, f.y - ctr.y);
          if (d < bestDist) { bestDist = d; best = [r, c]; }
        }
      }
      if (!best) return;
      const [sr, sc] = best;
      const sCtr = this.cellCenter(sr, sc);

      this.grid[sr][sc] = { type: f.type, hp: 1, offsetX: 0, offsetY: 0, scale: 1.25 };

      // 果凍擠壓漣漪
      for (const [nr, nc] of this.neighbors(sr, sc)) {
        const nb = this.grid[nr][nc];
        if (!nb) continue;
        const nCtr = this.cellCenter(nr, nc);
        const ang = Math.atan2(nCtr.y - sCtr.y, nCtr.x - sCtr.x);
        nb.offsetX = Math.cos(ang) * 7;
        nb.offsetY = Math.sin(ang) * 7;
      }

      const poppedSet = new Set();
      const damagedIce = new Set();
      const keyOf = (r, c) => `${r},${c}`;
      let bombTriggered = false;
      let dyeTriggered = false;

      if (f.type === "bomb") {
        bombTriggered = true;
        this.detonateBomb(sr, sc, poppedSet);
      } else {
        // 染色球觸發（支援普通色與彩虹球）
        for (const [nr, nc] of this.neighbors(sr, sc)) {
          const nb = this.grid[nr][nc];
          if (!nb || nb.type !== "dye") continue;
          let dyeColor = null;
          if (COLORS.includes(f.type)) {
            dyeColor = f.type;
          } else if (f.type === "rainbow") {
            const counts = {};
            for (const [dr, dc] of this.neighbors(nr, nc)) {
              const t = this.grid[dr][dc];
              if (t && COLORS.includes(t.type)) counts[t.type] = (counts[t.type] || 0) + 1;
            }
            dyeColor = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || COLORS[0];
          }
          if (dyeColor) {
            dyeTriggered = true;
            this.spawnVFX("vfx_rainbow_ring", this.cellCenter(nr, nc).x, this.cellCenter(nr, nc).y, 140, 0.45);
            nb.type = dyeColor;
            for (const [dr, dc] of this.neighbors(nr, nc)) {
              const target = this.grid[dr][dc];
              if (target && COLORS.includes(target.type)) {
                target.type = dyeColor;
                target.scale = 1.25;
              }
            }
          }
        }

        const matchColors = f.type === "rainbow" ? COLORS : [f.type];
        for (const col of matchColors) {
          const cluster = this.findColorCluster(sr, sc, col);
          if (cluster.length >= 3) {
            for (const [cr, cc] of cluster) poppedSet.add(keyOf(cr, cc));
          }
        }

        // 反彈雷射流 Tier 2 & Tier 3
        if (f.bounces > 0 && this.tLv("laser_2") > 0) {
          const strikes = this.tLv("laser_2") + 1;
          const nbs = this.neighbors(sr, sc).filter(([nr, nc]) => this.grid[nr][nc] && this.grid[nr][nc].type !== "stone");
          if (nbs.length > 0) {
            this.sound.playLightning();
            this.spawnVFX("vfx_lightning", sCtr.x, sCtr.y, 170, 0.38);
            for (let i = 0; i < Math.min(strikes, nbs.length); i++) poppedSet.add(keyOf(nbs[i][0], nbs[i][1]));
            poppedSet.add(keyOf(sr, sc));
          }
        }
        if (f.bounces > 0 && poppedSet.size > 0 && this.tLv("laser_3") > 0) {
          if (Math.random() < this.tLv("laser_3") * 0.2) {
            this.sound.playLightning();
            const cols = [];
            for (let c = 0; c < this.rowCols(sr); c++) cols.push(c);
            cols.sort((a, b) => Math.abs(a - sc) - Math.abs(b - sc));
            let swept = 0;
            for (const c of cols) {
              if (swept >= 3) break;
              const cell = this.grid[sr][c];
              const ck = keyOf(sr, c);
              if (!cell || poppedSet.has(ck) || cell.type === "stone") continue;
              if (cell.type === "ice" && cell.hp > 1) {
                cell.hp--;
                damagedIce.add(ck);
                this.sound.playIceShatter();
                const ic = this.cellCenter(sr, c);
                this.spawnVFX("vfx_ice_shatter", ic.x, ic.y, 105, 0.38);
              } else {
                poppedSet.add(ck);
              }
              swept++;
            }
          }
        }
      }

      // 連鎖引爆、冰塊、海星波及（同一顆冰塊單次消除最多受損 1 次）
      if (poppedSet.size > 0) {
        const extra = Array.from(poppedSet);
        for (const k of extra) {
          const [pr, pc] = k.split(",").map(Number);
          for (const [nr, nc] of this.neighbors(pr, pc)) {
            const nb = this.grid[nr][nc];
            if (!nb) continue;
            const nk = keyOf(nr, nc);
            if (nb.type === "bomb" && !poppedSet.has(nk)) {
              bombTriggered = true;
              this.detonateBomb(nr, nc, poppedSet);
            } else if (nb.type === "ice" && !poppedSet.has(nk) && !damagedIce.has(nk)) {
              damagedIce.add(nk);
              nb.hp--;
              this.sound.playIceShatter();
              const ic = this.cellCenter(nr, nc);
              this.spawnVFX("vfx_ice_shatter", ic.x, ic.y, 105, 0.38);
              if (nb.hp <= 0) poppedSet.add(nk);
            } else if (nb.type === "rescue_starfish") {
              poppedSet.add(nk);
            }
          }
        }
      }

      if (poppedSet.size > 0) {
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        if (this.pinball && (this.combo === 5 || (this.combo > 5 && (this.combo - 5) % 3 === 0))) {
          this.pinball.triggerHighTide(6.0);
          this.spawnPopText("🌊 連擊滿潮增壓! 6s", W / 2, 230, "#fde047", 24);
        }
        const popCount = poppedSet.size;
        const starfishCount = this.clearPoppedSet(poppedSet, bombTriggered);

        // 依消除行為轉化為右側彈珠（所有過關分數由彈珠台產出！）
        const laserMult = f.bounces > 0 ? this.tLv("laser_1") * 0.3 : 0;
        const comboMult = Math.min(8, this.combo - 1) * 0.12;
        const ricochetCrit = f.bounces > 0 && this.hasBadge("mb_ricochet_crit");
        const baseOpts = {
          multAdd: laserMult + comboMult,
          multScale: ricochetCrit ? 1.6 : 1,
        };

        let emitType = "basic";
        let emitCount = popCount >= 4 ? 2 : 1;
        if (bombTriggered) {
          emitType = "bomb";
          emitCount = Math.max(1, Math.min(4, Math.ceil(popCount / 3)));
          baseOpts.multAdd += this.tLv("bomb_2") * 0.5;
        } else if (f.type === "rainbow" || dyeTriggered) {
          emitType = "rainbow";
          emitCount = Math.max(1, Math.min(3, Math.ceil(popCount / 4)));
        } else if (ricochetCrit || popCount >= 5 || this.combo >= 3) {
          emitType = "gold";
          emitCount = Math.max(1, Math.min(5, Math.ceil(popCount / 3)));
        }

        this.queueMarbles(emitType, emitCount, baseOpts);
        if (starfishCount > 0) this.queueMarbles("starfish", starfishCount, baseOpts);
        if ((f.type === "rainbow" || dyeTriggered) && popCount > 6) {
          this.queueMarbles("basic", Math.min(3, popCount - 6), baseOpts);
        }

        let earnedCoins = Math.max(1, Math.round(popCount * 0.6 * (this.feverActive ? 2 : 1)));
        if (this.combo >= 3 && this.hasBadge("mb_golden_combo")) earnedCoins += 5;
        this.addCoins(earnedCoins);

        if (bombTriggered) {
          this.sound.playBomb();
          this.triggerShake(10, 0.25);
          this.hitstop = 0.035;
        } else {
          this.sound.playPop(this.combo, popCount);
          if (popCount >= 5) { this.triggerShake(6, 0.16); this.hitstop = 0.025; }
        }

        const mDef = BubbleGame.MARBLE_DEFS && BubbleGame.MARBLE_DEFS[emitType];
        const emoji = mDef ? mDef.emoji : "🫧";
        const label = this.combo > 1 ? `${this.combo}C → ×${emitCount}${emoji}` : `→ ×${emitCount}${emoji}`;
        this.spawnPopText(label, sCtr.x, sCtr.y - 18, this.combo >= 3 ? "#fde047" : "#e0f2fe", this.combo >= 3 ? 25 : 21);

        // 炸彈充能天賦
        const bombLv = this.tLv("bomb_1");
        const bombThreshold = Math.max(3, 7 - bombLv);
        if (bombLv > 0 && popCount >= bombThreshold && !bombTriggered) {
          this.grantSpecialBubble("bomb");
          this.spawnPopText("💣 爆破充能!", LAUNCHER_X, LAUNCHER_Y - 75, "#fbbf24", 22);
        }

        if (!this.feverActive) {
          this.setPetPose("04_combo", 0.75);
          if (this.combo >= 2) this.spawnVFX("vfx_combo_hearts", this.pet.x, this.pet.y - 85, 110, 0.55);
        }

        // 充能 Fever 與 寵物大招
        const feverRate = 1 + this.tLv("fever_1") * 0.18;
        this.addFever(popCount * 2.8 * feverRate);
        const petRate = this.hasBadge("mb_pet_cheer") ? 1.45 : 1;
        this.petSkillCharge = Math.min(100, this.petSkillCharge + popCount * 2.8 * petRate);

        this.dropDisconnected();
      } else {
        this.combo = 0;
        this.sound.playStick();
      }

      // Boss 搗蛋回合推進 + 盤面補充檢查
      this.afterShotHousekeeping();
      this.checkStageEnd();
      this.syncHUD(true);
    }

    clearPoppedSet(poppedSet, isBomb = false) {
      let starfishCount = 0;
      for (const k of poppedSet) {
        const [pr, pc] = k.split(",").map(Number);
        const cell = this.grid[pr][pc];
        if (!cell) continue;
        const ctr = this.cellCenter(pr, pc);
        if (cell.type === "rescue_starfish") {
          this.rescueSaved++;
          starfishCount++;
          this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 130, 0.55);
          this.spawnPopText("⭐ 大獎珠!", ctr.x, ctr.y - 12, "#fde047", 22);
        } else {
          this.spawnVFX(isBomb ? "vfx_star_burst" : "vfx_pop_splash", ctr.x, ctr.y, 95, 0.34);
        }
        this.grid[pr][pc] = null;
      }
      return starfishCount;
    }

    afterShotHousekeeping() {
      let remaining = 0;
      let lowestRow = -1;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          if (this.grid[r][c]) { remaining++; lowestRow = Math.max(lowestRow, r); }
        }
      }

      // 全模式壓線保護：清除壓線排、重置連擊並扣 3 秒（限時）或扣 3 球（一般／Boss）
      if (lowestRow >= this.dangerRow) {
        for (let r = this.dangerRow; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (this.grid[r][c]) {
              const ctr = this.cellCenter(r, c);
              this.spawnVFX("vfx_pop_splash", ctr.x, ctr.y, 85, 0.28);
              this.grid[r][c] = null;
            }
          }
        }
        this.combo = 0;
        if (this.stageCfg.mode === "timed") {
          this.timeLeft = Math.max(0, this.timeLeft - 3);
          this.spawnPopText("⚠️ 壓線！-3 秒", W / 2, this.dangerY() - 18, "#f87171", 24);
        } else {
          this.shotsLeft = Math.max(0, this.shotsLeft - 3);
          this.spawnPopText("⚠️ 壓線！-3 球", W / 2, this.dangerY() - 18, "#f87171", 24);
        }
        remaining = 0;
        lowestRow = -1;
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (this.grid[r][c]) { remaining++; lowestRow = Math.max(lowestRow, r); }
          }
        }
      }

      // 全模式自動補球：盤面剩餘 <= 12 顆時安全補 2 排（確保永遠有球可造彈珠）
      if (remaining <= 12) {
        if (lowestRow >= this.dangerRow - 2) {
          if (remaining <= 4) {
            for (let r = this.dangerRow - 2; r < MAX_ROWS; r++) {
              for (let c = 0; c < this.rowCols(r); c++) {
                if (this.grid[r][c]) {
                  const ctr = this.cellCenter(r, c);
                  this.spawnVFX("vfx_pop_splash", ctr.x, ctr.y, 75, 0.25);
                  this.grid[r][c] = null;
                }
              }
            }
            this.refillTopRows(2);
          }
        } else {
          this.refillTopRows(2);
        }
      }

      if (this.pinball) this.pinball.tickLocks();

      // Boss 雙機台搗蛋機制（50% 左邊結冰 2 顆、50% 右邊鎖住 1 個機關）
      if (this.boss && this.boss.hp > 0 && this.boss.vulnerableTimer <= 0) {
        this.boss.shotsUntilMischief--;
        if (this.boss.shotsUntilMischief <= 0) {
          this.boss.shotsUntilMischief = 4;
          this.boss.state = "charge";
          this.boss.stateTimer = 1.0;
          this.sound.playBossMischief();
          const lockRight = this.pinball && Math.random() < 0.5 && this.pinball.lockRandomGadget(3);
          if (lockRight) {
            this.spawnPopText("👑 史萊姆王凍結了彈珠台機關！", W / 2, this.boss.y + 42, "#93c5fd", 20);
          } else {
            this.spawnPopText("👑 史萊姆王搗蛋！", this.boss.x, this.boss.y + 42, "#f472b6", 20);
            const normals = [];
            for (let r = 0; r < MAX_ROWS; r++) {
              for (let c = 0; c < this.rowCols(r); c++) {
                if (this.grid[r][c] && COLORS.includes(this.grid[r][c].type)) normals.push([r, c]);
              }
            }
            for (let i = 0; i < 2 && normals.length > 0; i++) {
              const [fr, fc] = normals.splice(Math.floor(Math.random() * normals.length), 1)[0];
              this.grid[fr][fc] = { type: "ice", hp: 2, offsetX: 0, offsetY: 0, scale: 1.25 };
              const ic = this.cellCenter(fr, fc);
              this.spawnVFX("vfx_ice_shatter", ic.x, ic.y, 90, 0.35);
            }
          }
        }
      }
    }

    // --- Boss Heavy Cannon & Homing Star ---
    launchHomingStar(x, y, dmg) {
      this.homingStars.push({
        x, y,
        vx: (Math.random() - 0.5) * 260,
        vy: -140 - Math.random() * 140,
        dmg,
        life: 1.2,
      });
    }

    addBossCannonCharge(amount) {
      if (!this.boss || this.boss.hp <= 0 || amount <= 0) return;
      const th = this.stageCfg.bossCannonThreshold || 3000;
      const dmg = this.stageCfg.bossCannonDmg || 110;
      this.bossCannonCharge += amount;
      while (this.bossCannonCharge >= th) {
        this.bossCannonCharge -= th;
        const rr = this.layout ? this.layout.right : { x: 400, y: 100, w: 200 };
        this.bossCannons.push({
          x: rr.x + rr.w / 2,
          y: rr.y + 36,
          tx: this.boss.x,
          ty: this.boss.y,
          dmg,
        });
        this.sound && this.sound.playCannon();
        if (this.pinball && this.pinball.view) {
          this.pinball.view._spawnFloatingScore(0, -4.4, "💥 蘇打重砲!", "#fb923c", 1.3);
        }
      }
    }

    damageBoss(dmg) {
      if (!this.boss || this.boss.hp <= 0) return;
      const b = this.boss;
      const actual = Math.round(dmg * (b.vulnerableTimer > 0 ? 1.8 : 1));
      if (b.shield > 0) {
        b.shield = Math.max(0, b.shield - actual);
        b.state = "hit";
        b.stateTimer = 0.45;
        this.sound.playBossHit();
        if (b.shield <= 0) {
          b.state = "cry";
          b.vulnerableTimer = 7.0;
          this.sound.playShieldBreak();
          this.triggerShake(12, 0.35);
          this.spawnVFX("vfx_ice_shatter", b.x, b.y, 240, 0.6);
          this.spawnVFX("vfx_confetti", b.x, b.y, 320, 0.8);
          this.spawnPopText("💥 破盾！開啟 7 秒彩虹彈簧床!", b.x, b.y + 46, "#fde047", 23);
          this.addFever(35);
          if (this.pinball) this.pinball.activateTrampoline(7.0);
        }
      } else {
        b.hp = Math.max(0, b.hp - actual);
        if (b.vulnerableTimer <= 0) {
          b.state = "hit";
          b.stateTimer = 0.45;
        }
        this.sound.playBossHit();
      }
      this.spawnVFX("vfx_star_burst", b.x + (Math.random() - 0.5) * 60, b.y + (Math.random() - 0.5) * 40, 95, 0.32);
      this.spawnPopText(`-${actual}`, b.x, b.y - 10, "#fb7185", 22);
      if (b.hp <= 0) {
        b.state = "cry";
        this.checkStageEnd();
      }
    }

    findColorCluster(sr, sc, targetColor) {
      const visited = new Set();
      const stack = [[sr, sc]];
      const result = [];
      while (stack.length > 0) {
        const [r, c] = stack.pop();
        const k = `${r},${c}`;
        if (visited.has(k)) continue;
        visited.add(k);
        const cell = this.grid[r][c];
        if (!cell) continue;
        if (cell.type !== targetColor && cell.type !== "rainbow") continue;
        result.push([r, c]);
        for (const [nr, nc] of this.neighbors(r, c)) {
          if (!visited.has(`${nr},${nc}`)) stack.push([nr, nc]);
        }
      }
      return result;
    }

    detonateBomb(br, bc, poppedSet) {
      const ctr = this.cellCenter(br, bc);
      const radiusMult = 1 + this.tLv("bomb_3") * 0.14;
      const blastR = DIAM * 1.65 * radiusMult;
      this.spawnVFX("vfx_bomb_boom", ctr.x, ctr.y, 195 * radiusMult, 0.45);
      const keyOf = (r, c) => `${r},${c}`;
      poppedSet.add(keyOf(br, bc));

      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          const k = keyOf(r, c);
          if (poppedSet.has(k)) continue;
          if (cell.type === "stone" && this.tLv("bomb_3") === 0) continue;
          const p = this.cellCenter(r, c);
          if (Math.hypot(p.x - ctr.x, p.y - ctr.y) <= blastR) {
            poppedSet.add(k);
            if (cell.type === "bomb") this.detonateBomb(r, c, poppedSet);
          }
        }
      }
    }

    dropDisconnected() {
      const connected = new Set();
      const queue = [];
      for (let c = 0; c < this.rowCols(0); c++) {
        if (this.grid[0][c]) { connected.add(`0,${c}`); queue.push([0, c]); }
      }
      while (queue.length > 0) {
        const [r, c] = queue.shift();
        for (const [nr, nc] of this.neighbors(r, c)) {
          const k = `${nr},${nc}`;
          if (!connected.has(k) && this.grid[nr][nc]) { connected.add(k); queue.push([nr, nc]); }
        }
      }

      let droppedCount = 0;
      let starfishDropped = 0;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell || connected.has(`${r},${c}`)) continue;
          const ctr = this.cellCenter(r, c);
          if (cell.type === "rescue_starfish") {
            this.rescueSaved++;
            starfishDropped++;
            this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 130, 0.55);
            this.spawnPopText("⭐ 大獎珠!", ctr.x, ctr.y, "#fde047", 22);
          }
          this.fallingBubbles.push({
            x: ctr.x, y: ctr.y,
            vx: (Math.random() - 0.5) * 180, vy: -120 - Math.random() * 100,
            type: cell.type, rot: 0, vrot: (Math.random() - 0.5) * 6,
          });
          this.grid[r][c] = null;
          droppedCount++;
        }
      }

      if (droppedCount > 0) {
        const avLv = this.tLv("avalanche_1");
        const normalDrops = Math.max(0, droppedCount - starfishDropped);
        if (starfishDropped > 0) this.queueMarbles("starfish", starfishDropped);
        if (normalDrops > 0) {
          this.queueMarbles("avalanche", normalDrops, { baseScale: 1 + avLv * 0.25 });
        }
        if (this.boss && avLv > 0) {
          const th = this.stageCfg.bossCannonThreshold || 3000;
          this.addBossCannonCharge(droppedCount * avLv * 0.02 * th);
        }

        const coinMult = 1 + this.tLv("avalanche_3") * 0.45;
        const bonusCoins = Math.round(droppedCount * 1.5 * coinMult);
        this.addCoins(bonusCoins);

        let feverGain = droppedCount * 2.2 + this.tLv("avalanche_2") * 4;
        if (this.hasBadge("mb_avalanche_fever")) feverGain += 15;
        this.addFever(feverGain);
        this.petSkillCharge = Math.min(100, this.petSkillCharge + this.tLv("avalanche_2") * 4 + droppedCount * 1.5);

        this.spawnPopText(`🌊 雪崩 → ×${droppedCount} 🫧`, W / 2, 350, "#38bdf8", 26);
        this.triggerShake(7, 0.2);

        for (let i = 0; i < Math.min(5, droppedCount); i++) {
          this.beachCoins.push({
            x: 150 + Math.random() * 300,
            y: PET_HOME_Y - 12 - Math.random() * 14,
            collected: false, bob: Math.random() * 6,
          });
        }
      }
    }

    addCoins(amount) {
      if (!amount) return;
      this.stageCoins += amount;
      this.save.coins += amount;
      this.schedulePersist();
    }

    schedulePersist() {
      this._persistDirty = true;
    }

    flushPersist() {
      if (!this._persistDirty) return;
      this._persistDirty = false;
      this._persistTimer = 0;
      this.persist();
    }

    addFever(amount) {
      if (this.feverActive) return;
      this.fever = Math.min(100, this.fever + amount);
      if (this.fever >= 100) this.triggerFever();
    }

    triggerFever() {
      this.feverActive = true;
      this.feverDuration = 6 + this.tLv("fever_2") * 1.2;
      this.feverTimer = this.feverDuration;
      this.sound.playFeverStart();
      this.sound.setFever(true);
      this.triggerShake(8, 0.3);
      this.spawnVFX("vfx_rainbow_ring", LAUNCHER_X, LAUNCHER_Y - 120, 420, 0.7);
      this.spawnVFX("vfx_confetti", W / 2, 260, 460, 0.9);
      this.spawnPopText("🌈 FEVER TIME!! 分數×2", W / 2, 260, "#fde047", 28);
      this.pet.pose = "05_fever";

      // 狂熱炸彈雨（天賦與徽章獨立疊加，不再互吃上限）
      const talentBombs = this.tLv("fever_3") > 0 ? Math.min(6, this.tLv("fever_3") + 1) : 0;
      const badgeBombs = this.hasBadge("mb_fever_bombs") ? 2 : 0;
      const bombSpawns = talentBombs + badgeBombs;
      if (bombSpawns > 0) {
        const normals = [];
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (this.grid[r][c] && COLORS.includes(this.grid[r][c].type)) normals.push([r, c]);
          }
        }
        for (let i = 0; i < bombSpawns && normals.length > 0; i++) {
          const [br, bc] = normals.splice(Math.floor(Math.random() * normals.length), 1)[0];
          this.grid[br][bc] = { type: "bomb", hp: 1, offsetX: 0, offsetY: 0, scale: 1.35 };
          const ctr = this.cellCenter(br, bc);
          this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 90, 0.35);
        }
      }
    }

    checkStageEnd() {
      if (this.state !== "playing") return;
      const mode = this.stageCfg.mode;
      let remaining = 0;
      let lowestRow = -1;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          if (this.grid[r][c]) { remaining++; lowestRow = Math.max(lowestRow, r); }
        }
      }

      const isBusy = this.isDualCabinetBusy();
      const outOfMoves = mode === "timed" ? this.timeLeft <= 0 : this.shotsLeft <= 0;

      let won = false;
      let lost = false;

      if (mode === "boss") {
        if (this.boss && this.boss.hp <= 0) won = true;
        else if (outOfMoves) {
          if (isBusy) {
            this.settling = true;
            this.syncHUD(true);
            return;
          }
          lost = true;
        }
      } else {
        // score 與 timed 模式統一看彈珠台目標分數
        if (outOfMoves) {
          if (isBusy) {
            this.settling = true;
            this.syncHUD(true);
            return;
          }
          won = this.score >= this.stageCfg.targetScore;
          lost = !won;
        }
      }

      if (won) {
        this._finishStageVictory();
      } else if (lost) {
        this.settling = false;
        this.settlingFast = false;
        this.state = "gameover";
        this.feverActive = false;
        this.sound.setFever(false);
        this.pet.pose = "09_danger";
        this.flushPersist();
        if (this.ui && this.ui.onStageEnd) {
          this.ui.onStageEnd({
            win: false, stageCfg: this.stageCfg, score: this.score,
            stars: 0, coins: this.stageCoins, maxCombo: this.maxCombo,
            pinballReport: this.pinball ? this.pinball.getRunReport() : null,
          });
        }
      }
    }

    isDualCabinetBusy() {
      return (
        Boolean(this.flying) ||
        this.tubeQueue.length > 0 ||
        this.tubeParticles.length > 0 ||
        this.returnParticles.length > 0 ||
        this.bossCannons.length > 0 ||
        this.homingStars.length > 0 ||
        Boolean(this.pinball && this.pinball.hasActiveBalls())
      );
    }

    claimEarlyVictory() {
      if (this.state !== "playing" || this.stageCfg.mode === "boss") return false;
      if (this.score < this.stageCfg.targetScore) return false;
      this._finishStageVictory();
      return true;
    }

    toggleFastSettle() {
      if (!this.settling) return;
      this.settlingFast = !this.settlingFast;
      if (this.settlingFast && this.pinball) {
        this.pinball.setRushMode(true, true);
      }
      this.syncHUD(true);
    }

    _finishStageVictory() {
      this.settling = false;
      this.settlingFast = false;
      const target = this.stageCfg.targetScore;
      const stars = this.score >= target * 1.6 ? 3 : this.score >= target * 1.25 ? 2 : 1;
      const prev = this.save.stageStars[this.stageCfg.id] || 0;
      this.save.stageStars[this.stageCfg.id] = Math.max(prev, stars);
      if (this.stageCfg.id >= this.save.unlockedStage && this.stageCfg.id < BubbleGame.STAGES.length) {
        this.save.unlockedStage = this.stageCfg.id + 1;
      }
      // 過關額外金幣獎勵
      const clearBonus = 30 + this.stageCfg.id * 14 + stars * 16;
      this.addCoins(clearBonus);
      this.flushPersist();

      this.state = "victory";
      this.feverActive = false;
      this.sound.setFever(false);
      this.sound.playVictory();
      this.pet.pose = "06_victory";
      this.spawnVFX("vfx_confetti", W / 2, 320, 500, 1.2);
      if (this.ui && this.ui.onStageEnd) {
        this.ui.onStageEnd({
          win: true, stageCfg: this.stageCfg, score: this.score,
          stars, coins: this.stageCoins, maxCombo: this.maxCombo,
          pinballReport: this.pinball ? this.pinball.getRunReport() : null,
        });
      }
    }

    spawnVFX(key, x, y, size = 120, life = 0.4) {
      this.vfxList.push({ key, x, y, size, life, maxLife: life, rot: (Math.random() - 0.5) * 0.5 });
    }

    spawnPopText(text, x, y, color = "#fff", size = 20) {
      this.popTexts.push({ text, x, y, color, size, life: 0.95, maxLife: 0.95 });
    }

    triggerShake(mag, duration) {
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    syncHUD(force = false) {
      if (!this.ui || !this.ui.onHUDUpdate) return;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      const timeSec = Math.ceil(this.timeLeft);
      const bossKey = this.boss ? `${this.boss.hp}/${this.boss.shield}/${Math.floor(this.bossCannonCharge)}` : "";
      const canClaimEarly = this.state === "playing" && !this.settling && this.stageCfg.mode !== "boss" && this.score >= this.stageCfg.targetScore;
      const key = `${this.stageCfg.id}|${this.score}|${this.shotsLeft}|${timeSec}|${this.save.coins}|${this.combo}|${this.feverActive ? 1 : 0}|${this.settling ? 1 : 0}|${this.settlingFast ? 1 : 0}|${canClaimEarly ? 1 : 0}|${bossKey}|${this.petId}|${Math.floor(this.petSkillCharge)}`;
      if (key === this._lastHudKey) return;
      if (!force && now - (this._lastHudAt || 0) < 50 && this._lastHudShots === this.shotsLeft && this._lastHudState === this.state && this._lastHudSettling === this.settling) {
        return;
      }
      this._lastHudAt = now;
      this._lastHudKey = key;
      this._lastHudShots = this.shotsLeft;
      this._lastHudState = this.state;
      this._lastHudSettling = this.settling;
      this.ui.onHUDUpdate({
        stageCfg: this.stageCfg,
        score: this.score,
        shotsLeft: this.shotsLeft,
        timeLeft: timeSec,
        coins: this.save.coins,
        combo: this.combo,
        fever: this.fever,
        feverActive: this.feverActive,
        rescueSaved: this.rescueSaved,
        rescueTotal: this.rescueTotal,
        boss: this.boss,
        bossCannonCharge: this.bossCannonCharge,
        bossCannonThreshold: this.stageCfg.bossCannonThreshold || 3000,
        petId: this.petId,
        petSkillCharge: this.petSkillCharge,
        settling: this.settling,
        settlingTimer: this.settlingTimer,
        settlingFast: this.settlingFast,
        canClaimEarly,
        isCompact: Boolean(this.layout && this.layout.isCompact),
      });
    }

    // --- Update Loop ---
    update(dt) {
      if (this.pinballEditMode && this.pinball) {
        this.pinball.renderOnly(dt);
        return;
      }
      if (this.paused && this.state === "playing") {
        if (this.pinball) this.pinball.renderOnly(dt);
        return;
      }
      this.time += dt;

      // 防抖存檔排程（每 1.5s 寫入一次，避免彈珠狂掉金幣卡頓）
      if (this._persistDirty) {
        this._persistTimer += dt;
        if (this._persistTimer >= 1.5) this.flushPersist();
      }

      if (this.hitstop > 0) { this.hitstop -= dt; return; }

      const speedMult = this.settling && this.settlingFast ? 3 : 1;
      const effDt = Math.min(0.05, dt) * speedMult;

      // 更新蘇打傳送管待發彈珠
      if (this.tubeQueue.length > 0) {
        this._tubeEmitCd -= effDt;
        while (this._tubeEmitCd <= 0 && this.tubeQueue.length > 0) {
          const item = this.tubeQueue.shift();
          this.tubeParticles.push({ type: item.type, opts: item.opts, t: 0 });
          this._tubeEmitCd += this.tubeQueue.length > 10 ? 0.028 : 0.055;
        }
      }
      let anyTubeDone = false;
      for (let i = this.tubeParticles.length - 1; i >= 0; i--) {
        const p = this.tubeParticles[i];
        p.t += effDt / 0.34;
        if (p.t >= 1) {
          this.tubeParticles.splice(i, 1);
          if (this.pinball) this.pinball.spawnMarble(p.type, p.opts);
          anyTubeDone = true;
        }
      }

      // 更新回流管粒子（右→左：+1 球 / 染炸彈）
      for (let i = this.returnParticles.length - 1; i >= 0; i--) {
        const p = this.returnParticles[i];
        p.t += effDt / 0.32;
        if (p.t >= 1) {
          this.returnParticles.splice(i, 1);
          this.applyReturnEffect(p.kind);
        }
      }

      // 更新 Boss 巨型蘇打重砲彈（螢幕座標）
      let cannonHit = false;
      for (let i = this.bossCannons.length - 1; i >= 0; i--) {
        const c = this.bossCannons[i];
        const target = this.boss && this.layout
          ? BubbleGame.Layout.rectToScreen(this.boss.x, this.boss.y, this.layout.left)
          : { x: c.tx, y: c.ty };
        const dx = target.x - c.x;
        const dy = target.y - c.y;
        const dist = Math.hypot(dx, dy);
        const spd = 920 * effDt;
        if (dist <= spd + 18 || !this.boss) {
          this.bossCannons.splice(i, 1);
          if (this.boss) this.damageBoss(c.dmg);
          cannonHit = true;
        } else {
          c.x += (dx / dist) * spd;
          c.y += (dy / dist) * spd;
        }
      }

      // 更新右側 3D 落洞彈珠台物理與渲染
      if (this.pinball) {
        if (this.state === "playing") {
          const steps = this.settling && this.settlingFast ? 3 : 1;
          for (let s = 0; s < steps; s++) {
            this.pinball.step(Math.min(0.05, dt), { feverActive: this.feverActive });
          }
        } else if (this.state === "victory" || this.state === "gameover") {
          this.pinball.renderOnly(dt);
        }
      }

      // 結算等待狀態看門狗
      if (this.settling && this.state === "playing") {
        this.settlingTimer += dt;
        if (this.settlingTimer >= 8 && this.pinball) {
          this.pinball.setRushMode(true, true);
        }
        if (anyTubeDone || cannonHit || !this.isDualCabinetBusy()) {
          this.checkStageEnd();
        }
        this.syncHUD();
      } else if (cannonHit && this.state === "playing") {
        this.syncHUD(true);
      }

      if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.barrelRecoil > 0) this.barrelRecoil = Math.max(0, this.barrelRecoil - dt * 75);
      if (this.wallFlashL > 0) this.wallFlashL = Math.max(0, this.wallFlashL - dt * 3.6);
      if (this.wallFlashR > 0) this.wallFlashR = Math.max(0, this.wallFlashR - dt * 3.6);

      const targetBlend = this.feverActive ? 1 : 0;
      this.feverBlend += (targetBlend - this.feverBlend) * Math.min(1, dt * 4.5);

      // Timed mode countdown
      if (this.state === "playing" && this.stageCfg.mode === "timed") {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        this.syncHUD();
        if (this.timeLeft <= 0) this.checkStageEnd();
      }

      if (this.state === "playing" && this.feverActive) {
        this.feverTimer -= dt;
        this.fever = Math.max(0, (this.feverTimer / this.feverDuration) * 100);
        if (this.feverTimer <= 0) {
          this.feverActive = false;
          this.fever = 0;
          this.sound.setFever(false);
          this.setPetPose("01_idle", 0);
        }
        this.syncHUD();
      }

      // Boss state timers
      if (this.boss) {
        if (this.boss.vulnerableTimer > 0) {
          this.boss.vulnerableTimer -= dt;
          if (this.boss.vulnerableTimer <= 0 && this.boss.hp > 0) {
            this.boss.shield = Math.round(this.boss.maxShield * 0.6);
            this.boss.state = "idle";
          }
        } else if (this.boss.stateTimer > 0) {
          this.boss.stateTimer -= dt;
          if (this.boss.stateTimer <= 0 && this.boss.hp > 0) this.boss.state = "idle";
        }
      }

      // Homing stars flying to Boss
      let starRemoved = false;
      for (let i = this.homingStars.length - 1; i >= 0; i--) {
        const s = this.homingStars[i];
        s.life -= dt;
        if (!this.boss || s.life <= 0) {
          this.homingStars.splice(i, 1);
          starRemoved = true;
          continue;
        }
        const dx = this.boss.x - s.x;
        const dy = this.boss.y - s.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 36) {
          this.homingStars.splice(i, 1);
          starRemoved = true;
          this.damageBoss(s.dmg);
          this.syncHUD();
          continue;
        }
        const steer = 1850;
        s.vx += (dx / dist) * steer * dt;
        s.vy += (dy / dist) * steer * dt;
        const spd = Math.hypot(s.vx, s.vy);
        if (spd > 780) { s.vx = (s.vx / spd) * 780; s.vy = (s.vy / spd) * 780; }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      if (starRemoved && this.homingStars.length === 0 && this.state === "playing") {
        this.checkStageEnd();
      }

      // Grid jelly spring
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          cell.offsetX *= Math.pow(0.001, dt);
          cell.offsetY *= Math.pow(0.001, dt);
          cell.scale += (1 - cell.scale) * Math.min(1, dt * 14);
        }
      }

      // Flying bubble
      if (this.flying && this.state === "playing") {
        const frameDist = Math.hypot(this.flying.vx, this.flying.vy) * dt;
        const subSteps = Math.max(3, Math.ceil(frameDist / 7));
        const subDt = dt / subSteps;
        for (let s = 0; s < subSteps; s++) {
          if (!this.flying) break;
          const f = this.flying;
          f.x += f.vx * subDt;
          f.y += f.vy * subDt;
          f.trail.push({ x: f.x, y: f.y, life: 0.22 });

          if (f.x < BOARD_LEFT + R) {
            f.x = BOARD_LEFT + R; f.vx = Math.abs(f.vx); f.bounces++;
            this.wallFlashL = 1; this.wallHitYL = f.y;
            this.sound.playBounce();
          } else if (f.x > BOARD_RIGHT - R) {
            f.x = BOARD_RIGHT - R; f.vx = -Math.abs(f.vx); f.bounces++;
            this.wallFlashR = 1; this.wallHitYR = f.y;
            this.sound.playBounce();
          }
          if (f.y <= this.gridTop) { f.y = this.gridTop; this.snapFlyingBubble(); break; }

          let collided = false;
          for (let r = 0; r < MAX_ROWS; r++) {
            for (let c = 0; c < this.rowCols(r); c++) {
              if (!this.grid[r][c]) continue;
              const ctr = this.cellCenter(r, c);
              if (Math.hypot(f.x - ctr.x, f.y - ctr.y) <= COLLISION_DIST) { collided = true; break; }
            }
            if (collided) break;
          }
          if (collided) { this.snapFlyingBubble(); break; }
        }
        if (this.flying) {
          const tr = this.flying.trail;
          for (let ti = tr.length - 1; ti >= 0; ti--) {
            tr[ti].life -= dt;
            if (tr[ti].life <= 0) tr.splice(ti, 1);
          }
        }
      }

      // Falling avalanche bubbles
      for (let i = this.fallingBubbles.length - 1; i >= 0; i--) {
        const b = this.fallingBubbles[i];
        b.vy += 1250 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vrot * dt;
        if (b.y > H - 60) {
          this.sound.playCoin(i);
          this.spawnVFX("vfx_coin_trail", b.x, H - 85, 85, 0.35);
          this.fallingBubbles.splice(i, 1);
        }
      }

      this.updatePet(dt);

      for (let i = this.vfxList.length - 1; i >= 0; i--) {
        this.vfxList[i].life -= dt;
        if (this.vfxList[i].life <= 0) this.vfxList.splice(i, 1);
      }
      for (let i = this.popTexts.length - 1; i >= 0; i--) {
        const t = this.popTexts[i];
        t.y -= 42 * dt; t.life -= dt;
        if (t.life <= 0) this.popTexts.splice(i, 1);
      }
    }

    updatePet(dt) {
      const p = this.pet;
      if (p.poseTimer > 0) p.poseTimer -= dt;

      const targetCoin = this.beachCoins.find((c) => !c.collected);
      if (targetCoin && this.state === "playing") {
        const dx = targetCoin.x - p.x;
        p.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) < 22) {
          targetCoin.collected = true;
          this.sound.playCoin(Math.floor(Math.random() * 5));
          this.spawnVFX("vfx_star_burst", targetCoin.x, targetCoin.y - 16, 65, 0.3);
          p.pose = "08_collect";
          p.poseTimer = 0.28;
        } else {
          p.x += Math.sign(dx) * 340 * dt;
          p.pose = Math.floor(this.time * 8) % 2 === 0 ? "07_run" : "08_collect";
        }
        return;
      }

      if (this.beachCoins.length > 0 && !targetCoin) this.beachCoins = [];
      if (Math.abs(p.x - PET_HOME_X) > 4) {
        const dx = PET_HOME_X - p.x;
        p.facing = dx >= 0 ? 1 : -1;
        p.x += Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
        p.pose = "07_run";
        return;
      }
      p.x = PET_HOME_X;
      p.facing = 1;

      if (this.state === "victory") p.pose = "06_victory";
      else if (this.state === "gameover") p.pose = "09_danger";
      else if (this.feverActive) p.pose = "05_fever";
      else if (p.poseTimer <= 0) {
        let lowestRow = -1;
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) if (this.grid[r][c]) lowestRow = Math.max(lowestRow, r);
        }
        const lowAmmo = this.stageCfg.mode !== "timed" && this.shotsLeft <= 4;
        const lowTime = this.stageCfg.mode === "timed" && this.timeLeft <= 10;
        if (lowAmmo || lowTime || lowestRow >= this.dangerRow - 2) p.pose = "09_danger";
        else if (this.isPointerDown) p.pose = "02_aim";
        else p.pose = "01_idle";
      }
    }

    // --- Render Loop ---
    draw() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // 1. Full-Viewport Edge-to-Edge Background (with smooth Fever crossfade)
      const bgNormal = this.assets.get(`bg_${this.theme}_normal`);
      const bgFever = this.assets.get(`bg_${this.theme}_fever`);
      this.drawCoverImage(ctx, bgNormal, this.viewW, this.viewH);
      if (bgFever && this.feverBlend > 0.01) {
        ctx.save();
        ctx.globalAlpha = this.feverBlend;
        this.drawCoverImage(ctx, bgFever, this.viewW, this.viewH);
        ctx.restore();
      }

      // 寬螢幕左右柔和景深遮罩，讓中央主盤面更聚焦
      if (this.offsetX > 20) {
        const edgeGradL = ctx.createLinearGradient(0, 0, this.offsetX + 20, 0);
        edgeGradL.addColorStop(0, this.theme === "dark" ? "rgba(7,11,26,0.52)" : "rgba(15,23,42,0.16)");
        edgeGradL.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = edgeGradL;
        ctx.fillRect(0, 0, this.offsetX + 20, this.viewH);

        const edgeGradR = ctx.createLinearGradient(this.viewW, 0, this.viewW - this.offsetX - 20, 0);
        edgeGradR.addColorStop(0, this.theme === "dark" ? "rgba(7,11,26,0.52)" : "rgba(15,23,42,0.16)");
        edgeGradR.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = edgeGradR;
        ctx.fillRect(this.viewW - this.offsetX - 20, 0, this.offsetX + 20, this.viewH);
      }

      // 切換至左機台（泡泡射擊）600×800 座標系
      ctx.save();
      ctx.translate(this.offsetX, this.offsetY);
      ctx.scale(this.scale, this.scale);

      if (this.shakeTime > 0) {
        ctx.translate((Math.random() - 0.5) * this.shakeMag * 2, (Math.random() - 0.5) * this.shakeMag * 2);
      }

      // Precompute aim path once so side walls can reactively glow on bank shots
      const aimPts = this.state === "playing" && !this.settling && !this.flying && !this.aimCanceled
        ? this.computeAimPath()
        : null;

      // 2. Dynamic Frameless Playfield Guides (top glow line, reactive bounce walls, danger line)
      this.drawPlayfieldGuides(ctx, aimPts);

      // 2.5 Boss Arena (if Stage 10)
      if (this.boss) this.drawBoss(ctx);

      // 3. Grid Bubbles
      const bubbleDrawSize = DIAM * (256 / 176);
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          const ctr = this.cellCenter(r, c);
          const img = this.assets.get(`bubble_${cell.type}`);
          const sz = bubbleDrawSize * cell.scale;
          if (img) ctx.drawImage(img, ctr.x + cell.offsetX - sz / 2, ctr.y + cell.offsetY - sz / 2, sz, sz);
          if (cell.type === "ice" && cell.hp === 1) {
            ctx.save();
            ctx.strokeStyle = "rgba(255,255,255,0.9)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(ctr.x - 10, ctr.y - 8);
            ctx.lineTo(ctr.x + 2, ctr.y + 4);
            ctx.lineTo(ctr.x + 12, ctr.y - 6);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 4. Aim Path
      if (this.state === "playing" && !this.flying) {
        if (this.aimCanceled) {
          ctx.save();
          ctx.font = '900 19px "PingFang TC", "Microsoft JhengHei", sans-serif';
          ctx.textAlign = "center";
          ctx.lineWidth = 4;
          ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
          ctx.strokeText("放開取消發射", LAUNCHER_X, LAUNCHER_Y - 76);
          ctx.fillStyle = "#fca5a5";
          ctx.fillText("放開取消發射", LAUNCHER_X, LAUNCHER_Y - 76);
          ctx.restore();
        } else if (aimPts) {
          this.drawAimPath(ctx, aimPts);
        }
      }

      // 5. Flying Bubble
      if (this.flying) {
        const f = this.flying;
        for (const t of f.trail) {
          ctx.save();
          ctx.globalAlpha = (t.life / 0.22) * 0.45;
          ctx.fillStyle = this.feverActive ? "#fde047" : COLOR_HEX[f.type] || "#fff";
          ctx.beginPath();
          ctx.arc(t.x, t.y, 10 * (t.life / 0.22), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const img = this.assets.get(`bubble_${f.type}`);
        if (img) ctx.drawImage(img, f.x - bubbleDrawSize / 2, f.y - bubbleDrawSize / 2, bubbleDrawSize, bubbleDrawSize);
      }

      // 6. Falling Bubbles & Homing Stars
      for (const b of this.fallingBubbles) {
        const img = this.assets.get(`bubble_${b.type}`);
        if (!img) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.drawImage(img, -bubbleDrawSize / 2, -bubbleDrawSize / 2, bubbleDrawSize, bubbleDrawSize);
        ctx.restore();
      }
      const starImg = this.assets.get(`icon_star_on_${this.theme}`);
      for (const s of this.homingStars) {
        if (!starImg) continue;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(this.time * 10);
        ctx.drawImage(starImg, -15, -15, 30, 30);
        ctx.restore();
      }

      // 7. Beach Coins
      const coinImg = this.assets.get(`icon_coin_${this.theme}`);
      for (const c of this.beachCoins) {
        if (c.collected || !coinImg) continue;
        ctx.drawImage(coinImg, c.x - 16, c.y - 16 + Math.sin(this.time * 7 + c.bob) * 4, 32, 32);
      }

      // 8. Launcher, Next Slot, Fever, Pet
      this.drawLauncher(ctx, bubbleDrawSize);
      this.drawNextSlotAndFever(ctx, bubbleDrawSize);
      this.drawPet(ctx);

      // 9. VFX
      for (const v of this.vfxList) {
        const img = this.assets.get(v.key);
        if (!img) continue;
        const prog = 1 - v.life / v.maxLife;
        const s = v.size * (0.55 + prog * 0.75);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(prog, 1.5));
        ctx.translate(v.x, v.y);
        ctx.rotate(v.rot + prog * 0.4);
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }

      // 10. Floating Texts
      for (const t of this.popTexts) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.6);
        ctx.font = `900 ${t.size}px "PingFang TC", "Microsoft JhengHei", sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }

      ctx.restore(); // end left cabinet transform

      // 11. 雙機台透明蘇打傳送管、回流管與彈珠飛行粒子
      if (this.layout && this.state !== "title") {
        this.drawSodaTubes(ctx);

        // 12. 右機台由 Three.js 獨立渲染於 #pinball-3d-stage；手機直立模式補畫側邊編輯提示
        if (this.pinball && this.layout.mode === "stacked" && this.state === "playing") {
          this.drawStackedSideBadges(ctx, this.layout.right);
        }

        // 13. Boss 巨型蘇打重砲彈（螢幕座標從右機台飛向左機台 Boss）
        for (const c of this.bossCannons) {
          ctx.save();
          ctx.fillStyle = "rgba(249, 115, 22, 0.35)";
          ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.beginPath(); ctx.arc(c.x, c.y, 15, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.font = "18px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("💥", c.x, c.y + 1);
          ctx.restore();
        }
      }

      ctx.restore(); // end dpr transform
    }

    drawSodaTubes(ctx) {
      const L = this.layout;
      const isDark = this.theme === "dark";
      const drawPipe = (t, width, color, alpha) => {
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = isDark ? `rgba(15,23,42,${alpha * 0.7})` : `rgba(255,255,255,${alpha * 0.55})`;
        ctx.lineWidth = width + 6;
        ctx.beginPath();
        ctx.moveTo(t.sx, t.sy);
        ctx.bezierCurveTo(t.c1x, t.c1y, t.c2x, t.c2y, t.ex, t.ey);
        ctx.stroke();

        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = width;
        ctx.setLineDash([14, 14]);
        ctx.lineDashOffset = -this.time * 68;
        ctx.stroke();
        ctx.restore();
      };

      drawPipe(L.tube, L.isCompact ? 9 : 14, this.feverActive ? "#fde047" : "#38bdf8", 0.52);
      drawPipe(L.returnTube, L.isCompact ? 4 : 6, "#34d399", 0.28);

      // 管線內飛行中的彈珠
      for (const p of this.tubeParticles) {
        const pt = BubbleGame.Layout.evalBezier(p.t, L.tube);
        const def = BubbleGame.MARBLE_DEFS && BubbleGame.MARBLE_DEFS[p.type];
        const col = def ? def.color : "#38bdf8";
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, L.isCompact ? 5.5 : 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      // 回流管粒子
      for (const p of this.returnParticles) {
        const pt = BubbleGame.Layout.evalBezier(p.t, L.returnTube);
        ctx.fillStyle = p.kind === "ammo" ? "#34d399" : "#fb923c";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, L.isCompact ? 5 : 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawStackedSideBadges(ctx, rr) {
      const rightSpace = this.viewW - (rr.x + rr.w);
      if (rightSpace < 58) return;
      const bx = rr.x + rr.w + 8;
      const bw = Math.min(88, rightSpace - 14);
      const isDark = this.theme === "dark";

      // 編輯彈珠台提示
      const by = rr.y + rr.h / 2 - 22;
      ctx.save();
      ctx.fillStyle = isDark ? "rgba(15,23,42,0.82)" : "rgba(255,255,255,0.88)";
      ctx.strokeStyle = isDark ? "rgba(125,211,252,0.6)" : "rgba(245,158,11,0.55)";
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, bx, by, bw, 44, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 12px "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = isDark ? "#f8fafc" : "#0f172a";
      ctx.fillText("⚙️ 編輯", bx + bw / 2, by + 18);
      ctx.font = '800 10.5px "PingFang TC", sans-serif';
      ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
      ctx.fillText("點機台", bx + bw / 2, by + 34);
      ctx.restore();
    }

    drawPlayfieldGuides(ctx, aimPts) {
      const topY = this.gridTop - R - 4;
      const botY = LAUNCHER_Y - 24;
      const dY = this.dangerY();
      const isDark = this.theme === "dark";
      const isWide = this.offsetX > 20;
      const rgb = isDark ? "125,211,252" : "255,255,255";
      const feverRgb = this.feverActive ? "253,224,71" : rgb;

      // Detect aim-path wall bounce Y positions (interior vertices of aimPts)
      const aimHitsL = [];
      const aimHitsR = [];
      if (aimPts && aimPts.length > 2) {
        for (let i = 1; i < aimPts.length - 1; i++) {
          const p = aimPts[i];
          if (Math.abs(p.x - (BOARD_LEFT + R)) <= 1.5) aimHitsL.push(p.y);
          else if (Math.abs(p.x - (BOARD_RIGHT - R)) <= 1.5) aimHitsR.push(p.y);
        }
      }

      ctx.save();

      // 1. Top ceiling luminous line + whisper-soft downward mist (anchors row 0 & Boss)
      const mist = ctx.createLinearGradient(0, topY, 0, topY + 14);
      mist.addColorStop(0, `rgba(${feverRgb}, ${isDark ? 0.14 : 0.16})`);
      mist.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = mist;
      ctx.fillRect(BOARD_LEFT + 8, topY, BOARD_W - 16, 14);

      const topPeak = this.boss ? (isDark ? 0.68 : 0.82) : (isDark ? 0.45 : 0.62);
      const topGrad = ctx.createLinearGradient(BOARD_LEFT - 4, 0, BOARD_RIGHT + 4, 0);
      topGrad.addColorStop(0, `rgba(${feverRgb}, 0)`);
      topGrad.addColorStop(0.14, `rgba(${feverRgb}, ${topPeak * 0.7})`);
      topGrad.addColorStop(0.5, `rgba(${feverRgb}, ${topPeak})`);
      topGrad.addColorStop(0.86, `rgba(${feverRgb}, ${topPeak * 0.7})`);
      topGrad.addColorStop(1, `rgba(${feverRgb}, 0)`);
      ctx.strokeStyle = topGrad;
      ctx.lineWidth = this.boss ? 2.5 : 2;
      ctx.beginPath();
      ctx.moveTo(BOARD_LEFT - 4, topY);
      ctx.lineTo(BOARD_RIGHT + 4, topY);
      ctx.stroke();

      // 2. Reactive left & right bounce walls (subtle idle, bright on aim bounce or impact)
      const drawWall = (wx, aimHits, flash, hitY) => {
        const idle = isWide ? (isDark ? 0.16 : 0.14) : (isDark ? 0.08 : 0.06);
        const active = Math.min(0.92, idle + (aimHits.length > 0 ? 0.28 : 0) + flash * 0.52);
        const wGrad = ctx.createLinearGradient(0, topY, 0, botY);
        wGrad.addColorStop(0, `rgba(${feverRgb}, 0)`);
        wGrad.addColorStop(0.1, `rgba(${feverRgb}, ${active})`);
        wGrad.addColorStop(0.82, `rgba(${feverRgb}, ${active * 0.85})`);
        wGrad.addColorStop(1, `rgba(${feverRgb}, 0)`);
        ctx.strokeStyle = wGrad;
        ctx.lineWidth = aimHits.length > 0 || flash > 0.05 ? 2 : 1.5;
        ctx.beginPath();
        ctx.moveTo(wx, topY);
        ctx.lineTo(wx, botY);
        ctx.stroke();

        // Localized glow at predicted aim bounce points
        for (const ay of aimHits) {
          const span = 54;
          const ag = ctx.createLinearGradient(0, ay - span, 0, ay + span);
          ag.addColorStop(0, `rgba(${feverRgb}, 0)`);
          ag.addColorStop(0.5, `rgba(${feverRgb}, ${isDark ? 0.55 : 0.72})`);
          ag.addColorStop(1, `rgba(${feverRgb}, 0)`);
          ctx.strokeStyle = ag;
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(wx, ay - span);
          ctx.lineTo(wx, ay + span);
          ctx.stroke();

          ctx.fillStyle = `rgba(255,255,255,0.9)`;
          ctx.beginPath();
          ctx.arc(wx, ay, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Expanding bright flash when a flying bubble bounces off the wall
        if (flash > 0.01) {
          const span = 60 + (1 - flash) * 48;
          const fg = ctx.createLinearGradient(0, hitY - span, 0, hitY + span);
          fg.addColorStop(0, `rgba(${feverRgb}, 0)`);
          fg.addColorStop(0.5, `rgba(${feverRgb}, ${0.8 * flash})`);
          fg.addColorStop(1, `rgba(${feverRgb}, 0)`);
          ctx.strokeStyle = fg;
          ctx.lineWidth = 10 * flash;
          ctx.beginPath();
          ctx.moveTo(wx, hitY - span);
          ctx.lineTo(wx, hitY + span);
          ctx.stroke();

          const core = ctx.createLinearGradient(0, hitY - span * 0.6, 0, hitY + span * 0.6);
          core.addColorStop(0, "rgba(255,255,255,0)");
          core.addColorStop(0.5, `rgba(255,255,255,${0.95 * flash})`);
          core.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = core;
          ctx.lineWidth = 3 * flash;
          ctx.beginPath();
          ctx.moveTo(wx, hitY - span * 0.6);
          ctx.lineTo(wx, hitY + span * 0.6);
          ctx.stroke();
        }
      };

      drawWall(BOARD_LEFT - 2, aimHitsL, this.wallFlashL, this.wallHitYL);
      drawWall(BOARD_RIGHT + 2, aimHitsR, this.wallFlashR, this.wallHitYR);

      // 3. Bottom danger line (delicate faded dash normally; pulsing red glow in danger)
      let lowestRow = -1;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          if (this.grid[r][c]) lowestRow = Math.max(lowestRow, r);
        }
      }
      const inDanger =
        (this.stageCfg.mode !== "timed" && this.shotsLeft <= 4) ||
        (this.stageCfg.mode === "timed" && this.timeLeft <= 10) ||
        lowestRow >= this.dangerRow - 2;

      ctx.setLineDash([8, 8]);
      if (inDanger) {
        const pulse = 0.55 + 0.45 * Math.sin(this.time * 7);
        ctx.strokeStyle = `rgba(239,68,68,${0.25 * pulse})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(BOARD_LEFT + 6, dY);
        ctx.lineTo(BOARD_RIGHT - 6, dY);
        ctx.stroke();

        ctx.strokeStyle = `rgba(248,113,113,${0.55 + 0.4 * pulse})`;
        ctx.lineWidth = 2.2;
      } else {
        const dGrad = ctx.createLinearGradient(BOARD_LEFT, 0, BOARD_RIGHT, 0);
        dGrad.addColorStop(0, "rgba(255,255,255,0)");
        dGrad.addColorStop(0.12, `rgba(${rgb},${isDark ? 0.2 : 0.24})`);
        dGrad.addColorStop(0.88, `rgba(${rgb},${isDark ? 0.2 : 0.24})`);
        dGrad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = dGrad;
        ctx.lineWidth = 1.6;
      }
      ctx.beginPath();
      ctx.moveTo(BOARD_LEFT + 6, dY);
      ctx.lineTo(BOARD_RIGHT - 6, dY);
      ctx.stroke();

      ctx.restore();
    }

    drawBoss(ctx) {
      const b = this.boss;
      const img = this.assets.get(`boss_slime_${b.state}`) || this.assets.get("boss_slime_idle");
      const squish = b.state === "hit" ? 0.12 : 0.04;
      const sx = 1 + Math.sin(this.time * (b.state === "hit" ? 26 : 5)) * squish;
      const sy = 1 - Math.sin(this.time * (b.state === "hit" ? 26 : 5)) * squish;
      const size = 122;

      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(sx, sy);
      if (img) ctx.drawImage(img, -size / 2, -size * 0.78, size, size);
      ctx.restore();

      // Boss HP & Shield Bars
      const barW = 280;
      const bx = W / 2 - barW / 2;
      const by = 46;
      ctx.save();
      // HP Bar
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      this.roundRect(ctx, bx, by, barW, 18, 9);
      ctx.fill();
      const hpPct = Math.max(0, b.hp / b.maxHp);
      if (hpPct > 0) {
        const g = ctx.createLinearGradient(bx, by, bx + barW, by);
        g.addColorStop(0, "#fb7185");
        g.addColorStop(1, "#f43f5e");
        ctx.fillStyle = g;
        this.roundRect(ctx, bx + 2, by + 2, (barW - 4) * hpPct, 14, 7);
        ctx.fill();
      }
      // Shield Bar (cyan)
      if (b.shield > 0) {
        const shPct = b.shield / b.maxShield;
        ctx.fillStyle = "#38bdf8";
        this.roundRect(ctx, bx + 2, by + 19, (barW - 4) * shPct, 7, 3.5);
        ctx.fill();
      }
      ctx.font = '900 14px "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "rgba(15,23,42,0.85)";
      ctx.lineWidth = 3;
      const lbl = b.vulnerableTimer > 0
        ? `👑 果凍史萊姆王（破盾易傷 ${Math.ceil(b.vulnerableTimer)}s）`
        : `👑 果凍史萊姆王 HP ${b.hp}/${b.maxHp}`;
      ctx.strokeText(lbl, W / 2, by - 4);
      ctx.fillText(lbl, W / 2, by - 4);
      ctx.restore();
    }

    drawAimPath(ctx, pts) {
      if (pts.length < 2) return;
      ctx.save();
      let dotIdx = 0;
      const spacing = 16;
      const phase = (this.time * 55) % spacing;
      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i], p2 = pts[i + 1];
        const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const steps = Math.floor(segLen / spacing);
        for (let s = 0; s <= steps; s++) {
          const dist = s * spacing + phase;
          if (dist > segLen) continue;
          const ratio = dist / segLen;
          const x = p1.x + (p2.x - p1.x) * ratio;
          const y = p1.y + (p2.y - p1.y) * ratio;
          ctx.fillStyle = this.feverActive
            ? `hsl(${(this.time * 240 + dotIdx * 24) % 360}, 95%, 68%)`
            : COLOR_HEX[this.currentBubble] || "#fff";
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, 4.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          dotIdx++;
        }
      }
      const end = pts[pts.length - 1];
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(end.x, end.y, R * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    drawLauncher(ctx, bubbleDrawSize) {
      const barrelImg = this.assets.get(`launcher_barrel_${this.theme}`);
      const baseImg = this.assets.get(`launcher_base_${this.theme}`);
      if (barrelImg) {
        const bW = 104;
        const bH = bW * (barrelImg.height / barrelImg.width);
        const pivotRatioY = this.theme === "light" ? 0.62 : 0.64;
        ctx.save();
        ctx.translate(LAUNCHER_X, LAUNCHER_Y);
        ctx.rotate(this.aimAngle + Math.PI / 2);
        ctx.translate(0, this.barrelRecoil);
        ctx.drawImage(barrelImg, -bW / 2, -bH * pivotRatioY, bW, bH);
        ctx.restore();
      }
      if (baseImg) {
        const baseW = 122;
        const baseH = baseW * (baseImg.height / baseImg.width);
        ctx.drawImage(baseImg, LAUNCHER_X - baseW / 2, LAUNCHER_Y - baseH * 0.32, baseW, baseH);
      }
      if (!this.flying) {
        const showType = this.feverActive && COLORS.includes(this.currentBubble) ? "rainbow" : this.currentBubble;
        const curImg = this.assets.get(`bubble_${showType}`);
        if (curImg) {
          const s = bubbleDrawSize * 0.86;
          ctx.drawImage(curImg, LAUNCHER_X - s / 2, LAUNCHER_Y - s / 2 + 2, s, s);
        }
      }
    }

    drawNextSlotAndFever(ctx, bubbleDrawSize) {
      const slotImg = this.assets.get(`next_slot_${this.theme}`);
      if (slotImg) ctx.drawImage(slotImg, NEXT_SLOT_X - 27, NEXT_SLOT_Y - 74, 54, 148);
      const slotYs = [NEXT_SLOT_Y - 41, NEXT_SLOT_Y, NEXT_SLOT_Y + 41];
      for (let i = 0; i < 3; i++) {
        const img = this.assets.get(`bubble_${this.queue[i]}`);
        if (img) {
          const s = bubbleDrawSize * (i === 0 ? 0.64 : 0.54);
          ctx.drawImage(img, NEXT_SLOT_X - s / 2, slotYs[i] - s / 2, s, s);
        }
      }

      ctx.save();
      const barW = 28, barH = 144;
      const bx = FEVER_BAR_X - barW / 2, by = FEVER_BAR_Y - barH / 2;
      ctx.fillStyle = this.theme === "light" ? "rgba(255,252,245,0.88)" : "rgba(15,23,42,0.88)";
      ctx.strokeStyle = this.feverActive ? "#fde047" : this.theme === "light" ? "#d4b483" : "#64748b";
      ctx.lineWidth = this.feverActive ? 4 : 3;
      this.roundRect(ctx, bx, by, barW, barH, 12);
      ctx.fill();
      ctx.stroke();

      const pct = Math.max(0, Math.min(1, this.fever / 100));
      if (pct > 0.01) {
        const pad = 4;
        const fh = (barH - pad * 2) * pct;
        const fy = by + barH - pad - fh;
        const grad = ctx.createLinearGradient(bx, by + barH, bx, by);
        grad.addColorStop(0, "#ec4899");
        grad.addColorStop(0.25, "#f59e0b");
        grad.addColorStop(0.5, "#10b981");
        grad.addColorStop(0.75, "#38bdf8");
        grad.addColorStop(1, "#a855f7");
        ctx.fillStyle = grad;
        if (this.feverActive) {
          ctx.save();
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = "#f472b6";
          this.roundRect(ctx, bx - 4, fy - 4, barW + 8, fh + 8, 12);
          ctx.fill();
          ctx.restore();
          ctx.fillStyle = grad;
        }
        this.roundRect(ctx, bx + pad, fy, barW - pad * 2, fh, 8);
        ctx.fill();
      }
      ctx.font = '900 14px "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = this.feverActive ? "#fde047" : "#ffffff";
      ctx.strokeStyle = "rgba(15,23,42,0.85)";
      ctx.lineWidth = 3;
      const txt = this.feverActive ? "FEVER!" : `${Math.floor(this.fever)}%`;
      ctx.strokeText(txt, FEVER_BAR_X, by - 7);
      ctx.fillText(txt, FEVER_BAR_X, by - 7);
      ctx.restore();
    }

    drawPet(ctx) {
      const p = this.pet;
      const img = this.assets.get(`pet_${this.petId}_${p.pose}`) || this.assets.get(`pet_${this.petId}_01_idle`);
      if (!img) return;
      const size = 142;
      const bounceSpeed = this.feverActive ? 11 : p.pose === "09_danger" ? 18 : 4.2;
      const bounceAmp = this.feverActive ? 8 : p.pose === "09_danger" ? 2 : 4;
      const bobY = Math.abs(Math.sin(this.time * bounceSpeed)) * -bounceAmp;
      const shakeX = p.pose === "09_danger" ? Math.sin(this.time * 42) * 3 : 0;

      ctx.save();
      ctx.translate(p.x + shakeX, p.y + bobY);
      if (this.petSkillCharge >= 100 && this.state === "playing") {
        const pulse = 0.24 + 0.12 * Math.sin(this.time * 8);
        ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, -size * 0.48, size * 0.46, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.scale(p.facing, 1);
      ctx.drawImage(img, -size / 2, -size * 0.9375, size, size);
      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }

    loop(ts) {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.update(dt);
      this.draw();
      requestAnimationFrame(this.loop);
    }
  }

  BubbleGame.GameEngine = GameEngine;
})(window);
