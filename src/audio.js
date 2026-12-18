// Web Audio 合成音效系統（Phase 3：主壓縮器、聲部限流、五聲音階彈珠音效與 Boss 重砲）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  const COMBO_NOTES = [
    523.25, 587.33, 659.25, 698.46, 783.99,
    880.00, 987.77, 1046.50, 1174.66, 1318.51, 1567.98,
  ];

  // C 大調五聲音階（兩八度），60 顆彈珠同時撞擊也和諧不刺耳
  const PENTATONIC = [
    523.25, 587.33, 659.25, 783.99, 880.00,
    1046.50, 1174.66, 1318.51, 1567.98, 1760.00,
  ];

  // 各類高頻彈珠音效最小間隔（秒）
  const CATEGORY_COOLDOWN = {
    bumper: 0.036,
    gate: 0.055,
    split: 0.06,
    coin: 0.048,
    lightning: 0.075,
    warp: 0.09,
    keeper: 0.07,
    bucket: 0.06,
    tube: 0.055,
    pop: 0.03,
  };

  const MAX_ACTIVE_VOICES = 24;

  class SoundManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.compressor = null;
      this.sfxEnabled = true;
      this.bgmEnabled = false;
      this.feverMode = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this._bombNoiseBuffer = null;
      this._unlocked = false;
      this._lastCategoryTime = {};
      this._activeVoices = 0;
      this._pinballStreak = 0;
      this._lastPinballHit = 0;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          // 動態壓縮器防止多球同屏破音失真
          if (typeof this.ctx.createDynamicsCompressor === "function") {
            const comp = this.ctx.createDynamicsCompressor();
            comp.threshold.setValueAtTime(-14, this.ctx.currentTime);
            comp.knee.setValueAtTime(18, this.ctx.currentTime);
            comp.ratio.setValueAtTime(8, this.ctx.currentTime);
            comp.attack.setValueAtTime(0.003, this.ctx.currentTime);
            comp.release.setValueAtTime(0.14, this.ctx.currentTime);
            const master = this.ctx.createGain();
            master.gain.setValueAtTime(0.82, this.ctx.currentTime);
            master.connect(comp);
            comp.connect(this.ctx.destination);
            this.compressor = comp;
            this.masterGain = master;
          } else {
            this.masterGain = this.ctx.destination;
          }
        }
      }
      if (this.ctx && this.ctx.state !== "running") {
        this.ctx.resume().catch(() => {});
      }
      if (this.bgmEnabled && !this.bgmTimer && (!global.document || !global.document.hidden)) {
        this.startBGM();
      }
      return this.ctx;
    }

    _dest() {
      return this.masterGain || (this.ctx && this.ctx.destination);
    }

    _allowCategory(cat) {
      if (!cat || !this.ctx) return true;
      const cd = CATEGORY_COOLDOWN[cat];
      if (!cd) return true;
      const now = this.ctx.currentTime;
      const prev = this._lastCategoryTime[cat] || -999;
      if (now - prev < cd) return false;
      this._lastCategoryTime[cat] = now;
      return true;
    }

    unlock() {
      const ctx = this.ensureContext();
      if (!ctx || this._unlocked) return;
      try {
        const buf = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this._dest());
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

    playTone({ freq = 440, endFreq = null, type = "sine", duration = 0.12, gain = 0.18, delay = 0, category = null, priority = false }) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (category && !this._allowCategory(category)) return;
      if (!priority && this._activeVoices >= MAX_ACTIVE_VOICES) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
      }
      // 動態聲部衰減，球越多單軌越柔和
      const voiceScale = this._activeVoices > 10 ? 0.72 : 1;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gain * voiceScale, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(g);
      g.connect(this._dest());
      this._activeVoices++;
      osc.onended = () => {
        this._activeVoices = Math.max(0, this._activeVoices - 1);
      };
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playShoot() { this.playTone({ freq: 280, endFreq: 680, type: "sine", duration: 0.09, gain: 0.15, priority: true }); }
    playSwap() { this.playTone({ freq: 420, endFreq: 560, type: "triangle", duration: 0.06, gain: 0.11, priority: true }); }
    playBounce() { this.playTone({ freq: 720, endFreq: 960, type: "triangle", duration: 0.055, gain: 0.11 }); }
    playStick() { this.playTone({ freq: 240, endFreq: 170, type: "sine", duration: 0.07, gain: 0.12 }); }

    playPop(combo = 1, count = 3) {
      const idx = Math.min(COMBO_NOTES.length - 1, Math.max(0, combo - 1));
      const base = COMBO_NOTES[idx];
      const n = Math.min(4, count);
      for (let i = 0; i < n; i++) {
        this.playTone({
          freq: base * (1 + i * 0.06),
          endFreq: base * (1.28 + i * 0.06),
          type: "sine", duration: 0.1, gain: 0.14, delay: i * 0.03,
        });
      }
    }

    playTubeSuck() {
      this.playTone({ freq: 420, endFreq: 980, type: "sine", duration: 0.11, gain: 0.09, category: "tube" });
    }

    // 彈珠台專屬音效（五聲音階升調 + 限流）
    playBumper(mult = 1) {
      const ctx = this.ensureContext();
      if (!ctx || !this.sfxEnabled) return;
      if (!this._allowCategory("bumper")) return;
      const now = ctx.currentTime;
      if (now - this._lastPinballHit < 0.35) {
        this._pinballStreak = Math.min(PENTATONIC.length - 1, this._pinballStreak + 1);
      } else {
        this._pinballStreak = 0;
      }
      this._lastPinballHit = now;
      const bonus = mult >= 10 ? 2 : mult >= 4 ? 1 : 0;
      const f = PENTATONIC[Math.min(PENTATONIC.length - 1, this._pinballStreak + bonus)];
      this.playTone({ freq: f, endFreq: f * 1.12, type: "triangle", duration: 0.09, gain: 0.13 });
    }

    playMultGate(mult = 2) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this._allowCategory("gate")) return;
      const base = Math.min(1320, 660 * Math.pow(1.08, Math.min(12, mult)));
      this.playTone({ freq: base, endFreq: base * 1.5, type: "sine", duration: 0.13, gain: 0.12 });
      this.playTone({ freq: base * 1.25, endFreq: base * 2, type: "triangle", duration: 0.11, gain: 0.07, delay: 0.025 });
    }

    playSplit() {
      this.playTone({ freq: 620, endFreq: 1240, type: "sine", duration: 0.08, gain: 0.11, category: "split" });
    }

    playWarp() {
      this.playTone({ freq: 340, endFreq: 1180, type: "triangle", duration: 0.16, gain: 0.12, category: "warp" });
    }

    playKeeperBounce() {
      this.playTone({ freq: 380, endFreq: 760, type: "sine", duration: 0.1, gain: 0.13, category: "keeper" });
    }

    playBucket(kind = "mult", mult = 1) {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || !this._allowCategory("bucket")) return;
      if (kind === "gold" || mult >= 5) {
        [783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
          this.playTone({ freq: f, type: "triangle", duration: 0.18, gain: 0.14, delay: i * 0.035, priority: true });
        });
      } else if (kind === "fever" || kind === "ammo" || kind === "bomb_feed") {
        this.playTone({ freq: 587.33, endFreq: 1174.66, type: "sine", duration: 0.15, gain: 0.12 });
      } else if (mult >= 2) {
        this.playTone({ freq: 659.25, endFreq: 987.77, type: "triangle", duration: 0.11, gain: 0.1 });
      } else {
        this.playTone({ freq: 440, endFreq: 523.25, type: "sine", duration: 0.08, gain: 0.08 });
      }
    }

    playJackpot() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0].forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.24, gain: 0.15, delay: i * 0.045, priority: true });
      });
    }

    playCannon() {
      this.playTone({ freq: 190, endFreq: 48, type: "sawtooth", duration: 0.3, gain: 0.22, priority: true });
      this.playTone({ freq: 520, endFreq: 1280, type: "triangle", duration: 0.18, gain: 0.14, delay: 0.04, priority: true });
    }

    playBomb() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.playTone({ freq: 150, endFreq: 38, type: "sawtooth", duration: 0.26, gain: 0.2, priority: true });
      if (!this._bombNoiseBuffer || this._bombNoiseBuffer.sampleRate !== ctx.sampleRate) {
        const bufferSize = Math.floor(ctx.sampleRate * 0.2);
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
      g.gain.setValueAtTime(0.22, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this._dest());
      noise.start();
    }

    playLightning() {
      const ctx = this.ensureContext();
      if (!ctx || !this.sfxEnabled || !this._allowCategory("lightning")) return;
      this.playTone({ freq: 1400, endFreq: 360, type: "sawtooth", duration: 0.11, gain: 0.1 });
      this.playTone({ freq: 1800, endFreq: 680, type: "square", duration: 0.08, gain: 0.06, delay: 0.025 });
    }

    playIceShatter() {
      [1320, 1760, 2093].forEach((f, i) => {
        this.playTone({ freq: f, endFreq: f * 0.85, type: "triangle", duration: 0.09, gain: 0.11, delay: i * 0.025 });
      });
    }

    playCoin(idx = 0) {
      const f = 987.77 + (idx % 5) * 90;
      this.playTone({ freq: f, endFreq: f * 1.33, type: "sine", duration: 0.1, gain: 0.1, category: "coin" });
    }

    playFeverStart() {
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.26, gain: 0.15, delay: i * 0.055, priority: true });
      });
    }

    playPetSkill() {
      [659.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
        this.playTone({ freq: f, type: "sine", duration: 0.2, gain: 0.16, delay: i * 0.045, priority: true });
      });
    }

    playBossHit() {
      this.playTone({ freq: 320, endFreq: 140, type: "triangle", duration: 0.1, gain: 0.16 });
      this.playTone({ freq: 880, endFreq: 1180, type: "sine", duration: 0.08, gain: 0.09, delay: 0.02 });
    }

    playBossMischief() {
      [340, 290, 220].forEach((f, i) => {
        this.playTone({ freq: f, endFreq: f * 0.82, type: "sawtooth", duration: 0.14, gain: 0.11, delay: i * 0.07, priority: true });
      });
    }

    playShieldBreak() {
      this.playIceShatter();
      [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.28, gain: 0.16, delay: 0.05 + i * 0.05, priority: true });
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      const delays = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
      notes.forEach((f, i) => {
        this.playTone({ freq: f, type: "triangle", duration: 0.22, gain: 0.15, delay: delays[i], priority: true });
      });
    }

    playUpgrade() {
      [587.33, 880, 1174.66].forEach((f, i) => {
        this.playTone({ freq: f, type: "sine", duration: 0.14, gain: 0.13, delay: i * 0.05, priority: true });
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
        g.gain.linearRampToValueAtTime(this.feverMode ? 0.045 : 0.03, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.connect(g);
        g.connect(this._dest());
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
