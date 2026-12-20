// src/pinball/index.js
// 對外單一入口（Facade v4）：串接四層解耦彈珠台、3 組構築藍圖、MVP 數據戰報、外觀皮膚商店、滿潮增壓與本地 .glb 熱載入
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  class PinballModule {
    constructor({ container = null, THREE = null, walletAdapter = null, onSlotClick = null, onEditEvent = null, gltfLoader = null } = {}) {
      this.bus = new Pinball.EventBus();
      this.state = new Pinball.PinballState({ bus: this.bus, walletAdapter });
      this.stats = Pinball.PinballStats ? new Pinball.PinballStats({ bus: this.bus }) : null;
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
            onEditEvent,
            gltfLoader,
          });
        } catch (err) {
          // WebGL 無法建立時退回背景計分模式，避免整個遊戲無法啟動
          console.warn("[Pinball] 3D 渲染器初始化失敗，改用背景計分模式：", err);
          this.view = null;
          container.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100%;padding:12px;text-align:center;color:#f6ebd2;font-weight:800;font-size:13px;background:rgba(38,42,60,0.78);border-radius:18px;">⚠️ 此裝置不支援 WebGL 3D，彈珠台將以背景模式自動計分</div>';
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

    loadLocalGlbForItem(itemId, file) {
      if (!this.view) return Promise.reject(new Error("3D 渲染器尚未就緒"));
      return this.view.loadLocalGlbForItem(itemId, file);
    }

    on(eventName, handler) { return this.bus.on(eventName, handler); }
    resetRun() { return this.sim.resetRun(); }
    hasActiveBalls() { return this.sim.hasActiveBalls(); }
    setMode(mode) { return this.sim.setMode(mode); }
    setTheme(themeId) { return this.state.setThemeSkin(themeId); }
    setQuality(quality) { return this.state.setQuality(quality); }
    getQualitySetting() { return this.state.data.quality || "auto"; }
    getEffectiveQuality() { return this.state.getEffectiveQuality(); }
    setActivePet(petId) { return this.state.setActivePet(petId); }
    activateBossTide(sec) { return this.sim.activateBossTide(sec); }
    triggerHighTide(sec = 6.0) { return this.sim.triggerHighTide(sec); }
    lockRandomGadget(turns) { return this.sim.lockRandomGadget(turns); }
    tickLocks() { return this.sim.tickLocks(); }
    setRushMode(rush) {
      this.sim.rushGravity = Boolean(rush);
    }

    // 藍圖、裝配、升級與外觀皮膚轉發 API
    switchBlueprint(bpId) { return this.state.switchBlueprint(bpId); }
    copyBlueprintTo(targetId) { return this.state.copyBlueprintTo(targetId); }
    getBlueprintsInfo() { return this.state.getBlueprintsInfo(); }
    selectCabinetSkin(skinId, totalStars = 0) { return this.state.selectCabinetSkin(skinId, totalStars); }
    selectVfxStyle(styleId, totalStars = 0) { return this.state.selectVfxStyle(styleId, totalStars); }
    equipSlot(slotId, itemId) { return this.state.equipSlot(slotId, itemId); }
    rotateSlot(slotId) { return this.state.rotateSlot(slotId); }
    getSlotAngle(slotId) { return this.state.getSlotAngle(slotId); }
    buyItemCopy(itemId) { return this.state.buyItemCopy(itemId); }
    upgradeItem(itemId) { return this.state.upgradeItem(itemId); }
    upgradeGlobal(upgradeId) { return this.state.upgradeGlobal(upgradeId); }
    selectPegPreset(presetId) { return this.state.selectPegPreset(presetId); }

    // 自由擺放編輯
    setEditTool(tool) { if (this.view) this.view.setEditTool(tool); }
    setSelectedPeg(index) { if (this.view) this.view.setSelectedPeg(index); }
    turnPlacement(id, dir) { return this.state.turnPlacement(id, dir); }
    addPlacement(kind) { return this.state.addPlacement(kind); }
    removePlacement(id) { return this.state.removePlacement(id); }
    addPeg(x, y) { return this.state.addPeg(x, y); }
    removePeg(index) { return this.state.removePeg(index); }
    moveEntity(target, x, y) { return this.state.moveEntity(target, x, y); }
    undoLayout() { return this.state.undoLayout(); }
    canUndo() { return this.state.canUndo(); }
    resetLayout() { return this.state.resetLayout(); }
    validateLayout() { return this.state.validateLayout(); }
    getLayoutCounts() { return this.state.getLayoutCounts(); }
    getLayoutSnapshot() { return this.state.getLayoutSnapshot(); }
    restoreLayout(snap) { return this.state.restoreLayout(snap); }
    runTrial(layout = null, opts = {}) { return Pinball.Trial.runTrial(this.state, layout, opts); }
    getSynergies() { return (this.sim.board && this.sim.board.synergies) || { links: [], activeRules: [] }; }
    getRunReport() { return this.stats ? this.stats.getReport() : null; }
    getSnapshot() { return this.sim.getSnapshot(); }
  }

  Pinball.PinballModule = PinballModule;
})(window);
