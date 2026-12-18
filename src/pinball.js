// 右機台：固定步長彈珠台物理引擎（6 種機關、鄰接協同、寵物守門被動、5 得分桶、彩虹彈簧床、零 shadowBlur）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const PW = BubbleGame.PW || 540;
  const PH = BubbleGame.PH || 720;
  const LEFT = 22;
  const RIGHT = PW - 22;
  const INNER_W = RIGHT - LEFT;
  const TOP = 36;
  const BUCKET_TOP = 644;
  const FLOOR = 708;
  const KEEPER_Y = 602;
  const INJECT_X = PW / 2;
  const INJECT_Y = 62;

  const FIXED_DT = 1 / 120;
  const GRAVITY = 940;
  const MAX_SPEED = 1140;
  const MAX_MULT = 999;
  const TRAIL_LEN = 7;

  // 輔助小導流釘（避免彈珠沿牆壁筆直滑進 ×1）
  const GUIDE_PINS = [
    { x: 52, y: 196, r: 7 },
    { x: PW - 52, y: 196, r: 7 },
    { x: 46, y: 344, r: 7 },
    { x: PW - 46, y: 344, r: 7 },
  ];

  // 左右斜導板線段
  const GUIDE_WALLS = [
    { x1: LEFT, y1: 486, x2: LEFT + 38, y2: 544 },
    { x1: RIGHT, y1: 486, x2: RIGHT - 38, y2: 544 },
  ];

  // 5 桶之間的 4 根垂直分隔柱頂端圓釘
  const BUCKET_DIVIDERS = [1, 2, 3, 4].map((i) => ({
    x: LEFT + (INNER_W / 5) * i,
    y: BUCKET_TOP + 6,
    r: 6,
  }));

  function multHaloColor(mult) {
    if (mult >= 30) return "rgba(244, 114, 182, 0.72)";
    if (mult >= 12) return "rgba(250, 204, 21, 0.68)";
    if (mult >= 5) return "rgba(192, 132, 252, 0.62)";
    if (mult >= 2.5) return "rgba(56, 189, 248, 0.56)";
    return "rgba(255, 255, 255, 0.32)";
  }

  class PinballMachine {
    constructor(assets, sound, callbacks) {
      this.assets = assets;
      this.sound = sound;
      this.cb = callbacks || {};
      this.PW = PW;
      this.PH = PH;

      this.balls = [];
      this.gadgets = [];
      this.synergyEdges = [];
      this.keepers = [];
      this.buckets = [];
      this.bucketCounters = [0, 0, 0, 0, 0];
      this.bucketFlashes = [0, 0, 0, 0, 0];
      this.arcs = []; // 電弧線條特效
      this.rings = []; // 衝擊波圓環
      this.sparks = []; // 輕量微粒
      this.popTexts = []; // 3 級聚合飄字

      this.time = 0;
      this._accum = 0;
      this.isCompact = false;
      this.feverActive = false;
      this.trampolineTimer = 0;
      this.keeperBoostTimer = 0;
      this.disableKeepers = false;
      this.rushGravity = false;
      this.injectorPulse = 0;
      this.cabinetBounce = 0;
      this.frameFlash = 0;
      this.frameFlashColor = "#fde047";
      this.bounceMilestone = 0;
      this.totalBallsSettled = 0;
      this.stageCoins = 0;
      this.keeperLv = 1;
      this.bombShockScale = 1;
    }

    configure({ layout, levels, buckets, activePetId, keeperLv = 1, bombShockScale = 1 }) {
      const slots = BubbleGame.PINBALL_SLOTS || [];
      const defs = BubbleGame.GADGET_DEFS || [];
      const bDefs = BubbleGame.BUCKET_DEFS || [];
      const findSyn = BubbleGame.findSynergy;
      const neighbors = BubbleGame.SLOT_NEIGHBORS || [];

      this.keeperLv = Math.max(1, keeperLv || 1);
      this.bombShockScale = bombShockScale || 1;

      // 建立 12 格機關實例
      this.gadgets = slots.map((slot, idx) => {
        const type = Array.isArray(layout) ? layout[idx] : null;
        if (!type) return null;
        const def = defs.find((d) => d.id === type);
        if (!def) return null;
        return {
          slotId: idx,
          type,
          def,
          lv: Math.max(1, (levels && levels[type]) || 1),
          x: slot.x,
          y: slot.y,
          hitAnim: 0,
          spinAngle: 0,
          spinVel: 0,
          chargeBonus: 0, // 彩虹充能珠本關累積（上限 10）
          hitCount: 0,
          cooldown: 0,
          lockedTurns: 0, // Boss 搗蛋鎖定
          synergies: new Set(),
          adjSlots: [],
        };
      });

      // 預計算鄰接協同連線
      this.synergyEdges = [];
      for (let i = 0; i < this.gadgets.length; i++) {
        const g = this.gadgets[i];
        if (!g) continue;
        const nbs = neighbors[i] || [];
        for (const j of nbs) {
          const other = this.gadgets[j];
          if (!other) continue;
          g.adjSlots.push(j);
          const syn = findSyn ? findSyn(g.type, other.type) : null;
          if (syn) {
            g.synergies.add(syn.id);
            if (i < j) {
              this.synergyEdges.push({ a: i, b: j, syn });
            }
          }
        }
      }

      // 5 個底部得分桶
      const chosen = Array.isArray(buckets) && buckets.length === 5 ? buckets : (BubbleGame.DEFAULT_BUCKETS || ["x1", "x2", "x5", "x2", "fever"]);
      const bw = INNER_W / 5;
      this.buckets = chosen.map((id, i) => {
        const def = bDefs.find((b) => b.id === id) || bDefs[0];
        return { index: i, id: def.id, def, x: LEFT + bw * i, w: bw };
      });
      this.bucketCounters = [0, 0, 0, 0, 0];

      // 3 隻未出戰寵物擔任守門員（分左／中／右 3 區）
      const allPets = BubbleGame.PET_IDS || ["cat", "shiba", "rabbit", "hamster"];
      const bench = allPets.filter((p) => p !== activePetId).slice(0, 3);
      const zoneW = INNER_W / 3;
      this.keepers = bench.map((petId, i) => ({
        petId,
        zone: i,
        minX: LEFT + zoneW * i + 26,
        maxX: LEFT + zoneW * (i + 1) - 26,
        homeX: LEFT + zoneW * (i + 0.5),
        x: LEFT + zoneW * (i + 0.5),
        y: KEEPER_Y,
        r: 25,
        facing: 1,
        state: "idle", // idle | run | bounce
        stateTimer: 0,
        cooldown: 0,
      }));
    }

    resetRun() {
      this.balls = [];
      this.arcs = [];
      this.rings = [];
      this.sparks = [];
      this.popTexts = [];
      this.bucketCounters = [0, 0, 0, 0, 0];
      this.bucketFlashes = [0, 0, 0, 0, 0];
      this.trampolineTimer = 0;
      this.keeperBoostTimer = 0;
      this.disableKeepers = false;
      this.rushGravity = false;
      this.bounceMilestone = 0;
      this.totalBallsSettled = 0;
      this.stageCoins = 0;
      this.frameFlash = 0;
      this.cabinetBounce = 0;
      for (const g of this.gadgets) {
        if (!g) continue;
        g.chargeBonus = 0;
        g.hitCount = 0;
        g.cooldown = 0;
        g.lockedTurns = 0;
        g.hitAnim = 0;
      }
      for (const k of this.keepers) {
        k.x = k.homeX;
        k.state = "idle";
        k.stateTimer = 0;
        k.cooldown = 0;
      }
    }

    getMaxBalls() {
      return this.isCompact ? 50 : 80;
    }

    hasActiveBalls() {
      return this.balls.length > 0;
    }

    isTrampolineActive() {
      return this.feverActive || this.trampolineTimer > 0;
    }

    activateTrampoline(seconds = 7) {
      this.trampolineTimer = Math.max(this.trampolineTimer, seconds);
      this.triggerFlash("#f472b6", 0.65);
    }

    boostKeepers(seconds = 3) {
      this.keeperBoostTimer = Math.max(this.keeperBoostTimer, seconds);
      this.triggerFlash("#38bdf8", 0.35);
    }

    lockRandomGadget(turns = 3) {
      const candidates = this.gadgets.filter((g) => g && g.lockedTurns <= 0);
      if (candidates.length === 0) return false;
      const g = candidates[Math.floor(Math.random() * candidates.length)];
      g.lockedTurns = turns;
      this.spawnRing(g.x, g.y, 44, "#93c5fd", 0.4);
      this.spawnPopText("❄️ 機關凍結!", g.x, g.y - 26, "#93c5fd", 18, true);
      this.triggerFlash("#60a5fa", 0.5);
      return true;
    }

    tickLocks() {
      for (const g of this.gadgets) {
        if (g && g.lockedTurns > 0) g.lockedTurns--;
      }
    }

    unlockOneGadget() {
      const locked = this.gadgets.find((g) => g && g.lockedTurns > 0);
      if (!locked) return false;
      locked.lockedTurns = 0;
      this.spawnRing(locked.x, locked.y, 42, "#fde047", 0.35);
      return true;
    }

    triggerFlash(color, strength = 0.5) {
      this.frameFlashColor = color;
      this.frameFlash = Math.max(this.frameFlash, strength);
    }

    spawnMarble(type = "basic", opts = {}) {
      const defs = BubbleGame.MARBLE_DEFS || {};
      const def = defs[type] || defs.basic;
      if (!def) return null;

      const base = Math.round((opts.base != null ? opts.base : def.base) * (opts.baseScale || 1));
      const mult = Math.min(MAX_MULT, Number(((opts.mult != null ? opts.mult : def.mult) + (opts.multAdd || 0)) * (opts.multScale || 1)));

      // 場上彈珠上限保護：溢出時改為能量壓縮，疊加到現有隨機彈珠上
      if (this.balls.length >= this.getMaxBalls()) {
        const target = this.balls[Math.floor(Math.random() * this.balls.length)];
        if (target) {
          target.base += Math.round(base * 0.85);
          target.mult = Math.min(MAX_MULT, target.mult + Math.min(0.8, mult * 0.25));
          if (def.isJackpot) target.isJackpot = true;
          this.spawnSparks(target.x, target.y, def.color, 3);
        }
        return null;
      }

      const x = opts.x != null ? opts.x : INJECT_X + (Math.random() - 0.5) * 44;
      const y = opts.y != null ? opts.y : INJECT_Y;
      const vx = opts.vx != null ? opts.vx : (Math.random() - 0.5) * 280;
      const vy = opts.vy != null ? opts.vy : 140 + Math.random() * 110;

      const trail = new Array(TRAIL_LEN);
      for (let i = 0; i < TRAIL_LEN; i++) trail[i] = { x, y };

      const ball = {
        type: def.id,
        def,
        x, y, vx, vy,
        r: opts.mini ? Math.max(8.5, def.r * 0.78) : def.r,
        base,
        mult,
        hasShockwave: opts.hasShockwave != null ? opts.hasShockwave : Boolean(def.hasShockwave),
        chargesGadget: opts.chargesGadget != null ? opts.chargesGadget : Boolean(def.chargesGadget),
        isJackpot: opts.isJackpot != null ? opts.isJackpot : Boolean(def.isJackpot),
        coinOnHit: opts.coinOnHit != null ? opts.coinOnHit : (def.coinOnHit || 0),
        splitCount: opts.splitCount || 0,
        warpCount: opts.warpCount || 0,
        bucketBounces: 0,
        stuckTime: 0,
        gateCooldowns: {}, // slotId -> expireTime
        trail,
        trailIdx: 0,
        trailTick: 0,
        coinTick: 0,
      };
      this.balls.push(ball);
      if (opts.x == null) this.injectorPulse = 1;
      return ball;
    }

    spawnRing(x, y, maxR, color, life = 0.32) {
      if (this.rings.length > 26) this.rings.shift();
      this.rings.push({ x, y, maxR, color, life, maxLife: life });
    }

    spawnArc(x1, y1, x2, y2, color = "#38bdf8", life = 0.18) {
      if (this.arcs.length > 32) this.arcs.shift();
      this.arcs.push({ x1, y1, x2, y2, color, life, maxLife: life });
    }

    spawnSparks(x, y, color, count = 4) {
      const cap = this.isCompact ? 45 : 90;
      for (let i = 0; i < count; i++) {
        if (this.sparks.length >= cap) break;
        const a = Math.random() * Math.PI * 2;
        const sp = 70 + Math.random() * 170;
        this.sparks.push({
          x, y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 40,
          color,
          r: 2.2 + Math.random() * 2.2,
          life: 0.25 + Math.random() * 0.18,
          maxLife: 0.43,
        });
      }
    }

    // 三級聚合飄字
    spawnPopText(text, x, y, color = "#fff", size = 16, force = false, slotKey = null, numVal = 0) {
      if (slotKey != null && numVal > 0) {
        const existing = this.popTexts.find((p) => p.slotKey === slotKey && p.life > p.maxLife - 0.18);
        if (existing) {
          existing.numVal += numVal;
          existing.text = `+${BubbleGame.formatScore(existing.numVal)}`;
          existing.life = existing.maxLife;
          existing.y = Math.min(existing.y, y);
          return;
        }
      }
      if (!force && this.popTexts.length >= 24) return;
      if (this.popTexts.length >= 30) this.popTexts.shift();
      this.popTexts.push({ text, x, y, color, size, life: 0.72, maxLife: 0.72, slotKey, numVal });
    }

    update(dt, opts = {}) {
      this.feverActive = Boolean(opts.feverActive);
      this.stageCoins = opts.stageCoins || 0;
      const clamped = Math.min(0.05, Math.max(0, dt));
      this.time += clamped;

      if (this.trampolineTimer > 0) this.trampolineTimer = Math.max(0, this.trampolineTimer - clamped);
      if (this.keeperBoostTimer > 0) this.keeperBoostTimer = Math.max(0, this.keeperBoostTimer - clamped);
      if (this.injectorPulse > 0) this.injectorPulse = Math.max(0, this.injectorPulse - clamped * 5);
      if (this.cabinetBounce > 0) this.cabinetBounce = Math.max(0, this.cabinetBounce - clamped * 28);
      if (this.frameFlash > 0) this.frameFlash = Math.max(0, this.frameFlash - clamped * 2.2);

      for (let i = 0; i < 5; i++) {
        if (this.bucketFlashes[i] > 0) this.bucketFlashes[i] = Math.max(0, this.bucketFlashes[i] - clamped * 3.5);
      }

      for (const g of this.gadgets) {
        if (!g) continue;
        if (g.hitAnim > 0) g.hitAnim = Math.max(0, g.hitAnim - clamped * 6.5);
        if (g.cooldown > 0) g.cooldown = Math.max(0, g.cooldown - clamped);
        if (g.spinVel > 0.05) {
          g.spinAngle += g.spinVel * clamped;
          g.spinVel *= Math.pow(0.08, clamped);
        }
      }

      this._updateKeepers(clamped);

      // 固定步長 1/120s 物理模擬
      this._accum += clamped;
      let steps = 0;
      while (this._accum >= FIXED_DT && steps < 6) {
        this._stepPhysics(FIXED_DT);
        this._accum -= FIXED_DT;
        steps++;
      }

      // 更新特效
      for (let i = this.arcs.length - 1; i >= 0; i--) {
        this.arcs[i].life -= clamped;
        if (this.arcs[i].life <= 0) this.arcs.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        this.rings[i].life -= clamped;
        if (this.rings[i].life <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.vy += 420 * clamped;
        s.x += s.vx * clamped;
        s.y += s.vy * clamped;
        s.life -= clamped;
        if (s.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.popTexts.length - 1; i >= 0; i--) {
        const p = this.popTexts[i];
        p.y -= 36 * clamped;
        p.life -= clamped;
        if (p.life <= 0) this.popTexts.splice(i, 1);
      }
    }

    _updateKeepers(dt) {
      const boost = this.keeperBoostTimer > 0 ? 1.55 : 1;
      const baseSpeed = (220 + (this.keeperLv - 1) * 32) * boost;

      for (const k of this.keepers) {
        if (k.cooldown > 0) k.cooldown = Math.max(0, k.cooldown - dt);
        if (k.stateTimer > 0) k.stateTimer = Math.max(0, k.stateTimer - dt);

        if (this.disableKeepers || this.isTrampolineActive()) {
          // 讓開或回原位待機
          const dx = k.homeX - k.x;
          if (Math.abs(dx) > 4) {
            k.x += Math.sign(dx) * Math.min(Math.abs(dx), baseSpeed * 0.7 * dt);
            k.facing = dx >= 0 ? 1 : -1;
            k.state = "run";
          } else if (k.stateTimer <= 0) {
            k.state = "idle";
          }
          continue;
        }

        // 找尋分區內最接近底部的下落球
        let target = null;
        let bestY = -1;
        for (const b of this.balls) {
          if (b.vy <= 0 || b.y < 360 || b.y > KEEPER_Y + 20) continue;
          if (b.x < k.minX - 24 || b.x > k.maxX + 24) continue;
          if (b.y > bestY) { bestY = b.y; target = b; }
        }

        const speed = k.petId === "cat" ? baseSpeed * 1.32 : baseSpeed;
        const goalX = target ? Math.max(k.minX, Math.min(k.maxX, target.x)) : k.homeX;
        const dx = goalX - k.x;
        if (Math.abs(dx) > 5) {
          k.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
          k.facing = dx >= 0 ? 1 : -1;
          if (k.stateTimer <= 0) k.state = "run";
        } else if (k.stateTimer <= 0) {
          k.state = "idle";
        }
      }
    }

    _stepPhysics(dt) {
      const grav = this.rushGravity ? GRAVITY * 1.85 : GRAVITY;
      const trampOn = this.isTrampolineActive();

      for (let i = this.balls.length - 1; i >= 0; i--) {
        const b = this.balls[i];
        b.vy += grav * dt;
        // 限速防穿牆
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > MAX_SPEED) {
          const s = MAX_SPEED / sp;
          b.vx *= s;
          b.vy *= s;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // 寫入環形尾跡（每 2 步寫一次）
        b.trailTick++;
        if (b.trailTick >= 2) {
          b.trailTick = 0;
          b.trailIdx = (b.trailIdx + 1) % TRAIL_LEN;
          b.trail[b.trailIdx].x = b.x;
          b.trail[b.trailIdx].y = b.y;
        }

        // 防卡球
        if (sp < 45 && b.y < BUCKET_TOP - 20) {
          b.stuckTime += dt;
          if (b.stuckTime > 1.1) {
            b.vx += (Math.random() < 0.5 ? -1 : 1) * 190;
            b.vy -= 140;
            b.stuckTime = 0;
          }
        } else {
          b.stuckTime = 0;
        }

        // 左右與頂部邊界
        if (b.x - b.r < LEFT) { b.x = LEFT + b.r; b.vx = Math.abs(b.vx) * 0.82; }
        else if (b.x + b.r > RIGHT) { b.x = RIGHT - b.r; b.vx = -Math.abs(b.vx) * 0.82; }
        if (b.y - b.r < TOP) { b.y = TOP + b.r; b.vy = Math.abs(b.vy) * 0.72; }

        // 輔助導流釘 & 桶分隔圓釘
        for (const pin of GUIDE_PINS) this._collideCircleStatic(b, pin.x, pin.y, pin.r, 0.88);
        for (const div of BUCKET_DIVIDERS) this._collideCircleStatic(b, div.x, div.y, div.r, 0.8);

        // 斜導板
        for (const w of GUIDE_WALLS) this._collideSegment(b, w.x1, w.y1, w.x2, w.y2, 0.86);

        // 12 格機關碰撞
        for (const g of this.gadgets) {
          if (!g) continue;
          if (g.def.shape === "circle") {
            const hit = this._collideCircleStatic(b, g.x, g.y, g.def.r, g.type === "bumper" ? 1.02 : 0.9, g.type === "bumper" ? 360 : 0);
            if (hit) {
              if (g.lockedTurns > 0) {
                if (b.hasShockwave) {
                  g.lockedTurns = 0;
                  this.spawnPopText("💥 解鎖!", g.x, g.y - 24, "#fde047", 17, true);
                  this.sound && this.sound.playIceShatter();
                  this._triggerGadget(g, b, new Set(), 0, true);
                } else {
                  this.sound && this.sound.playBounce();
                }
              } else {
                this._triggerGadget(g, b, new Set(), 0, true);
              }
            }
          } else {
            // 橫向感應門（splitter / mult_gate / whirlpool）
            const hw = g.def.w / 2;
            const hh = g.def.h / 2;
            if (b.x + b.r > g.x - hw && b.x - b.r < g.x + hw && b.y + b.r > g.y - hh && b.y - b.r < g.y + hh) {
              const cdUntil = b.gateCooldowns[g.slotId] || 0;
              if (this.time >= cdUntil) {
                b.gateCooldowns[g.slotId] = this.time + (g.type === "whirlpool" ? 1.5 : g.type === "mult_gate" ? 1.2 : 0.65);
                if (g.lockedTurns <= 0) {
                  this._triggerGadget(g, b, new Set(), 0, true);
                } else if (b.hasShockwave) {
                  g.lockedTurns = 0;
                  this.sound && this.sound.playIceShatter();
                  this._triggerGadget(g, b, new Set(), 0, true);
                }
              }
            }
          }
        }

        // 底部彩虹彈簧床（Fever 或 Boss 破盾）
        if (trampOn && b.y + b.r >= BUCKET_TOP - 6 && b.vy > 0) {
          b.y = BUCKET_TOP - 6 - b.r;
          b.vy = -Math.max(660, Math.min(920, Math.abs(b.vy) * 1.06));
          b.vx += (Math.random() - 0.5) * 200;
          b.base += 14;
          this.spawnSparks(b.x, BUCKET_TOP - 6, "#f472b6", 3);
          this.sound && this.sound.playKeeperBounce();
          continue;
        }

        // 寵物守門員碰撞
        if (!this.disableKeepers && b.vy > 0 && b.y > KEEPER_Y - 38 && b.y < KEEPER_Y + 26) {
          for (const k of this.keepers) {
            if (k.cooldown > 0) continue;
            const dx = b.x - k.x;
            const dy = b.y - k.y;
            const dist = Math.hypot(dx, dy);
            const minD = b.r + k.r;
            if (dist < minD) {
              // 守門機率（Lv.1 34% → Lv.5 66%，cat +14%，亢奮 +14%，上限 90%）
              const chance = Math.min(0.9, 0.34 + (this.keeperLv - 1) * 0.08 + (k.petId === "cat" ? 0.14 : 0) + (this.keeperBoostTimer > 0 ? 0.14 : 0));
              k.cooldown = 0.32;
              if (Math.random() <= chance) {
                const power = (k.petId === "shiba" ? 640 : 540) + (this.keeperLv - 1) * 26;
                b.y = k.y - minD;
                b.vy = -power;
                b.vx = (dx / Math.max(8, dist)) * 300 + (Math.random() - 0.5) * 120;
                k.state = "bounce";
                k.stateTimer = 0.32;
                this.sound && this.sound.playKeeperBounce();
                this.spawnSparks(k.x, k.y - 14, "#fde047", 4);

                // 專屬守門被動
                if (k.petId === "shiba") {
                  b.base += 20;
                  if (!b.shibaBoosted && Math.random() < 0.35) {
                    b.shibaBoosted = true;
                    b.hasShockwave = true;
                    this.spawnRing(k.x, k.y, 38, "#f97316", 0.25);
                  }
                } else if (k.petId === "rabbit") {
                  b.mult = Math.min(MAX_MULT, Number((b.mult + 0.5).toFixed(2)));
                  this.spawnPopText("+0.5×", k.x, k.y - 26, "#f472b6", 14, false);
                } else if (k.petId === "hamster" && Math.random() < 0.2) {
                  this.spawnMarble("basic", {
                    x: k.x, y: k.y - 30,
                    vx: (Math.random() - 0.5) * 260, vy: -480,
                    mini: true, splitCount: 1,
                  });
                }
              }
              break;
            }
          }
        }

        // 桶分隔牆（落入桶口後防止左右穿桶）
        if (b.y > BUCKET_TOP + 6) {
          for (const div of BUCKET_DIVIDERS) {
            if (Math.abs(b.x - div.x) < b.r + 3) {
              b.x = b.x < div.x ? div.x - b.r - 3 : div.x + b.r + 3;
              b.vx = -b.vx * 0.4;
            }
          }
        }

        // 落入底部得分桶結算
        if (b.y >= FLOOR - 18) {
          const bounced = this._settleBall(b);
          if (!bounced) {
            this.balls.splice(i, 1);
          }
        }
      }
    }

    _collideCircleStatic(b, cx, cy, cr, restitution = 0.9, minBounceSpeed = 0) {
      const dx = b.x - cx;
      const dy = b.y - cy;
      const distSq = dx * dx + dy * dy;
      const minD = b.r + cr;
      if (distSq >= minD * minD) return false;
      const dist = Math.sqrt(distSq) || 0.0001;
      const nx = dx / dist;
      const ny = dy / dist;
      b.x = cx + nx * minD;
      b.y = cy + ny * minD;
      const vn = b.vx * nx + b.vy * ny;
      if (vn < 0) {
        let impulse = -(1 + restitution) * vn;
        const nextVn = vn + impulse;
        if (minBounceSpeed > 0 && nextVn < minBounceSpeed) {
          impulse = minBounceSpeed - vn;
        }
        b.vx += nx * impulse;
        b.vy += ny * impulse;
        // 避免完全垂直向上死彈
        if (Math.abs(b.vx) < 28) b.vx += (Math.random() < 0.5 ? -1 : 1) * 65;
        return true;
      }
      return false;
    }

    _collideSegment(b, x1, y1, x2, y2, restitution = 0.85) {
      const sx = x2 - x1;
      const sy = y2 - y1;
      const lenSq = sx * sx + sy * sy || 1;
      const t = Math.max(0, Math.min(1, ((b.x - x1) * sx + (b.y - y1) * sy) / lenSq));
      const px = x1 + sx * t;
      const py = y1 + sy * t;
      return this._collideCircleStatic(b, px, py, 3, restitution, 160);
    }

    _triggerGadget(g, ball, visited, depth, isDirect) {
      if (!g || g.lockedTurns > 0 || visited.has(g.slotId) || depth > 2) return;
      visited.add(g.slotId);
      g.hitAnim = 1;
      g.hitCount++;

      // 累計彈跳里程碑 → 右→左滿屏共振
      this.bounceMilestone++;
      if (this.bounceMilestone >= 28) {
        this.bounceMilestone = 0;
        this.triggerFlash("#38bdf8", 0.55);
        this.spawnPopText("⚡ 雙機台共振!", PW / 2, 108, "#38bdf8", 22, true);
        if (this.cb.onResonance) this.cb.onResonance();
      }

      // 彩虹充能珠：本關內強化該機關（上限 +10）
      if (ball.chargesGadget && isDirect && g.chargeBonus < 10) {
        g.chargeBonus++;
        this.spawnRing(g.x, g.y, 40, "#f472b6", 0.3);
        this.spawnPopText(`🌈+${g.chargeBonus}`, g.x, g.y - 30, "#f472b6", 15, false);
      }

      // 金色強化珠直接撞擊噴金幣
      if (ball.coinOnHit > 0 && isDirect && this.time > ball.coinTick) {
        ball.coinTick = this.time + 0.14;
        if (this.cb.onCoin) this.cb.onCoin(ball.coinOnHit);
      }

      // 微量 Fever 充能
      if (isDirect && this.cb.onFever) this.cb.onFever(0.9);

      const type = g.type;
      if (type === "bumper") {
        let add = g.def.baseScore(g.lv) + g.chargeBonus * 16;
        if (g.synergies.has("spark_bounce")) add = Math.round(add * 1.5);
        ball.base += add;
        this.sound && this.sound.playBumper(ball.mult);
        this.spawnSparks(g.x, g.y, g.def.color, 4);
        if (add >= 180) this.spawnPopText(`+${add}`, g.x, g.y - 24, "#fff", 15, false, `g${g.slotId}`, add);

        // 鄰接：淘金共振 → 順帶轉動相鄰金幣轉輪
        if (isDirect && g.synergies.has("gold_bounce")) {
          for (const j of g.adjSlots) {
            const nb = this.gadgets[j];
            if (nb && nb.type === "coin_wheel" && !visited.has(j)) {
              this.spawnArc(g.x, g.y, nb.x, nb.y, "#fbbf24", 0.15);
              this._triggerGadget(nb, ball, visited, depth + 1, false);
            }
          }
        }
        // 鄰接：電能彈跳 → 每 3 撞放電弧
        if (isDirect && g.synergies.has("spark_bounce") && g.hitCount % 3 === 0) {
          const target = this._findNearestGadget(g, visited, 1)[0];
          if (target) {
            this.spawnArc(g.x, g.y, target.x, target.y, "#38bdf8", 0.18);
            this._triggerGadget(target, ball, visited, depth + 1, false);
          }
        }
      } else if (type === "splitter") {
        const maxSplits = g.def.maxSplits(g.lv) + (g.chargeBonus >= 5 ? 1 : 0);
        if (isDirect && ball.splitCount < maxSplits) {
          ball.splitCount++;
          const ratio = g.synergies.has("prism_split") ? 1.0 : g.def.inheritRatio(g.lv);
          this.spawnMarble(ball.type, {
            x: ball.x + (ball.vx >= 0 ? -12 : 12),
            y: ball.y + 4,
            vx: -ball.vx * 0.7 + (Math.random() - 0.5) * 140,
            vy: Math.max(120, ball.vy * 0.9),
            base: Math.max(16, Math.round(ball.base * 0.85)),
            mult: Math.max(1, Number((ball.mult * ratio).toFixed(2))),
            splitCount: ball.splitCount,
            warpCount: ball.warpCount,
            hasShockwave: false,
            isJackpot: false,
          });
          this.sound && this.sound.playSplit();
          this.spawnRing(g.x, g.y, 38, "#22d3ee", 0.25);
        } else if (!isDirect && g.synergies.has("volt_split")) {
          // 鄰接：雷鳴裂變 → 閃電隔空觸發額外噴 1 顆迷你電珠
          this.spawnMarble("basic", {
            x: g.x, y: g.y + 10,
            vx: (Math.random() - 0.5) * 260, vy: 180,
            mini: true, splitCount: 2,
          });
          this.sound && this.sound.playSplit();
        }
      } else if (type === "mult_gate") {
        let gm = g.def.gateMult(g.lv) + g.chargeBonus * 0.2;
        if (g.synergies.has("midas_gate")) {
          gm += Math.min(2.0, Math.floor(this.stageCoins / 50) * 0.2);
        }
        if (isDirect && (ball.gatePasses || 0) < 4) {
          ball.gatePasses = (ball.gatePasses || 0) + 1;
          ball.mult = Math.min(MAX_MULT, Number((ball.mult * gm).toFixed(2)));
          this.sound && this.sound.playMultGate(ball.mult);
          this.spawnSparks(g.x, g.y, "#e879f9", 5);
          if (this.time - (g._lastPopAt || 0) > 0.25) {
            g._lastPopAt = this.time;
            this.spawnPopText(`×${gm.toFixed(1)}`, g.x, g.y - 22, "#f0abfc", 16, false);
          }
        } else {
          // 閃電／衝擊波間接觸發改為加法 +0.3×，避免指數爆表
          ball.mult = Math.min(MAX_MULT, Number((ball.mult + 0.3).toFixed(2)));
          this.spawnSparks(g.x, g.y, "#e879f9", 3);
        }
      } else if (type === "lightning") {
        const add = g.def.baseScore(g.lv) + g.chargeBonus * 14;
        ball.base += add;
        this.sound && this.sound.playLightning();
        this.spawnRing(g.x, g.y, 34, "#38bdf8", 0.22);
        const count = g.def.arcCount(g.lv) + (g.chargeBonus >= 6 ? 1 : 0);
        const targets = this._findNearestGadget(g, visited, count);
        for (const t of targets) {
          this.spawnArc(g.x, g.y, t.x, t.y, "#38bdf8", 0.2);
          this._triggerGadget(t, ball, visited, depth + 1, false);
        }
      } else if (type === "coin_wheel") {
        g.spinVel = Math.min(22, g.spinVel + 12);
        const add = g.def.baseScore(g.lv) + g.chargeBonus * 10;
        const coins = g.def.coins(g.lv) + (g.chargeBonus >= 5 ? 1 : 0);
        ball.base += add;
        if (this.cb.onCoin) this.cb.onCoin(coins);
        this.sound && this.sound.playCoin(g.hitCount);
        this.spawnSparks(g.x, g.y, "#fbbf24", 4);
      } else if (type === "whirlpool") {
        const maxW = g.def.maxWarps(g.lv);
        if (isDirect && !this.disableKeepers && g.cooldown <= 0 && ball.warpCount < maxW) {
          g.cooldown = g.def.cooldown(g.lv);
          ball.warpCount++;
          ball.gatePasses = 0; // 抽回頂部重置過門上限
          this.spawnRing(g.x, g.y, 44, "#a78bfa", 0.28);
          ball.x = INJECT_X + (Math.random() - 0.5) * 60;
          ball.y = INJECT_Y + 4;
          ball.vx = (Math.random() - 0.5) * 260;
          ball.vy = 140;
          if (g.synergies.has("warp_boost")) {
            ball.mult = Math.min(MAX_MULT, ball.mult + 1);
            this.spawnPopText("🌀+1×", INJECT_X, INJECT_Y + 18, "#c084fc", 16, false);
          }
          this.spawnRing(ball.x, ball.y, 38, "#c084fc", 0.25);
          this.sound && this.sound.playWarp();
        }
      }

      // 爆裂彈珠首次撞擊衝擊波：震響周圍所有機關並解鎖冰凍
      if (isDirect && ball.hasShockwave) {
        ball.hasShockwave = false;
        const rad = 185 * this.bombShockScale;
        this.spawnRing(g.x, g.y, rad, "#f97316", 0.36);
        this.cabinetBounce = Math.max(this.cabinetBounce, 5);
        this.sound && this.sound.playBomb();
        for (const other of this.gadgets) {
          if (!other || other.slotId === g.slotId) continue;
          if (Math.hypot(other.x - g.x, other.y - g.y) <= rad) {
            if (other.lockedTurns > 0) {
              other.lockedTurns = 0;
              this.spawnPopText("💥解凍", other.x, other.y - 22, "#fde047", 15, false);
            }
            this._triggerGadget(other, ball, visited, depth + 1, false);
          }
        }
      }
    }

    _findNearestGadget(origin, visited, count) {
      const list = [];
      for (const g of this.gadgets) {
        if (!g || g.slotId === origin.slotId || g.lockedTurns > 0 || visited.has(g.slotId)) continue;
        list.push({ g, d: Math.hypot(g.x - origin.x, g.y - origin.y) });
      }
      list.sort((a, b) => a.d - b.d);
      return list.slice(0, count).map((x) => x.g);
    }

    _settleBall(b) {
      const idx = Math.max(0, Math.min(4, Math.floor((b.x - LEFT) / (INNER_W / 5))));
      const bucket = this.buckets[idx];
      if (!bucket) return false;
      const def = bucket.def;
      this.bucketFlashes[idx] = 1;

      // 彈跳桶：有機會彈回盤面繼續刷
      if (def.bounceChance && !this.disableKeepers && b.bucketBounces < 2 && Math.random() < def.bounceChance) {
        b.bucketBounces++;
        b.y = BUCKET_TOP - b.r - 4;
        b.vy = -720;
        b.vx = (Math.random() - 0.5) * 280;
        b.mult = Math.min(MAX_MULT, Number((b.mult * def.mult).toFixed(2)));
        this.sound && this.sound.playKeeperBounce();
        this.spawnPopText("🔁彈回!", bucket.x + bucket.w / 2, BUCKET_TOP - 16, "#c084fc", 17, false);
        return true;
      }

      this.totalBallsSettled++;
      const feverMult = this.feverActive ? 2 : 1;
      const pts = Math.max(10, Math.round(b.base * Math.min(MAX_MULT, b.mult) * def.mult * feverMult));
      const cx = bucket.x + bucket.w / 2;
      const isBig = pts >= 2500 || Boolean(def.isGold) || Boolean(b.isJackpot);

      if (this.cb.onScore) this.cb.onScore(pts, { isBig, isGold: Boolean(def.isGold), x: cx, y: BUCKET_TOP });
      if (def.feverGain && this.cb.onFever) this.cb.onFever(def.feverGain);
      if (def.coinBonus && this.cb.onCoin) this.cb.onCoin(def.coinBonus);

      // 基礎金幣（每 650 分 +1，上限單球 +12）
      const scoreCoins = Math.min(12, Math.max(0, Math.floor(pts / 650)));
      if (scoreCoins > 0 && this.cb.onCoin) this.cb.onCoin(scoreCoins);

      // 右 → 左回充桶
      if (def.ammoEvery) {
        this.bucketCounters[idx]++;
        if (this.bucketCounters[idx] >= def.ammoEvery) {
          this.bucketCounters[idx] = 0;
          this.spawnPopText("🫧+1球!", cx, BUCKET_TOP - 22, "#34d399", 18, true);
          this.triggerFlash("#34d399", 0.4);
          if (this.cb.onReturnEffect) this.cb.onReturnEffect("ammo", idx);
        }
      } else if (def.bombEvery) {
        this.bucketCounters[idx]++;
        if (this.bucketCounters[idx] >= def.bombEvery) {
          this.bucketCounters[idx] = 0;
          this.spawnPopText("💣送炸彈!", cx, BUCKET_TOP - 22, "#fb923c", 18, true);
          this.triggerFlash("#fb923c", 0.4);
          if (this.cb.onReturnEffect) this.cb.onReturnEffect("bomb_feed", idx);
        }
      }

      // 海星大獎珠：Jackpot 狂熱噴泉！
      if (b.isJackpot) {
        this.sound && this.sound.playJackpot();
        this.cabinetBounce = 8;
        this.triggerFlash("#fde047", 0.85);
        this.spawnRing(cx, BUCKET_TOP, 240, "#fde047", 0.55);
        this.spawnPopText(`⭐ JACKPOT! +${BubbleGame.formatScore(pts)}`, PW / 2, 340, "#fde047", 30, true);
        if (this.cb.onJackpot) this.cb.onJackpot(pts);
        for (let k = 0; k < 5; k++) {
          this.spawnMarble("gold", {
            x: INJECT_X + (k - 2) * 26,
            y: INJECT_Y,
            vx: (k - 2) * 110 + (Math.random() - 0.5) * 40,
            vy: 120 + Math.random() * 80,
          });
        }
      } else {
        this.sound && this.sound.playBucket(def.isGold ? "gold" : def.id, def.mult);
        if (isBig) {
          this.cabinetBounce = Math.max(this.cabinetBounce, 4.5);
          if (def.isGold) this.triggerFlash("#fbbf24", 0.55);
          this.spawnSparks(cx, BUCKET_TOP + 8, def.color, 7);
          this.spawnPopText(`+${BubbleGame.formatScore(pts)}`, cx, BUCKET_TOP - 16, def.isGold ? "#fde047" : "#fff", 22, true);
        } else if (pts >= 180) {
          this.spawnPopText(`+${BubbleGame.formatScore(pts)}`, cx, BUCKET_TOP - 12, "#fff", 16, false, `b${idx}`, pts);
        }
      }
      return false;
    }

    draw(ctx, { theme = "light", scale = 1, score = 0, targetScore = 2000, isBoss = false, cannonCharge = 0, cannonThreshold = 3000 } = {}) {
      const isDark = theme === "dark";
      const bounceY = this.cabinetBounce * Math.sin(this.time * 48);

      ctx.save();
      ctx.translate(0, bounceY);

      // 1. 玻璃機台外殼
      ctx.fillStyle = isDark ? "rgba(10, 18, 40, 0.72)" : "rgba(255, 250, 240, 0.62)";
      this._roundRect(ctx, 10, 12, PW - 20, PH - 20, 28);
      ctx.fill();

      ctx.lineWidth = this.feverActive || this.frameFlash > 0.05 ? 4 : 3;
      ctx.strokeStyle = this.frameFlash > 0.05
        ? this.frameFlashColor
        : this.feverActive
          ? "#fde047"
          : isDark ? "rgba(125, 211, 252, 0.55)" : "rgba(255, 255, 255, 0.85)";
      this._roundRect(ctx, 10, 12, PW - 20, PH - 20, 28);
      ctx.stroke();

      // 餘光閃爍外環
      if (this.frameFlash > 0.02) {
        ctx.save();
        ctx.globalAlpha = this.frameFlash * 0.45;
        ctx.lineWidth = 10;
        ctx.strokeStyle = this.frameFlashColor;
        this._roundRect(ctx, 6, 8, PW - 12, PH - 12, 30);
        ctx.stroke();
        ctx.restore();
      }

      // 2. 頂部標題列與進度條（分數達標 / Boss 重砲充能）
      const barX = 36, barY = 20, barW = PW - 72, barH = 14;
      ctx.fillStyle = isDark ? "rgba(15,23,42,0.75)" : "rgba(148,163,184,0.35)";
      this._roundRect(ctx, barX, barY, barW, barH, 7);
      ctx.fill();
      const pct = isBoss
        ? Math.min(1, cannonCharge / Math.max(1, cannonThreshold))
        : Math.min(1, score / Math.max(1, targetScore));
      if (pct > 0.005) {
        const g = ctx.createLinearGradient(barX, 0, barX + barW, 0);
        if (isBoss) { g.addColorStop(0, "#f97316"); g.addColorStop(1, "#f43f5e"); }
        else if (pct >= 1) { g.addColorStop(0, "#34d399"); g.addColorStop(1, "#fde047"); }
        else { g.addColorStop(0, "#38bdf8"); g.addColorStop(1, "#a855f7"); }
        ctx.fillStyle = g;
        this._roundRect(ctx, barX + 2, barY + 2, (barW - 4) * pct, barH - 4, 5);
        ctx.fill();
      }

      if (scale >= 0.42) {
        ctx.font = '900 13px "PingFang TC", "Microsoft JhengHei", sans-serif';
        ctx.textAlign = "left";
        ctx.fillStyle = isDark ? "#e2e8f0" : "#334155";
        const leftLbl = isBoss
          ? `🔥 重砲 ${Math.round(pct * 100)}%`
          : `🎰 ${BubbleGame.formatScore(score)} / ${BubbleGame.formatScore(targetScore)}`;
        ctx.fillText(leftLbl, barX + 2, barY + 30);

        ctx.textAlign = "right";
        ctx.fillStyle = this.balls.length >= this.getMaxBalls() * 0.8 ? "#f97316" : (isDark ? "#94a3b8" : "#64748b");
        ctx.fillText(`🫧 ${this.balls.length} 球`, barX + barW - 2, barY + 30);
      }

      // 3. 頂部噴射口漏斗
      const ps = 1 + this.injectorPulse * 0.16;
      ctx.save();
      ctx.translate(INJECT_X, 46);
      ctx.scale(ps, ps);
      ctx.fillStyle = isDark ? "#38bdf8" : "#0ea5e9";
      ctx.beginPath();
      ctx.moveTo(-26, -10);
      ctx.lineTo(26, -10);
      ctx.lineTo(14, 14);
      ctx.lineTo(-14, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      // 4. 鄰接協同發光虛線
      for (const edge of this.synergyEdges) {
        const ga = this.gadgets[edge.a];
        const gb = this.gadgets[edge.b];
        if (!ga || !gb) continue;
        ctx.save();
        ctx.strokeStyle = edge.syn.color;
        ctx.globalAlpha = 0.58;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -this.time * 32;
        ctx.beginPath();
        ctx.moveTo(ga.x, ga.y);
        ctx.lineTo(gb.x, gb.y);
        ctx.stroke();
        ctx.restore();
      }

      // 5. 空插槽底座
      const slots = BubbleGame.PINBALL_SLOTS || [];
      for (let i = 0; i < slots.length; i++) {
        if (this.gadgets[i]) continue;
        const s = slots[i];
        ctx.fillStyle = isDark ? "rgba(148,163,184,0.12)" : "rgba(148,163,184,0.18)";
        ctx.strokeStyle = isDark ? "rgba(148,163,184,0.28)" : "rgba(100,116,139,0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 6. 輔助導流釘與斜導板
      ctx.strokeStyle = isDark ? "rgba(125,211,252,0.45)" : "rgba(255,255,255,0.85)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      for (const w of GUIDE_WALLS) {
        ctx.beginPath(); ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); ctx.stroke();
      }
      ctx.fillStyle = isDark ? "#7dd3fc" : "#fff";
      for (const pin of GUIDE_PINS) {
        ctx.beginPath(); ctx.arc(pin.x, pin.y, pin.r, 0, Math.PI * 2); ctx.fill();
      }

      // 7. 12 格機關繪製
      for (const g of this.gadgets) {
        if (g) this._drawGadget(ctx, g, scale);
      }

      // 8. 底部 5 個得分桶
      for (let i = 0; i < this.buckets.length; i++) {
        const bk = this.buckets[i];
        const fl = this.bucketFlashes[i];
        ctx.save();
        ctx.fillStyle = bk.def.color;
        ctx.globalAlpha = isDark ? (0.42 + fl * 0.45) : (0.52 + fl * 0.4);
        this._roundRect(ctx, bk.x + 3, BUCKET_TOP + 6, bk.w - 6, FLOOR - BUCKET_TOP - 8, 12);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = bk.def.isGold ? "#fde047" : "#fff";
        ctx.lineWidth = bk.def.isGold ? 2.5 : 1.5;
        this._roundRect(ctx, bk.x + 3, BUCKET_TOP + 6, bk.w - 6, FLOOR - BUCKET_TOP - 8, 12);
        ctx.stroke();

        ctx.font = `900 ${scale < 0.4 ? 18 : 16}px "PingFang TC", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "rgba(15,23,42,0.75)";
        ctx.lineWidth = 3;
        const lbl = bk.def.ammoEvery
          ? `${bk.def.label} ${this.bucketCounters[i]}/${bk.def.ammoEvery}`
          : bk.def.bombEvery
            ? `${bk.def.label} ${this.bucketCounters[i]}/${bk.def.bombEvery}`
            : bk.def.label;
        ctx.strokeText(lbl, bk.x + bk.w / 2, BUCKET_TOP + 36);
        ctx.fillText(lbl, bk.x + bk.w / 2, BUCKET_TOP + 36);
        ctx.restore();
      }
      ctx.fillStyle = "#fff";
      for (const div of BUCKET_DIVIDERS) {
        ctx.beginPath(); ctx.arc(div.x, div.y, div.r, 0, Math.PI * 2); ctx.fill();
      }

      // 9. 彩虹彈簧床（Fever / Boss 破盾）
      if (this.isTrampolineActive()) {
        const grad = ctx.createLinearGradient(LEFT, 0, RIGHT, 0);
        const shift = (this.time * 180) % 360;
        grad.addColorStop(0, `hsl(${shift}, 95%, 65%)`);
        grad.addColorStop(0.33, `hsl(${(shift + 120) % 360}, 95%, 65%)`);
        grad.addColorStop(0.66, `hsl(${(shift + 240) % 360}, 95%, 65%)`);
        grad.addColorStop(1, `hsl(${shift}, 95%, 65%)`);
        ctx.fillStyle = grad;
        this._roundRect(ctx, LEFT + 4, BUCKET_TOP - 10, INNER_W - 8, 12, 6);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 10. 3 隻寵物守門員
      for (const k of this.keepers) {
        const pose = k.state === "bounce" ? "08_collect" : k.state === "run" ? "07_run" : "01_idle";
        const img = this.assets && (this.assets.get(`pet_${k.petId}_${pose}`) || this.assets.get(`pet_${k.petId}_01_idle`));
        ctx.save();
        ctx.translate(k.x, k.y + (k.state === "bounce" ? -6 : 0));
        if (this.disableKeepers) ctx.globalAlpha = 0.4;
        if (this.keeperBoostTimer > 0) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.28)";
          ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
        }
        ctx.scale(k.facing, 1);
        if (img) ctx.drawImage(img, -30, -34, 60, 60);
        else {
          ctx.fillStyle = "#fde047";
          ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 11. 彈珠與尾跡
      for (const b of this.balls) {
        // 尾跡
        const halo = multHaloColor(b.mult);
        for (let t = 0; t < TRAIL_LEN; t++) {
          const idx = (b.trailIdx - t + TRAIL_LEN) % TRAIL_LEN;
          const pt = b.trail[idx];
          const alpha = (1 - t / TRAIL_LEN) * 0.32;
          ctx.fillStyle = b.def.color;
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, b.r * (1 - t / (TRAIL_LEN + 2)), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 倍率光環（無 shadowBlur）
        const haloR = b.r + (b.mult >= 12 ? 7 : b.mult >= 2.5 ? 5 : 2.5);
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(b.x, b.y, haloR, 0, Math.PI * 2); ctx.fill();

        // 球體（優先使用對應泡泡貼圖縮小）
        const img = this.assets && this.assets.get(b.def.bubbleKey);
        if (img) {
          const s = b.r * 2.25;
          ctx.drawImage(img, b.x - s / 2, b.y - s / 2, s, s);
        } else {
          ctx.fillStyle = b.def.color;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = b.def.core;
          ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.35, 0, Math.PI * 2); ctx.fill();
        }

        if (b.mult >= 2 && scale >= 0.48) {
          ctx.font = '900 11px "PingFang TC", sans-serif';
          ctx.textAlign = "center";
          ctx.fillStyle = "#fde047";
          ctx.strokeStyle = "rgba(15,23,42,0.85)";
          ctx.lineWidth = 2.5;
          const mTxt = `×${b.mult >= 10 ? Math.round(b.mult) : b.mult.toFixed(1).replace(/\.0$/, "")}`;
          ctx.strokeText(mTxt, b.x, b.y - b.r - 4);
          ctx.fillText(mTxt, b.x, b.y - b.r - 4);
        }
      }

      // 12. 衝擊波圓環、電弧與微粒
      for (const r of this.rings) {
        const p = 1 - r.life / r.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 4 * (1 - p) + 1;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.maxR * (0.25 + p * 0.75), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      for (const a of this.arcs) {
        ctx.save();
        ctx.globalAlpha = a.life / a.maxLife;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(a.x1, a.y1);
        const mx = (a.x1 + a.x2) / 2 + (Math.random() - 0.5) * 22;
        const my = (a.y1 + a.y2) / 2 + (Math.random() - 0.5) * 22;
        ctx.lineTo(mx, my);
        ctx.lineTo(a.x2, a.y2);
        ctx.stroke();
        ctx.restore();
      }
      for (const s of this.sparks) {
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 13. 飄字
      for (const p of this.popTexts) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.5);
        ctx.font = `900 ${p.size}px "PingFang TC", "Microsoft JhengHei", sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = "rgba(15,23,42,0.85)";
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      ctx.restore();
    }

    _drawGadget(ctx, g, scale) {
      const sc = 1 + g.hitAnim * 0.24;
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.scale(sc, sc);
      if (g.lockedTurns > 0) ctx.globalAlpha = 0.55;

      if (g.def.shape === "circle") {
        // 外暈
        ctx.fillStyle = g.def.color;
        ctx.globalAlpha = (g.lockedTurns > 0 ? 0.2 : 0.28) + g.hitAnim * 0.3;
        ctx.beginPath(); ctx.arc(0, 0, g.def.r + 7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = g.lockedTurns > 0 ? 0.65 : 1;

        ctx.rotate(g.spinAngle);
        ctx.fillStyle = g.def.color;
        ctx.beginPath(); ctx.arc(0, 0, g.def.r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = g.hitAnim > 0.2 ? "#fde047" : "#fff";
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // 內層高光圈
        ctx.fillStyle = g.def.accent;
        ctx.beginPath(); ctx.arc(0, 0, g.def.r * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.rotate(-g.spinAngle);

        ctx.font = `${Math.round(g.def.r * 0.95)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(g.def.emoji, 0, 1);
      } else {
        // 橫向感應門
        const hw = g.def.w / 2;
        const hh = g.def.h / 2;
        ctx.fillStyle = g.def.color;
        this._roundRect(ctx, -hw, -hh, g.def.w, g.def.h, hh);
        ctx.fill();
        ctx.strokeStyle = g.hitAnim > 0.2 ? "#fde047" : "#fff";
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.font = '900 13px "PingFang TC", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "rgba(15,23,42,0.8)";
        ctx.lineWidth = 3;
        const lbl = g.type === "mult_gate"
          ? `${g.def.emoji}×${(g.def.gateMult(g.lv) + g.chargeBonus * 0.25).toFixed(1)}`
          : g.type === "splitter"
            ? `${g.def.emoji} 分裂`
            : `${g.def.emoji} 旋風`;
        ctx.strokeText(lbl, 0, 1);
        ctx.fillText(lbl, 0, 1);
      }

      // 充能 / 鎖定徽章
      if (g.lockedTurns > 0) {
        ctx.font = '900 14px sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "#e0f2fe";
        ctx.fillText(`❄️${g.lockedTurns}`, 0, -(g.def.r || 18));
      } else if (g.chargeBonus > 0 && scale >= 0.42) {
        ctx.font = '900 11px "PingFang TC", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "rgba(15,23,42,0.9)";
        ctx.lineWidth = 2.5;
        ctx.strokeText(`+${g.chargeBonus}`, (g.def.r || 28) * 0.85, -(g.def.r || 14) * 0.8);
        ctx.fillText(`+${g.chargeBonus}`, (g.def.r || 28) * 0.85, -(g.def.r || 14) * 0.8);
      }

      ctx.restore();
    }

    _roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  }

  BubbleGame.PinballMachine = PinballMachine;
})(window);
