// 泡泡連環爆 × 狂熱升級 - Phase 1 核心主程式
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const W = 600;
  const H = 800;
  const BOARD_LEFT = 36;
  const BOARD_RIGHT = 564;
  const BOARD_W = BOARD_RIGHT - BOARD_LEFT;
  const R = 29;
  const DIAM = R * 2;
  const ROW_H = R * Math.sqrt(3);
  const GRID_TOP = 92;
  const GRID_X0 = BOARD_LEFT + (BOARD_W - 9 * DIAM) / 2 + R;
  const MAX_ROWS = 12;
  const DANGER_Y = GRID_TOP + 9.2 * ROW_H;

  const LAUNCHER_X = 300;
  const LAUNCHER_Y = 690;
  const PET_HOME_X = 118;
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

  // 4 大流派入門強化（Phase 1 增量體驗）
  const UPGRADE_DEFS = [
    {
      id: "bomb",
      name: "爆破充能",
      icon: "assets/sliced/ui/badges/badge_bomb_1.png",
      maxLv: 5,
      baseCost: 30,
      costScale: 1.7,
      desc: (lv) =>
        lv === 0
          ? "單次消除 5 顆以上時，免費裝填 1 顆星芒炸彈球"
          : `單次消除 ${Math.max(3, 6 - lv)} 顆以上即贈送炸彈，爆炸範圍 +${lv * 12}%`,
    },
    {
      id: "laser",
      name: "反彈雷射",
      icon: "assets/sliced/ui/badges/badge_laser_2.png",
      maxLv: 5,
      baseCost: 35,
      costScale: 1.75,
      desc: (lv) =>
        lv === 0
          ? "泡泡反彈牆壁後落地，觸發閃電劈碎周圍 1 顆泡泡"
          : `反彈落地觸發閃電連鎖，額外劈碎 ${lv + 1} 顆泡泡並 +${lv * 20}% 分數`,
    },
    {
      id: "avalanche",
      name: "雪崩淘金",
      icon: "assets/sliced/ui/badges/badge_avalanche_3.png",
      maxLv: 5,
      baseCost: 25,
      costScale: 1.65,
      desc: (lv) =>
        lv === 0
          ? "雪崩墜落的泡泡額外掉落金幣並加速 Fever 充能"
          : `雪崩金幣收益 ×${(1 + lv * 0.5).toFixed(1)}，且每次雪崩額外 +${lv * 4}% Fever`,
    },
    {
      id: "fever",
      name: "永動狂熱",
      icon: "assets/sliced/ui/badges/badge_fever_2.png",
      maxLv: 5,
      baseCost: 40,
      costScale: 1.8,
      desc: (lv) =>
        lv === 0
          ? "提升 Fever 充能速度與狂熱持續時間"
          : `Fever 充能 +${lv * 18}%，持續時間 ${(7 + lv * 1.5).toFixed(1)} 秒`,
    },
  ];

  const SAVE_KEY = "bubble_incremental_phase1_save_v1";

  class GameEngine {
    constructor(canvas, assets, sound, uiCallbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.assets = assets;
      this.sound = sound;
      this.ui = uiCallbacks;

      // High-DPI setup
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = W * this.dpr;
      this.canvas.height = H * this.dpr;

      // Persistent state
      this.save = this.loadSave();
      this.theme = this.save.theme || "light";
      this.petId = this.save.petId || "cat";

      // Stage state
      this.stageNum = this.save.stageNum || 1;
      this.grid = [];
      this.score = 0;
      this.targetScore = 1800;
      this.shotsLeft = 28;
      this.combo = 0;
      this.maxCombo = 0;
      this.stageCoins = 0;
      this.rescueTotal = 0;
      this.rescueSaved = 0;
      this.state = "title"; // title | playing | paused | victory | gameover

      // Shooter & Queue
      this.aimAngle = -Math.PI / 2;
      this.isPointerDown = false;
      this.currentBubble = "red";
      this.queue = ["yellow", "blue", "red"];
      this.flying = null; // {x,y,vx,vy,type,bounces,trail[]}
      this.barrelRecoil = 0;

      // Fever
      this.fever = 0; // 0..100
      this.feverActive = false;
      this.feverTimer = 0;
      this.feverDuration = 7;
      this.feverBlend = 0; // 0..1 smooth crossfade

      // Pet animation state
      this.pet = {
        x: PET_HOME_X,
        y: PET_HOME_Y,
        pose: "01_idle",
        poseTimer: 0,
        facing: 1,
        dashTargetX: null,
        returning: false,
      };

      // Juice & Effects
      this.shakeTime = 0;
      this.shakeMag = 0;
      this.hitstop = 0;
      this.fallingBubbles = [];
      this.beachCoins = [];
      this.vfxList = [];
      this.popTexts = [];
      this.time = 0;
      this.lastTs = 0;

      this.bindInputs();
      this.setupStage(this.stageNum, false);
      this.applyThemeUI();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    loadSave() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            coins: parsed.coins || 0,
            stageNum: parsed.stageNum || 1,
            theme: parsed.theme || "light",
            petId: parsed.petId || "cat",
            upgrades: Object.assign({ bomb: 0, laser: 0, avalanche: 0, fever: 0 }, parsed.upgrades || {}),
          };
        }
      } catch (e) {}
      return {
        coins: 40, // 初始送 40 金幣讓玩家試點強化
        stageNum: 1,
        theme: "light",
        petId: "cat",
        upgrades: { bomb: 0, laser: 0, avalanche: 0, fever: 0 },
      };
    }

    persist() {
      try {
        this.save.theme = this.theme;
        this.save.petId = this.petId;
        this.save.stageNum = this.stageNum;
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      } catch (e) {}
    }

    getUpgradeCost(def) {
      const lv = this.save.upgrades[def.id] || 0;
      return Math.round(def.baseCost * Math.pow(def.costScale, lv));
    }

    buyUpgrade(id) {
      const def = UPGRADE_DEFS.find((u) => u.id === id);
      if (!def) return false;
      const lv = this.save.upgrades[id] || 0;
      if (lv >= def.maxLv) return false;
      const cost = this.getUpgradeCost(def);
      if (this.save.coins < cost) return false;
      this.save.coins -= cost;
      this.save.upgrades[id] = lv + 1;
      this.sound.playUpgrade();
      this.persist();
      this.syncHUD();
      return true;
    }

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
      if (this.ui && this.ui.onThemeChange) this.ui.onThemeChange(this.theme);
    }

    setPet(petId) {
      if (BubbleGame.PET_IDS.includes(petId)) {
        this.petId = petId;
        this.setPetPose("04_combo", 0.7);
        this.persist();
      }
    }

    setPetPose(pose, duration = 0.6) {
      this.pet.pose = pose;
      this.pet.poseTimer = duration;
    }

    startGame() {
      this.sound.ensureContext();
      this.state = "playing";
      this.setPetPose("04_combo", 0.8);
      this.syncHUD();
    }

    restartStage() {
      this.setupStage(this.stageNum, true);
      this.state = "playing";
      this.syncHUD();
    }

    nextStage() {
      this.stageNum++;
      this.persist();
      this.setupStage(this.stageNum, true);
      this.state = "playing";
      this.syncHUD();
    }

    // --- Hex Grid Helpers ---
    rowCols(r) {
      return r % 2 === 0 ? 9 : 8;
    }

    cellCenter(r, c) {
      const x = GRID_X0 + (r % 2 === 1 ? R : 0) + c * DIAM;
      const y = GRID_TOP + r * ROW_H;
      return { x, y };
    }

    neighbors(r, c) {
      const isOdd = r % 2 === 1;
      const dirs = isOdd
        ? [
            [0, -1],
            [0, 1],
            [-1, 0],
            [-1, 1],
            [1, 0],
            [1, 1],
          ]
        : [
            [0, -1],
            [0, 1],
            [-1, -1],
            [-1, 0],
            [1, -1],
            [1, 0],
          ];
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

    setupStage(stageNum, resetFever = true) {
      this.grid = Array.from({ length: MAX_ROWS }, (_, r) =>
        Array.from({ length: this.rowCols(r) }, () => null)
      );
      this.score = 0;
      this.combo = 0;
      this.maxCombo = 0;
      this.stageCoins = 0;
      this.shotsLeft = 26 + Math.min(10, stageNum * 2);
      this.targetScore = 1500 + (stageNum - 1) * 700;
      this.flying = null;
      this.fallingBubbles = [];
      this.beachCoins = [];
      this.vfxList = [];
      this.popTexts = [];
      this.rescueTotal = 0;
      this.rescueSaved = 0;

      if (resetFever) {
        this.fever = 0;
        this.feverActive = false;
        this.feverTimer = 0;
        this.sound.setFever(false);
      }

      const rows = Math.min(7, 5 + Math.floor((stageNum - 1) / 2));
      // 建立有群聚感的盤面（玩起來比純隨機更爽快）
      for (let r = 0; r < rows; r++) {
        const cols = this.rowCols(r);
        let streakColor = COLORS[(r + stageNum) % 3];
        for (let c = 0; c < cols; c++) {
          if (Math.random() < 0.45) {
            streakColor = COLORS[Math.floor(Math.random() * 3)];
          }
          let type = streakColor;
          let hp = 1;

          // 放置特色機關泡泡
          if (r === 1 && (c === 2 || c === cols - 3) && stageNum >= 1) {
            type = "rescue_starfish";
            this.rescueTotal++;
          } else if (r === 2 && c === Math.floor(cols / 2)) {
            type = "bomb";
          } else if (r === 3 && (c === 1 || c === cols - 2) && stageNum >= 2) {
            type = "ice";
            hp = 2;
          } else if (r === 4 && c === Math.floor(cols / 2)) {
            type = "dye";
          } else if (stageNum >= 3 && r === 2 && (c === 1 || c === cols - 2)) {
            type = "stone";
          }

          this.grid[r][c] = {
            type,
            hp,
            offsetX: 0,
            offsetY: 0,
            scale: 1,
          };
        }
      }

      this.currentBubble = this.pickNextShooterBubble();
      this.queue = [
        this.pickNextShooterBubble(),
        this.pickNextShooterBubble(),
        this.pickNextShooterBubble(),
      ];
      this.pet.x = PET_HOME_X;
      this.pet.dashTargetX = null;
      this.pet.returning = false;
      this.setPetPose("01_idle", 0);
      this.syncHUD();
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
      if (Math.random() < 0.06) return "rainbow";
      return pool[Math.floor(Math.random() * pool.length)];
    }

    swapBubble() {
      if (this.state !== "playing" || this.flying) return;
      const tmp = this.currentBubble;
      this.currentBubble = this.queue[0];
      this.queue[0] = tmp;
      this.sound.playSwap();
    }

    // --- Input Handling ---
    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H,
      };
    }

    updateAimFromPoint(pt) {
      const dx = pt.x - LAUNCHER_X;
      const dy = pt.y - LAUNCHER_Y;
      let angle = Math.atan2(dy, dx);
      // 限制在上方 -165° ~ -15°
      const minA = -Math.PI + 0.22;
      const maxA = -0.22;
      if (angle > 0) {
        angle = dx < 0 ? minA : maxA;
      } else {
        angle = Math.max(minA, Math.min(maxA, angle));
      }
      this.aimAngle = angle;
    }

    bindInputs() {
      const onDown = (e) => {
        if (this.state !== "playing") return;
        this.sound.ensureContext();
        const pt = this.getCanvasPoint(e);
        // 點擊待發球槽 -> 換球
        if (Math.hypot(pt.x - NEXT_SLOT_X, pt.y - NEXT_SLOT_Y) < 62) {
          this.swapBubble();
          return;
        }
        this.isPointerDown = true;
        this.updateAimFromPoint(pt);
        if (this.pet.poseTimer <= 0 && !this.feverActive) {
          this.pet.pose = "02_aim";
        }
      };

      const onMove = (e) => {
        if (this.state !== "playing") return;
        const pt = this.getCanvasPoint(e);
        if (this.isPointerDown || !e.touches) {
          this.updateAimFromPoint(pt);
        }
      };

      const onUp = (e) => {
        if (!this.isPointerDown) return;
        this.isPointerDown = false;
        if (this.state === "playing") {
          this.fireBubble();
        }
      };

      this.canvas.addEventListener("mousedown", onDown);
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      this.canvas.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        this.swapBubble();
      });

      this.canvas.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          onDown(e);
        },
        { passive: false }
      );
      this.canvas.addEventListener(
        "touchmove",
        (e) => {
          e.preventDefault();
          onMove(e);
        },
        { passive: false }
      );
      this.canvas.addEventListener(
        "touchend",
        (e) => {
          e.preventDefault();
          onUp(e);
        },
        { passive: false }
      );

      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" && this.state === "playing") {
          e.preventDefault();
          this.swapBubble();
        }
      });
    }

    fireBubble() {
      if (this.flying || this.shotsLeft <= 0) return;
      const speed = 1150;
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
      if (!this.feverActive) {
        this.shotsLeft--;
      }
      this.currentBubble = this.queue.shift();
      this.queue.push(this.pickNextShooterBubble());
      this.sound.playShoot();
      if (!this.feverActive) {
        this.setPetPose("03_shoot", 0.35);
      }
      this.syncHUD();
    }

    // --- Raycast Aim Preview ---
    computeAimPath() {
      const pts = [];
      let x = LAUNCHER_X + Math.cos(this.aimAngle) * 52;
      let y = LAUNCHER_Y + Math.sin(this.aimAngle) * 52;
      let dx = Math.cos(this.aimAngle);
      let dy = Math.sin(this.aimAngle);
      pts.push({ x, y });

      const step = 7;
      const maxSteps = 220;
      let bounces = 0;
      const maxBounces = 2 + (this.save.upgrades.laser > 0 ? 1 : 0);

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
        if (y <= GRID_TOP) {
          pts.push({ x, y: GRID_TOP });
          break;
        }
        let hit = false;
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (!this.grid[r][c]) continue;
            const ctr = this.cellCenter(r, c);
            const dist = Math.hypot(x - ctr.x, y - ctr.y);
            if (dist <= DIAM * 0.86) {
              hit = true;
              break;
            }
          }
          if (hit) break;
        }
        if (hit) {
          pts.push({ x, y });
          break;
        }
      }
      return pts;
    }

    // --- Snap & Resolution ---
    snapFlyingBubble() {
      const f = this.flying;
      this.flying = null;

      // 找最近的空格
      let best = null;
      let bestDist = Infinity;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          if (this.grid[r][c]) continue;
          const ctr = this.cellCenter(r, c);
          const d = Math.hypot(f.x - ctr.x, f.y - ctr.y);
          if (d < bestDist) {
            bestDist = d;
            best = [r, c];
          }
        }
      }
      if (!best) return;
      const [sr, sc] = best;
      const sCtr = this.cellCenter(sr, sc);

      // 放上盤面
      this.grid[sr][sc] = { type: f.type, hp: 1, offsetX: 0, offsetY: 0, scale: 1.25 };

      // 果凍擠壓漣漪回饋
      for (const [nr, nc] of this.neighbors(sr, sc)) {
        const nb = this.grid[nr][nc];
        if (!nb) continue;
        const nCtr = this.cellCenter(nr, nc);
        const ang = Math.atan2(nCtr.y - sCtr.y, nCtr.x - sCtr.x);
        nb.offsetX = Math.cos(ang) * 7;
        nb.offsetY = Math.sin(ang) * 7;
      }

      // 處理觸發效果
      let poppedSet = new Set();
      const keyOf = (r, c) => `${r},${c}`;
      let bombTriggered = false;

      // 1. 射出的是炸彈球
      if (f.type === "bomb") {
        bombTriggered = true;
        this.detonateBomb(sr, sc, poppedSet);
      } else {
        // 檢查相鄰是否有特殊球（染色球、炸彈球）
        for (const [nr, nc] of this.neighbors(sr, sc)) {
          const nb = this.grid[nr][nc];
          if (!nb) continue;
          if (nb.type === "dye" && COLORS.includes(f.type)) {
            // 染色球：把周圍一般泡泡染成同一色！
            this.spawnVFX("vfx_rainbow_ring", this.cellCenter(nr, nc).x, this.cellCenter(nr, nc).y, 140, 0.45);
            nb.type = f.type;
            for (const [dr, dc] of this.neighbors(nr, nc)) {
              const target = this.grid[dr][dc];
              if (target && COLORS.includes(target.type)) {
                target.type = f.type;
                target.scale = 1.25;
              }
            }
          }
        }

        // 2. 同色消除（支援彩虹萬用球）
        const matchColors = f.type === "rainbow" ? COLORS : [f.type];
        for (const col of matchColors) {
          const cluster = this.findColorCluster(sr, sc, col);
          if (cluster.length >= 3) {
            for (const [cr, cc] of cluster) poppedSet.add(keyOf(cr, cc));
          }
        }

        // 3. 反彈雷射天賦：反彈牆壁後落地劈碎周圍泡泡
        if (f.bounces > 0 && this.save.upgrades.laser > 0) {
          const strikes = this.save.upgrades.laser + 1;
          const nbs = this.neighbors(sr, sc).filter(([nr, nc]) => this.grid[nr][nc] && this.grid[nr][nc].type !== "stone");
          if (nbs.length > 0) {
            this.sound.playLightning();
            this.spawnVFX("vfx_lightning", sCtr.x, sCtr.y, 165, 0.35);
            for (let i = 0; i < Math.min(strikes, nbs.length); i++) {
              poppedSet.add(keyOf(nbs[i][0], nbs[i][1]));
            }
            poppedSet.add(keyOf(sr, sc));
          }
        }
      }

      // 連鎖引爆：若消除清單旁有炸彈球，或波及冰塊/海星
      if (poppedSet.size > 0) {
        const extraCheck = Array.from(poppedSet);
        for (const k of extraCheck) {
          const [pr, pc] = k.split(",").map(Number);
          for (const [nr, nc] of this.neighbors(pr, pc)) {
            const nb = this.grid[nr][nc];
            if (!nb) continue;
            const nk = keyOf(nr, nc);
            if (nb.type === "bomb" && !poppedSet.has(nk)) {
              bombTriggered = true;
              this.detonateBomb(nr, nc, poppedSet);
            } else if (nb.type === "ice") {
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
        const popCount = poppedSet.size;
        const mult = (this.feverActive ? 2 : 1) * (1 + (this.combo - 1) * 0.25);
        const laserBonus = f.bounces > 0 && this.save.upgrades.laser > 0 ? 1 + this.save.upgrades.laser * 0.2 : 1;

        for (const k of poppedSet) {
          const [pr, pc] = k.split(",").map(Number);
          const cell = this.grid[pr][pc];
          if (!cell) continue;
          const ctr = this.cellCenter(pr, pc);
          if (cell.type === "rescue_starfish") {
            this.rescueSaved++;
            this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 130, 0.55);
            this.spawnPopText("救援成功!", ctr.x, ctr.y - 12, "#fde047", 20);
          } else {
            this.spawnVFX("vfx_pop_splash", ctr.x, ctr.y, 95, 0.32);
          }
          this.grid[pr][pc] = null;
        }

        const popScore = Math.round(popCount * 50 * mult * laserBonus);
        this.score += popScore;
        const earnedCoins = Math.max(1, Math.round(popCount * (this.feverActive ? 2 : 1)));
        this.addCoins(earnedCoins);

        if (bombTriggered) {
          this.sound.playBomb();
          this.triggerShake(10, 0.25);
          this.hitstop = 0.035;
        } else {
          this.sound.playPop(this.combo, popCount);
          if (popCount >= 5) {
            this.triggerShake(6, 0.16);
            this.hitstop = 0.025;
          }
        }

        this.spawnPopText(
          this.combo > 1 ? `${this.combo} COMBO! +${popScore}` : `+${popScore}`,
          sCtr.x,
          sCtr.y - 18,
          this.combo >= 3 ? "#fde047" : "#ffffff",
          this.combo >= 3 ? 24 : 18
        );

        // 爆破充能天賦：單次消除達門檻送 1 顆炸彈
        const bombThreshold = Math.max(3, 6 - (this.save.upgrades.bomb || 0));
        if (this.save.upgrades.bomb > 0 && popCount >= bombThreshold && !bombTriggered) {
          this.currentBubble = "bomb";
          this.spawnPopText("💣 爆破充能!", LAUNCHER_X, LAUNCHER_Y - 75, "#fbbf24", 20);
        }

        // 連擊寵物歡呼
        if (!this.feverActive) {
          this.setPetPose("04_combo", 0.75);
          if (this.combo >= 2) {
            this.spawnVFX("vfx_combo_hearts", this.pet.x, this.pet.y - 85, 110, 0.55);
          }
        }

        // 充能 Fever
        const feverRate = 1 + (this.save.upgrades.fever || 0) * 0.18;
        this.addFever(popCount * 4.5 * feverRate);

        // 檢查雪崩墜落！
        this.dropDisconnected();
      } else {
        this.combo = 0;
        this.sound.playStick();
      }

      this.checkStageEnd();
      this.syncHUD();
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
      const radiusMult = 1 + (this.save.upgrades.bomb || 0) * 0.12;
      const blastR = DIAM * 1.65 * radiusMult;
      this.spawnVFX("vfx_bomb_boom", ctr.x, ctr.y, 190 * radiusMult, 0.45);
      const keyOf = (r, c) => `${r},${c}`;
      poppedSet.add(keyOf(br, bc));

      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          const k = keyOf(r, c);
          if (poppedSet.has(k)) continue;
          const p = this.cellCenter(r, c);
          if (Math.hypot(p.x - ctr.x, p.y - ctr.y) <= blastR) {
            poppedSet.add(k);
            if (cell.type === "bomb") {
              this.detonateBomb(r, c, poppedSet);
            }
          }
        }
      }
    }

    dropDisconnected() {
      const connected = new Set();
      const queue = [];
      for (let c = 0; c < this.rowCols(0); c++) {
        if (this.grid[0][c]) {
          connected.add(`0,${c}`);
          queue.push([0, c]);
        }
      }
      while (queue.length > 0) {
        const [r, c] = queue.shift();
        for (const [nr, nc] of this.neighbors(r, c)) {
          const k = `${nr},${nc}`;
          if (!connected.has(k) && this.grid[nr][nc]) {
            connected.add(k);
            queue.push([nr, nc]);
          }
        }
      }

      let droppedCount = 0;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell || connected.has(`${r},${c}`)) continue;
          const ctr = this.cellCenter(r, c);
          if (cell.type === "rescue_starfish") {
            this.rescueSaved++;
            this.spawnVFX("vfx_star_burst", ctr.x, ctr.y, 130, 0.55);
            this.spawnPopText("海星獲救!", ctr.x, ctr.y, "#fde047", 20);
          }
          this.fallingBubbles.push({
            x: ctr.x,
            y: ctr.y,
            vx: (Math.random() - 0.5) * 180,
            vy: -120 - Math.random() * 100,
            type: cell.type,
            rot: 0,
            vrot: (Math.random() - 0.5) * 6,
          });
          this.grid[r][c] = null;
          droppedCount++;
        }
      }

      if (droppedCount > 0) {
        const avLv = this.save.upgrades.avalanche || 0;
        const coinMult = 1 + avLv * 0.5;
        const bonusScore = droppedCount * 80 * (this.feverActive ? 2 : 1);
        const bonusCoins = Math.round(droppedCount * 2 * coinMult);
        this.score += bonusScore;
        this.addCoins(bonusCoins);
        this.addFever(droppedCount * 3.5 + avLv * 4);
        this.spawnPopText(`🌊 雪崩 ×${droppedCount}! +${bonusCoins}💰`, W / 2, 340, "#38bdf8", 24);
        this.triggerShake(7, 0.2);

        // 生成沙灘金幣讓寵物衝出去撿！
        for (let i = 0; i < Math.min(6, droppedCount); i++) {
          this.beachCoins.push({
            x: 150 + Math.random() * 300,
            y: PET_HOME_Y - 12 - Math.random() * 14,
            collected: false,
            bob: Math.random() * 6,
          });
        }
      }
    }

    addCoins(amount) {
      this.stageCoins += amount;
      this.save.coins += amount;
      this.persist();
    }

    addFever(amount) {
      if (this.feverActive) return;
      this.fever = Math.min(100, this.fever + amount);
      if (this.fever >= 100) {
        this.triggerFever();
      }
    }

    triggerFever() {
      this.feverActive = true;
      this.feverDuration = 7 + (this.save.upgrades.fever || 0) * 1.5;
      this.feverTimer = this.feverDuration;
      this.sound.playFeverStart();
      this.sound.setFever(true);
      this.triggerShake(8, 0.3);
      this.spawnVFX("vfx_rainbow_ring", LAUNCHER_X, LAUNCHER_Y - 120, 420, 0.7);
      this.spawnVFX("vfx_confetti", W / 2, 260, 460, 0.9);
      this.spawnPopText("🌈 FEVER TIME!! 分數×2", W / 2, 260, "#fde047", 28);
      this.pet.pose = "05_fever";
    }

    checkStageEnd() {
      let remaining = 0;
      let lowestRow = -1;
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          if (this.grid[r][c]) {
            remaining++;
            lowestRow = Math.max(lowestRow, r);
          }
        }
      }

      if (remaining === 0 || (this.rescueTotal > 0 && this.rescueSaved >= this.rescueTotal && this.score >= this.targetScore * 0.7)) {
        // 過關！剩餘步數加分
        this.score += this.shotsLeft * 60;
        const stars = this.score >= this.targetScore * 1.5 ? 3 : this.score >= this.targetScore ? 2 : 1;
        this.state = "victory";
        this.feverActive = false;
        this.sound.setFever(false);
        this.sound.playVictory();
        this.pet.pose = "06_victory";
        this.spawnVFX("vfx_confetti", W / 2, 320, 500, 1.2);
        if (this.ui && this.ui.onStageEnd) {
          this.ui.onStageEnd({
            win: true,
            stageNum: this.stageNum,
            score: this.score,
            stars,
            coins: this.stageCoins,
            maxCombo: this.maxCombo,
          });
        }
        return;
      }

      // 檢查失敗（超線或沒步數）
      if (lowestRow >= 9 || (this.shotsLeft <= 0 && !this.flying)) {
        this.state = "gameover";
        this.feverActive = false;
        this.sound.setFever(false);
        this.pet.pose = "09_danger";
        if (this.ui && this.ui.onStageEnd) {
          this.ui.onStageEnd({
            win: false,
            stageNum: this.stageNum,
            score: this.score,
            stars: 0,
            coins: this.stageCoins,
            maxCombo: this.maxCombo,
          });
        }
      }
    }

    // --- VFX & Floating Text ---
    spawnVFX(key, x, y, size = 120, life = 0.4) {
      this.vfxList.push({ key, x, y, size, life, maxLife: life, rot: (Math.random() - 0.5) * 0.5 });
    }

    spawnPopText(text, x, y, color = "#fff", size = 20) {
      this.popTexts.push({ text, x, y, color, size, life: 0.9, maxLife: 0.9 });
    }

    triggerShake(mag, duration) {
      this.shakeMag = Math.max(this.shakeMag, mag);
      this.shakeTime = Math.max(this.shakeTime, duration);
    }

    syncHUD() {
      if (this.ui && this.ui.onHUDUpdate) {
        this.ui.onHUDUpdate({
          stageNum: this.stageNum,
          score: this.score,
          targetScore: this.targetScore,
          shotsLeft: this.shotsLeft,
          coins: this.save.coins,
          combo: this.combo,
          fever: this.fever,
          feverActive: this.feverActive,
          rescueSaved: this.rescueSaved,
          rescueTotal: this.rescueTotal,
        });
      }
    }

    // --- Update Loop ---
    update(dt) {
      this.time += dt;
      if (this.hitstop > 0) {
        this.hitstop -= dt;
        return;
      }

      if (this.shakeTime > 0) {
        this.shakeTime = Math.max(0, this.shakeTime - dt);
      }
      if (this.barrelRecoil > 0) {
        this.barrelRecoil = Math.max(0, this.barrelRecoil - dt * 75);
      }

      // Smooth Fever background crossfade
      const targetBlend = this.feverActive ? 1 : 0;
      this.feverBlend += (targetBlend - this.feverBlend) * Math.min(1, dt * 4.5);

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

      // 盤面果凍回彈
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          cell.offsetX *= Math.pow(0.001, dt);
          cell.offsetY *= Math.pow(0.001, dt);
          cell.scale += (1 - cell.scale) * Math.min(1, dt * 14);
        }
      }

      // 飛行泡泡物理
      if (this.flying && this.state === "playing") {
        const subSteps = 3;
        const subDt = dt / subSteps;
        for (let s = 0; s < subSteps; s++) {
          if (!this.flying) break;
          const f = this.flying;
          f.x += f.vx * subDt;
          f.y += f.vy * subDt;
          f.trail.push({ x: f.x, y: f.y, life: 0.22 });

          if (f.x < BOARD_LEFT + R) {
            f.x = BOARD_LEFT + R;
            f.vx = Math.abs(f.vx);
            f.bounces++;
            this.sound.playBounce();
          } else if (f.x > BOARD_RIGHT - R) {
            f.x = BOARD_RIGHT - R;
            f.vx = -Math.abs(f.vx);
            f.bounces++;
            this.sound.playBounce();
          }

          if (f.y <= GRID_TOP) {
            f.y = GRID_TOP;
            this.snapFlyingBubble();
            break;
          }

          let collided = false;
          for (let r = 0; r < MAX_ROWS; r++) {
            for (let c = 0; c < this.rowCols(r); c++) {
              if (!this.grid[r][c]) continue;
              const ctr = this.cellCenter(r, c);
              if (Math.hypot(f.x - ctr.x, f.y - ctr.y) <= DIAM * 0.87) {
                collided = true;
                break;
              }
            }
            if (collided) break;
          }
          if (collided) {
            this.snapFlyingBubble();
            break;
          }
        }
        if (this.flying) {
          this.flying.trail = this.flying.trail.filter((t) => {
            t.life -= dt;
            return t.life > 0;
          });
        }
      }

      // 雪崩掉落泡泡
      for (let i = this.fallingBubbles.length - 1; i >= 0; i--) {
        const b = this.fallingBubbles[i];
        b.vy += 1250 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vrot * dt;
        if (b.y > H - 60) {
          this.sound.playCoin(i);
          this.spawnVFX("vfx_coin_trail", b.x, H - 85, 85, 0.35);
          this.fallingBubbles.splice(i, 1);
        }
      }

      // 寵物狀態與沙灘撿金幣小碎步
      this.updatePet(dt);

      // VFX 與飄字
      for (let i = this.vfxList.length - 1; i >= 0; i--) {
        this.vfxList[i].life -= dt;
        if (this.vfxList[i].life <= 0) this.vfxList.splice(i, 1);
      }
      for (let i = this.popTexts.length - 1; i >= 0; i--) {
        const t = this.popTexts[i];
        t.y -= 42 * dt;
        t.life -= dt;
        if (t.life <= 0) this.popTexts.splice(i, 1);
      }
    }

    updatePet(dt) {
      const p = this.pet;
      if (p.poseTimer > 0) {
        p.poseTimer -= dt;
      }

      // 如果沙灘上有掉落金幣，衝出去撿！
      const targetCoin = this.beachCoins.find((c) => !c.collected);
      if (targetCoin && this.state === "playing") {
        const dx = targetCoin.x - p.x;
        const speed = 340;
        p.facing = dx >= 0 ? 1 : -1;
        if (Math.abs(dx) < 22) {
          targetCoin.collected = true;
          this.sound.playCoin(Math.floor(Math.random() * 5));
          this.spawnVFX("vfx_star_burst", targetCoin.x, targetCoin.y - 16, 65, 0.3);
          p.pose = "08_collect";
          p.poseTimer = 0.28;
        } else {
          p.x += Math.sign(dx) * speed * dt;
          p.pose = Math.floor(this.time * 8) % 2 === 0 ? "07_run" : "08_collect";
        }
        return;
      }

      // 清理已撿金幣並跑回原位
      if (this.beachCoins.length > 0 && !targetCoin) {
        this.beachCoins = [];
      }
      if (Math.abs(p.x - PET_HOME_X) > 4) {
        const dx = PET_HOME_X - p.x;
        p.facing = dx >= 0 ? 1 : -1;
        p.x += Math.sign(dx) * Math.min(Math.abs(dx), 300 * dt);
        p.pose = "07_run";
        return;
      }
      p.x = PET_HOME_X;
      p.facing = 1;

      if (this.state === "victory") {
        p.pose = "06_victory";
      } else if (this.state === "gameover") {
        p.pose = "09_danger";
      } else if (this.feverActive) {
        p.pose = "05_fever";
      } else if (p.poseTimer <= 0) {
        // 檢查危機狀態（步數 <= 4 或球接近警戒線）
        let lowestRow = -1;
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < this.rowCols(r); c++) {
            if (this.grid[r][c]) lowestRow = Math.max(lowestRow, r);
          }
        }
        if (this.shotsLeft <= 4 || lowestRow >= 7) {
          p.pose = "09_danger";
        } else if (this.isPointerDown) {
          p.pose = "02_aim";
        } else {
          p.pose = "01_idle";
        }
      }
    }

    // --- Render Loop ---
    draw() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);

      // Screen shake
      if (this.shakeTime > 0) {
        const sx = (Math.random() - 0.5) * this.shakeMag * 2;
        const sy = (Math.random() - 0.5) * this.shakeMag * 2;
        ctx.translate(sx, sy);
      }

      // 1. Background (with smooth Fever crossfade)
      const bgNormal = this.assets.get(`bg_${this.theme}_normal`);
      const bgFever = this.assets.get(`bg_${this.theme}_fever`);
      if (bgNormal) ctx.drawImage(bgNormal, 0, 0, W, H);
      if (bgFever && this.feverBlend > 0.01) {
        ctx.save();
        ctx.globalAlpha = this.feverBlend;
        ctx.drawImage(bgFever, 0, 0, W, H);
        ctx.restore();
      }

      // 2. Subtle playfield glass frame
      ctx.save();
      ctx.strokeStyle = this.theme === "light" ? "rgba(255,255,255,0.65)" : "rgba(125,211,252,0.35)";
      ctx.fillStyle = this.theme === "light" ? "rgba(255,255,255,0.14)" : "rgba(15,23,42,0.22)";
      ctx.lineWidth = 3;
      this.roundRect(ctx, BOARD_LEFT - 4, GRID_TOP - R - 10, BOARD_W + 8, DANGER_Y - (GRID_TOP - R - 10) + 18, 18);
      ctx.fill();
      ctx.stroke();

      // Danger dashed line
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = this.shotsLeft <= 4 ? "rgba(239,68,68,0.75)" : "rgba(255,255,255,0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(BOARD_LEFT + 6, DANGER_Y);
      ctx.lineTo(BOARD_RIGHT - 6, DANGER_Y);
      ctx.stroke();
      ctx.restore();

      // 3. Hex Grid Bubbles
      const bubbleDrawSize = DIAM * (256 / 176);
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < this.rowCols(r); c++) {
          const cell = this.grid[r][c];
          if (!cell) continue;
          const ctr = this.cellCenter(r, c);
          const img = this.assets.get(`bubble_${cell.type}`);
          const sz = bubbleDrawSize * cell.scale;
          if (img) {
            ctx.drawImage(img, ctr.x + cell.offsetX - sz / 2, ctr.y + cell.offsetY - sz / 2, sz, sz);
          }
          // 冰塊裂痕提示
          if (cell.type === "ice" && cell.hp === 1) {
            ctx.save();
            ctx.strokeStyle = "rgba(255,255,255,0.85)";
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

      // 4. Aiming dotted trajectory
      if (this.state === "playing" && !this.flying) {
        const path = this.computeAimPath();
        this.drawAimPath(ctx, path);
      }

      // 5. Flying bubble & trail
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
        if (img) {
          ctx.drawImage(img, f.x - bubbleDrawSize / 2, f.y - bubbleDrawSize / 2, bubbleDrawSize, bubbleDrawSize);
        }
      }

      // 6. Falling avalanche bubbles
      for (const b of this.fallingBubbles) {
        const img = this.assets.get(`bubble_${b.type}`);
        if (!img) continue;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.drawImage(img, -bubbleDrawSize / 2, -bubbleDrawSize / 2, bubbleDrawSize, bubbleDrawSize);
        ctx.restore();
      }

      // 7. Beach coins
      const coinImg = this.assets.get(`icon_coin_${this.theme}`);
      for (const c of this.beachCoins) {
        if (c.collected || !coinImg) continue;
        const bobY = Math.sin(this.time * 7 + c.bob) * 4;
        ctx.drawImage(coinImg, c.x - 16, c.y - 16 + bobY, 32, 32);
      }

      // 8. Launcher (Barrel + Base + Loaded Bubble)
      this.drawLauncher(ctx, bubbleDrawSize);

      // 9. Next Bubble Slot & Fever Gauge
      this.drawNextSlotAndFever(ctx, bubbleDrawSize);

      // 10. Pet Character
      this.drawPet(ctx);

      // 11. VFX Layer
      for (const v of this.vfxList) {
        const img = this.assets.get(v.key);
        if (!img) continue;
        const prog = 1 - v.life / v.maxLife;
        const scale = 0.55 + prog * 0.75;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(prog, 1.5));
        ctx.translate(v.x, v.y);
        ctx.rotate(v.rot + prog * 0.4);
        const s = v.size * scale;
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }

      // 12. Floating Score / Combo Texts
      for (const t of this.popTexts) {
        const alpha = Math.min(1, (t.life / t.maxLife) * 1.6);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = `900 ${t.size}px "PingFang TC", "Microsoft JhengHei", sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }

      ctx.restore();
    }

    drawAimPath(ctx, pts) {
      if (pts.length < 2) return;
      ctx.save();
      let dotIdx = 0;
      const spacing = 16;
      const phase = (this.time * 55) % spacing;

      for (let i = 0; i < pts.length - 1; i++) {
        const p1 = pts[i];
        const p2 = pts[i + 1];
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
      // 落點提示圈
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

      // Rotatable barrel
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

      // Base pedestal
      if (baseImg) {
        const baseW = 122;
        const baseH = baseW * (baseImg.height / baseImg.width);
        ctx.drawImage(baseImg, LAUNCHER_X - baseW / 2, LAUNCHER_Y - baseH * 0.32, baseW, baseH);
      }

      // Current loaded bubble preview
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
      // Next 3-slot holder
      const slotImg = this.assets.get(`next_slot_${this.theme}`);
      const slotW = 54;
      const slotH = 148;
      if (slotImg) {
        ctx.drawImage(slotImg, NEXT_SLOT_X - slotW / 2, NEXT_SLOT_Y - slotH / 2, slotW, slotH);
      }
      const slotYs = [NEXT_SLOT_Y - 41, NEXT_SLOT_Y, NEXT_SLOT_Y + 41];
      for (let i = 0; i < 3; i++) {
        const qType = this.queue[i];
        const img = this.assets.get(`bubble_${qType}`);
        if (img) {
          const s = bubbleDrawSize * (i === 0 ? 0.64 : 0.54);
          ctx.drawImage(img, NEXT_SLOT_X - s / 2, slotYs[i] - s / 2, s, s);
        }
      }

      // Curved Vertical Fever Gauge (sleek glowing rainbow capsule)
      ctx.save();
      const barW = 24;
      const barH = 144;
      const bx = FEVER_BAR_X - barW / 2;
      const by = FEVER_BAR_Y - barH / 2;

      // Outer frame
      ctx.fillStyle = this.theme === "light" ? "rgba(255,252,245,0.88)" : "rgba(15,23,42,0.88)";
      ctx.strokeStyle = this.feverActive ? "#fde047" : this.theme === "light" ? "#d4b483" : "#64748b";
      ctx.lineWidth = this.feverActive ? 4 : 3;
      this.roundRect(ctx, bx, by, barW, barH, 12);
      ctx.fill();
      ctx.stroke();

      // Fill inside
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
          ctx.shadowColor = "#f472b6";
          ctx.shadowBlur = 14;
        }
        this.roundRect(ctx, bx + pad, fy, barW - pad * 2, fh, 8);
        ctx.fill();
      }

      // Label
      ctx.shadowBlur = 0;
      ctx.font = '900 11px "PingFang TC", sans-serif';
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
      const size = 144;
      const bounceSpeed = this.feverActive ? 11 : p.pose === "09_danger" ? 18 : 4.2;
      const bounceAmp = this.feverActive ? 8 : p.pose === "09_danger" ? 2 : 4;
      const bobY = Math.abs(Math.sin(this.time * bounceSpeed)) * -bounceAmp;
      const shakeX = p.pose === "09_danger" ? Math.sin(this.time * 42) * 3 : 0;

      ctx.save();
      ctx.translate(p.x + shakeX, p.y + bobY);
      ctx.scale(p.facing, 1);
      // 腳底對齊 y = 300/320 = 0.9375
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
  BubbleGame.UPGRADE_DEFS = UPGRADE_DEFS;
})(window);
