// src/pinball/event_bus.js
// 輕量級事件匯流排：解耦 2D 物理模擬層、3D 渲染層、音效層與左側泡泡機台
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
    BOARD_REBUILT: "board:rebuilt",
    MODE_CHANGED: "mode:changed",
    THEME_CHANGED: "theme:changed",
    BALL_SPAWNED: "ball:spawned",
    BALL_PEG_HIT: "ball:pegHit",
    GADGET_TRIGGERED: "gadget:triggered",
    GOALIE_SAVED: "goalie:saved",
    HOLE_CAPTURED: "hole:captured",
    HOLE_SCORED: "hole:scored",
    BINGO_COMPLETED: "bingo:completed",
    FEVER_CHANGED: "fever:changed",
    RETURN_EFFECT: "pinball:returnEffect",
    JACKPOT: "pinball:jackpot",
    STATE_UPDATED: "state:updated",
  });

  Pinball.EventBus = EventBus;
  Pinball.EVENTS = EVENTS;
})(window);
