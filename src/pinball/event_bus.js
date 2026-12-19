// src/pinball/event_bus.js
// 輕量級事件匯流排（v4：新增藍圖切換、機台／光柱皮膚、滿潮增壓與單關重置事件）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  class EventBus {
    constructor() {
      this._listeners = new Map();
    }

    on(eventName, handler) {
      if (!this._listeners.has(eventName)) {
        this._listeners.set(eventName, new Set());
      }
      this._listeners.get(eventName).add(handler);
      return () => this.off(eventName, handler);
    }

    once(eventName, handler) {
      const wrapper = (payload) => {
        this.off(eventName, wrapper);
        handler(payload);
      };
      return this.on(eventName, wrapper);
    }

    off(eventName, handler) {
      const set = this._listeners.get(eventName);
      if (set) {
        set.delete(handler);
        if (set.size === 0) this._listeners.delete(eventName);
      }
    }

    emit(eventName, payload) {
      const set = this._listeners.get(eventName);
      if (!set || set.size === 0) return;
      for (const fn of Array.from(set)) {
        try {
          fn(payload);
        } catch (err) {
          console.error(`[Pinball EventBus] Error in "${eventName}" handler:`, err);
        }
      }
    }

    clear() {
      this._listeners.clear();
    }
  }

  const EVENTS = Object.freeze({
    RUN_RESET: "run:reset",
    BOARD_REBUILT: "board:rebuilt",
    MODE_CHANGED: "mode:changed",
    THEME_CHANGED: "theme:changed",
    QUALITY_CHANGED: "quality:changed",
    BLUEPRINT_CHANGED: "blueprint:changed",
    SKIN_CHANGED: "skin:changed",
    VFX_STYLE_CHANGED: "vfxStyle:changed",
    SLOT_ROTATED: "slot:rotated",
    GLB_LOADED: "glb:loaded",
    BALL_SPAWNED: "ball:spawned",
    BALL_PEG_HIT: "ball:pegHit",
    GADGET_TRIGGERED: "gadget:triggered",
    GOALIE_SAVED: "goalie:saved",
    HOLE_CAPTURED: "hole:captured",
    HOLE_SCORED: "hole:scored",
    CAPACITOR_BURST: "capacitor:burst",
    PORTAL_TELEPORTED: "portal:teleported",
    CANNON_FIRED: "cannon:fired",
    SYNERGY_TRIGGERED: "synergy:triggered",
    SYNERGY_BINGO_RESONANCE: "synergy:bingoResonance",
    BINGO_COMPLETED: "bingo:completed",
    FEVER_CHANGED: "fever:changed",
    HIGH_TIDE_CHANGED: "highTide:changed",
    RETURN_EFFECT: "pinball:returnEffect",
    JACKPOT: "pinball:jackpot",
    STATE_UPDATED: "state:updated",
  });

  Pinball.EventBus = EventBus;
  Pinball.EVENTS = EVENTS;
})(window);
