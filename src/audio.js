// Web Audio 合成音效系統（Phase 2：新增 Boss 受擊、破盾、搗蛋與寵物大招音效）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const COMBO_NOTES = [
    523.25, 587.33, 659.25, 698.46, 783.99,
    880.00, 987.77, 1046.50, 1174.66, 1318.51, 1567.98,
  ];

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.sfxEnabled = true;
      this.bgmEnabled = false;
      this.feverMode = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this._bombNoiseBuffer = null;
      this._unlocked = false;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state !== "running") {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEnabled && !this.bgmTimer && (!global.document || !global.document.hidden)) {
        this.startBGM();
      }
      return this.ctx;
    }

    unlock() {
      const ctx = this.ensureContext();
      if (!ctx || this._unlocked) return;
      try {
        const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
        this._unlocked = true;
      } catch (e) {}
    }

    setBackgrounded(hidden) {
      if (hidden) {
        this.stopBGM();
      } else if (this.bgmEnabled) {
        this.ensureContext();
      }
    }

    playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.12, gain = 0.18, delay = 0 }) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playShoot() { this.playTone({ freq: 280, endFreq: 680, type: "sine", duration: 0.09, gain: 0.16 }); }
    playSwap() { this.playTone({ freq: 420, endFreq: 560, type: "triangle", duration: 0.06, gain: 0.12 }); }
    playBounce() { this.playTone({ freq: 720, endFreq: 960, type: "triangle", duration: 0.055, gain: 0.12 }); }
    playStick() { this.playTone({ freq: 240, endFreq: 170, type: "sine", duration: 0.07, gain: 0.14 }); }

    playPop(combo = 1, count = 3) {
      const idx = Math.min(COMBO_NOTES.length - 1, Math.max(0, combo - 1));
      const base = COMBO_NOTES[idx];
      const n = Math.min(5, count);
      for (let i = 0; i < n; i++) {
        this.playTone({
          freq: base * (1 + i * 0.06),
          endFreq: base * (1.28 + i * 0.06),
          type: "sine", duration: 0.11, gain: 0.16, delay: i * 0.032,
        });
      }
      if (combo >= 3) {
        this.playTone({ freq: base * 2, endFreq: base * 2.1, type: "triangle", duration: 0.18, gain: 0.09, delay: 0.03 });
      }
    }

    playBomb() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.playTone({ freq: 150, endFreq: 38, type: "sawtooth", duration: 0.28, gain: 0.24 });
      if (!this._bombNoiseBuffer || this._bombNoiseBuffer.sampleRate !== ctx.sampleRate) {
        const bufferSize = Math.floor(ctx.sampleRate * 0.22);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 1.8);
        }
        this._bombNoiseBuffer = buffer;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = this._bombNoiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(950, ctx.currentTime);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.26, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      noise.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      noise.start();
    }

    playLightning() {
      this.playTone({ freq: 1400, endFreq: 320, type: "sawtooth", duration: 0.14, gain: 0.13 });
      this.playTone({ freq: 1800, endFreq: 600, type: "square", duration: 0.1, gain: 0.08, delay: 0.03 });
    }

    playIceShatter() {
      [1320, 1760, 2093].forEach((f, i) => {
        this.playTone({ freq: f, endFreq: f * 0.85, type: "triangle", duration: 0.09, gain: 0.12, delay: i * 0.025 });
      });
    }

    playCoin(idx = 0) {
      const f = 987.77 + (idx % 5) * 90;
      this.playTone({ freq: f, endFreq: f * 1.33, type: "sine", duration: 0.12, gain: 0.13 });
    }

    playFeverStart() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.26, gain: 0.15, delay: i * 0.055 });
      });
    }

    playPetSkill() {
      [659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
        this.playTone({ freq: f, type: "sine", duration: 0.2, gain: 0.17, delay: i * 0.045 });
      });
    }

    playBossHit() {
      this.playTone({ freq: 320, endFreq: 140, type: "triangle", duration: 0.1, gain: 0.18 });
      this.playTone({ freq: 880, endFreq: 1180, type: "sine", duration: 0.08, gain: 0.1, delay: 0.02 });
    }

    playBossMischief() {
      [340, 290, 220].forEach((f, i) => {
        this.playTone({ freq: f, endFreq: f * 0.82, type: "sawtooth", duration: 0.14, gain: 0.12, delay: i * 0.07 });
      });
    }

    playShieldBreak() {
      this.playIceShatter();
      [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.28, gain: 0.17, delay: 0.05 + i * 0.05 });
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const delays = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
      notes.forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.22, gain: 0.16, delay: delays[i] });
      });
    }

    playUpgrade() {
      [587.33, 880, 1174.66].forEach((f, i) => {
        this.playTone({ freq: f, type: "sine", duration: 0.14, gain: 0.14, delay: i * 0.05 });
      });
    }

    setFever(active) {
      this.feverMode = active;
      if (this.bgmEnabled) {
        this.stopBGM();
        this.startBGM();
      }
    }

    toggleBGM(enabled) {
      this.bgmEnabled = enabled;
      if (enabled) this.startBGM();
      else this.stopBGM();
    }

    startBGM() {
      this.stopBGM();
      if (!this.bgmEnabled) return;
      const melody = this.feverMode
        ? [523, 659, 784, 1046, 880, 784, 659, 784]
        : [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 392.0];
      const interval = this.feverMode ? 170 : 280;
      this.bgmTimer = setInterval(() => {
        if (!this.bgmEnabled) return;
        const ctx = this.ensureContext();
        if (!ctx || ctx.state !== "running") return;
        const freq = melody[this.bgmStep % melody.length];
        this.bgmStep++;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = this.feverMode ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(this.feverMode ? 0.05 : 0.035, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
      }, interval);
    }

    stopBGM() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  BubbleGame.SoundManager = SoundManager;
})(window);
