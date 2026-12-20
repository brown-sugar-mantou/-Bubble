// src/pinball/pinball_sim.js
// 層級 3：純 2D 固定步長物理與規則引擎（v3）
// 支援：4 種碰撞原語、模組狀態機、6 組空間協同連線（稜鏡導流／漩渦聚寶／裂變迴廊／電弧預熱／淘金潮汐／彩虹賓果矩陣）
// 落洞模型：彈珠滾過洞緣斜坡被帶進洞、真的往下掉；台面上沒有任何把球彈回上方的機制
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const FIXED_DT = 1 / 120;
  const GRAVITY = 14.2;
  const MAX_SPEED = 18.8;
  const WALL_RESTITUTION = 0.6;
  const PEG_RESTITUTION = 0.6;
  // 落洞動畫：滑到洞心並往下沉的時間
  const CAPTURE_DURATION = 0.22;
  // 洞緣斜坡：球心進入「洞半徑 + 球半徑 × RIM_REACH」就開始被坡度帶向洞心
  const RIM_REACH = 1.1;
  const RIM_ACCEL = 2.6;
  // 球心越過洞半徑 × DROP_RATIO 就掉下去
  const DROP_RATIO = 0.8;
  // 底部集球槽：落到底洞中心線以下時，槽底斜坡把球滾進該洞
  const POCKET_ACCEL = 22;
  const POCKET_FLOOR_RESTITUTION = 0.18;
  // 連續落洞：兩次落洞間隔在此秒數內就累積一層連擊
  const COMBO_WINDOW = 0.6;
  const COMBO_MAX_STACKS = 4;
  const MAX_BALL_MULT = 64;
  // 安全網：彈珠在台面上存活超過此秒數仍未落洞，強制收進最近的底洞，避免結算永遠等不到結束
  const MAX_BALL_LIFETIME = 30;
  // 局中重建盤面時，同一插槽、同一道具要保留的局內成長狀態
  const HOLE_RUN_FIELDS = ["runBonusScore", "runMult", "chargeCount", "chargeRatio", "storedScore", "preheatMult", "bingoLit", "shellOpenUntil", "ammoGrantedCount", "hitCount"];
  const GADGET_RUN_FIELDS = ["runMultBonus", "rotorAngle", "rotorHits"];

  class PinballSim {
    constructor({ bus, state }) {
      this.bus = bus;
      this.state = state;
      this.board = state.buildRuntimeBoard();

      this.mode = "play";
      this.time = 0;
      this._acc = 0;
      this._ballSeq = 1;

      this.balls = [];
      this.feverActive = false;
      this.highTideTimer = 0;
      this.rushGravity = false;
      this.combo = 0;
      this.lastDropTime = -99;

      this.bus.on(Pinball.EVENTS.BOARD_REBUILT, ({ runtimeBoard }) => {
        const oldBoard = this.board;
        this.board = runtimeBoard;
        if (oldBoard && oldBoard !== runtimeBoard) this._migrateRunState(oldBoard, runtimeBoard);
      });
    }

    /**
     * 局中編輯插槽會重建整個盤面：把舊盤面的局內狀態與台上彈珠接到新盤面，
     * 否則被大砲吸住的彈珠會永遠卡住（hasActiveBalls 恆為 true → 結算卡死）。
     */
    _migrateRunState(oldBoard, newBoard) {
      const newHoleBySlot = new Map(newBoard.holes.map((h) => [h.slotId, h]));
      const newGadgetBySlot = new Map(newBoard.gadgets.map((g) => [g.slotId, g]));

      for (const oh of oldBoard.holes) {
        const nh = newHoleBySlot.get(oh.slotId);
        if (!nh) continue;
        nh.lockedTurns = oh.lockedTurns || 0; // Boss 的封鎖不能靠換道具解除
        if (nh.itemId === oh.itemId) {
          for (const k of HOLE_RUN_FIELDS) nh[k] = oh[k];
          if (nh.effect === "capacitor" && oh.state === "CHARGING") nh.state = "CHARGING";
        }
        nh.labelDirty = true;
      }
      for (const og of oldBoard.gadgets) {
        const ng = newGadgetBySlot.get(og.slotId);
        if (!ng) continue;
        ng.lockedTurns = og.lockedTurns || 0;
        if (ng.itemId === og.itemId) for (const k of GADGET_RUN_FIELDS) ng[k] = og[k];
      }

      const sameHole = (oh) => {
        const nh = oh && newHoleBySlot.get(oh.slotId);
        return nh && nh.itemId === oh.itemId ? nh : null;
      };

      // 正在落洞動畫中的彈珠：改指向新洞；洞被換掉就放開讓它繼續落下
      for (const ball of this.balls) {
        if (!ball.capturing) continue;
        const nh = sameHole(ball.capturing.hole);
        if (nh) ball.capturing.hole = nh;
        else this._releaseBall(ball);
      }

      // 被大砲吸住的彈珠：把發射佇列搬到新大砲；大砲被換掉就直接放開
      for (const oh of oldBoard.holes) {
        const q = oh.cannonQueue;
        if (!q) continue;
        const nh = sameHole(oh);
        const target = nh && (sameHole(q.targetHole) || this._findBestTargetHole(nh));
        if (nh && target) {
          nh.cannonQueue = { ball: q.ball, targetHole: target, timer: q.timer };
          nh.state = "ARMED";
          nh.aimTargetSlotId = target.slotId;
        } else {
          this._releaseBall(q.ball);
        }
      }
    }

    _releaseBall(ball) {
      ball.capturing = null;
      ball.heldByCannon = false;
      ball.vx = (Math.random() - 0.5) * 2.4;
      ball.vy = 2.5;
      ball.ghostUntil = this.time + 0.3;
    }

    _isHeldByAnyCannon(ball) {
      for (const h of this.board.holes) {
        if (h.cannonQueue && h.cannonQueue.ball === ball) return true;
      }
      return false;
    }

    resetRun() {
      this.board = this.state.buildRuntimeBoard();
      this.balls = [];
      this.feverActive = false;
      this.highTideTimer = 0;
      this.rushGravity = false;
      this.combo = 0;
      this.lastDropTime = -99;
      this.bus.emit(Pinball.EVENTS.RUN_RESET, {});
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

    /** 破盾大潮：所有洞口擴大並加分，時長取「大潮時長」升級與呼叫者要求的較大值 */
    activateBossTide(duration = 7.0) {
      const sec = Math.max(duration, (this.board.rules && this.board.rules.tideDuration) || 0);
      this.triggerHighTide(sec);
      this.openShellJackpot(sec);
    }

    triggerHighTide(duration = 6.0) {
      const wasActive = this.highTideTimer > 0;
      this.highTideTimer = Math.max(this.highTideTimer, duration);
      if (!wasActive) {
        this.bus.emit(Pinball.EVENTS.HIGH_TIDE_CHANGED, { active: true, duration: this.highTideTimer });
      }
    }

    hasActiveBalls() {
      return this.balls.length > 0;
    }

    openShellJackpot(duration = 5.0) {
      for (const h of this.board.holes) {
        if (h.effect === "jackpot") {
          const extra = h.hasLv5 ? 2.5 : 0;
          h.shellOpenUntil = Math.max(h.shellOpenUntil, this.time + duration + extra);
          h.state = "ARMED";
        }
      }
    }

    lockRandomGadget(turns = 3) {
      const pool = [...this.board.gadgets, ...this.board.holes.filter((h) => h.group === "midHoles")];
      const unlocked = pool.filter((x) => (x.lockedTurns || 0) <= 0);
      if (unlocked.length === 0) return false;
      const target = unlocked[Math.floor(Math.random() * unlocked.length)];
      target.lockedTurns = turns;
      target.labelDirty = true;
      return true;
    }

    tickLocks() {
      for (const h of this.board.holes) {
        if (h.lockedTurns > 0) {
          h.lockedTurns--;
          h.labelDirty = true;
        }
      }
      for (const g of this.board.gadgets) {
        if (g.lockedTurns > 0) g.lockedTurns--;
      }
    }

    spawnBall(rawType = "soda", opts = {}) {
      const typeId = Pinball.BALL_ALIAS[rawType] || "soda";
      const spec = Pinball.BALL_TYPES[typeId] || Pinball.BALL_TYPES.soda;
      const b = this.board.bounds;

      const cap = this.board.quality === "low" ? 28 : this.board.quality === "medium" ? 38 : 52;
      if (this.balls.length >= cap) {
        const oldest = this.balls.find((x) => !x.capturing && !x.heldByCannon);
        if (oldest) oldest.scoreMult = Math.min(MAX_BALL_MULT, oldest.scoreMult + spec.scoreMult * 0.65);
        return null;
      }

      const multAdd = opts.multAdd || 0;
      const multScale = opts.multScale || 1;
      const baseScale = opts.baseScale || 1;

      if (typeId === "gold") this.openShellJackpot(4.5);

      const jitterX = (Math.random() - 0.5) * 0.45;
      const ball = {
        id: this._ballSeq++,
        type: spec.id,
        x: typeof opts.x === "number" ? opts.x : b.spawnX + jitterX,
        y: typeof opts.y === "number" ? opts.y : b.spawnY,
        vx: typeof opts.vx === "number" ? opts.vx : (2.8 + Math.random() * 4.2),
        vy: typeof opts.vy === "number" ? opts.vy : (0.6 + Math.random() * 1.1),
        radius: spec.radius,
        scoreMult: Math.min(MAX_BALL_MULT, (typeof opts.exactMult === "number" ? opts.exactMult : (spec.scoreMult + multAdd) * multScale)),
        baseScale,
        coinBonus: spec.coinBonus || 0,
        extraLivesInHole: opts.noExtraLife ? 0 : (spec.extraLivesInHole || 0),
        isJackpot: opts.noJackpot ? false : Boolean(spec.isJackpot),
        splitsUsed: opts.splitsUsed || 0,
        portalUsed: opts.portalUsed || 0,
        cannonUsed: opts.cannonUsed || 0,
        spawnedAt: this.time,
        ghostUntil: opts.ghostDuration ? this.time + opts.ghostDuration : 0,
        magnetBoostUntil: 0,
        prismGuideUntil: 0,
        prismSourceSlotId: null,
        ignoreHoleSlotId: opts.ignoreHoleSlotId || null,
        ignoreHoleUntil: opts.ignoreHoleDuration ? this.time + opts.ignoreHoleDuration : 0,
        gadgetCooldowns: {},
        capturing: null,
        heldByCannon: false,
        removed: false,
      };
      this.balls.push(ball);
      this.bus.emit(Pinball.EVENTS.BALL_SPAWNED, { ball });
      return ball;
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
      if (this.highTideTimer > 0) {
        this.highTideTimer = Math.max(0, this.highTideTimer - dt);
        if (this.highTideTimer === 0) {
          this.bus.emit(Pinball.EVENTS.HIGH_TIDE_CHANGED, { active: false, duration: 0 });
        }
      }

      this._updateModuleStates(dt);

      const b = this.board.bounds;
      const grav = this.rushGravity ? GRAVITY * 2.15 : GRAVITY;

      for (const ball of this.balls) {
        if (ball.removed) continue;
        if (ball.heldByCannon) {
          // 自我修復：沒有任何大砲持有它時立即放開，避免永久卡住
          if (!this._isHeldByAnyCannon(ball)) this._releaseBall(ball);
          else continue;
        }

        if (ball.capturing) {
          ball.capturing.elapsed += dt * (this.rushGravity ? 2.0 : 1.0);
          const t = Math.min(1, ball.capturing.elapsed / ball.capturing.duration);
          const hole = ball.capturing.hole;
          // 沿掉落方向滑向洞心（先快後慢），高度下沉交給畫面層依 sink 呈現
          const ease = 1 - (1 - t) * (1 - t);
          ball.x = ball.capturing.startX + (hole.x - ball.capturing.startX) * ease;
          ball.y = ball.capturing.startY + (hole.y - ball.capturing.startY) * ease;
          ball.capturing.sink = t;
          if (t >= 1) this._resolveHoleScore(ball, hole);
          continue;
        }

        ball.vy += grav * dt;
        const maxSpd = this.rushGravity ? MAX_SPEED * 1.35 : MAX_SPEED;
        const spd = Math.hypot(ball.vx, ball.vy);
        if (spd > maxSpd) {
          const s = maxSpd / spd;
          ball.vx *= s;
          ball.vy *= s;
        }
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;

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

        if (ball.ghostUntil <= this.time) {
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
                ball.vx += (Math.random() - 0.5) * 0.45;
                this.bus.emit(Pinball.EVENTS.BALL_PEG_HIT, { ball, peg });
              }
            }
          }
        }

        this._checkGadgets(ball, dt);
        this._checkHoles(ball, dt);
        if (!ball.capturing) this._rollIntoBottomPocket(ball, dt);

        // 安全網：只在彈珠卡住超過 30 秒，或物理意外穿出台面時才直接收進最近的底洞
        const stale = this.time - (ball.spawnedAt || 0) > MAX_BALL_LIFETIME;
        if (!ball.capturing && !ball.heldByCannon && (ball.y > b.bottom + 0.35 || stale)) {
          const nearest = this._findNearestBottomHole(ball.x);
          if (nearest) this._startCapture(ball, nearest);
          else ball.removed = true;
        }
      }

      if (this.balls.some((x) => x.removed)) {
        this.balls = this.balls.filter((x) => !x.removed);
      }
    }

    _updateModuleStates(dt) {
      for (const gd of this.board.gadgets) {
        if (gd.collider === "rotor" && gd.lockedTurns <= 0) {
          const boost = gd.state === "TRIGGERED" ? 2.4 : 1.0;
          gd.rotorAngle += gd.rotorOmega * boost * dt;
        }
        if (gd.stateTimer > 0) {
          gd.stateTimer -= dt;
          if (gd.stateTimer <= 0) gd.state = "IDLE";
        }
      }

      for (const hole of this.board.holes) {
        if (hole.effect === "jackpot") {
          hole.state = hole.shellOpenUntil > this.time ? "ARMED" : "IDLE";
        }
        if (hole.effect === "capacitor" && hole.state === "TRIGGERED") {
          hole.stateTimer -= dt;
          if (hole.stateTimer <= 0) {
            hole.state = hole.chargeCount > 0 ? "CHARGING" : "IDLE";
          }
        }
        if (hole.effect === "cannon" && hole.cannonQueue) {
          const q = hole.cannonQueue;
          q.timer -= dt * (this.rushGravity ? 2.5 : 1.0);
          hole.aimAngle = Math.atan2(q.targetHole.y - hole.y, q.targetHole.x - hole.x);
          if (q.timer <= 0) {
            this._fireCannonBall(hole, q.ball, q.targetHole);
            hole.cannonQueue = null;
            hole.state = "COOLDOWN";
            hole.stateTimer = 0.25;
          }
        } else if (hole.state === "COOLDOWN" && hole.stateTimer > 0) {
          hole.stateTimer -= dt;
          if (hole.stateTimer <= 0) hole.state = "IDLE";
        }
      }
    }

    _checkGadgets(ball, dt) {
      for (const gd of this.board.gadgets) {
        if (gd.lockedTurns > 0) continue;
        if (gd.collider === "segment") this._collideSegmentGadget(ball, gd);
        else if (gd.collider === "rotor") this._collideRotorGadget(ball, gd);
        else this._collideSensorGadget(ball, gd, dt);
      }
    }

    _collideSegmentGadget(ball, gd) {
      const halfL = (gd.segLen || 1.65) * 0.5;
      const ux = Math.cos(gd.angle);
      const uy = Math.sin(gd.angle);
      const ax = gd.x - ux * halfL;
      const ay = gd.y - uy * halfL;
      const bx = gd.x + ux * halfL;
      const by = gd.y + uy * halfL;

      const abx = bx - ax;
      const aby = by - ay;
      const abLen2 = abx * abx + aby * aby || 1;
      const t = Math.max(0, Math.min(1, ((ball.x - ax) * abx + (ball.y - ay) * aby) / abLen2));
      const cx = ax + abx * t;
      const cy = ay + aby * t;

      const dx = ball.x - cx;
      const dy = ball.y - cy;
      const minDist = ball.radius + (gd.segHalfThick || 0.14);
      const d2 = dx * dx + dy * dy;
      if (d2 >= minDist * minDist || d2 < 1e-8) return;

      const dist = Math.sqrt(d2);
      const nx = dx / dist;
      const ny = dy / dist;
      ball.x = cx + nx * (minDist + 0.01);
      ball.y = cy + ny * (minDist + 0.01);

      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        const rest = gd.hasLv5 ? 0.96 : 0.86;
        ball.vx -= (1 + rest) * vn * nx;
        ball.vy -= (1 + rest) * vn * ny;
        const kick = Math.min(5.0, gd.kickForce * 0.28);
        ball.vx += nx * kick;
        ball.vy += ny * kick;
      }

      const lastHit = ball.gadgetCooldowns[gd.slotId] || -999;
      if (this.time - lastHit < gd.cooldown) return;
      ball.gadgetCooldowns[gd.slotId] = this.time;
      gd.lastPulseAt = this.time;
      gd.state = "TRIGGERED";
      gd.stateTimer = 0.24;

      if (ball.type === "rainbow") gd.runMultBonus += 0.35;
      ball.scoreMult = Math.min(MAX_BALL_MULT, ball.scoreMult * (gd.mult + gd.runMultBonus));

      if (gd.hasLv10 && ball.type === "soda" && Math.random() < 0.30) {
        ball.type = "gold";
        ball.coinBonus += 2;
      }

      // ⚡ 空間協同「電弧預熱」：向連線中段懸賞洞放電預熱（下次落洞分數 ×1.5）
      const synTargets = (this.board.synergies && this.board.synergies.gadgetTargets[gd.slotId]) || [];
      for (const link of synTargets) {
        if (link.ruleId !== "arc_preheat") continue;
        const targetHole = this.board.holes.find((h) => h.slotId === link.holeSlotId);
        if (targetHole && targetHole.preheatMult < 1.5) {
          targetHole.preheatMult = 1.5;
          targetHole.labelDirty = true;
          this.bus.emit(Pinball.EVENTS.SYNERGY_TRIGGERED, {
            ruleId: "arc_preheat",
            fromSlotId: gd.slotId,
            toSlotId: targetHole.slotId,
            label: "⚡ 電弧預熱 ×1.5",
          });
        }
      }

      this.bus.emit(Pinball.EVENTS.GADGET_TRIGGERED, { ball, gadget: gd, coinOut: 0 });
    }

    _collideRotorGadget(ball, gd) {
      const dx = ball.x - gd.x;
      const dy = ball.y - gd.y;
      const hitR = gd.triggerRadius * 0.78 + ball.radius;
      const d2 = dx * dx + dy * dy;
      if (d2 >= hitR * hitR || d2 < 1e-8) return;

      const dist = Math.sqrt(d2);
      const nx = dx / dist;
      const ny = dy / dist;
      ball.x = gd.x + nx * (hitR + 0.01);
      ball.y = gd.y + ny * (hitR + 0.01);

      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.65 * vn * nx;
        ball.vy -= 1.65 * vn * ny;
      }
      const tx = -ny;
      const ty = nx;
      const tangKick = gd.rotorOmega * 1.45;
      ball.vx += tx * tangKick;
      ball.vy += ty * tangKick * 0.65;

      const lastHit = ball.gadgetCooldowns[gd.slotId] || -999;
      if (this.time - lastHit < gd.cooldown) return;
      ball.gadgetCooldowns[gd.slotId] = this.time;
      gd.lastPulseAt = this.time;
      gd.state = "TRIGGERED";
      gd.stateTimer = 0.35;
      gd.rotorHits += 1;

      if (ball.type === "rainbow") gd.runMultBonus += 0.3;
      ball.scoreMult = Math.min(MAX_BALL_MULT, ball.scoreMult + 0.25 + gd.runMultBonus * 0.5);
      const coinOut = Math.max(1, Math.round(gd.coins));

      if (gd.hasLv10 && gd.rotorHits % 4 === 0 && !this.rushGravity) {
        this.spawnBall("gold", {
          x: gd.x, y: gd.y + 0.6,
          vx: (Math.random() - 0.5) * 4.5, vy: 2.0,
          noExtraLife: true,
        });
      }

      // 🪙 空間協同「淘金潮汐」：每撥球 3 次推進連線回充／炸彈洞立即返還一次！
      if (gd.rotorHits % 3 === 0) {
        const synTargets = (this.board.synergies && this.board.synergies.gadgetTargets[gd.slotId]) || [];
        for (const link of synTargets) {
          if (link.ruleId !== "gold_tide") continue;
          const targetHole = this.board.holes.find((h) => h.slotId === link.holeSlotId);
          if (targetHole && (targetHole.effect === "ammo" || targetHole.effect === "bomb_feed")) {
            if (targetHole.effect === "ammo" && targetHole.ammoGrantedCount >= 10) continue;
            if (targetHole.effect === "ammo") targetHole.ammoGrantedCount += 1;
            this.bus.emit(Pinball.EVENTS.RETURN_EFFECT, { kind: targetHole.effect, hole: targetHole });
            this.bus.emit(Pinball.EVENTS.SYNERGY_TRIGGERED, {
              ruleId: "gold_tide",
              fromSlotId: gd.slotId,
              toSlotId: targetHole.slotId,
              label: "🪙 淘金潮汐!",
            });
          }
        }
      }

      this.bus.emit(Pinball.EVENTS.GADGET_TRIGGERED, { ball, gadget: gd, coinOut });
    }

    _collideSensorGadget(ball, gd, dt) {
      const dx = ball.x - gd.x;
      const dy = ball.y - gd.y;
      const dist = Math.hypot(dx, dy);
      if (dist > gd.triggerRadius + ball.radius) return;

      if (gd.effect === "vortex_center") {
        const toCenter = -Math.sign(gd.x || ball.x || 1);
        const factor = 1 - dist / (gd.triggerRadius + ball.radius);
        ball.vx += (toCenter * gd.pullStrength * 0.9 - ball.vx * 0.35) * factor * dt * 8.0;
        ball.vy += 2.2 * factor * dt * 4.0;
      }

      const lastHit = ball.gadgetCooldowns[gd.slotId] || -999;
      if (this.time - lastHit < gd.cooldown) return;
      ball.gadgetCooldowns[gd.slotId] = this.time;
      gd.lastPulseAt = this.time;
      gd.state = "TRIGGERED";
      gd.stateTimer = 0.28;

      if (ball.type === "rainbow") gd.runMultBonus += 0.5;

      if (gd.effect === "multiply") {
        ball.scoreMult = Math.min(MAX_BALL_MULT, ball.scoreMult * (gd.mult + gd.runMultBonus));
        ball.prismGuideUntil = this.time + 2.0;
        ball.prismSourceSlotId = gd.slotId;
        if (gd.hasLv5) ball.magnetBoostUntil = Math.max(ball.magnetBoostUntil, this.time + 1.5);
      } else if (gd.effect === "vortex_center") {
        if (gd.hasLv5) ball.scoreMult = Math.min(MAX_BALL_MULT, ball.scoreMult + 0.35);
      }

      this.bus.emit(Pinball.EVENTS.GADGET_TRIGGERED, { ball, gadget: gd, coinOut: 0 });
    }

    _holeEffRadius(hole) {
      const isJackpotOpen = hole.effect === "jackpot" && hole.shellOpenUntil > this.time;
      const tideR = this.highTideTimer > 0 ? 1.18 : 1.0;
      return (hole.effect === "jackpot" ? hole.radius * (isJackpotOpen ? 1.28 : 0.68) : hole.radius) * tideR;
    }

    _holeAccepts(ball, hole) {
      if (hole.lockedTurns > 0 || hole.cannonQueue) return false;
      return !(ball.ignoreHoleSlotId === hole.slotId && ball.ignoreHoleUntil > this.time);
    }

    /**
     * 洞口是往下凹的坑：球壓到洞緣時，坡度把它往洞心帶（越靠近越陡）；
     * 球心越過洞的「掉落線」就真的掉下去。速度太快的球只會被洞緣帶偏、可能滑過去。
     */
    _checkHoles(ball, dt) {
      for (const hole of this.board.holes) {
        if (!this._holeAccepts(ball, hole)) continue;

        const effRadius = this._holeEffRadius(hole);
        const dx = hole.x - ball.x;
        const dy = hole.y - ball.y;
        const dist = Math.hypot(dx, dy);

        const dropR = effRadius * DROP_RATIO;
        if (dist <= dropR) {
          this._startCapture(ball, hole);
          return;
        }

        const rimOuter = effRadius + ball.radius * RIM_REACH;
        if (dist < rimOuter) {
          const slopeMult = (ball.magnetBoostUntil > this.time ? 1.6 : 1.0) * (this.highTideTimer > 0 ? 1.25 : 1.0);
          const depth = 1 - (dist - dropR) / (rimOuter - dropR);
          const pull = hole.magnetPull * slopeMult * RIM_ACCEL * (0.35 + depth * 0.65);
          ball.vx += (dx / dist) * pull * dt;
          ball.vy += (dy / dist) * pull * dt;
        }
      }
    }

    /**
     * 底部集球槽：底洞之間有隔板釘，彈珠落到所屬底洞中心線以下時，
     * 槽底斜坡把它滾進這個洞（取代舊版「掉出台面直接判定落洞」）。
     */
    _rollIntoBottomPocket(ball, dt) {
      const b = this.board.bounds;
      const floorY = b.bottom - ball.radius;
      const pocket = this._findNearestBottomHole(ball.x);
      if (!pocket) return;

      if (ball.y > pocket.y && this._holeAccepts(ball, pocket)) {
        const dx = pocket.x - ball.x;
        const dy = pocket.y - ball.y;
        const dist = Math.hypot(dx, dy) || 1;
        ball.vx += (dx / dist) * POCKET_ACCEL * dt;
        ball.vy += (dy / dist) * POCKET_ACCEL * dt;
        ball.vx *= 1 - Math.min(0.5, dt * 2.5);
      }
      if (ball.y > floorY) {
        ball.y = floorY;
        if (ball.vy > 0) ball.vy = -ball.vy * POCKET_FLOOR_RESTITUTION;
      }
    }

    _startCapture(ball, hole) {
      ball.capturing = {
        hole,
        startX: ball.x,
        startY: ball.y,
        elapsed: 0,
        sink: 0,
        duration: CAPTURE_DURATION,
      };
      ball.vx = 0;
      ball.vy = 0;
      this.bus.emit(Pinball.EVENTS.HOLE_CAPTURED, { ball, hole });
    }

    _findBestTargetHole(sourceHole) {
      const candidates = this.board.holes.filter((h) => h.slotId !== sourceHole.slotId && h.lockedTurns <= 0 && h.effect !== "cannon");
      if (candidates.length === 0) return null;
      return candidates.reduce((best, cur) => {
        const curVal = (cur.baseScore + cur.runBonusScore) * cur.runMult * (cur.effect === "gold" || cur.effect === "capacitor" ? 1.25 : 1);
        const bestVal = (best.baseScore + best.runBonusScore) * best.runMult * (best.effect === "gold" || best.effect === "capacitor" ? 1.25 : 1);
        return curVal > bestVal ? cur : best;
      });
    }

    _fireCannonBall(hole, ball, targetHole) {
      const angle = Math.atan2(targetHole.y - hole.y, targetHole.x - hole.x);
      const fireSpeed = 14.8;
      ball.heldByCannon = false;
      ball.capturing = null;
      ball.cannonUsed += 1;
      ball.scoreMult = Math.min(MAX_BALL_MULT, ball.scoreMult * hole.cannonMult);
      ball.x = hole.x + Math.cos(angle) * (hole.radius + ball.radius + 0.12);
      ball.y = hole.y + Math.sin(angle) * (hole.radius + ball.radius + 0.12);
      ball.vx = Math.cos(angle) * fireSpeed;
      ball.vy = Math.sin(angle) * fireSpeed;
      ball.ignoreHoleSlotId = hole.slotId;
      ball.ignoreHoleUntil = this.time + 0.35;
      if (hole.hasLv10) ball.ghostUntil = this.time + 0.65;
      this.bus.emit(Pinball.EVENTS.CANNON_FIRED, { hole, targetHole, ball, angle });
    }

    _resolveHoleScore(ball, hole) {
      const holeSyn = (this.board.synergies && this.board.synergies.holeSynergy[hole.slotId]) || null;

      // 消耗 ⚡ 電弧預熱倍率
      const preheat = hole.preheatMult > 1 ? hole.preheatMult : 1.0;
      if (hole.preheatMult > 1) hole.preheatMult = 1;

      const feverMult = this.feverActive ? (hole.itemId === "hole_bottom_fever" && hole.hasLv10 ? 3.2 : 2.0) : 1.0;
      const holeBase = (hole.baseScore + hole.runBonusScore) * (ball.baseScale || 1);
      const tideMult = this.highTideTimer > 0 ? 1.25 : 1.0;

      // 連續落洞：上一次落洞在 COMBO_WINDOW 秒內就疊一層，每層加成由「連續落洞」升級決定
      this.combo = this.time - this.lastDropTime <= COMBO_WINDOW ? Math.min(COMBO_MAX_STACKS, this.combo + 1) : 0;
      this.lastDropTime = this.time;
      const comboMult = 1 + this.combo * ((this.board.rules && this.board.rules.comboStep) || 0);

      let rawScore = Math.round(holeBase * hole.runMult * ball.scoreMult * feverMult * preheat * tideMult * comboMult);

      if (hole.effect === "jackpot" && hole.hasLv10 && hole.shellOpenUntil > this.time) {
        rawScore = Math.round(rawScore * 1.5);
      }
      if (hole.effect === "gold" && hole.hasLv10) {
        rawScore = Math.round(rawScore * 1.45);
      }

      let gainedScore = rawScore;
      let gainedCoins = Math.max(1, Math.round((hole.baseCoins + ball.coinBonus) * (this.feverActive ? 1.5 : 1)));
      let isGoldEvent = hole.effect === "gold" || hole.effect === "jackpot" || preheat > 1;

      if (hole.effect === "capacitor") {
        hole.chargeCount += 1;
        hole.chargeRatio = Math.min(1, hole.chargeCount / hole.chargeMax);
        if (hole.chargeCount >= hole.chargeMax) {
          const totalBurst = Math.round((hole.storedScore + rawScore) * hole.burstMult);
          gainedScore = totalBurst;
          gainedCoins += 10;
          isGoldEvent = true;
          hole.chargeCount = 0;
          hole.chargeRatio = 0;
          hole.storedScore = 0;
          hole.state = "TRIGGERED";
          hole.stateTimer = 0.65;
          if (hole.hasLv10) {
            for (const other of this.board.holes) {
              if (other.slotId !== hole.slotId && other.group === "bottomHoles" && Math.abs(other.x - hole.x) < 2.2) {
                gainedScore += Math.round((other.baseScore + other.runBonusScore) * 1.0);
              }
            }
          }
          this.bus.emit(Pinball.EVENTS.CAPACITOR_BURST, { hole, burstScore: gainedScore });
        } else {
          gainedScore = Math.round(rawScore * 0.5);
          hole.storedScore += rawScore;
          hole.state = "CHARGING";
        }
      }

      // 洞口永久成長（🌈 稜鏡導流協同：穿拱門後 2s 進連線洞，成長步幅 ×2！）
      hole.hitCount += 1;
      let growthMult = (hole.itemId === "hole_mid_score" && hole.hasLv10) ? 1.5 : 1.0;
      if (
        holeSyn &&
        holeSyn.prismSources &&
        ball.prismGuideUntil > this.time &&
        holeSyn.prismSources.includes(ball.prismSourceSlotId)
      ) {
        growthMult *= 2.0;
        this.bus.emit(Pinball.EVENTS.SYNERGY_TRIGGERED, {
          ruleId: "prism_guide",
          fromSlotId: ball.prismSourceSlotId,
          toSlotId: hole.slotId,
          label: "🌈 稜鏡成長×2!",
        });
      }
      hole.runBonusScore += Math.round(this.board.rules.growthStep * growthMult);
      if (ball.type === "rainbow") hole.runMult += 1;
      hole.labelDirty = true;

      // 爆裂彈珠波及鄰洞
      let splashScore = 0;
      const splashRatio = ball.type === "bomb" ? 0.55 : (hole.effect === "bomb_feed" && hole.hasLv5 ? 0.30 : 0);
      if (splashRatio > 0) {
        for (const other of this.board.holes) {
          if (other.slotId !== hole.slotId && Math.hypot(other.x - hole.x, other.y - hole.y) < 2.8) {
            splashScore += Math.round((other.baseScore + other.runBonusScore) * splashRatio);
          }
        }
      }

      // 🐚 貝殼分裂洞（搭配「裂變迴廊」協同：繼承 100% 倍率 + 0.5s 穿釘無阻）
      if (hole.effect === "split" && hole.splitCount > 0 && ball.splitsUsed < 2 && !this.rushGravity) {
        const hasCorridor = Boolean(holeSyn && holeSyn.splitCorridor);
        const count = hole.splitCount;
        const inherit = (hole.hasLv10 || hasCorridor) ? ball.scoreMult : Math.max(1, ball.scoreMult * 0.72);
        const ghostDur = hole.hasLv10 ? 0.55 : (hasCorridor ? 0.50 : 0);
        for (let i = 0; i < count; i++) {
          const spread = count === 1 ? 0 : (i / (count - 1) - 0.5) * 2;
          this.spawnBall("aqua", {
            x: hole.x + spread * (hole.radius * 0.75),
            y: hole.y + hole.radius + 0.18,
            vx: spread * 4.2 + (Math.random() - 0.5) * 1.4,
            vy: -2.2 + Math.random() * 1.5,
            exactMult: inherit,
            splitsUsed: ball.splitsUsed + 1,
            ghostDuration: ghostDur,
            ignoreHoleSlotId: hole.slotId,
            ignoreHoleDuration: 0.32,
          });
        }
      }

      if ((hole.effect === "ammo" || hole.effect === "bomb_feed") && hole.triggerEvery > 0) {
        if (hole.hitCount % hole.triggerEvery === 0) {
          if (hole.effect === "ammo") {
            if (hole.ammoGrantedCount < 10) {
              hole.ammoGrantedCount += 1;
              if (hole.hasLv5) gainedScore += 250;
              this.bus.emit(Pinball.EVENTS.RETURN_EFFECT, { kind: "ammo", hole });
            }
          } else {
            this.bus.emit(Pinball.EVENTS.RETURN_EFFECT, { kind: "bomb_feed", hole });
          }
        }
      } else if (hole.effect === "gold" && hole.hasLv5 && Math.random() < 0.22) {
        this.bus.emit(Pinball.EVENTS.RETURN_EFFECT, { kind: "ammo", hole });
      }

      if (ball.isJackpot) {
        this.bus.emit(Pinball.EVENTS.JACKPOT, { hole, ball });
      }

      // 中段賓果點燈（搭配 👑 彩虹賓果矩陣協同觸發雙機台共振波）
      let bingoBonus = 0;
      if (hole.group === "midHoles") {
        hole.bingoLit = true;
        const midHoles = this.board.holes.filter((h) => h.group === "midHoles");
        if (midHoles.length >= 3 && midHoles.every((h) => h.bingoLit)) {
          bingoBonus = 3000 + midHoles.reduce((s, h) => s + h.baseScore + h.runBonusScore, 0);
          isGoldEvent = true;
          midHoles.forEach((h) => { h.bingoLit = false; h.labelDirty = true; });
          this.bus.emit(Pinball.EVENTS.BINGO_COMPLETED, { jackpot: bingoBonus, coins: 22 });
          if (this.board.synergies && this.board.synergies.hasBingoMatrix) {
            this.bus.emit(Pinball.EVENTS.SYNERGY_BINGO_RESONANCE, { jackpot: bingoBonus });
          }
        }
      }

      this.bus.emit(Pinball.EVENTS.HOLE_SCORED, {
        ball, hole,
        gainedScore: gainedScore + splashScore + bingoBonus,
        gainedCoins,
        feverGain: hole.feverGain,
        isGold: isGoldEvent,
        combo: this.combo,
      });

      // 接力判定：迷你大砲／雙子傳送／海星二命
      if (hole.effect === "cannon" && ball.cannonUsed < 1 && !hole.cannonQueue && !this.rushGravity) {
        const target = this._findBestTargetHole(hole);
        if (target) {
          ball.capturing = null;
          ball.heldByCannon = true;
          ball.x = hole.x; ball.y = hole.y;
          hole.state = "ARMED";
          hole.aimTargetSlotId = target.slotId;
          hole.aimAngle = Math.atan2(target.y - hole.y, target.x - hole.x);
          hole.cannonQueue = { ball, targetHole: target, timer: hole.aimDuration };
          return;
        }
      }

      if (hole.effect === "portal" && ball.portalUsed < 1 && !this.rushGravity) {
        const paired = this.board.holes.find((h) => h.effect === "portal" && h.slotId !== hole.slotId && h.lockedTurns <= 0);
        const exitHole = paired || hole;
        ball.capturing = null;
        ball.portalUsed += 1;
        ball.scoreMult = Math.min(MAX_BALL_MULT, ball.scoreMult * hole.portalMult);
        ball.ignoreHoleSlotId = exitHole.slotId;
        ball.ignoreHoleUntil = this.time + 0.36;
        if (paired) {
          ball.x = exitHole.x;
          ball.y = exitHole.y + exitHole.radius + ball.radius + 0.12;
          ball.vx = (Math.random() - 0.5) * 5.2;
          ball.vy = 4.5 + Math.random() * 2.5;
        } else {
          ball.x = exitHole.x;
          ball.y = exitHole.y - exitHole.radius - ball.radius - 0.12;
          ball.vx = (Math.random() - 0.5) * 4.5;
          ball.vy = -7.8;
        }
        if (hole.hasLv10) {
          this.spawnBall("aqua", {
            x: exitHole.x + 0.3, y: exitHole.y + exitHole.radius + 0.2,
            vx: 2.5, vy: 3.0, portalUsed: 1,
            ignoreHoleSlotId: exitHole.slotId, ignoreHoleDuration: 0.36,
          });
        }
        this.bus.emit(Pinball.EVENTS.PORTAL_TELEPORTED, { fromHole: hole, toHole: exitHole, ball });
        return;
      }

      if (ball.extraLivesInHole > 0 && hole.group === "midHoles" && !this.rushGravity) {
        ball.extraLivesInHole -= 1;
        ball.capturing = null;
        ball.x = hole.x;
        ball.y = hole.y + hole.radius + ball.radius + 0.14;
        ball.vx = (Math.random() - 0.5) * 4.5;
        ball.vy = -5.6;
        ball.ignoreHoleSlotId = hole.slotId;
        ball.ignoreHoleUntil = this.time + 0.32;
        return;
      }

      ball.removed = true;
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
        highTideActive: this.highTideTimer > 0,
        combo: this.combo,
        balls: this.balls,
        board: this.board,
      };
    }
  }

  Pinball.PinballSim = PinballSim;
})(window);
