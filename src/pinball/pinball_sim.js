// src/pinball/pinball_sim.js
// 層級 3：純 2D 固定步長物理與落洞得分規則引擎（零 Three.js / DOM 依賴）
// 規則：釘陣與導流件負責彈跳與乘區；彈珠掉入分數洞後螺旋吸入 0.18s、得分並消失
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const FIXED_DT = 1 / 120;
  const GRAVITY = 14.2;
  const MAX_SPEED = 18.0;
  const WALL_RESTITUTION = 0.72;
  const PEG_RESTITUTION = 0.78;
  const CAPTURE_DURATION = 0.18;

  class PinballSim {
    constructor({ bus, state }) {
      this.bus = bus;
      this.state = state;
      this.board = state.buildRuntimeBoard();

      this.mode = "play"; // "play" | "edit" | "paused"
      this.time = 0;
      this._acc = 0;
      this._ballSeq = 1;

      this.balls = [];
      this.feverActive = false;
      this.trampolineTimer = 0;
      this.keeperBoostTimer = 0;
      this.disableKeepers = false;
      this.rushGravity = false;

      this.goalie = {
        x: 0,
        y: this.board.bounds.goalieY,
        radius: 0.56,
        cooldown: 0,
      };

      this.bus.on(Pinball.EVENTS.BOARD_REBUILT, ({ runtimeBoard }) => {
        this.board = runtimeBoard;
      });
    }

    resetRun() {
      this.board = this.state.buildRuntimeBoard();
      this.balls = [];
      this.feverActive = false;
      this.trampolineTimer = 0;
      this.keeperBoostTimer = 0;
      this.disableKeepers = false;
      this.rushGravity = false;
      this.bus.emit(Pinball.EVENTS.BOARD_REBUILT, { runtimeBoard: this.board });
    }

    setMode(mode) {
      if (this.mode === mode) return;
      this.mode = mode;
      this.bus.emit(Pinball.EVENTS.MODE_CHANGED, { mode });
    }

    setFeverActive(active) {
      const next = Boolean(active);
      if (this.feverActive !== next) {
        this.feverActive = next;
        if (next) this.openShellJackpot(6.0);
        this.bus.emit(Pinball.EVENTS.FEVER_CHANGED, { active: next });
      }
    }

    activateTrampoline(duration = 7.0) {
      this.trampolineTimer = Math.max(this.trampolineTimer, duration);
      this.openShellJackpot(duration);
    }

    boostKeepers(duration = 3.0) {
      this.keeperBoostTimer = Math.max(this.keeperBoostTimer, duration);
    }

    isTrampolineActive() {
      return !this.rushGravity && (this.feverActive || this.trampolineTimer > 0);
    }

    hasActiveBalls() {
      return this.balls.length > 0;
    }

    openShellJackpot(duration = 5.0) {
      for (const h of this.board.holes) {
        if (h.effect === "jackpot") {
          h.shellOpenUntil = Math.max(h.shellOpenUntil, this.time + duration);
        }
      }
    }

    lockRandomGadget(turns = 3) {
      const pool = [...this.board.gadgets, ...this.board.holes.filter((h) => h.group === "midHoles")];
      const unlocked = pool.filter((x) => (x.lockedTurns || 0) <= 0);
      if (unlocked.length === 0) return false;
      const target = unlocked[Math.floor(Math.random() * unlocked.length)];
      target.lockedTurns = turns;
      return true;
    }

    tickLocks() {
      for (const h of this.board.holes) {
        if (h.lockedTurns > 0) h.lockedTurns--;
      }
      for (const g of this.board.gadgets) {
        if (g.lockedTurns > 0) g.lockedTurns--;
      }
    }

    spawnBall(rawType = "soda", opts = {}) {
      const typeId = Pinball.BALL_ALIAS[rawType] || "soda";
      const spec = Pinball.BALL_TYPES[typeId] || Pinball.BALL_TYPES.soda;
      const b = this.board.bounds;

      // 同屏最多保留 48 顆彈珠確保 iOS 順跑 60fps
      if (this.balls.length >= 48) {
        const oldest = this.balls.find((x) => !x.capturing);
        if (oldest) oldest.scoreMult = Math.min(48, oldest.scoreMult + spec.scoreMult * 0.6);
        return;
      }

      const multAdd = opts.multAdd || 0;
      const multScale = opts.multScale || 1;
      const baseScale = opts.baseScale || 1;

      if (typeId === "gold") this.openShellJackpot(4.5);

      const jitterX = (Math.random() - 0.5) * 0.5;
      const ball = {
        id: this._ballSeq++,
        type: spec.id,
        x: b.spawnX + jitterX,
        y: b.spawnY,
        vx: 2.8 + Math.random() * 4.2,
        vy: 0.6 + Math.random() * 1.1,
        radius: spec.radius,
        scoreMult: Math.min(40, (spec.scoreMult + multAdd) * multScale),
        baseScale,
        coinBonus: spec.coinBonus || 0,
        extraLivesInHole: spec.extraLivesInHole || 0,
        isJackpot: Boolean(spec.isJackpot),
        gadgetCooldowns: {},
        capturing: null,
        removed: false,
      };
      this.balls.push(ball);
      this.bus.emit(Pinball.EVENTS.BALL_SPAWNED, { ball });
    }

    update(dt) {
      if (this.mode !== "play") return;
      const clampedDt = Math.min(0.05, Math.max(0, dt));
      this._acc += clampedDt;
      while (this._acc >= FIXED_DT) {
        this._step(FIXED_DT);
        this._acc -= FIXED_DT;
      }
    }

    _step(dt) {
      this.time += dt;
      if (this.trampolineTimer > 0) this.trampolineTimer = Math.max(0, this.trampolineTimer - dt);
      if (this.keeperBoostTimer > 0) this.keeperBoostTimer = Math.max(0, this.keeperBoostTimer - dt);

      this._updateGoalie(dt);

      const b = this.board.bounds;
      const grav = this.rushGravity ? GRAVITY * 2.1 : GRAVITY;
      const trampOn = this.isTrampolineActive();

      for (const ball of this.balls) {
        if (ball.removed) continue;

        // 1. 漏斗螺旋吸入動畫
        if (ball.capturing) {
          ball.capturing.elapsed += dt * (this.rushGravity ? 2.0 : 1.0);
          const t = Math.min(1, ball.capturing.elapsed / ball.capturing.duration);
          const hole = ball.capturing.hole;
          const angle = t * Math.PI * 2.5;
          const shrink = 1 - t;
          const dx = ball.capturing.startX - hole.x;
          const dy = ball.capturing.startY - hole.y;
          ball.x = hole.x + (dx * Math.cos(angle) - dy * Math.sin(angle)) * shrink;
          ball.y = hole.y + (dx * Math.sin(angle) + dy * Math.cos(angle)) * shrink;
          if (t >= 1) this._resolveHoleScore(ball, hole);
          continue;
        }

        // 2. 重力與速度積分
        ball.vy += grav * dt;
        const maxSpd = this.rushGravity ? MAX_SPEED * 1.4 : MAX_SPEED;
        const spd = Math.hypot(ball.vx, ball.vy);
        if (spd > maxSpd) {
          const s = maxSpd / spd;
          ball.vx *= s;
          ball.vy *= s;
        }
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

        // 3. 四周牆壁反彈
        if (ball.x - ball.radius < b.left) {
          ball.x = b.left + ball.radius;
          ball.vx = Math.abs(ball.vx) * WALL_RESTITUTION;
        } else if (ball.x + ball.radius > b.right) {
          ball.x = b.right - ball.radius;
          ball.vx = -Math.abs(ball.vx) * WALL_RESTITUTION;
        }
        if (ball.y - ball.radius < b.top) {
          ball.y = b.top + ball.radius;
          ball.vy = Math.abs(ball.vy) * WALL_RESTITUTION;
        }

        // 4. Fever / 破盾彩虹彈簧床（狂熱期間擋住底層，球全數高彈回中段刷懸賞洞與機關）
        if (trampOn && ball.vy > 0 && ball.y + ball.radius > b.trampolineY) {
          ball.y = b.trampolineY - ball.radius;
          ball.vy = -12.6 - Math.random() * 2.2;
          ball.vx += (Math.random() - 0.5) * 4.5;
          this.bus.emit(Pinball.EVENTS.GOALIE_SAVED, { ball, trampoline: true });
        }

        // 5. 釘陣純反彈
        for (const peg of this.board.pegs) {
          const dx = ball.x - peg.x;
          const dy = ball.y - peg.y;
          const minDist = ball.radius + peg.r;
          const d2 = dx * dx + dy * dy;
          if (d2 > 0 && d2 < minDist * minDist) {
            const dist = Math.sqrt(d2);
            const nx = dx / dist;
            const ny = dy / dist;
            ball.x = peg.x + nx * minDist;
            ball.y = peg.y + ny * minDist;
            const vn = ball.vx * nx + ball.vy * ny;
            if (vn < 0) {
              ball.vx -= (1 + PEG_RESTITUTION) * vn * nx;
              ball.vy -= (1 + PEG_RESTITUTION) * vn * ny;
              ball.vx += (Math.random() - 0.5) * 0.5;
              this.bus.emit(Pinball.EVENTS.BALL_PEG_HIT, { ball, peg });
            }
          }
        }

        // 6. 導流與倍率機關
        this._checkGadgets(ball, dt);

        // 7. 底部夥伴守門反彈
        if (!this.disableKeepers && !trampOn) {
          this._checkGoalieSave(ball);
        }

        // 8. 洞口磁吸與落洞捕獲
        this._checkHoles(ball, dt, trampOn);

        // 9. 保底防出界（自動吸進最近底層結算洞）
        if (!ball.capturing && ball.y > b.bottom + 0.35) {
          const nearest = this._findNearestBottomHole(ball.x);
          if (nearest) this._startCapture(ball, nearest);
          else ball.removed = true;
        }
      }

      if (this.balls.some((x) => x.removed)) {
        this.balls = this.balls.filter((x) => !x.removed);
      }
    }

    _updateGoalie(dt) {
      if (this.goalie.cooldown > 0) this.goalie.cooldown = Math.max(0, this.goalie.cooldown - dt);
      if (this.disableKeepers || this.board.rules.goalieChance <= 0) return;

      let targetBall = null;
      let maxY = 1.2;
      for (const ball of this.balls) {
        if (!ball.capturing && ball.vy > 0 && ball.y > maxY && ball.y < this.goalie.y) {
          maxY = ball.y;
          targetBall = ball;
        }
      }
      const targetX = targetBall ? Math.max(-3.6, Math.min(3.6, targetBall.x)) : Math.sin(this.time * 1.5) * 2.2;
      const spd = this.keeperBoostTimer > 0 ? 11.0 : 6.8;
      const dx = targetX - this.goalie.x;
      this.goalie.x += Math.sign(dx) * Math.min(Math.abs(dx), spd * dt);
    }

    _checkGoalieSave(ball) {
      if (this.goalie.cooldown > 0 || this.board.rules.goalieChance <= 0) return;
      if (ball.vy <= 0) return;
      const dist = Math.hypot(ball.x - this.goalie.x, ball.y - this.goalie.y);
      if (dist < ball.radius + this.goalie.radius) {
        const chance = this.keeperBoostTimer > 0 ? 0.95 : this.board.rules.goalieChance;
        if (Math.random() <= chance) {
          ball.vy = -10.8 - Math.random() * 2.2;
          ball.vx = -ball.x * 0.85 + (Math.random() - 0.5) * 2.4;
          ball.scoreMult = Math.min(40, ball.scoreMult + 0.25);
          this.goalie.cooldown = 0.42;
          this.bus.emit(Pinball.EVENTS.GOALIE_SAVED, { ball, goalie: this.goalie });
        }
      }
    }

    _checkGadgets(ball, dt) {
      for (const gd of this.board.gadgets) {
        if (gd.lockedTurns > 0) continue;
        const dist = Math.hypot(ball.x - gd.x, ball.y - gd.y);
        if (dist > gd.triggerRadius + ball.radius) continue;

        const lastHit = ball.gadgetCooldowns[gd.slotId] || -999;
        if (this.time - lastHit < gd.cooldown) continue;
        ball.gadgetCooldowns[gd.slotId] = this.time;
        gd.lastPulseAt = this.time;

        if (ball.type === "rainbow") gd.runMultBonus += 0.5;

        let coinOut = 0;
        if (gd.effect === "multiply") {
          ball.scoreMult = Math.min(40, ball.scoreMult * (gd.mult + gd.runMultBonus));
        } else if (gd.effect === "vortex_center") {
          const toCenter = -Math.sign(ball.x || 1);
          ball.vx += toCenter * gd.pullStrength * dt * 20;
          ball.vy += 1.0;
        } else if (gd.effect === "coin_spin") {
          coinOut = Math.max(1, Math.round(gd.coins));
          ball.scoreMult = Math.min(40, ball.scoreMult + 0.25);
          ball.vx += (Math.random() - 0.5) * 3.2;
        } else if (gd.effect === "redirect_center") {
          ball.vx = -Math.sign(gd.x || 1) * gd.kickForce;
          ball.vy = -4.2;
          ball.scoreMult = Math.min(40, ball.scoreMult * 1.35);
        }

        this.bus.emit(Pinball.EVENTS.GADGET_TRIGGERED, { ball, gadget: gd, coinOut });
      }
    }

    _checkHoles(ball, dt, trampOn) {
      for (const hole of this.board.holes) {
        if (hole.lockedTurns > 0) continue;
        if (trampOn && hole.group === "bottomHoles") continue;

        const isJackpotOpen = hole.effect === "jackpot" && hole.shellOpenUntil > this.time;
        const effRadius = hole.effect === "jackpot" ? hole.radius * (isJackpotOpen ? 1.28 : 0.72) : hole.radius;

        const dx = hole.x - ball.x;
        const dy = hole.y - ball.y;
        const dist = Math.hypot(dx, dy);

        if (dist > effRadius && dist < hole.magnetRange) {
          const pull = hole.magnetPull * (1 - dist / hole.magnetRange);
          ball.vx += (dx / dist) * pull * dt * 2.5;
          ball.vy += (dy / dist) * pull * dt * 2.5;
        }

        if (dist <= effRadius * 0.9) {
          this._startCapture(ball, hole);
          return;
        }
      }
    }

    _startCapture(ball, hole) {
      ball.capturing = {
        hole,
        startX: ball.x,
        startY: ball.y,
        elapsed: 0,
        duration: CAPTURE_DURATION,
      };
      ball.vx = 0;
      ball.vy = 0;
      this.bus.emit(Pinball.EVENTS.HOLE_CAPTURED, { ball, hole });
    }

    _resolveHoleScore(ball, hole) {
      const feverMult = this.feverActive ? 2.0 : 1.0;
      const holeBase = (hole.baseScore + hole.runBonusScore) * (ball.baseScale || 1);
      const gainedScore = Math.round(holeBase * hole.runMult * ball.scoreMult * feverMult);
      const gainedCoins = Math.max(1, Math.round((hole.baseCoins + ball.coinBonus) * (this.feverActive ? 1.5 : 1)));

      // 洞口永久局內成長
      hole.hitCount += 1;
      hole.runBonusScore += this.board.rules.growthStep;
      if (ball.type === "rainbow") hole.runMult += 1;
      hole.labelDirty = true;

      // 爆裂彈珠：額外觸發鄰近洞口 55% 分數
      let splashScore = 0;
      if (ball.type === "bomb") {
        for (const other of this.board.holes) {
          if (other.slotId !== hole.slotId && Math.hypot(other.x - hole.x, other.y - hole.y) < 2.8) {
            splashScore += Math.round((other.baseScore + other.runBonusScore) * 0.55);
          }
        }
      }

      // 分裂洞：噴出多顆雪崩珠
      if (hole.effect === "split" && hole.splitCount > 0 && !this.rushGravity) {
        for (let i = 0; i < hole.splitCount; i++) {
          this.spawnBall("aqua", { multAdd: 0.2 });
        }
      }

      // 回流效果（回充 +1 球 / 染炸彈）
      if ((hole.effect === "ammo" || hole.effect === "bomb_feed") && hole.triggerEvery > 0) {
        if (hole.hitCount % hole.triggerEvery === 0) {
          this.bus.emit(Pinball.EVENTS.RETURN_EFFECT, { kind: hole.effect, hole });
        }
      }

      // 海星大獎珠觸發 Jackpot
      if (ball.isJackpot) {
        this.bus.emit(Pinball.EVENTS.JACKPOT, { hole, ball });
      }

      // 賓果點燈（中段全部懸賞洞點亮）
      let bingoBonus = 0;
      if (hole.group === "midHoles") {
        hole.bingoLit = true;
        const midHoles = this.board.holes.filter((h) => h.group === "midHoles");
        if (midHoles.length >= 3 && midHoles.every((h) => h.bingoLit)) {
          bingoBonus = 3000 + midHoles.reduce((s, h) => s + h.baseScore + h.runBonusScore, 0);
          midHoles.forEach((h) => { h.bingoLit = false; h.labelDirty = true; });
          this.bus.emit(Pinball.EVENTS.BINGO_COMPLETED, { jackpot: bingoBonus, coins: 22 });
        }
      }

      this.bus.emit(Pinball.EVENTS.HOLE_SCORED, {
        ball,
        hole,
        gainedScore: gainedScore + splashScore + bingoBonus,
        gainedCoins,
        feverGain: hole.feverGain,
        isGold: hole.effect === "gold" || hole.effect === "jackpot" || bingoBonus > 0,
      });

      // 海星珠首次進中段洞可彈出再吃一次洞，否則正式消失
      if (ball.extraLivesInHole > 0 && hole.group === "midHoles" && !this.rushGravity) {
        ball.extraLivesInHole -= 1;
        ball.capturing = null;
        ball.x = hole.x;
        ball.y = hole.y + hole.radius + ball.radius + 0.14;
        ball.vx = (Math.random() - 0.5) * 4.5;
        ball.vy = -5.6;
      } else {
        ball.removed = true;
      }
    }

    _findNearestBottomHole(x) {
      const bottoms = this.board.holes.filter((h) => h.group === "bottomHoles");
      if (bottoms.length === 0) return null;
      return bottoms.reduce((best, cur) => (Math.abs(cur.x - x) < Math.abs(best.x - x) ? cur : best));
    }

    getSnapshot() {
      return {
        mode: this.mode,
        time: this.time,
        feverActive: this.feverActive,
        trampolineActive: this.isTrampolineActive(),
        balls: this.balls,
        goalie: this.goalie,
        disableKeepers: this.disableKeepers,
        board: this.board,
      };
    }
  }

  Pinball.PinballSim = PinballSim;
})(window);
