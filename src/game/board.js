// src/game/board.js
// GameEngine 方法群組：左側泡泡盤面規則：六角格、開局佈置、補排、黏附與連鎖消除、炸彈、雪崩掉落、Fever 與寵物大招
// 由 engine.js 掛到 GameEngine.prototype（方法內的 this 即遊戲引擎本體）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const { W, R, DIAM, ROW_H, GRID_X0, MAX_ROWS, LAUNCHER_X, LAUNCHER_Y, PET_HOME_X, PET_HOME_Y, COLORS } = BubbleGame.GameConst;

  BubbleGame.EngineParts = BubbleGame.EngineParts || {};
  BubbleGame.EngineParts.board = {
    // --- Hex Grid Helpers ---
    rowCols(r) {
      return r % 2 === 0 ? 9 : 8;
    },

    cellCenter(r, c) {
      const x = GRID_X0 + (r % 2 === 1 ? R : 0) + c * DIAM;
      const y = this.gridTop + r * ROW_H;
      return { x, y };
    },

    dangerY() {
      return this.gridTop + (this.dangerRow - 0.15) * ROW_H;
    },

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
    },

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
    },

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
    },

    grantSpecialBubble(type) {
      if (this.currentBubble && this.currentBubble !== type) {
        this.queue.unshift(this.currentBubble);
        this.queue.length = 3;
      }
      this.currentBubble = type;
    },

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
    },

    swapBubble() {
      if (this.state !== "playing" || this.paused || this.flying) return;
      const tmp = this.currentBubble;
      this.currentBubble = this.queue[0];
      this.queue[0] = tmp;
      this.sound.playSwap();
    },

    // --- Pet Active Skill ---
    triggerPetSkill() {
      if (this.state !== "playing" || this.paused || this.petSkillCharge < 100) return;
      this.petSkillCharge = 0;
      this.sound.playPetSkill();
      this.setPetPose("05_fever", 1.1);
      this.triggerShake(9, 0.25);

      const skillInfo = BubbleGame.PET_SKILLS[this.petId];
      this.spawnPopText(skillInfo.skillName + "!", W / 2, 300, "#ebd18a", 28);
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
          if (this.pinball) this.pinball.triggerHighTide(3.0);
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
    },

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
          this.spawnPopText("🌊 連擊滿潮增壓! 6s", W / 2, 230, "#ebd18a", 24);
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
        this.spawnPopText(label, sCtr.x, sCtr.y - 18, this.combo >= 3 ? "#ebd18a" : "#e4efe8", this.combo >= 3 ? 25 : 21);

        // 炸彈充能天賦
        const bombLv = this.tLv("bomb_1");
        const bombThreshold = Math.max(3, 7 - bombLv);
        if (bombLv > 0 && popCount >= bombThreshold && !bombTriggered) {
          this.grantSpecialBubble("bomb");
          this.spawnPopText("💣 爆破充能!", LAUNCHER_X, LAUNCHER_Y - 75, "#d9a441", 22);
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
    },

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
          this.spawnPopText("⭐ 大獎珠!", ctr.x, ctr.y - 12, "#ebd18a", 22);
        } else {
          this.spawnVFX(isBomb ? "vfx_star_burst" : "vfx_pop_splash", ctr.x, ctr.y, 95, 0.34);
        }
        this.grid[pr][pc] = null;
      }
      return starfishCount;
    },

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
          this.spawnPopText("⚠️ 壓線！-3 秒", W / 2, this.dangerY() - 18, "#d9736b", 24);
        } else {
          this.shotsLeft = Math.max(0, this.shotsLeft - 3);
          this.spawnPopText("⚠️ 壓線！-3 球", W / 2, this.dangerY() - 18, "#d9736b", 24);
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
            this.spawnPopText("👑 史萊姆王凍結了彈珠台機關！", W / 2, this.boss.y + 42, "#a9cfd2", 20);
          } else {
            this.spawnPopText("👑 史萊姆王搗蛋！", this.boss.x, this.boss.y + 42, "#d98ea0", 20);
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
    },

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
    },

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
    },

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
            this.spawnPopText("⭐ 大獎珠!", ctr.x, ctr.y, "#ebd18a", 22);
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

        this.spawnPopText(`🌊 雪崩 → ×${droppedCount} 🫧`, W / 2, 350, "#75b3b8", 26);
        this.triggerShake(7, 0.2);

        for (let i = 0; i < Math.min(5, droppedCount); i++) {
          this.beachCoins.push({
            x: 150 + Math.random() * 300,
            y: PET_HOME_Y - 12 - Math.random() * 14,
            collected: false, bob: Math.random() * 6,
          });
        }
      }
    },

    addFever(amount) {
      if (this.feverActive) return;
      this.fever = Math.min(100, this.fever + amount);
      if (this.fever >= 100) this.triggerFever();
    },

    triggerFever() {
      this.feverActive = true;
      this.feverDuration = 6 + this.tLv("fever_2") * 1.2;
      this.feverTimer = this.feverDuration;
      this.sound.playFeverStart();
      this.sound.setFever(true);
      this.triggerShake(8, 0.3);
      this.spawnVFX("vfx_rainbow_ring", LAUNCHER_X, LAUNCHER_Y - 120, 420, 0.7);
      this.spawnVFX("vfx_confetti", W / 2, 260, 460, 0.9);
      this.spawnPopText("🌈 FEVER TIME!! 分數×2", W / 2, 260, "#ebd18a", 28);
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
    },
  };
})(window);
