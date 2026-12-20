// src/pinball/pinball_trial.js
// 擺放試跑：用獨立的事件匯流排與物理層在背景丟 N 顆球，不影響關卡分數、金幣與畫面
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const DEFAULTS = Object.freeze({ balls: 30, seed: 20261220, spacing: 0.25, maxTime: 90 });

  // 固定亂數種子：同一個種子比較「編輯前／編輯後」才公平
  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /**
   * state：PinballState；layout：{ placements, pegs }（省略＝目前配置）
   * 回傳試跑報告
   */
  function runTrial(state, layout = null, opts = {}) {
    const o = Object.assign({}, DEFAULTS, opts);
    const board = state.buildRuntimeBoard(layout || undefined);
    const bus = new Pinball.EventBus();
    const stats = new Pinball.PinballStats({ bus });
    const sim = new Pinball.PinballSim({ bus, state: { buildRuntimeBoard: () => board } });

    let stale = 0;
    let lifeSum = 0;
    let lifeN = 0;
    bus.on(Pinball.EVENTS.BALL_LOST, ({ stale: s }) => { if (s) stale += 1; });
    bus.on(Pinball.EVENTS.HOLE_SCORED, ({ ball }) => {
      lifeSum += sim.time - ((ball && ball.spawnedAt) || 0);
      lifeN += 1;
    });

    const realRandom = Math.random;
    Math.random = seededRandom(o.seed);
    const dt = 1 / 60;
    let t = 0;
    let spawned = 0;
    let nextSpawn = 0;
    try {
      while (t < o.maxTime) {
        if (spawned < o.balls && t >= nextSpawn) {
          sim.spawnBall("basic");
          spawned += 1;
          nextSpawn += o.spacing;
        }
        sim.update(dt);
        t += dt;
        if (spawned >= o.balls && !sim.hasActiveBalls()) break;
      }
    } finally {
      Math.random = realRandom;
    }

    const rep = stats.getReport();
    const mid = rep.holes.filter((h) => board.holes.find((x) => x.slotId === h.slotId && x.group === "midHoles"));
    const midHits = mid.reduce((n, h) => n + h.hits, 0);
    const allHits = rep.holes.reduce((n, h) => n + h.hits, 0);
    const hitBySlot = new Map(rep.holes.map((h) => [h.slotId, h.hits]));
    const unusedHoles = board.holes.filter((h) => !hitBySlot.get(h.slotId)).map((h) => h.label);

    return {
      balls: o.balls,
      totalScore: rep.totalScore,
      avgScore: Math.round(rep.totalScore / Math.max(1, o.balls)),
      totalCoins: rep.totalCoins,
      scoredEvents: allHits,
      midPct: allHits ? Math.round((midHits / allHits) * 100) : 0,
      lost: rep.lostBalls,
      lostPct: Math.round((rep.lostBalls / Math.max(1, rep.lostBalls + allHits)) * 100),
      stale,
      avgLife: lifeN ? +(lifeSum / lifeN).toFixed(2) : 0,
      maxCombo: rep.maxCombo,
      synergyTriggers: rep.synergyTriggers,
      bingo: rep.bingoCount,
      holes: rep.holes,
      unusedHoles,
      timedOut: sim.hasActiveBalls(),
    };
  }

  /** 依試跑結果給出要注意的地方 */
  function trialWarnings(r) {
    const out = [];
    if (r.timedOut) out.push("試跑時間到還有球在台上，可能有地方會卡球");
    if (r.stale > 0) out.push(`有 ${r.stale} 顆球卡住超過 30 秒，被送進回收槽`);
    if (r.lostPct >= 25) out.push(`漏球偏多（${r.lostPct}%），試著把洞或機關往球的落點移`);
    if (r.unusedHoles.length) out.push(`沒有球落進：${r.unusedHoles.join("、")}`);
    return out;
  }

  Pinball.Trial = Object.freeze({ DEFAULTS, runTrial, trialWarnings });
})(window);
