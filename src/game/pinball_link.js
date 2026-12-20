// src/game/pinball_link.js
// GameEngine 方法群組：左右雙機台串接：泡泡消除 → 蘇打管彈珠、彈珠台回流效果、共振波與 3D 機台同步
// 由 engine.js 掛到 GameEngine.prototype（方法內的 this 即遊戲引擎本體）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const { W, MAX_ROWS, LAUNCHER_X, LAUNCHER_Y, COLORS } = BubbleGame.GameConst;

  BubbleGame.EngineParts = BubbleGame.EngineParts || {};
  BubbleGame.EngineParts.pinball_link = {
    // --- Dual-Cabinet Transfer & Feedback ---
    queueMarbles(type, count = 1, opts = {}) {
      const n = Math.max(0, Math.min(40, Math.floor(count)));
      if (n <= 0) return;
      for (let i = 0; i < n; i++) {
        this.tubeQueue.push({ type, opts: Object.assign({}, opts) });
      }
      this.sound && this.sound.playTubeSuck();
    },

    applyReturnEffect(kind) {
      if (this.state !== "playing") return;
      if (kind === "ammo") {
        if (this.stageCfg.mode === "timed") {
          this.timeLeft += 2;
          this.spawnPopText("🫧 +2 秒!", LAUNCHER_X, LAUNCHER_Y - 82, "#74a67d", 22);
        } else {
          this.shotsLeft += 1;
          this.settling = false;
          this.settlingTimer = 0;
          this.settlingFast = false;
          if (this.pinball) this.pinball.setRushMode(false, false);
          this.spawnPopText("🫧 回充 +1 球!", LAUNCHER_X, LAUNCHER_Y - 82, "#74a67d", 22);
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
          this.spawnPopText("💣 送達!", ctr.x, ctr.y - 16, "#d97a4a", 20);
        }
      }
    },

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
      this.spawnPopText("⚡ 雙機台共振!", W / 2, 320, "#75b3b8", 24);
      const stars = this.clearPoppedSet(set, false);
      if (stars > 0) this.queueMarbles("starfish", stars);
      this.queueMarbles("basic", Math.max(1, lowest.length - stars));
      this.dropDisconnected();
    },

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
    },

    // --- Pinball Board-Building API ---
    syncPinballConfig() {
      if (!this.pinball) return;
      this.pinball.setActivePet(this.petId);
      this.pinball.setTheme(this.theme);
    },

    syncPinballStageVisibility() {
      if (!this.pinballStageEl) return;
      const visible = this.state !== "title" && this.state !== "map";
      this.pinballStageEl.classList.toggle("hidden", !visible);
      if (visible && this.pinball) {
        setTimeout(() => this.pinball.resize(), 30);
      }
    },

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
    },
  };
})(window);
