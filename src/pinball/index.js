// src/pinball/index.js
// 對外單一入口（Facade）：串接四層解耦彈珠台模組並提供 GameEngine 雙機台橋接介面
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  class PinballModule {
    constructor({ container = null, THREE = null, walletAdapter = null, onSlotClick = null, gltfLoader = null } = {}) {
      this.bus = new Pinball.EventBus();
      this.state = new Pinball.PinballState({ bus: this.bus, walletAdapter });
      this.sim = new Pinball.PinballSim({ bus: this.bus, state: this.state });
      this.view = null;

      if (container && THREE) {
        try {
          this.view = new Pinball.PinballView3D({
            container,
            THREE,
            bus: this.bus,
            sim: this.sim,
            onSlotClick,
            gltfLoader,
          });
        } catch (err) {
          this.view = null;
          if (container) {
            container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:12px;text-align:center;color:#e2e8f0;font-weight:800;font-size:13px;background:rgba(15,23,42,0.72);border-radius:18px;">⚠️ 此裝置不支援 WebGL 3D，彈珠台將以背景模式自動計分</div>';
          }
        }
      }
    }

    spawnMarble(type = "soda", opts = {}) {
      this.sim.spawnBall(type, opts);
    }

    step(dt, { feverActive = false } = {}) {
      this.sim.setFeverActive(feverActive);
      this.sim.update(dt);
      if (this.view) this.view.render(dt);
    }

    renderOnly(dt) {
      if (this.view) this.view.render(dt);
    }

    resize() {
      if (this.view) this.view.resize();
    }

    setSelectedSlot(slotId) {
      if (this.view) this.view.setSelectedSlot(slotId);
    }

    on(eventName, handler) { return this.bus.on(eventName, handler); }
    resetRun() { return this.sim.resetRun(); }
    hasActiveBalls() { return this.sim.hasActiveBalls(); }
    setMode(mode) { return this.sim.setMode(mode); }
    setTheme(themeId) { return this.state.setThemeSkin(themeId); }
    setActivePet(petId) { return this.state.setActivePet(petId); }
    activateTrampoline(sec) { return this.sim.activateTrampoline(sec); }
    boostKeepers(sec) { return this.sim.boostKeepers(sec); }
    lockRandomGadget(turns) { return this.sim.lockRandomGadget(turns); }
    tickLocks() { return this.sim.tickLocks(); }
    setRushMode(disableKeepers, rushGravity) {
      this.sim.disableKeepers = Boolean(disableKeepers);
      this.sim.rushGravity = Boolean(rushGravity);
    }

    // 升級與自訂轉發 API
    equipSlot(slotId, itemId) { return this.state.equipSlot(slotId, itemId); }
    buyItemCopy(itemId) { return this.state.buyItemCopy(itemId); }
    upgradeItem(itemId) { return this.state.upgradeItem(itemId); }
    upgradeGlobal(upgradeId) { return this.state.upgradeGlobal(upgradeId); }
    selectPegPreset(presetId) { return this.state.selectPegPreset(presetId); }
    getSnapshot() { return this.sim.getSnapshot(); }
  }

  Pinball.PinballModule = PinballModule;
})(window);
