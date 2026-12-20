// src/pinball/pinball_stats.js
// 單關彈珠台戰報與 MVP 洞口統計器（v4：純 EventBus 觀察者，不干擾物理層）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  class PinballStats {
    constructor({ bus }) {
      this.bus = bus;
      this.reset();
      this._bind();
    }

    reset() {
      this.totalBallsSpawned = 0;
      this.totalBallsScored = 0;
      this.totalScore = 0;
      this.totalCoins = 0;
      this.bestSingleScore = 0;
      this.bestSingleHoleName = "-";
      this.maxMultSeen = 1;
      this.synergyTriggers = 0;
      this.maxCombo = 0;
      this.lostBalls = 0;
      this.bingoCount = 0;
      this.capacitorBursts = 0;
      this.highTideCount = 0;
      this.holeMap = new Map();
    }

    _bind() {
      if (!this.bus) return;
      const EV = Pinball.EVENTS;
      this.bus.on(EV.RUN_RESET, () => this.reset());
      this.bus.on(EV.BALL_SPAWNED, ({ ball }) => {
        this.totalBallsSpawned += 1;
        if (ball && ball.scoreMult > this.maxMultSeen) {
          this.maxMultSeen = ball.scoreMult;
        }
      });
      this.bus.on(EV.HOLE_SCORED, ({ ball, hole, gainedScore, gainedCoins, combo }) => {
        this.totalBallsScored += 1;
        if ((combo || 0) > this.maxCombo) this.maxCombo = combo;
        this.totalScore += gainedScore || 0;
        this.totalCoins += gainedCoins || 0;
        if (ball && ball.scoreMult > this.maxMultSeen) {
          this.maxMultSeen = ball.scoreMult;
        }
        if ((gainedScore || 0) > this.bestSingleScore) {
          this.bestSingleScore = gainedScore || 0;
          this.bestSingleHoleName = hole ? hole.name : "-";
        }
        if (!hole) return;
        let rec = this.holeMap.get(hole.slotId);
        if (!rec) {
          const def = Pinball.ITEM_CATALOG[hole.itemId];
          rec = {
            slotId: hole.slotId,
            slotLabel: hole.label || hole.slotId,
            itemId: hole.itemId,
            name: hole.name,
            emoji: (def && def.emoji) || "🕳️",
            colorHex: "#" + (hole.color || 0x38bdf8).toString(16).padStart(6, "0"),
            score: 0,
            hits: 0,
            coins: 0,
            maxHit: 0,
          };
          this.holeMap.set(hole.slotId, rec);
        }
        rec.score += gainedScore || 0;
        rec.hits += 1;
        rec.coins += gainedCoins || 0;
        if ((gainedScore || 0) > rec.maxHit) rec.maxHit = gainedScore || 0;
      });
      this.bus.on(EV.BALL_LOST, () => { this.lostBalls += 1; });
      this.bus.on(EV.SYNERGY_TRIGGERED, () => { this.synergyTriggers += 1; });
      this.bus.on(EV.BINGO_COMPLETED, () => { this.bingoCount += 1; });
      this.bus.on(EV.CAPACITOR_BURST, () => { this.capacitorBursts += 1; });
      this.bus.on(EV.HIGH_TIDE_CHANGED, ({ active }) => {
        if (active) this.highTideCount += 1;
      });
    }

    getReport() {
      const total = Math.max(1, this.totalScore);
      const rows = Array.from(this.holeMap.values())
        .sort((a, b) => b.score - a.score)
        .map((r, idx) => ({
          rank: idx + 1,
          isMvp: idx === 0 && r.score > 0,
          slotId: r.slotId,
          slotLabel: r.slotLabel,
          name: r.name,
          emoji: r.emoji,
          colorHex: r.colorHex,
          score: r.score,
          hits: r.hits,
          coins: r.coins,
          maxHit: r.maxHit,
          sharePct: Math.round((r.score / total) * 100),
        }));

      return {
        totalBallsSpawned: this.totalBallsSpawned,
        totalBallsScored: this.totalBallsScored,
        totalScore: this.totalScore,
        totalCoins: this.totalCoins,
        bestSingleScore: this.bestSingleScore,
        bestSingleHoleName: this.bestSingleHoleName,
        maxMultSeen: Number(this.maxMultSeen.toFixed(1)),
        synergyTriggers: this.synergyTriggers,
        maxCombo: this.maxCombo,
        lostBalls: this.lostBalls,
        bingoCount: this.bingoCount,
        capacitorBursts: this.capacitorBursts,
        highTideCount: this.highTideCount,
        mvp: rows[0] || null,
        holes: rows,
      };
    }
  }

  Pinball.PinballStats = PinballStats;
})(window);
