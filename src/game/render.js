// src/game/render.js
// GameEngine 方法群組：Canvas 繪圖：背景、泡泡、雙機台管線、場地導引、Boss、發射台、待發槽、Fever 條與寵物
// 由 engine.js 掛到 GameEngine.prototype（方法內的 this 即遊戲引擎本體）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const { W, BOARD_LEFT, BOARD_RIGHT, BOARD_W, R, DIAM, MAX_ROWS, LAUNCHER_X, LAUNCHER_Y, NEXT_SLOT_X, NEXT_SLOT_Y, FEVER_BAR_X, FEVER_BAR_Y, COLORS, COLOR_HEX } = BubbleGame.GameConst;

  BubbleGame.EngineParts = BubbleGame.EngineParts || {};
  BubbleGame.EngineParts.render = {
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
    },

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
        edgeGradL.addColorStop(0, this.theme === "dark" ? "rgba(7,11,26,0.52)" : "rgba(30, 39, 61,0.16)");
        edgeGradL.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = edgeGradL;
        ctx.fillRect(0, 0, this.offsetX + 20, this.viewH);

        const edgeGradR = ctx.createLinearGradient(this.viewW, 0, this.viewW - this.offsetX - 20, 0);
        edgeGradR.addColorStop(0, this.theme === "dark" ? "rgba(7,11,26,0.52)" : "rgba(30, 39, 61,0.16)");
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
          ctx.strokeStyle = "rgba(30, 39, 61, 0.85)";
          ctx.strokeText("放開取消發射", LAUNCHER_X, LAUNCHER_Y - 76);
          ctx.fillStyle = "#e8b0a6";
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
          ctx.fillStyle = this.feverActive ? "#ebd18a" : COLOR_HEX[f.type] || "#fff";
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
        ctx.strokeStyle = "rgba(30, 39, 61, 0.85)";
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
          ctx.fillStyle = "rgba(217, 119, 69, 0.35)";
          ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ebd18a";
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
    },

    drawSodaTubes(ctx) {
      const L = this.layout;
      const isDark = this.theme === "dark";
      const drawPipe = (t, width, color, alpha) => {
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = isDark ? `rgba(30, 39, 61,${alpha * 0.7})` : `rgba(255,255,255,${alpha * 0.55})`;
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

      drawPipe(L.tube, L.isCompact ? 9 : 14, this.feverActive ? "#ebd18a" : "#75b3b8", 0.58);
      drawPipe(L.returnTube, L.isCompact ? 4 : 6, "#74a67d", 0.34);

      // 管線內飛行中的彈珠
      for (const p of this.tubeParticles) {
        const pt = BubbleGame.Layout.evalBezier(p.t, L.tube);
        const def = BubbleGame.MARBLE_DEFS && BubbleGame.MARBLE_DEFS[p.type];
        const col = def ? def.color : "#75b3b8";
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
        ctx.fillStyle = p.kind === "ammo" ? "#74a67d" : "#d97a4a";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, L.isCompact ? 5 : 7, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    drawStackedSideBadges(ctx, rr) {
      const rightSpace = this.viewW - (rr.x + rr.w);
      if (rightSpace < 58) return;
      const bx = rr.x + rr.w + 8;
      const bw = Math.min(88, rightSpace - 14);
      const isDark = this.theme === "dark";

      // 編輯彈珠台提示
      const by = rr.y + rr.h / 2 - 22;
      ctx.save();
      ctx.fillStyle = isDark ? "rgba(30, 39, 61,0.82)" : "rgba(255,255,255,0.88)";
      ctx.strokeStyle = isDark ? "rgba(184, 219, 210,0.6)" : "rgba(217, 164, 65,0.55)";
      ctx.lineWidth = 1.8;
      this.roundRect(ctx, bx, by, bw, 44, 12);
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 12px "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = isDark ? "#fffaf0" : "#1e273d";
      ctx.fillText("⚙️ 編輯", bx + bw / 2, by + 18);
      ctx.font = '800 10.5px "PingFang TC", sans-serif';
      ctx.fillStyle = isDark ? "#b8b3a6" : "#a88751";
      ctx.fillText("點機台", bx + bw / 2, by + 34);
      ctx.restore();
    },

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
        ctx.strokeStyle = `rgba(217, 115, 107,${0.25 * pulse})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(BOARD_LEFT + 6, dY);
        ctx.lineTo(BOARD_RIGHT - 6, dY);
        ctx.stroke();

        ctx.strokeStyle = `rgba(217, 115, 107,${0.55 + 0.4 * pulse})`;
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
    },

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
      ctx.fillStyle = "rgba(30, 39, 61, 0.78)";
      this.roundRect(ctx, bx, by, barW, 18, 9);
      ctx.fill();
      const hpPct = Math.max(0, b.hp / b.maxHp);
      if (hpPct > 0) {
        const g = ctx.createLinearGradient(bx, by, bx + barW, by);
        g.addColorStop(0, "#c97a74");
        g.addColorStop(1, "#cf7a7c");
        ctx.fillStyle = g;
        this.roundRect(ctx, bx + 2, by + 2, (barW - 4) * hpPct, 14, 7);
        ctx.fill();
      }
      // Shield Bar (cyan)
      if (b.shield > 0) {
        const shPct = b.shield / b.maxShield;
        ctx.fillStyle = "#75b3b8";
        this.roundRect(ctx, bx + 2, by + 19, (barW - 4) * shPct, 7, 3.5);
        ctx.fill();
      }
      ctx.font = '900 14px "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "rgba(30, 39, 61,0.85)";
      ctx.lineWidth = 3;
      const lbl = b.vulnerableTimer > 0
        ? `👑 果凍史萊姆王（破盾易傷 ${Math.ceil(b.vulnerableTimer)}s）`
        : `👑 果凍史萊姆王 HP ${b.hp}/${b.maxHp}`;
      ctx.strokeText(lbl, W / 2, by - 4);
      ctx.fillText(lbl, W / 2, by - 4);
      ctx.restore();
    },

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
    },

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
    },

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
      ctx.fillStyle = this.theme === "light" ? "rgba(246,235,210,0.92)" : "rgba(38,42,60,0.92)";
      ctx.strokeStyle = this.feverActive ? "#d9a441" : this.theme === "light" ? "#7a5436" : "#a88751";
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
        grad.addColorStop(0, "#d4736c");
        grad.addColorStop(0.25, "#d9a441");
        grad.addColorStop(0.5, "#74a67d");
        grad.addColorStop(0.75, "#6ea8b0");
        grad.addColorStop(1, "#9b7eb5");
        ctx.fillStyle = grad;
        if (this.feverActive) {
          ctx.save();
          ctx.globalAlpha = 0.32;
          ctx.fillStyle = "#d98ea0";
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
      ctx.fillStyle = this.feverActive ? "#ebd18a" : "#ffffff";
      ctx.strokeStyle = "rgba(30, 39, 61,0.85)";
      ctx.lineWidth = 3;
      const txt = this.feverActive ? "FEVER!" : `${Math.floor(this.fever)}%`;
      ctx.strokeText(txt, FEVER_BAR_X, by - 7);
      ctx.fillText(txt, FEVER_BAR_X, by - 7);
      ctx.restore();
    },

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
        ctx.fillStyle = `rgba(235, 209, 138, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, -size * 0.48, size * 0.46, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.scale(p.facing, 1);
      ctx.drawImage(img, -size / 2, -size * 0.9375, size, size);
      ctx.restore();
    },

    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    },
  };
})(window);
