// src/game/engine.js
// 泡泡連環爆 × 狂熱升級 - Phase 2 深度核心引擎
// 包含：10 關小島進度、4 種關卡模式、果凍史萊姆王 Boss 戰、12 格天賦樹、3 格魔法徽章、4 隻寵物主動技能
// 引擎本體：建構、主迴圈與 update、關卡流程與結算、HUD 同步。其餘方法依職責拆在 src/game/ 其他檔案，
// 載入順序見 index.html（constants → 各方法群組 → engine）。
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const { W, H, BOARD_LEFT, BOARD_RIGHT, R, COLLISION_DIST, MAX_ROWS, LAUNCHER_X, LAUNCHER_Y, PET_HOME_X, PET_HOME_Y } = BubbleGame.GameConst;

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
            onEditEvent: (ev) => {
              if (this.ui && this.ui.onPinballEditEvent) this.ui.onPinballEditEvent(ev);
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
          this.spawnPopText("🎉 BINGO 連線大獎!", W / 2, 260, "#ebd18a", 26);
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
        this.pinball.on(EV.RETURN_EFFECT, ({ kind }) => {
          this.returnParticles.push({ kind, t: 0 });
        });
        this.pinball.on(EV.JACKPOT, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playJackpot();
          this.addCoins(16);
          this.shatterAllIceOneLayer();
          this.grantSpecialBubble("rainbow");
          this.spawnPopText("⭐ JACKPOT! 送彩虹球!", LAUNCHER_X, LAUNCHER_Y - 90, "#ebd18a", 24);
          this.syncHUD(true);
        });
        this.pinball.on(EV.CAPACITOR_BURST, () => {
          if (this.state !== "playing") return;
          if (this.sound) this.sound.playJackpot();
          this.triggerShake(9, 0.28);
          this.spawnPopText("🔋 電容滿能爆發!", W / 2, 290, "#6eb2ba", 24);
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
        this.pinball.setRushMode(true);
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
          this.pinball.setRushMode(true);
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

    loop(ts) {
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      this.update(dt);
      this.draw();
      requestAnimationFrame(this.loop);
    }
  }

  // 掛上各方法群組；名稱重複代表拆分出錯，直接報錯而不是悄悄覆蓋
  const PART_ORDER = ["save", "pinball_link", "board", "boss", "input", "render"];
  for (const partName of PART_ORDER) {
    const part = BubbleGame.EngineParts && BubbleGame.EngineParts[partName];
    if (!part) throw new Error(`[GameEngine] 缺少方法群組 src/game/${partName}.js`);
    for (const name of Object.keys(part)) {
      if (Object.prototype.hasOwnProperty.call(GameEngine.prototype, name)) {
        throw new Error(`[GameEngine] 方法重複定義：${name}（${partName}.js）`);
      }
      Object.defineProperty(GameEngine.prototype, name, { value: part[name], writable: true, configurable: true, enumerable: false });
    }
  }

  BubbleGame.GameEngine = GameEngine;
})(window);
