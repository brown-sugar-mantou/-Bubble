// src/game/input.js
// GameEngine 方法群組：玩家輸入：滑鼠／觸控瞄準、換球、鍵盤快捷鍵、發射與瞄準線預測
// 由 engine.js 掛到 GameEngine.prototype（方法內的 this 即遊戲引擎本體）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const { BOARD_LEFT, BOARD_RIGHT, R, COLLISION_DIST, MAX_ROWS, LAUNCHER_X, LAUNCHER_Y, NEXT_SLOT_X, NEXT_SLOT_Y, COLORS } = BubbleGame.GameConst;

  BubbleGame.EngineParts = BubbleGame.EngineParts || {};
  BubbleGame.EngineParts.input = {
    // --- Input Handling ---
    getScreenPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      const touch = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]);
      const clientX = touch ? touch.clientX : e.clientX;
      const clientY = touch ? touch.clientY : e.clientY;
      return { x: clientX - rect.left, y: clientY - rect.top };
    },

    getCanvasPoint(e) {
      const sp = this.getScreenPoint(e);
      return {
        x: (sp.x - this.offsetX) / this.scale,
        y: (sp.y - this.offsetY) / this.scale,
      };
    },

    updateAimFromPoint(pt) {
      const dx = pt.x - LAUNCHER_X;
      const dy = pt.y - LAUNCHER_Y;
      let angle = Math.atan2(dy, dx);
      const minA = -Math.PI + 0.22;
      const maxA = -0.22;
      if (angle > 0) angle = dx < 0 ? minA : maxA;
      else angle = Math.max(minA, Math.min(maxA, angle));
      this.aimAngle = angle;
    },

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
    },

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
    },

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
    },
  };
})(window);
