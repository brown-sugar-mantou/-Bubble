// src/game/boss.js
// GameEngine 方法群組：Boss 戰：蘇打重砲充能、追蹤星、破盾與扣血
// 由 engine.js 掛到 GameEngine.prototype（方法內的 this 即遊戲引擎本體）
(function (global) {
  "use strict";
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  BubbleGame.EngineParts = BubbleGame.EngineParts || {};
  BubbleGame.EngineParts.boss = {
    // --- Boss Heavy Cannon & Homing Star ---
    launchHomingStar(x, y, dmg) {
      this.homingStars.push({
        x, y,
        vx: (Math.random() - 0.5) * 260,
        vy: -140 - Math.random() * 140,
        dmg,
        life: 1.2,
      });
    },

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
          this.pinball.view._spawnFloatingScore(0, -4.4, "💥 蘇打重砲!", "#d97a4a", 1.3);
        }
      }
    },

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
          this.spawnPopText("💥 破盾！開啟 7 秒彩虹彈簧床!", b.x, b.y + 46, "#ebd18a", 23);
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
      this.spawnPopText(`-${actual}`, b.x, b.y - 10, "#c97a74", 22);
      if (b.hp <= 0) {
        b.state = "cry";
        this.checkStageEnd();
      }
    },
  };
})(window);
