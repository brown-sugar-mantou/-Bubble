// src/pinball/pinball_vfx3d.js
// 3D 特效物件池管理模組（v5 歐式繪本水彩風格調校）
// 負責：光柱池、水波衝擊環池、溫潤星屑粒子池、高倍率彈珠拖尾、玻璃管氣泡與 3D 空間協同魔導連線
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const QUALITY_PRESETS = Object.freeze({
    high:   { dprCap: 2.0, beamPool: 16, wavePool: 22, sparkPool: 110, trailMax: 90, tubeBubbles: 10, scenery: true,  sparkPerHit: 9 },
    medium: { dprCap: 1.5, beamPool: 12, wavePool: 16, sparkPool: 64,  trailMax: 52, tubeBubbles: 6,  scenery: true,  sparkPerHit: 6 },
    low:    { dprCap: 1.0, beamPool: 8,  wavePool: 10, sparkPool: 28,  trailMax: 24, tubeBubbles: 0,  scenery: false, sparkPerHit: 3 },
  });

  class PinballVFX3D {
    constructor(THREE, cabinetRoot, pipeCurve, quality = "high") {
      this.THREE = THREE;
      this.root = cabinetRoot;
      this.pipeCurve = pipeCurve;
      this.quality = QUALITY_PRESETS[quality] ? quality : "high";
      this.cfg = QUALITY_PRESETS[this.quality];
      this.vfxStyle = "classic";
      this._hueCycle = 0;

      this.vfxGroup = new THREE.Group();
      this.synergyGroup = new THREE.Group();
      this.root.add(this.vfxGroup, this.synergyGroup);

      this.beams = [];
      this.waves = [];
      this.sparks = [];
      this.trails = [];
      this.tubeBubbles = [];
      this.synergyArcs = [];

      this._beamGeo = new THREE.CylinderGeometry(0.16, 0.48, 3.6, 14, 1, true);
      this._waveGeo = new THREE.RingGeometry(0.32, 0.52, 24);
      this._sparkGeo = new THREE.OctahedronGeometry(0.10, 0);
      this._trailGeo = new THREE.SphereGeometry(0.13, 8, 6);
      this._bubbleGeo = new THREE.SphereGeometry(0.10, 8, 8);

      this._initPools();
    }

    _initPools() {
      const THREE = this.THREE;
      // 1. 溫潤水彩光柱池
      for (let i = 0; i < 16; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0xebd18a, transparent: true, opacity: 0,
          side: THREE.DoubleSide, depthWrite: false,
        });
        const mesh = new THREE.Mesh(this._beamGeo, mat);
        mesh.visible = false;
        this.vfxGroup.add(mesh);
        this.beams.push({ mesh, mat, active: false, life: 0, maxLife: 0.38, baseScale: 1 });
      }

      // 2. 環狀水波衝擊環池
      for (let i = 0; i < 22; i++) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x7ec4bc, transparent: true, opacity: 0,
          side: THREE.DoubleSide, depthWrite: false,
        });
        const mesh = new THREE.Mesh(this._waveGeo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.visible = false;
        this.vfxGroup.add(mesh);
        this.waves.push({ mesh, mat, active: false, life: 0, maxLife: 0.34, maxScale: 2.1 });
      }

      // 3. 繪本星屑粒子池
      for (let i = 0; i < 110; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xfff8e7, transparent: true, opacity: 0, depthWrite: false });
        const mesh = new THREE.Mesh(this._sparkGeo, mat);
        mesh.visible = false;
        this.vfxGroup.add(mesh);
        this.sparks.push({ mesh, mat, active: false, life: 0, maxLife: 0.55, vx: 0, vy: 0, vz: 0 });
      }

      // 4. 高倍率彈珠柔光拖尾池
      for (let i = 0; i < 90; i++) {
        const mat = new THREE.MeshBasicMaterial({ color: 0xe6b85c, transparent: true, opacity: 0, depthWrite: false });
        const mesh = new THREE.Mesh(this._trailGeo, mat);
        mesh.visible = false;
        this.vfxGroup.add(mesh);
        this.trails.push({ mesh, mat, active: false, life: 0, maxLife: 0.24, startScale: 1 });
      }

      // 5. 蘇打玻璃管內上升氣泡
      const bubMat = new THREE.MeshBasicMaterial({ color: 0xf4f9f7, transparent: true, opacity: 0.65 });
      for (let i = 0; i < 10; i++) {
        const mesh = new THREE.Mesh(this._bubbleGeo, bubMat);
        mesh.scale.setScalar(0.55 + (i % 4) * 0.22);
        this.vfxGroup.add(mesh);
        this.tubeBubbles.push({ mesh, t: i / 10, speed: 0.42 + (i % 3) * 0.14 });
      }
      this._applyTubeBubbleCount();
    }

    setVfxStyle(styleId) {
      if (Pinball.VFX_STYLES && Pinball.VFX_STYLES[styleId]) {
        this.vfxStyle = styleId;
      }
    }

    _resolveStyleColor(baseHex, kind = "beam") {
      if (this.vfxStyle === "prism_rainbow") {
        this._hueCycle = (this._hueCycle + 0.14) % 1;
        // 粉彩水彩低飽和度彩虹
        return new this.THREE.Color().setHSL(this._hueCycle, 0.56, 0.72).getHex();
      }
      if (this.vfxStyle === "solar_flare") {
        const pal = [0xebd18a, 0xe09658, 0xd9736b, 0xf2dfad];
        return pal[Math.floor(Math.random() * pal.length)];
      }
      if (this.vfxStyle === "cyber_neon") {
        if (kind === "wave") return 0x7ec4bc;
        return Math.random() < 0.5 ? 0xb496c9 : 0x6eb2ba;
      }
      return baseHex;
    }

    setQuality(quality) {
      if (!QUALITY_PRESETS[quality]) return;
      this.quality = quality;
      this.cfg = QUALITY_PRESETS[quality];
      this._applyTubeBubbleCount();
    }

    _applyTubeBubbleCount() {
      const n = this.cfg.tubeBubbles;
      this.tubeBubbles.forEach((b, idx) => {
        b.mesh.visible = idx < n && Boolean(this.pipeCurve);
      });
    }

    /** 重建 3D 空間協同航海金線 */
    rebuildSynergyArcs(links = []) {
      const THREE = this.THREE;
      while (this.synergyGroup.children.length > 0) {
        const ch = this.synergyGroup.children[0];
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
        this.synergyGroup.remove(ch);
      }
      this.synergyArcs = [];

      for (const link of links) {
        const p0 = new THREE.Vector3(link.ax, 0.14, link.ay);
        const mid = new THREE.Vector3((link.ax + link.bx) * 0.5, 0.48, (link.ay + link.by) * 0.5);
        const p1 = new THREE.Vector3(link.bx, 0.14, link.by);
        const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
        const geo = new THREE.TubeGeometry(curve, 16, 0.036, 6, false);
        const mat = new THREE.MeshBasicMaterial({
          color: link.color,
          transparent: true,
          opacity: 0.46,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        this.synergyGroup.add(mesh);
        this.synergyArcs.push({
          mesh,
          mat,
          ruleId: link.ruleId,
          fromSlotId: link.fromSlotId,
          toSlotId: link.toSlotId,
          flash: 0,
        });
      }
    }

    pulseSynergyArc(fromSlotId, toSlotId) {
      for (const arc of this.synergyArcs) {
        const match =
          (arc.fromSlotId === fromSlotId && arc.toSlotId === toSlotId) ||
          (arc.fromSlotId === toSlotId && arc.toSlotId === fromSlotId);
        if (match) arc.flash = 1.0;
      }
    }

    spawnBeam(x, z, colorHex, scale = 1.0) {
      const cap = this.cfg.beamPool;
      let slot = null;
      for (let i = 0; i < cap; i++) {
        if (!this.beams[i].active) { slot = this.beams[i]; break; }
      }
      if (!slot) slot = this.beams[0];
      slot.active = true;
      slot.life = 0.38;
      slot.maxLife = 0.38;
      const stDef = (Pinball.VFX_STYLES && Pinball.VFX_STYLES[this.vfxStyle]) || { beamScale: 1 };
      slot.baseScale = scale * (stDef.beamScale || 1);
      slot.mat.color.setHex(this._resolveStyleColor(colorHex, "beam"));
      slot.mat.opacity = 0.68;
      slot.mesh.position.set(x, 1.85, z);
      slot.mesh.scale.set(scale, 1, scale);
      slot.mesh.visible = true;
    }

    spawnShockwave(x, z, colorHex, scale = 1.0) {
      const cap = this.cfg.wavePool;
      let slot = null;
      for (let i = 0; i < cap; i++) {
        if (!this.waves[i].active) { slot = this.waves[i]; break; }
      }
      if (!slot) slot = this.waves[0];
      slot.active = true;
      slot.life = 0.34;
      slot.maxLife = 0.34;
      slot.maxScale = 2.1 * scale;
      slot.mat.color.setHex(this._resolveStyleColor(colorHex, "wave"));
      slot.mat.opacity = 0.74;
      slot.mesh.position.set(x, 0.13, z);
      slot.mesh.scale.setScalar(0.45);
      slot.mesh.visible = true;
    }

    spawnSparks(x, z, colorHex, count = null, speedScale = 1.0) {
      const stDef = (Pinball.VFX_STYLES && Pinball.VFX_STYLES[this.vfxStyle]) || { sparkBonus: 0 };
      const req = (count != null ? count : this.cfg.sparkPerHit) + (stDef.sparkBonus || 0);
      const n = Math.min(this.cfg.sparkPool, req);
      const cap = this.cfg.sparkPool;
      let spawned = 0;
      for (let i = 0; i < cap && spawned < n; i++) {
        const s = this.sparks[i];
        if (s.active) continue;
        const ang = Math.random() * Math.PI * 2;
        const hSpd = (1.5 + Math.random() * 2.6) * speedScale;
        s.active = true;
        s.life = 0.38 + Math.random() * 0.28;
        s.maxLife = s.life;
        s.vx = Math.cos(ang) * hSpd;
        s.vz = Math.sin(ang) * hSpd;
        s.vy = (3.2 + Math.random() * 3.6) * speedScale;
        s.mat.color.setHex(spawned % 3 === 0 ? 0xfff8e7 : this._resolveStyleColor(colorHex, "spark"));
        s.mat.opacity = 0.90;
        s.mesh.position.set(x, 0.25, z);
        s.mesh.scale.setScalar(0.85 + Math.random() * 0.45);
        s.mesh.visible = true;
        spawned++;
      }
    }

    spawnTrailDot(x, y, z, colorHex, startScale = 1.0) {
      const cap = this.cfg.trailMax;
      for (let i = 0; i < cap; i++) {
        const t = this.trails[i];
        if (t.active) continue;
        t.active = true;
        t.life = 0.22;
        t.maxLife = 0.22;
        t.startScale = startScale;
        t.mat.color.setHex(colorHex);
        t.mat.opacity = 0.62;
        t.mesh.position.set(x, y, z);
        t.mesh.scale.setScalar(startScale);
        t.mesh.visible = true;
        return;
      }
    }

    update(dt, time) {
      for (let i = 0; i < this.beams.length; i++) {
        const b = this.beams[i];
        if (!b.active) continue;
        b.life -= dt;
        if (b.life <= 0) { b.active = false; b.mesh.visible = false; continue; }
        const r = b.life / b.maxLife;
        b.mat.opacity = r * 0.68;
        const sc = b.baseScale * (1 + (1 - r) * 0.55);
        b.mesh.scale.set(sc, 1, sc);
      }

      for (let i = 0; i < this.waves.length; i++) {
        const w = this.waves[i];
        if (!w.active) continue;
        w.life -= dt;
        if (w.life <= 0) { w.active = false; w.mesh.visible = false; continue; }
        const p = 1 - w.life / w.maxLife;
        w.mesh.scale.setScalar(0.45 + p * w.maxScale);
        w.mat.opacity = (1 - p) * 0.74;
      }

      for (let i = 0; i < this.sparks.length; i++) {
        const s = this.sparks[i];
        if (!s.active) continue;
        s.life -= dt;
        if (s.life <= 0) { s.active = false; s.mesh.visible = false; continue; }
        s.vy -= 12.2 * dt;
        s.mesh.position.x += s.vx * dt;
        s.mesh.position.y = Math.max(0.06, s.mesh.position.y + s.vy * dt);
        s.mesh.position.z += s.vz * dt;
        s.mesh.rotation.x += dt * 6;
        s.mesh.rotation.y += dt * 5;
        const r = s.life / s.maxLife;
        s.mat.opacity = r * 0.9;
        s.mesh.scale.setScalar(Math.max(0.1, r * 1.05));
      }

      for (let i = 0; i < this.trails.length; i++) {
        const t = this.trails[i];
        if (!t.active) continue;
        t.life -= dt;
        if (t.life <= 0) { t.active = false; t.mesh.visible = false; continue; }
        const r = t.life / t.maxLife;
        t.mat.opacity = r * 0.58;
        t.mesh.scale.setScalar(Math.max(0.08, r * t.startScale));
      }

      if (this.pipeCurve && this.cfg.tubeBubbles > 0) {
        for (let i = 0; i < this.cfg.tubeBubbles; i++) {
          const b = this.tubeBubbles[i];
          b.t = (b.t + dt * b.speed) % 1;
          const pt = this.pipeCurve.getPoint(b.t);
          b.mesh.position.set(
            pt.x + Math.sin(time * 6 + i * 2) * 0.08,
            pt.y + Math.cos(time * 5 + i) * 0.06,
            pt.z
          );
        }
      }

      for (let i = 0; i < this.synergyArcs.length; i++) {
        const arc = this.synergyArcs[i];
        if (arc.flash > 0) arc.flash = Math.max(0, arc.flash - dt * 2.8);
        const pulse = 0.30 + 0.14 * Math.sin(time * 3.4 + i * 1.1);
        arc.mat.opacity = Math.min(0.92, pulse + arc.flash * 0.55);
      }
    }
  }

  Pinball.QUALITY_PRESETS = QUALITY_PRESETS;
  Pinball.PinballVFX3D = PinballVFX3D;
})(window);
