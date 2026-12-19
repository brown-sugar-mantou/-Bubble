// src/pinball/pinball_view3d.js
// 層級 4：Three.js 3D 視覺精修渲染引擎（v3）
// 整合：物件池特效（PinballVFX3D）、動態捲動焦散水面、頂部 3D 海灘造景（沙堡／搖曳椰子樹）、Draco/GLB 快取與熱替換、三隻待機寵物守門與畫質分級
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const PET_AURA_HEX = Object.freeze({
    cat: 0xf472b6,
    shiba: 0xf97316,
    rabbit: 0xc084fc,
    hamster: 0xfbbf24,
  });

  function applySRGB(THREE, tex) {
    if ("colorSpace" in tex && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if ("encoding" in tex && THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
  }

  function formatShort(n) {
    if (BubbleGame.formatScore) return BubbleGame.formatScore(n);
    return String(Math.round(n));
  }

  class VisualFactory {
    constructor(THREE, { gltfLoader = null } = {}) {
      this.THREE = THREE;
      this.gltfLoader = gltfLoader || this._createDefaultGLTFLoader(THREE);
      this.texLoader = new THREE.TextureLoader();
      this.texCache = new Map();
      this.glbCache = new Map(); // glbPath -> Promise<THREE.Object3D>
      this._shadowTex = this._createBlobShadowTex();
      this._holeInnerTex = this._createHoleInnerTex();
      this._toonGrad = this._createToonGradTex();
      this._causticTex = this._createCausticOverlayTex();
      this._floorCache = {};
    }

    _createDefaultGLTFLoader(THREE) {
      if (!THREE || typeof THREE.GLTFLoader !== "function") return null;
      try {
        const loader = new THREE.GLTFLoader();
        if (typeof THREE.DRACOLoader === "function") {
          const draco = new THREE.DRACOLoader();
          draco.setDecoderPath("https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/libs/draco/");
          loader.setDRACOLoader(draco);
        }
        return loader;
      } catch (e) {
        return null;
      }
    }

    _createBlobShadowTex() {
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, "rgba(15, 23, 42, 0.52)");
      g.addColorStop(0.65, "rgba(15, 23, 42, 0.22)");
      g.addColorStop(1, "rgba(15, 23, 42, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new this.THREE.CanvasTexture(c);
    }

    _createHoleInnerTex() {
      const c = document.createElement("canvas");
      c.width = 128; c.height = 128;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(64, 58, 6, 64, 64, 60);
      g.addColorStop(0, "#020617");
      g.addColorStop(0.55, "#0f172a");
      g.addColorStop(0.85, "#1e293b");
      g.addColorStop(1, "#334155");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
      return new this.THREE.CanvasTexture(c);
    }

    _createToonGradTex() {
      const data = new Uint8Array([
        110, 110, 110, 255,
        175, 175, 175, 255,
        228, 228, 228, 255,
        255, 255, 255, 255,
      ]);
      const tex = new this.THREE.DataTexture(data, 4, 1, this.THREE.RGBAFormat);
      tex.minFilter = this.THREE.NearestFilter;
      tex.magFilter = this.THREE.NearestFilter;
      tex.needsUpdate = true;
      return tex;
    }

    /** 建立可無縫捲動的透明水波焦散貼圖 */
    _createCausticOverlayTex() {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 256;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.32)";
      ctx.lineWidth = 3;
      const pts = [
        [44, 48, 34, 14], [160, 40, 42, 16], [100, 118, 46, 18],
        [214, 134, 34, 14], [52, 198, 40, 15], [168, 212, 38, 16],
      ];
      for (const [x, y, rx, ry] of pts) {
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0.18, 0, Math.PI * 2);
        ctx.stroke();
      }
      const tex = new this.THREE.CanvasTexture(c);
      tex.wrapS = this.THREE.RepeatWrapping;
      tex.wrapT = this.THREE.RepeatWrapping;
      tex.repeat.set(2.0, 2.6);
      return tex;
    }

    getFloorTexture(themeId) {
      if (this._floorCache[themeId]) return this._floorCache[themeId];
      const isDark = themeId === "dark";
      const c = document.createElement("canvas");
      c.width = 512; c.height = 736;
      const ctx = c.getContext("2d");

      const g = ctx.createLinearGradient(0, 0, 0, 736);
      if (isDark) {
        g.addColorStop(0, "#09152d");
        g.addColorStop(0.35, "#0d3556");
        g.addColorStop(0.70, "#155e75");
        g.addColorStop(0.84, "#334155");
        g.addColorStop(1, "#475569");
      } else {
        g.addColorStop(0, "#0891b2");
        g.addColorStop(0.36, "#22b8cf");
        g.addColorStop(0.66, "#7dd3fc");
        g.addColorStop(0.79, "#f3d8a0");
        g.addColorStop(1, "#e2b86b");
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 736);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 578);
      for (let x = 0; x <= 512; x += 32) {
        ctx.lineTo(x, 578 + Math.sin(x * 0.035) * 12);
      }
      ctx.lineWidth = 11;
      ctx.strokeStyle = isDark ? "rgba(125, 211, 252, 0.28)" : "rgba(255, 255, 255, 0.72)";
      ctx.stroke();

      for (let i = 0; i < 46; i++) {
        const px = (i * 131 + 17) % 500 + 6;
        const py = (i * 89 + 29) % 700 + 18;
        ctx.fillStyle = isDark ? "rgba(186, 230, 253, 0.45)" : "rgba(255, 255, 255, 0.42)";
        ctx.beginPath();
        ctx.arc(px, py, (i % 3) + 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const tex = new this.THREE.CanvasTexture(c);
      applySRGB(this.THREE, tex);
      this._floorCache[themeId] = tex;
      return tex;
    }

    addOutline(mesh, outlineHex = 0x5c3d28, scale = 1.07) {
      const mat = new this.THREE.MeshBasicMaterial({ color: outlineHex, side: this.THREE.BackSide });
      const outline = new this.THREE.Mesh(mesh.geometry, mat);
      outline.scale.setScalar(scale);
      mesh.add(outline);
      return outline;
    }

    createContactShadow(radius = 0.65) {
      const geo = new this.THREE.PlaneGeometry(radius * 2.3, radius * 2.3);
      const mat = new this.THREE.MeshBasicMaterial({
        map: this._shadowTex,
        transparent: true,
        depthWrite: false,
      });
      const m = new this.THREE.Mesh(geo, mat);
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.015;
      return m;
    }

    makePillTexture(text, bgColor = "#0f172a", borderColor = "#fde047") {
      const c = document.createElement("canvas");
      c.width = 224; c.height = 64;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 224, 64);

      ctx.fillStyle = bgColor;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 5;
      const r = 24;
      ctx.beginPath();
      ctx.moveTo(10 + r, 8);
      ctx.lineTo(214 - r, 8);
      ctx.quadraticCurveTo(214, 8, 214, 8 + r);
      ctx.lineTo(214, 56 - r);
      ctx.quadraticCurveTo(214, 56, 214 - r, 56);
      ctx.lineTo(10 + r, 56);
      ctx.quadraticCurveTo(10, 56, 10, 56 - r);
      ctx.lineTo(10, 8 + r);
      ctx.quadraticCurveTo(10, 8, 10 + r, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 25px "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, 112, 33);

      const tex = new this.THREE.CanvasTexture(c);
      applySRGB(this.THREE, tex);
      return tex;
    }

    createRigRoot() {
      const THREE = this.THREE;
      const root = new THREE.Group();
      const baseNode = new THREE.Group();
      const animNode = new THREE.Group();
      const fxAnchor = new THREE.Group();
      root.add(baseNode, animNode, fxAnchor);
      return { root, baseNode, animNode, fxAnchor };
    }

    /** GLB 模型快取載入器（同款只讀一次，自動歸一化包絡盒尺寸與底面置中） */
    loadGLBModel(url, targetFootprint = 1.25, maxHeight = 1.15) {
      if (!this.gltfLoader || !url) return Promise.reject(new Error("GLTFLoader unavailable"));
      if (!this.glbCache.has(url)) {
        const p = new Promise((resolve, reject) => {
          this.gltfLoader.load(
            url,
            (gltf) => resolve(gltf.scene),
            undefined,
            (err) => reject(err)
          );
        });
        this.glbCache.set(url, p);
      }
      return this.glbCache.get(url).then((templateScene) => {
        const THREE = this.THREE;
        const clone = templateScene.clone(true);
        const box = new THREE.Box3().setFromObject(clone);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const horiz = Math.max(size.x, size.z) || 1;
        const vert = size.y || 1;
        const scale = Math.min(targetFootprint / horiz, maxHeight / vert);
        clone.scale.setScalar(scale);
        clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        return clone;
      });
    }

    createHoleVisual(hole, themeSkin) {
      const THREE = this.THREE;
      const { root, baseNode, animNode, fxAnchor } = this.createRigRoot();

      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(hole.radius * 0.94, 28),
        new THREE.MeshBasicMaterial({ map: this._holeInnerTex })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.025;
      baseNode.add(inner);

      const ringMat = new THREE.MeshToonMaterial({
        color: hole.color,
        emissive: hole.color,
        emissiveIntensity: themeSkin.emissiveBoost,
        gradientMap: this._toonGrad,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(hole.radius, 0.095, 12, 32), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.065;
      this.addOutline(ring, themeSkin.outlineHex, 1.09);
      baseNode.add(ring);

      const extras = {};
      const reg = Pinball.VISUAL_REGISTRY[hole.itemId];

      // 優先檢查是否有自訂 GLB 模型覆蓋
      if (reg && reg.mode === "glb" && reg.glbPath && this.gltfLoader) {
        this.loadGLBModel(reg.glbPath, hole.radius * 2.1 * (reg.scale || 1), hole.maxHeight || 1.0)
          .then((model) => {
            model.position.z += reg.crestOffsetZ || 0;
            animNode.add(model);
          })
          .catch(() => {});
      } else if (hole.effect === "capacitor") {
        const chargeMat = new THREE.MeshBasicMaterial({
          color: 0x22d3ee, transparent: true, opacity: 0.72,
          side: THREE.DoubleSide, depthWrite: false,
        });
        const chargeCyl = new THREE.Mesh(
          new THREE.CylinderGeometry(hole.radius * 0.88, hole.radius * 0.88, 0.62, 24, 1, true),
          chargeMat
        );
        chargeCyl.position.y = 0.06;
        chargeCyl.scale.y = 0.05;
        animNode.add(chargeCyl);
        extras.chargeCyl = chargeCyl;
        extras.chargeMat = chargeMat;
      } else if (hole.effect === "cannon") {
        const turret = new THREE.Group();
        turret.position.y = 0.24;
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2),
          new THREE.MeshToonMaterial({ color: 0xef4444, gradientMap: this._toonGrad })
        );
        this.addOutline(dome, themeSkin.outlineHex, 1.08);
        turret.add(dome);

        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.19, 0.72, 14),
          new THREE.MeshToonMaterial({ color: themeSkin.trimHex, gradientMap: this._toonGrad })
        );
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.16, 0.42);
        this.addOutline(barrel, themeSkin.outlineHex, 1.1);
        turret.add(barrel);

        const laser = new THREE.Mesh(
          new THREE.PlaneGeometry(0.10, 4.6),
          new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
        );
        laser.rotation.x = -Math.PI / 2;
        laser.position.set(0, 0.22, 2.7);
        laser.visible = false;
        turret.add(laser);

        animNode.add(turret);
        extras.turret = turret;
        extras.laser = laser;
      } else if (hole.effect === "portal") {
        const pRing1 = new THREE.Mesh(
          new THREE.TorusGeometry(hole.radius * 0.72, 0.055, 10, 24),
          new THREE.MeshBasicMaterial({ color: 0xc084fc, transparent: true, opacity: 0.9 })
        );
        pRing1.rotation.x = Math.PI / 2;
        pRing1.position.y = 0.14;
        const pRing2 = new THREE.Mesh(
          new THREE.RingGeometry(hole.radius * 0.28, hole.radius * 0.56, 6),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
        );
        pRing2.rotation.x = -Math.PI / 2;
        pRing2.position.y = 0.11;
        animNode.add(pRing1, pRing2);
        extras.portalRing = pRing2;
      } else if (reg && reg.mode === "sprite25d" && reg.spritePath) {
        const tex = this._loadTexture(reg.spritePath);
        const sz = hole.radius * 2.1 * (reg.scale || 1);
        const crest = new THREE.Mesh(
          new THREE.PlaneGeometry(sz, sz),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05 })
        );
        crest.position.set(0, sz * 0.34, reg.crestOffsetZ || -0.46);
        crest.rotation.x = -0.52;
        animNode.add(crest);
        extras.shellCrest = crest;
      }

      fxAnchor.position.set(0, 0.62, hole.radius * 0.72);
      const labelMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.scale.set(1.72, 0.50, 1);
      labelSprite.renderOrder = 22;
      fxAnchor.add(labelSprite);

      root.userData = Object.assign({ baseNode, animNode, fxAnchor, ring, ringMat, labelSprite, hole }, extras);
      this.updateHoleLabel(root, hole);
      return root;
    }

    updateHoleLabel(group, hole) {
      const sprite = group.userData && group.userData.labelSprite;
      if (!sprite) return;
      const curVal = Math.round((hole.baseScore + hole.runBonusScore) * hole.runMult * (hole.preheatMult || 1));
      let txt;
      if (hole.effect === "capacitor") {
        txt = `🔋 ${hole.chargeCount}/${hole.chargeMax} · ${formatShort(curVal)}`;
      } else if (hole.preheatMult > 1) {
        txt = `⚡×1.5 ${formatShort(curVal)}`;
      } else {
        const prefix = hole.shortTag ? `${hole.shortTag} ` : "";
        txt = `${prefix}${formatShort(curVal)}`;
      }
      const bg = hole.lockedTurns > 0
        ? "rgba(59,130,246,0.92)"
        : hole.preheatMult > 1
        ? "rgba(14,165,233,0.95)"
        : hole.state === "ARMED"
        ? "rgba(239,68,68,0.94)"
        : hole.bingoLit
        ? "rgba(234,179,8,0.95)"
        : "rgba(15,23,42,0.84)";
      const border = hole.bingoLit || hole.state === "ARMED" || hole.preheatMult > 1
        ? "#ffffff"
        : "#" + hole.color.toString(16).padStart(6, "0");
      if (sprite.material.map) sprite.material.map.dispose();
      sprite.material.map = this.makePillTexture(txt, bg, border);
      sprite.material.needsUpdate = true;
      hole.labelDirty = false;
    }

    createGadgetVisual(gadget, themeSkin) {
      const THREE = this.THREE;
      const { root, baseNode, animNode, fxAnchor } = this.createRigRoot();
      const reg = Pinball.VISUAL_REGISTRY[gadget.itemId] || { mode: "procedural", scale: 1.0 };

      baseNode.add(this.createContactShadow(gadget.triggerRadius * 0.85));
      const extras = {};

      // 優先檢查是否有自訂 GLB 模型（支援 Draco 壓縮與熱替換）
      if (reg.mode === "glb" && reg.glbPath && this.gltfLoader) {
        const placeholder = this._createProceduralGadget(gadget, themeSkin);
        animNode.add(placeholder);
        this.loadGLBModel(reg.glbPath, gadget.triggerRadius * 1.8 * (reg.scale || 1), gadget.maxHeight || 1.2)
          .then((model) => {
            animNode.remove(placeholder);
            if (gadget.collider === "segment") model.rotation.y = -gadget.angle;
            animNode.add(model);
            if (gadget.collider === "rotor") extras.rotorHub = model;
          })
          .catch(() => {});
        root.userData = Object.assign({ baseNode, animNode, fxAnchor, gadget }, extras);
        return root;
      }

      if (gadget.collider === "segment") {
        const barLen = gadget.segLen || 1.65;
        const rampGroup = new THREE.Group();
        rampGroup.rotation.y = -gadget.angle;

        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(barLen + 0.16, 0.36),
          new THREE.MeshBasicMaterial({ color: gadget.color, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
        );
        strip.rotation.x = -Math.PI / 2;
        strip.position.y = 0.03;
        rampGroup.add(strip);

        const barMat = new THREE.MeshToonMaterial({
          color: gadget.color,
          emissive: gadget.color,
          emissiveIntensity: themeSkin.emissiveBoost * 0.75,
          gradientMap: this._toonGrad,
        });
        const bar = new THREE.Mesh(new THREE.BoxGeometry(barLen, 0.46, 0.24), barMat);
        bar.position.y = 0.25;
        this.addOutline(bar, themeSkin.outlineHex, 1.06);
        rampGroup.add(bar);

        const postMat = new THREE.MeshToonMaterial({ color: themeSkin.trimHex, gradientMap: this._toonGrad });
        for (const sgn of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.56, 12), postMat);
          post.position.set(sgn * (barLen * 0.5), 0.28, 0);
          this.addOutline(post, themeSkin.outlineHex, 1.1);
          rampGroup.add(post);
        }

        const topGlow = new THREE.Mesh(
          new THREE.BoxGeometry(barLen * 0.88, 0.07, 0.12),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
        );
        topGlow.position.y = 0.51;
        rampGroup.add(topGlow);

        animNode.add(rampGroup);
        extras.rampGroup = rampGroup;
      } else if (gadget.collider === "rotor") {
        const baseRing = new THREE.Mesh(
          new THREE.RingGeometry(gadget.triggerRadius * 0.48, gadget.triggerRadius * 0.65, 24),
          new THREE.MeshBasicMaterial({ color: gadget.color, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
        );
        baseRing.rotation.x = -Math.PI / 2;
        baseRing.position.y = 0.03;
        baseNode.add(baseRing);

        const rotorHub = new THREE.Group();
        rotorHub.position.y = 0.26;
        const hubMat = new THREE.MeshToonMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.3, gradientMap: this._toonGrad });
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.36, 14), hubMat);
        this.addOutline(hub, themeSkin.outlineHex, 1.09);
        rotorHub.add(hub);

        const bladeMat = new THREE.MeshToonMaterial({ color: 0xfde047, gradientMap: this._toonGrad });
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.56), bladeMat);
          blade.position.set(Math.sin(ang) * 0.42, 0.02, Math.cos(ang) * 0.42);
          blade.rotation.y = ang;
          this.addOutline(blade, themeSkin.outlineHex, 1.08);
          rotorHub.add(blade);
        }
        animNode.add(rotorHub);
        extras.rotorHub = rotorHub;
      } else {
        const baseRing = new THREE.Mesh(
          new THREE.RingGeometry(gadget.triggerRadius * 0.55, gadget.triggerRadius * 0.72, 24),
          new THREE.MeshBasicMaterial({ color: gadget.color, transparent: true, opacity: 0.48, side: THREE.DoubleSide })
        );
        baseRing.rotation.x = -Math.PI / 2;
        baseRing.position.y = 0.03;
        baseNode.add(baseRing);

        if (reg.mode === "sprite25d" && reg.spritePath) {
          const fallback = this._createProceduralGadget(gadget, themeSkin);
          animNode.add(fallback);
          const mountSprite = (tex) => {
            animNode.remove(fallback);
            const sz = gadget.triggerRadius * 1.85 * (reg.scale || 1);
            const plane = new THREE.Mesh(
              new THREE.PlaneGeometry(sz, sz),
              new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06 })
            );
            if (gadget.effect === "vortex_center") {
              plane.rotation.x = -Math.PI / 2;
              plane.position.y = 0.05;
              extras.vortexPlane = plane;
            } else {
              plane.position.y = sz * 0.42;
              plane.rotation.x = -0.52;
            }
            animNode.add(plane);
          };
          const tex = this._loadTexture(reg.spritePath, () => mountSprite(tex));
          if (tex.image && tex.image.width > 0) mountSprite(tex);
        } else {
          animNode.add(this._createProceduralGadget(gadget, themeSkin));
        }
      }

      root.userData = Object.assign({ baseNode, animNode, fxAnchor, gadget }, extras);
      return root;
    }

    _createProceduralGadget(gadget, themeSkin) {
      const THREE = this.THREE;
      let geo;
      if (gadget.effect === "multiply") geo = new THREE.TorusGeometry(0.65, 0.14, 12, 24, Math.PI);
      else if (gadget.effect === "vortex_center") geo = new THREE.CylinderGeometry(0.75, 0.55, 0.18, 24);
      else geo = new THREE.OctahedronGeometry(0.46, 0);
      const mat = new THREE.MeshToonMaterial({
        color: gadget.color,
        emissive: gadget.color,
        emissiveIntensity: themeSkin.emissiveBoost * 0.65,
        gradientMap: this._toonGrad,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = gadget.effect === "multiply" ? 0.18 : 0.34;
      this.addOutline(mesh, themeSkin.outlineHex, 1.07);
      return mesh;
    }

    createBallVisual(ball) {
      const THREE = this.THREE;
      const spec = Pinball.BALL_TYPES[ball.type] || Pinball.BALL_TYPES.soda;
      const group = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: ball.type === "starfish" || ball.type === "rainbow" ? 0.40 : 0.16,
        roughness: 0.11,
        metalness: ball.type === "gold" ? 0.78 : ball.type === "bomb" ? 0.55 : 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      });
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(ball.radius, 20, 16), mat);
      sphere.position.y = ball.radius;
      group.add(sphere);
      group.add(this.createContactShadow(ball.radius * 0.95));
      group.userData = { sphere, mat, lastType: ball.type, trailCd: 0 };
      return group;
    }

    _loadTexture(path, onLoad) {
      if (!this.texCache.has(path)) {
        const tex = this.texLoader.load(path, () => {
          applySRGB(this.THREE, tex);
          if (onLoad) onLoad(tex);
        });
        applySRGB(this.THREE, tex);
        this.texCache.set(path, tex);
      }
      return this.texCache.get(path);
    }
  }

  class PinballView3D {
    constructor({ container, THREE, bus, sim, onSlotClick = null, gltfLoader = null }) {
      this.container = container;
      this.THREE = THREE;
      this.bus = bus;
      this.sim = sim;
      this.onSlotClick = onSlotClick;

      this.factory = new VisualFactory(THREE, { gltfLoader });
      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();

      this.ballMeshes = new Map();
      this.holeMeshes = new Map();
      this.gadgetMeshes = new Map();
      this.goalieSlots = [];
      this.slotMarkers = [];
      this.selectedSlotId = null;
      this.popSprites = [];
      this.palmCrown = null;

      this._initScene();
      this._bindEvents();
      this.applyQuality(this.sim.board.quality || "high");
      this.applyVfxStyle(this.sim.board.vfxStyle || "classic");
      this.rebuildBoard(this.sim.board);
      this.applyAppearance(this.sim.board.themeSkin, this.sim.board.cabinetSkin || "default");
    }

    _initScene() {
      const THREE = this.THREE;
      const w = Math.max(100, this.container.clientWidth || 420);
      const h = Math.max(100, this.container.clientHeight || 560);

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
      this.camTargetPos = new THREE.Vector3(0, 15.2, 11.4);
      this.camera.position.copy(this.camTargetPos);
      this.camera.lookAt(0, 0, 0.35);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      this.renderer.setSize(w, h);
      if ("outputColorSpace" in this.renderer && THREE.SRGBColorSpace) {
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      } else if ("outputEncoding" in this.renderer && THREE.sRGBEncoding) {
        this.renderer.outputEncoding = THREE.sRGBEncoding;
      }
      if ("toneMapping" in this.renderer && THREE.ACESFilmicToneMapping !== undefined) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.04;
      }
      this.container.innerHTML = "";
      this.container.appendChild(this.renderer.domElement);

      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.56);
      this.scene.add(this.ambientLight);

      this.dirLight = new THREE.DirectionalLight(0xfffbeb, 0.64);
      this.dirLight.position.set(5, 16, 8);
      this.scene.add(this.dirLight);

      this.cabinetRoot = new THREE.Group();
      this.cabinetRoot.rotation.x = 0.22;
      this.scene.add(this.cabinetRoot);

      this.boardFloorGroup = new THREE.Group();
      this.sceneryGroup = new THREE.Group();
      this.dynamicGroup = new THREE.Group();
      this.slotOverlayGroup = new THREE.Group();
      this.slotOverlayGroup.visible = false;
      this.cabinetRoot.add(this.boardFloorGroup, this.sceneryGroup, this.dynamicGroup, this.slotOverlayGroup);

      this._buildCabinetStructure();
      this._buildTopScenery();
      this._buildGoalieSlots();
      this._buildSlotEditMarkers();

      // 整合全物件池 3D VFX 系統
      this.vfx = Pinball.PinballVFX3D
        ? new Pinball.PinballVFX3D(THREE, this.cabinetRoot, this.pipeCurve, this.sim.board.quality || "high")
        : null;

      this._contextLost = false;
      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onContextLost = (e) => {
        e.preventDefault();
        this._contextLost = true;
      };
      this._onContextRestored = () => {
        this._contextLost = false;
        this.rebuildBoard(this.sim.board);
        this.applyAppearance(
          (this.sim.state && this.sim.state.data.themeSkin) || "light",
          (this.sim.state && this.sim.state.data.cabinetSkin) || "default"
        );
        this.resize();
      };
      this.renderer.domElement.addEventListener("pointerdown", this._onPointerDown);
      this.renderer.domElement.addEventListener("webglcontextlost", this._onContextLost, false);
      this.renderer.domElement.addEventListener("webglcontextrestored", this._onContextRestored, false);
    }

    _buildCabinetStructure() {
      const THREE = this.THREE;
      const b = Pinball.BOARD_BOUNDS;

      // 1. 海灘水紋漸層底板 + 動態捲動焦散覆蓋層
      this.floorMat = new THREE.MeshStandardMaterial({
        map: this.factory.getFloorTexture("light"),
        roughness: 0.86,
        metalness: 0.0,
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(b.width, b.height), this.floorMat);
      floor.rotation.x = -Math.PI / 2;
      this.boardFloorGroup.add(floor);

      this.causticMat = new THREE.MeshBasicMaterial({
        map: this.factory._causticTex,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      });
      const causticLayer = new THREE.Mesh(new THREE.PlaneGeometry(b.width * 0.96, b.height * 0.72), this.causticMat);
      causticLayer.rotation.x = -Math.PI / 2;
      causticLayer.position.set(0, 0.01, -1.65);
      this.boardFloorGroup.add(causticLayer);

      // 2. 3D 立體邊框與斜角金邊
      this.frameMat = new THREE.MeshToonMaterial({ color: 0xf4e4c1, gradientMap: this.factory._toonGrad });
      this.trimMat = new THREE.MeshToonMaterial({ color: 0xd9a85c, gradientMap: this.factory._toonGrad });
      const wallH = 0.78;
      const thick = 0.48;
      const walls = [
        [b.left - thick / 2, 0, thick, b.height + thick * 2],
        [b.right + thick / 2, 0, thick, b.height + thick * 2],
        [0, b.top - thick / 2, b.width + thick * 2, thick],
        [0, b.bottom + thick / 2, b.width + thick * 2, thick],
      ];
      for (const [wx, wz, ww, wd] of walls) {
        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(ww, wallH, wd), this.frameMat);
        wMesh.position.set(wx, wallH / 2, wz);
        this.boardFloorGroup.add(wMesh);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.06, 0.12, wd + 0.06), this.trimMat);
        cap.position.set(wx, wallH + 0.04, wz);
        this.boardFloorGroup.add(cap);
      }

      const corners = [
        [b.left - 0.24, b.top - 0.24],
        [b.right + 0.24, b.top - 0.24],
        [b.left - 0.24, b.bottom + 0.24],
        [b.right + 0.24, b.bottom + 0.24],
      ];
      this.gemMat = new THREE.MeshToonMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, gradientMap: this.factory._toonGrad });
      const gemMat = this.gemMat;
      for (const [cx, cz] of corners) {
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gemMat);
        gem.position.set(cx, wallH + 0.24, cz);
        this.boardFloorGroup.add(gem);
      }

      // 3. 左上角透明彎曲蘇打管（同時供 VFX 氣泡粒子沿曲線流動）
      this.pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.9, 1.85, -6.9),
        new THREE.Vector3(-3.9, 1.50, -6.7),
        new THREE.Vector3(-3.2, 0.90, -6.3),
        new THREE.Vector3(b.spawnX, 0.42, b.spawnY),
      ]);
      this.pipeMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35,
        transparent: true, opacity: 0.62, roughness: 0.1, clearcoat: 1.0,
      });
      this.boardFloorGroup.add(new THREE.Mesh(new THREE.TubeGeometry(this.pipeCurve, 20, 0.36, 14, false), this.pipeMat));

      const nozzle = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 22), this.trimMat);
      nozzle.position.set(b.spawnX, 0.42, b.spawnY);
      nozzle.rotation.x = Math.PI / 4;
      this.boardFloorGroup.add(nozzle);

      // 4. Fever 彩虹彈簧床
      this.trampolineGroup = new THREE.Group();
      this.trampolineGroup.position.set(0, 0.3, b.trampolineY);
      const trampBar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, b.width - 1.1, 16),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      trampBar.rotation.z = Math.PI / 2;
      this.trampolineGroup.add(trampBar);
      this.trampolineBarMat = trampBar.material;
      this.trampolineGroup.visible = false;
      this.boardFloorGroup.add(this.trampolineGroup);
    }

    /** 頂部 3D 蘇打海灘立體造景（迷你卡通沙堡＋微風搖曳椰子樹＋珊瑚水晶，不佔盤面空間） */
    _buildTopScenery() {
      const THREE = this.THREE;
      const b = Pinball.BOARD_BOUNDS;
      const g = this.sceneryGroup;

      // 1. 右上角迷你 3D 沙堡
      this.castleMat = new THREE.MeshToonMaterial({ color: 0xfde68a, gradientMap: this.factory._toonGrad });
      this.castleRoofMat = new THREE.MeshToonMaterial({ color: 0xfb7185, gradientMap: this.factory._toonGrad });
      const castle = new THREE.Group();
      castle.position.set(3.45, 0.84, b.top - 0.12);
      const keep = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 0.62), this.castleMat);
      keep.position.y = 0.32;
      this.factory.addOutline(keep, 0x5c3d28, 1.06);
      castle.add(keep);

      for (const sx of [-0.46, 0.46]) {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.85, 10), this.castleMat);
        tower.position.set(sx, 0.42, 0);
        this.factory.addOutline(tower, 0x5c3d28, 1.08);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 10), this.castleRoofMat);
        roof.position.set(sx, 1.05, 0);
        this.factory.addOutline(roof, 0x5c3d28, 1.08);
        castle.add(tower, roof);
      }
      g.add(castle);

      // 2. 右上側搖曳 3D 椰子樹
      const palm = new THREE.Group();
      palm.position.set(4.55, 0.84, b.top + 0.45);
      const trunkMat = new THREE.MeshToonMaterial({ color: 0xb45309, gradientMap: this.factory._toonGrad });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.35, 8), trunkMat);
      trunk.position.set(-0.1, 0.65, 0);
      trunk.rotation.z = 0.22;
      this.factory.addOutline(trunk, 0x451a03, 1.09);
      palm.add(trunk);

      this.palmLeafMat = new THREE.MeshToonMaterial({ color: 0x10b981, gradientMap: this.factory._toonGrad });
      this.palmCrown = new THREE.Group();
      this.palmCrown.position.set(-0.26, 1.32, 0);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.82, 5), this.palmLeafMat);
        leaf.rotation.z = -Math.PI / 2.6;
        leaf.rotation.y = ang;
        leaf.position.set(Math.cos(ang) * 0.32, 0.04, Math.sin(ang) * 0.32);
        this.palmCrown.add(leaf);
      }
      palm.add(this.palmCrown);
      g.add(palm);

      // 3. 左上角發光水晶／珊瑚簇
      this.coralMat = new THREE.MeshToonMaterial({
        color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, gradientMap: this.factory._toonGrad,
      });
      const coralGroup = new THREE.Group();
      coralGroup.position.set(-1.35, 0.84, b.top - 0.14);
      const shards = [
        [0, 0.38, 0, 0.16, 0.76, 0.12],
        [-0.24, 0.25, 0.08, 0.12, 0.50, -0.25],
        [0.24, 0.28, -0.05, 0.13, 0.56, 0.28],
      ];
      for (const [cx, cy, cz, cr, ch, rotZ] of shards) {
        const sh = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 6), this.coralMat);
        sh.position.set(cx, cy, cz);
        sh.rotation.z = rotZ;
        this.factory.addOutline(sh, 0x0f172a, 1.08);
        coralGroup.add(sh);
      }
      g.add(coralGroup);
    }

    /** 預建 3 組待機寵物守門員 3D 立牌槽位 */
    _buildGoalieSlots() {
      const THREE = this.THREE;
      const y = Pinball.BOARD_BOUNDS.goalieY;
      this.goalieSlots = [];
      for (let i = 0; i < 3; i++) {
        const group = new THREE.Group();
        group.position.set(0, 0, y);
        const paddleMat = new THREE.MeshToonMaterial({
          color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.32, gradientMap: this.factory._toonGrad,
        });
        const paddle = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.58, 0.22, 18), paddleMat);
        paddle.position.y = 0.11;
        group.add(paddle, this.factory.createContactShadow(0.62));

        const petMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05 });
        const petPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.26), petMat);
        petPlane.position.set(0, 0.78, 0);
        petPlane.rotation.x = -0.45;
        group.add(petPlane);

        group.visible = false;
        this.boardFloorGroup.add(group);
        this.goalieSlots.push({ group, paddleMat, petMat, lastPetId: null });
      }
    }

    _buildSlotEditMarkers() {
      const THREE = this.THREE;
      this.slotMarkers = [];
      for (const slot of Pinball.ALL_SLOTS) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.52, 0.80, 28),
          new THREE.MeshBasicMaterial({
            color: slot.required ? 0xfbbf24 : 0x38bdf8,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.88,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(slot.x, 0.28, slot.y);
        ring.userData = { slotId: slot.slotId, required: slot.required };
        this.slotOverlayGroup.add(ring);
        this.slotMarkers.push(ring);
      }
    }

    setSelectedSlot(slotId) {
      this.selectedSlotId = slotId;
      for (const m of this.slotMarkers) {
        const isSel = m.userData.slotId === slotId;
        m.material.color.setHex(isSel ? 0xfde047 : m.userData.required ? 0xf59e0b : 0x38bdf8);
        m.scale.setScalar(isSel ? 1.25 : 1.0);
      }
    }

    applyQuality(quality) {
      const q = (Pinball.QUALITY_PRESETS && Pinball.QUALITY_PRESETS[quality]) ? quality : "high";
      const preset = Pinball.QUALITY_PRESETS ? Pinball.QUALITY_PRESETS[q] : { dprCap: 2, scenery: true };
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, preset.dprCap));
      this.sceneryGroup.visible = Boolean(preset.scenery);
      if (this.vfx) this.vfx.setQuality(q);
      this.resize();
    }

    /** 載入本地 .glb 檔案並即時熱替換指定零件的外觀 */
    loadLocalGlbForItem(itemId, file) {
      if (!file || !Pinball.ITEM_CATALOG[itemId]) {
        return Promise.reject(new Error("無效的檔案或零件"));
      }
      if (!this.factory.gltfLoader) {
        return Promise.reject(new Error("GLTFLoader 尚未載入（需連網載入 Three.js GLTFLoader）"));
      }
      const prevBlob = Pinball.VISUAL_REGISTRY[itemId] && Pinball.VISUAL_REGISTRY[itemId].glbPath;
      const blobUrl = URL.createObjectURL(file);
      return this.factory.loadGLBModel(blobUrl, 1.4, 1.2).then(() => {
        if (prevBlob && typeof prevBlob === "string" && prevBlob.startsWith("blob:")) {
          URL.revokeObjectURL(prevBlob);
        }
        Pinball.VISUAL_REGISTRY[itemId] = Object.assign({}, Pinball.VISUAL_REGISTRY[itemId] || {}, {
          mode: "glb",
          glbPath: blobUrl,
          scale: 1.0,
        });
        this.rebuildBoard(this.sim.board);
        this.bus.emit(Pinball.EVENTS.GLB_LOADED, { itemId, fileName: file.name });
        return { ok: true, itemId, fileName: file.name };
      }).catch((err) => {
        URL.revokeObjectURL(blobUrl);
        throw err;
      });
    }

    _bindEvents() {
      this.bus.on(Pinball.EVENTS.BOARD_REBUILT, ({ runtimeBoard }) => this.rebuildBoard(runtimeBoard));
      this.bus.on(Pinball.EVENTS.THEME_CHANGED, ({ themeId }) => {
        this.applyAppearance(themeId, (this.sim.state && this.sim.state.data.cabinetSkin) || "default");
      });
      this.bus.on(Pinball.EVENTS.SKIN_CHANGED, ({ skinId }) => {
        this.applyAppearance((this.sim.state && this.sim.state.data.themeSkin) || "light", skinId);
      });
      this.bus.on(Pinball.EVENTS.VFX_STYLE_CHANGED, ({ styleId }) => this.applyVfxStyle(styleId));
      this.bus.on(Pinball.EVENTS.HIGH_TIDE_CHANGED, ({ active }) => {
        if (active) {
          if (this.vfx) {
            this.vfx.spawnShockwave(0, 0, 0xfde047, 3.2);
            this.vfx.spawnSparks(0, -1.5, 0xfde047, 18, 1.35);
          }
          this._spawnFloatingScore(0, -2.8, "🌊 滿潮增壓! 洞口×1.25", "#fde047", 1.35);
        }
      });
      this.bus.on(Pinball.EVENTS.QUALITY_CHANGED, ({ quality }) => this.applyQuality(quality));
      this.bus.on(Pinball.EVENTS.MODE_CHANGED, ({ mode }) => {
        const isEdit = mode === "edit";
        this.slotOverlayGroup.visible = isEdit;
        this.container.style.pointerEvents = isEdit ? "auto" : "none";
        this.camTargetPos.set(0, isEdit ? 19.6 : 15.2, isEdit ? 2.2 : 11.4);
      });
      this.bus.on(Pinball.EVENTS.HOLE_SCORED, ({ hole, gainedScore, isGold }) => {
        if (this.vfx) {
          this.vfx.spawnBeam(hole.x, hole.y, hole.color, isGold ? 1.35 : 1.0);
          this.vfx.spawnShockwave(hole.x, hole.y, hole.color, isGold ? 1.35 : 1.0);
          this.vfx.spawnSparks(hole.x, hole.y, hole.color, isGold ? 14 : null, isGold ? 1.25 : 1.0);
        }
        this._spawnFloatingScore(hole.x, hole.y, `+${formatShort(gainedScore)}`, "#" + hole.color.toString(16).padStart(6, "0"), isGold ? 1.15 : 1.0);
        const hv = this.holeMeshes.get(hole.slotId);
        if (hv) this.factory.updateHoleLabel(hv, hole);
      });
      this.bus.on(Pinball.EVENTS.CAPACITOR_BURST, ({ hole, burstScore }) => {
        if (this.vfx) {
          this.vfx.spawnBeam(hole.x, hole.y, 0x22d3ee, 2.2);
          this.vfx.spawnShockwave(hole.x, hole.y, 0xfde047, 2.5);
          this.vfx.spawnSparks(hole.x, hole.y, 0x22d3ee, 22, 1.45);
        }
        this._spawnFloatingScore(hole.x, hole.y - 0.3, `⚡ 電容爆發 +${formatShort(burstScore)}!`, "#22d3ee", 1.45);
      });
      this.bus.on(Pinball.EVENTS.PORTAL_TELEPORTED, ({ fromHole, toHole }) => {
        if (this.vfx) {
          this.vfx.spawnShockwave(fromHole.x, fromHole.y, 0xc084fc, 1.3);
          this.vfx.spawnShockwave(toHole.x, toHole.y, 0x38bdf8, 1.5);
          this.vfx.spawnSparks(toHole.x, toHole.y, 0xc084fc, 10, 1.1);
        }
      });
      this.bus.on(Pinball.EVENTS.CANNON_FIRED, ({ hole }) => {
        if (this.vfx) {
          this.vfx.spawnShockwave(hole.x, hole.y, 0xf97316, 1.45);
          this.vfx.spawnSparks(hole.x, hole.y, 0xfde047, 10, 1.2);
        }
        this._spawnFloatingScore(hole.x, hole.y, "🎯 砲射!", "#fb923c", 1.1);
        const hv = this.holeMeshes.get(hole.slotId);
        if (hv && hv.userData.animNode) hv.userData.animNode.scale.set(1.28, 0.78, 1.28);
      });
      this.bus.on(Pinball.EVENTS.SYNERGY_TRIGGERED, ({ fromSlotId, toSlotId, label }) => {
        if (this.vfx) this.vfx.pulseSynergyArc(fromSlotId, toSlotId);
        const target = Pinball.SLOT_BY_ID[toSlotId];
        if (target && label) {
          this._spawnFloatingScore(target.x, target.y - 0.35, label, "#fde047", 1.05);
        }
      });
      this.bus.on(Pinball.EVENTS.GOALIE_SAVED, ({ goalie, passiveLabel }) => {
        if (goalie && passiveLabel) {
          this._spawnFloatingScore(goalie.x, goalie.y - 0.4, passiveLabel, "#f472b6", 0.95);
          if (this.vfx) this.vfx.spawnShockwave(goalie.x, goalie.y, PET_AURA_HEX[goalie.petId] || 0xf472b6, 0.85);
        }
      });
      this.bus.on(Pinball.EVENTS.BINGO_COMPLETED, ({ jackpot }) => {
        if (this.vfx) {
          this.vfx.spawnBeam(0, -1.8, 0xfde047, 1.9);
          this.vfx.spawnShockwave(0, -1.8, 0xfde047, 2.6);
          this.vfx.spawnSparks(0, -1.8, 0xfde047, 26, 1.5);
        }
        this._spawnFloatingScore(0, -1.8, `🎉 BINGO +${formatShort(jackpot)}!`, "#fde047", 1.5);
        for (const hv of this.holeMeshes.values()) {
          if (hv.userData && hv.userData.hole) this.factory.updateHoleLabel(hv, hv.userData.hole);
        }
      });
      this.bus.on(Pinball.EVENTS.GADGET_TRIGGERED, ({ gadget }) => {
        const m = this.gadgetMeshes.get(gadget.slotId);
        if (m && m.userData.animNode) m.userData.animNode.scale.set(1.22, 0.84, 1.22);
        if (this.vfx) this.vfx.spawnShockwave(gadget.x, gadget.y, gadget.color, 0.9);
      });
    }

    _getSharedTextures() {
      const s = new Set();
      if (this.factory) {
        if (this.factory._toonGrad) s.add(this.factory._toonGrad);
        if (this.factory._holeInnerTex) s.add(this.factory._holeInnerTex);
        if (this.factory._shadowTex) s.add(this.factory._shadowTex);
        if (this.factory._causticTex) s.add(this.factory._causticTex);
        if (this.factory.texCache) {
          for (const tex of this.factory.texCache.values()) s.add(tex);
        }
        if (this.factory._floorCache) {
          for (const tex of Object.values(this.factory._floorCache)) s.add(tex);
        }
      }
      return s;
    }

    _disposeSubtree(root) {
      if (!root) return;
      const sharedTex = this._getSharedTextures();
      const disposedMats = new Set();
      const disposedGeos = new Set();
      const disposeMat = (m) => {
        if (!m || disposedMats.has(m)) return;
        disposedMats.add(m);
        if (m.map && !sharedTex.has(m.map) && typeof m.map.dispose === "function") {
          m.map.dispose();
        }
        if (typeof m.dispose === "function") m.dispose();
      };
      if (typeof root.traverse === "function") {
        root.traverse((obj) => {
          if (obj.userData && obj.userData.isGlbClone) return;
          if (obj.geometry && !disposedGeos.has(obj.geometry) && typeof obj.geometry.dispose === "function") {
            disposedGeos.add(obj.geometry);
            obj.geometry.dispose();
          }
          if (Array.isArray(obj.material)) obj.material.forEach(disposeMat);
          else if (obj.material) disposeMat(obj.material);
        });
      }
    }

    rebuildBoard(runtimeBoard) {
      const THREE = this.THREE;
      while (this.dynamicGroup.children.length > 0) {
        const ch = this.dynamicGroup.children[0];
        this.dynamicGroup.remove(ch);
        this._disposeSubtree(ch);
      }
      this.holeMeshes.clear();
      this.gadgetMeshes.clear();

      const skin = Pinball.THEME_SKINS[runtimeBoard.themeSkin] || Pinball.THEME_SKINS.light;

      // 重建 3D 空間協同能量連線
      if (this.vfx && runtimeBoard.synergies) {
        this.vfx.rebuildSynergyArcs(runtimeBoard.synergies.links || []);
      }

      // 釘陣（黃銅珍珠釘 vs 粉色果凍超彈釘）
      const pegMat = new THREE.MeshToonMaterial({ color: skin.pegHex, gradientMap: this.factory._toonGrad });
      const pegCapMat = new THREE.MeshToonMaterial({ color: skin.trimHex, gradientMap: this.factory._toonGrad });
      const jellyMat = new THREE.MeshToonMaterial({ color: skin.jellyHex, emissive: skin.jellyHex, emissiveIntensity: 0.35, gradientMap: this.factory._toonGrad });

      for (const peg of runtimeBoard.pegs) {
        const g = new THREE.Group();
        g.position.set(peg.x, 0, peg.y);
        const isJelly = peg.type === "jelly";
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(peg.r * 0.85, peg.r * 1.1, isJelly ? 0.42 : 0.36, 12),
          isJelly ? jellyMat : pegCapMat
        );
        body.position.y = isJelly ? 0.21 : 0.18;
        this.factory.addOutline(body, skin.outlineHex, 1.12);
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(peg.r * (isJelly ? 1.05 : 0.92), 12, 10), isJelly ? jellyMat : pegMat);
        pearl.position.y = isJelly ? 0.44 : 0.38;
        g.add(body, pearl);
        this.dynamicGroup.add(g);
      }

      for (const hole of runtimeBoard.holes) {
        const hv = this.factory.createHoleVisual(hole, skin);
        hv.position.set(hole.x, 0, hole.y);
        this.dynamicGroup.add(hv);
        this.holeMeshes.set(hole.slotId, hv);
      }

      for (const gd of runtimeBoard.gadgets) {
        const gv = this.factory.createGadgetVisual(gd, skin);
        gv.position.set(gd.x, 0, gd.y);
        this.dynamicGroup.add(gv);
        this.gadgetMeshes.set(gd.slotId, gv);
      }
    }

    applyVfxStyle(styleId) {
      if (this.vfx) this.vfx.setVfxStyle(styleId || "classic");
    }

    applyTheme(themeId) {
      const cab = (this.sim && this.sim.state && this.sim.state.data.cabinetSkin) || "default";
      this.applyAppearance(themeId, cab);
    }

    applyAppearance(themeId, cabinetSkinId = "default") {
      const skin = Pinball.THEME_SKINS[themeId] || Pinball.THEME_SKINS.light;
      const cabDef = (Pinball.CABINET_SKINS && Pinball.CABINET_SKINS[cabinetSkinId]) || null;
      const ov = (cabDef && cabDef.override) || null;
      const isDark = themeId === "dark";

      this.ambientLight.intensity = skin.ambientIntensity;
      this.dirLight.intensity = skin.dirIntensity;
      this.frameMat.color.setHex(ov ? ov.frameHex : skin.frameHex);
      this.trimMat.color.setHex(ov ? ov.trimHex : skin.trimHex);
      this.pipeMat.color.setHex(ov ? ov.pipeHex : skin.pipeHex);
      if (this.gemMat) {
        const gHex = ov ? ov.gemHex : 0x38bdf8;
        this.gemMat.color.setHex(gHex);
        this.gemMat.emissive.setHex(gHex);
      }
      this.floorMat.map = this.factory.getFloorTexture(themeId);
      this.floorMat.needsUpdate = true;
      this._baseCausticOpacity = isDark ? 0.22 : 0.36;
      this.causticMat.opacity = this._baseCausticOpacity;

      if (this.castleMat) this.castleMat.color.setHex(ov ? ov.castleHex : (isDark ? 0x334155 : 0xfde68a));
      if (this.castleRoofMat) this.castleRoofMat.color.setHex(ov ? ov.roofHex : (isDark ? 0x818cf8 : 0xfb7185));
      if (this.palmLeafMat) this.palmLeafMat.color.setHex(ov ? ov.palmHex : (isDark ? 0x06b6d4 : 0x10b981));
      if (this.coralMat) this.coralMat.color.setHex(ov ? ov.coralHex : (isDark ? 0x22d3ee : 0xf472b6));
    }

    _spawnFloatingScore(x, y, text, borderHex = "#fde047", scale = 1.0) {
      const THREE = this.THREE;
      const tex = this.factory.makePillTexture(text, "rgba(15,23,42,0.88)", borderHex);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(2.2 * scale, 0.66 * scale, 1);
      sp.position.set(x, 1.1, y);
      sp.renderOrder = 30;
      this.cabinetRoot.add(sp);
      this.popSprites.push({ sprite: sp, life: 0.85, maxLife: 0.85 });
    }

    _handlePointerDown(e) {
      if (this.sim.mode !== "edit" || !this.onSlotClick) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.slotMarkers, false);
      if (hits.length > 0) {
        const sid = hits[0].object.userData.slotId;
        this.setSelectedSlot(sid);
        this.onSlotClick(sid);
      }
    }

    resize() {
      const w = Math.max(80, this.container.clientWidth || 400);
      const h = Math.max(80, this.container.clientHeight || 520);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    render(dt) {
      const snap = this.sim.getSnapshot();
      const unitVec = new this.THREE.Vector3(1, 1, 1);

      // 相機平滑過渡
      this.camera.position.lerp(this.camTargetPos, Math.min(1, dt * 7));
      this.camera.lookAt(0, 0, this.sim.mode === "edit" ? 0 : 0.35);

      // 動態水波焦散 UV 捲動（滿潮增壓時水面泛金光並加速波動）+ 椰子樹微風擺動
      if (this.factory._causticTex) {
        const tideSpeed = snap.highTideActive ? 0.16 : 0.06;
        this.factory._causticTex.offset.y = (this.factory._causticTex.offset.y - dt * tideSpeed) % 1;
        this.factory._causticTex.offset.x = Math.sin(snap.time * (snap.highTideActive ? 1.4 : 0.45)) * 0.08;
      }
      if (this.causticMat) {
        if (snap.highTideActive) {
          this.causticMat.color.setHex(0xfde047);
          this.causticMat.opacity = 0.56 + Math.sin(snap.time * 8) * 0.12;
        } else {
          this.causticMat.color.setHex(0xffffff);
          this.causticMat.opacity = this._baseCausticOpacity || 0.34;
        }
      }
      if (this.palmCrown && this.sceneryGroup.visible) {
        this.palmCrown.rotation.z = Math.sin(snap.time * 1.9) * 0.12;
        this.palmCrown.rotation.y = Math.cos(snap.time * 1.2) * 0.14;
      }

      // 同步三隻待機寵物守門員
      const showGoalies = !snap.disableKeepers && !snap.trampolineActive;
      const goalies = snap.goalies || [];
      for (let i = 0; i < this.goalieSlots.length; i++) {
        const slot = this.goalieSlots[i];
        const gData = goalies[i];
        if (!showGoalies || !gData) {
          slot.group.visible = false;
          continue;
        }
        slot.group.visible = true;
        slot.group.position.x = gData.x;
        const hop = gData.hopTimer > 0 ? Math.sin((gData.hopTimer / 0.28) * Math.PI) * 0.45 : Math.abs(Math.sin(snap.time * 5.2 + i * 1.4)) * 0.12;
        slot.group.position.y = hop;

        if (slot.lastPetId !== gData.petId) {
          slot.lastPetId = gData.petId;
          slot.petMat.map = this.factory._loadTexture(`assets/sliced/characters/${gData.petId}/01_idle.png`);
          slot.petMat.needsUpdate = true;
          const aura = PET_AURA_HEX[gData.petId] || 0xf472b6;
          slot.paddleMat.color.setHex(aura);
          slot.paddleMat.emissive.setHex(aura);
        }
      }

      // Fever 彩虹彈簧床
      this.trampolineGroup.visible = snap.trampolineActive;
      if (snap.trampolineActive) {
        this.trampolineBarMat.color.setHSL((snap.time * 0.7) % 1, 0.92, 0.65);
      }

      // 編輯模式槽位脈衝
      if (this.slotOverlayGroup.visible) {
        const pulse = 1 + Math.sin(snap.time * 6) * 0.08;
        for (const m of this.slotMarkers) {
          const base = m.userData.slotId === this.selectedSlotId ? 1.25 : 1.0;
          m.scale.setScalar(base * pulse);
        }
      }

      // 同步彈珠 + 高倍率彗星拖尾
      const aliveIds = new Set();
      for (const ball of snap.balls) {
        aliveIds.add(ball.id);
        let mesh = this.ballMeshes.get(ball.id);
        if (!mesh) {
          mesh = this.factory.createBallVisual(ball);
          this.cabinetRoot.add(mesh);
          this.ballMeshes.set(ball.id, mesh);
        }
        if (mesh.userData.lastType !== ball.type && mesh.userData.mat) {
          const spec = Pinball.BALL_TYPES[ball.type] || Pinball.BALL_TYPES.gold;
          mesh.userData.mat.color.setHex(spec.color);
          mesh.userData.mat.emissive.setHex(spec.color);
          mesh.userData.lastType = ball.type;
        }
        mesh.visible = !ball.heldByCannon;
        mesh.position.x = ball.x;
        mesh.position.z = ball.y;

        if (ball.capturing) {
          const t = Math.min(1, ball.capturing.elapsed / ball.capturing.duration);
          mesh.scale.setScalar(Math.max(0.05, 1 - t * 0.88));
          mesh.position.y = -t * 0.58;
        } else {
          mesh.scale.setScalar(1);
          mesh.position.y = 0;
          if (mesh.userData.sphere) {
            mesh.userData.sphere.rotation.x += ball.vy * dt * 2.2;
            mesh.userData.sphere.rotation.z -= ball.vx * dt * 2.2;
          }
          // 高倍率球（≥3× 金光拖尾、≥8× 彩虹拖尾）或穿釘無阻（青光殘影）
          if (this.vfx && !ball.heldByCannon && (ball.scoreMult >= 3 || ball.ghostUntil > snap.time)) {
            mesh.userData.trailCd -= dt;
            if (mesh.userData.trailCd <= 0) {
              mesh.userData.trailCd = 0.032;
              let trailCol = 0xfbbf24;
              if (ball.ghostUntil > snap.time) {
                trailCol = 0x22d3ee;
              } else if (ball.scoreMult >= 8) {
                const cObj = new this.THREE.Color().setHSL(((snap.time * 1.4 + ball.id * 0.15) % 1), 0.95, 0.62);
                trailCol = cObj.getHex();
              }
              this.vfx.spawnTrailDot(ball.x, ball.radius, ball.y, trailCol, ball.scoreMult >= 8 ? 1.25 : 0.95);
            }
          }
        }
      }
      for (const [id, mesh] of this.ballMeshes.entries()) {
        if (!aliveIds.has(id)) {
          this.cabinetRoot.remove(mesh);
          this.ballMeshes.delete(id);
        }
      }

      // 機關 animNode 動態動畫
      for (const gv of this.gadgetMeshes.values()) {
        const ud = gv.userData;
        if (ud.animNode) ud.animNode.scale.lerp(unitVec, Math.min(1, dt * 12));
        if (ud.rotorHub && ud.gadget) ud.rotorHub.rotation.y = ud.gadget.rotorAngle;
        if (ud.vortexPlane) ud.vortexPlane.rotation.z -= dt * 2.6;
      }

      // 分數洞與接力洞 animNode 狀態機動畫
      for (const hv of this.holeMeshes.values()) {
        const ud = hv.userData;
        const h = ud && ud.hole;
        if (!h) continue;
        if (ud.animNode) ud.animNode.scale.lerp(unitVec, Math.min(1, dt * 10));
        if (h.labelDirty) this.factory.updateHoleLabel(hv, h);
        if (ud.ringMat) {
          ud.ringMat.emissiveIntensity = h.bingoLit || h.state === "ARMED" || h.state === "TRIGGERED" || h.preheatMult > 1
            ? 1.18
            : (h.lockedTurns > 0 ? 0.05 : 0.42);
        }
        if (ud.chargeCyl) {
          const targetSy = Math.max(0.06, h.chargeRatio * 1.45);
          ud.chargeCyl.scale.y += (targetSy - ud.chargeCyl.scale.y) * Math.min(1, dt * 10);
          ud.chargeCyl.position.y = 0.04 + ud.chargeCyl.scale.y * 0.30;
          ud.chargeMat.color.setHex(h.chargeRatio >= 0.75 ? 0xfde047 : 0x22d3ee);
          ud.chargeMat.opacity = h.chargeRatio > 0 ? (0.55 + Math.sin(snap.time * 10) * 0.18) : 0.12;
        }
        if (ud.turret) {
          ud.turret.rotation.y = Math.PI / 2 - h.aimAngle;
          if (ud.laser) {
            ud.laser.visible = h.state === "ARMED";
            if (ud.laser.visible) ud.laser.material.opacity = 0.55 + Math.sin(snap.time * 28) * 0.3;
          }
        }
        if (ud.portalRing) ud.portalRing.rotation.z += dt * 3.8;
        if (ud.shellCrest && h.effect === "jackpot") {
          const targetTilt = h.state === "ARMED" ? -0.32 : -0.95;
          ud.shellCrest.rotation.x += (targetTilt - ud.shellCrest.rotation.x) * Math.min(1, dt * 8);
        }
      }

      // 更新物件池 3D 特效
      if (this.vfx) this.vfx.update(dt, snap.time);

      // 3D 浮動分數彈字衰減
      for (let i = this.popSprites.length - 1; i >= 0; i--) {
        const pObj = this.popSprites[i];
        pObj.life -= dt;
        if (pObj.life <= 0) {
          if (pObj.sprite.material) {
            if (pObj.sprite.material.map) pObj.sprite.material.map.dispose();
            pObj.sprite.material.dispose();
          }
          this.cabinetRoot.remove(pObj.sprite);
          this.popSprites.splice(i, 1);
        } else {
          const r = pObj.life / pObj.maxLife;
          pObj.sprite.position.y += dt * 1.9;
          pObj.sprite.material.opacity = Math.min(1, r * 1.6);
        }
      }

      if (!this._contextLost) {
        this.renderer.render(this.scene, this.camera);
      }
    }

    dispose() {
      this.renderer.domElement.removeEventListener("pointerdown", this._onPointerDown);
      if (this._onContextLost) this.renderer.domElement.removeEventListener("webglcontextlost", this._onContextLost);
      if (this._onContextRestored) this.renderer.domElement.removeEventListener("webglcontextrestored", this._onContextRestored);
      while (this.dynamicGroup.children.length > 0) {
        const ch = this.dynamicGroup.children[0];
        this.dynamicGroup.remove(ch);
        this._disposeSubtree(ch);
      }
      if (this.vfx && typeof this.vfx.dispose === "function") this.vfx.dispose();
      this.renderer.dispose();
    }
  }

  Pinball.VisualFactory = VisualFactory;
  Pinball.PinballView3D = PinballView3D;
})(window);
