// src/pinball/pinball_view3d.js
// 層級 4：Three.js 3D 渲染視圖（去色塊化：動態海灘水紋底盤、2.5D 手繪立牌、Toon+卡通描邊、3D 凹洞光柱與浮動分數）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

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
      this.gltfLoader = gltfLoader;
      this.texLoader = new THREE.TextureLoader();
      this.texCache = new Map();
      this._shadowTex = this._createBlobShadowTex();
      this._holeInnerTex = this._createHoleInnerTex();
      this._toonGrad = this._createToonGradTex();
      this._floorCache = {};
    }

    _createBlobShadowTex() {
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, "rgba(15, 23, 42, 0.50)");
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
      // RGBAFormat 確保所有 iOS Safari / WebGL1 & WebGL2 GPU 完全相容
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

    /** 繪製高質感海灘／星夜水紋焦散底盤貼圖 */
    getFloorTexture(themeId) {
      if (this._floorCache[themeId]) return this._floorCache[themeId];
      const isDark = themeId === "dark";
      const c = document.createElement("canvas");
      c.width = 512; c.height = 736;
      const ctx = c.getContext("2d");

      // 海水到沙灘漸層
      const g = ctx.createLinearGradient(0, 0, 0, 736);
      if (isDark) {
        g.addColorStop(0, "#0b1a36");
        g.addColorStop(0.35, "#0e3b5c");
        g.addColorStop(0.70, "#155e75");
        g.addColorStop(0.84, "#3b4c63");
        g.addColorStop(1, "#475569");
      } else {
        g.addColorStop(0, "#22d3ee");
        g.addColorStop(0.35, "#67e8f9");
        g.addColorStop(0.68, "#a5f3fc");
        g.addColorStop(0.80, "#fef3c7");
        g.addColorStop(1, "#fde68a");
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 736);

      // 水波焦散光紋
      ctx.save();
      ctx.strokeStyle = isDark ? "rgba(56, 189, 248, 0.22)" : "rgba(255, 255, 255, 0.34)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 16; i++) {
        const cx = (i * 97 + 40) % 512;
        const cy = (i * 67 + 30) % 520;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 34 + (i % 3) * 16, 14 + (i % 2) * 8, (i % 5) * 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
      // 柔和海浪白沫分隔線
      ctx.beginPath();
      ctx.moveTo(0, 575);
      for (let x = 0; x <= 512; x += 32) {
        ctx.lineTo(x, 575 + Math.sin(x * 0.035) * 12);
      }
      ctx.lineWidth = 10;
      ctx.strokeStyle = isDark ? "rgba(125, 211, 252, 0.25)" : "rgba(255, 255, 255, 0.68)";
      ctx.stroke();

      // 星夜點點星光或白晝蘇打小氣泡
      for (let i = 0; i < 42; i++) {
        const px = (i * 131 + 17) % 500 + 6;
        const py = (i * 89 + 29) % 700 + 18;
        ctx.fillStyle = isDark ? "rgba(186, 230, 253, 0.45)" : "rgba(255, 255, 255, 0.45)";
        ctx.beginPath();
        ctx.arc(px, py, (i % 3) + 1.5, 0, Math.PI * 2);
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

    /** 繪製洞口即時浮動分數膠囊貼圖 */
    makePillTexture(text, bgColor = "#0f172a", borderColor = "#fde047") {
      const c = document.createElement("canvas");
      c.width = 192; c.height = 64;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 192, 64);

      ctx.fillStyle = bgColor;
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 5;
      const r = 24;
      ctx.beginPath();
      ctx.moveTo(10 + r, 8);
      ctx.lineTo(182 - r, 8);
      ctx.quadraticCurveTo(182, 8, 182, 8 + r);
      ctx.lineTo(182, 56 - r);
      ctx.quadraticCurveTo(182, 56, 182 - r, 56);
      ctx.lineTo(10 + r, 56);
      ctx.quadraticCurveTo(10, 56, 10, 56 - r);
      ctx.lineTo(10, 8 + r);
      ctx.quadraticCurveTo(10, 8, 10 + r, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = '900 28px "PingFang TC", "Microsoft JhengHei", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, 96, 33);

      const tex = new this.THREE.CanvasTexture(c);
      applySRGB(this.THREE, tex);
      return tex;
    }

    createHoleVisual(hole, themeSkin) {
      const THREE = this.THREE;
      const group = new THREE.Group();

      // 1. 深邃凹洞漸層內底
      const inner = new THREE.Mesh(
        new THREE.CircleGeometry(hole.radius * 0.94, 28),
        new THREE.MeshBasicMaterial({ map: this._holeInnerTex })
      );
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.025;
      group.add(inner);

      // 2. 立體外環框（Toon + 描邊）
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
      group.add(ring);

      // 3. 特殊洞口裝飾立牌（例如貝殼分裂洞／珍珠大獎洞後方立起 2.5D 珍珠貝殼）
      const reg = Pinball.VISUAL_REGISTRY[hole.itemId];
      if (reg && reg.mode === "sprite25d" && reg.spritePath) {
        const tex = this._loadTexture(reg.spritePath);
        const sz = hole.radius * 2.15 * (reg.scale || 1);
        const crest = new THREE.Mesh(
          new THREE.PlaneGeometry(sz, sz),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05 })
        );
        crest.position.set(0, sz * 0.36, reg.crestOffsetZ || -0.45);
        crest.rotation.x = -0.52;
        group.add(crest);
      }

      // 4. 洞口上方即時分數標籤 Sprite
      const labelMat = new THREE.SpriteMaterial({ transparent: true, depthTest: false });
      const labelSprite = new THREE.Sprite(labelMat);
      labelSprite.scale.set(1.55, 0.52, 1);
      labelSprite.position.set(0, 0.58, hole.radius * 0.72);
      labelSprite.renderOrder = 20;
      group.add(labelSprite);

      group.userData = { ring, ringMat, labelSprite, hole };
      this.updateHoleLabel(group, hole);
      return group;
    }

    updateHoleLabel(group, hole) {
      const sprite = group.userData && group.userData.labelSprite;
      if (!sprite) return;
      const curVal = Math.round((hole.baseScore + hole.runBonusScore) * hole.runMult);
      const prefix = hole.shortTag ? `${hole.shortTag} ` : "";
      const txt = `${prefix}${formatShort(curVal)}`;
      const bg = hole.lockedTurns > 0 ? "rgba(59,130,246,0.9)" : hole.bingoLit ? "rgba(234,179,8,0.95)" : "rgba(15,23,42,0.82)";
      const border = hole.bingoLit ? "#ffffff" : "#" + hole.color.toString(16).padStart(6, "0");
      if (sprite.material.map) sprite.material.map.dispose();
      sprite.material.map = this.makePillTexture(txt, bg, border);
      sprite.material.needsUpdate = true;
      hole.labelDirty = false;
    }

    createGadgetVisual(gadget, themeSkin) {
      const THREE = this.THREE;
      const reg = Pinball.VISUAL_REGISTRY[gadget.itemId] || { mode: "procedural", scale: 1.0 };
      const group = new THREE.Group();
      group.add(this.createContactShadow(gadget.triggerRadius * 0.85));

      // 底座發光環
      const baseRing = new THREE.Mesh(
        new THREE.RingGeometry(gadget.triggerRadius * 0.52, gadget.triggerRadius * 0.68, 24),
        new THREE.MeshBasicMaterial({ color: gadget.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
      );
      baseRing.rotation.x = -Math.PI / 2;
      baseRing.position.y = 0.03;
      group.add(baseRing);

      if (reg.mode === "sprite25d" && reg.spritePath) {
        const fallback = this._createProceduralGadget(gadget, themeSkin);
        group.add(fallback);
        const tex = this._loadTexture(reg.spritePath, () => {
          group.remove(fallback);
          const sz = gadget.triggerRadius * 1.95 * (reg.scale || 1);
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(sz, sz),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06 })
          );
          plane.position.y = sz * 0.42;
          plane.rotation.x = -0.52;
          group.add(plane);
        });
        // 若圖片已在快取並載入完成
        if (tex.image && tex.image.width > 0) {
          group.remove(fallback);
          const sz = gadget.triggerRadius * 1.95 * (reg.scale || 1);
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(sz, sz),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06 })
          );
          plane.position.y = sz * 0.42;
          plane.rotation.x = -0.52;
          group.add(plane);
        }
        return group;
      }

      if (reg.mode === "glb" && reg.glbPath && this.gltfLoader) {
        const placeholder = this._createProceduralGadget(gadget, themeSkin);
        group.add(placeholder);
        this.gltfLoader.load(reg.glbPath, (gltf) => {
          group.remove(placeholder);
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const target = gadget.triggerRadius * 1.8 * (reg.scale || 1);
          model.scale.setScalar(target / maxDim);
          group.add(model);
        });
        return group;
      }

      group.add(this._createProceduralGadget(gadget, themeSkin));
      return group;
    }

    _createProceduralGadget(gadget, themeSkin) {
      const THREE = this.THREE;
      let geo;
      if (gadget.effect === "multiply") geo = new THREE.TorusGeometry(0.65, 0.14, 12, 24, Math.PI);
      else if (gadget.effect === "vortex_center") geo = new THREE.CylinderGeometry(0.75, 0.55, 0.22, 24);
      else if (gadget.effect === "coin_spin") geo = new THREE.CylinderGeometry(0.58, 0.58, 0.22, 16);
      else geo = new THREE.OctahedronGeometry(0.48, 0);
      const mat = new THREE.MeshToonMaterial({
        color: gadget.color,
        emissive: gadget.color,
        emissiveIntensity: themeSkin.emissiveBoost * 0.65,
        gradientMap: this._toonGrad,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = gadget.effect === "multiply" ? 0.18 : 0.36;
      this.addOutline(mesh, themeSkin.outlineHex, 1.07);
      return mesh;
    }

    createBallVisual(ball) {
      const THREE = this.THREE;
      const spec = Pinball.BALL_TYPES[ball.type] || Pinball.BALL_TYPES.soda;
      const group = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(ball.radius, 20, 16),
        new THREE.MeshPhysicalMaterial({
          color: spec.color,
          emissive: spec.color,
          emissiveIntensity: ball.type === "starfish" || ball.type === "rainbow" ? 0.35 : 0.12,
          roughness: 0.12,
          metalness: ball.type === "gold" ? 0.78 : ball.type === "bomb" ? 0.55 : 0.12,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
        })
      );
      sphere.position.y = ball.radius;
      group.add(sphere);
      group.add(this.createContactShadow(ball.radius * 0.95));
      group.userData = { sphere };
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
      this.slotMarkers = [];
      this.selectedSlotId = null;
      this.beams = [];
      this.popSprites = [];

      this._initScene();
      this._bindEvents();
      this.rebuildBoard(this.sim.board);
      this.applyTheme(this.sim.board.themeSkin);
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
      this.container.innerHTML = "";
      this.container.appendChild(this.renderer.domElement);

      this.ambientLight = new THREE.AmbientLight(0xffffff, 0.95);
      this.scene.add(this.ambientLight);

      this.dirLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
      this.dirLight.position.set(5, 16, 8);
      this.scene.add(this.dirLight);

      this.cabinetRoot = new THREE.Group();
      this.cabinetRoot.rotation.x = 0.22;
      this.scene.add(this.cabinetRoot);

      this.boardFloorGroup = new THREE.Group();
      this.dynamicGroup = new THREE.Group();
      this.slotOverlayGroup = new THREE.Group();
      this.slotOverlayGroup.visible = false;
      this.cabinetRoot.add(this.boardFloorGroup, this.dynamicGroup, this.slotOverlayGroup);

      this._buildCabinetStructure();
      this._buildSlotEditMarkers();

      this._contextLost = false;
      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onContextLost = (e) => {
        e.preventDefault();
        this._contextLost = true;
      };
      this._onContextRestored = () => {
        this._contextLost = false;
        this.rebuildBoard(this.sim.board);
        this.applyTheme(this.sim.board.themeSkin);
        this.resize();
      };
      this.renderer.domElement.addEventListener("pointerdown", this._onPointerDown);
      this.renderer.domElement.addEventListener("webglcontextlost", this._onContextLost, false);
      this.renderer.domElement.addEventListener("webglcontextrestored", this._onContextRestored, false);
    }

    _buildCabinetStructure() {
      const THREE = this.THREE;
      const b = Pinball.BOARD_BOUNDS;

      // 1. 海灘水紋焦散底板
      this.floorMat = new THREE.MeshStandardMaterial({
        map: this.factory.getFloorTexture("light"),
        roughness: 0.55,
        metalness: 0.05,
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(b.width, b.height), this.floorMat);
      floor.rotation.x = -Math.PI / 2;
      this.boardFloorGroup.add(floor);

      // 2. 機台厚實 3D 立體邊框（帶斜角飾條）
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

      // 四角立體寶石／貝殼角柱
      const corners = [
        [b.left - 0.24, b.top - 0.24],
        [b.right + 0.24, b.top - 0.24],
        [b.left - 0.24, b.bottom + 0.24],
        [b.right + 0.24, b.bottom + 0.24],
      ];
      const gemMat = new THREE.MeshToonMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.45, gradientMap: this.factory._toonGrad });
      for (const [cx, cz] of corners) {
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), gemMat);
        gem.position.set(cx, wallH + 0.24, cz);
        this.boardFloorGroup.add(gem);
      }

      // 3. 左上角彎曲透明蘇打進球管（與左側 2D 管線銜接）
      const pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.9, 1.8, -6.9),
        new THREE.Vector3(-3.9, 1.5, -6.7),
        new THREE.Vector3(-3.2, 0.9, -6.3),
        new THREE.Vector3(b.spawnX, 0.42, b.spawnY),
      ]);
      this.pipeMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.62,
        roughness: 0.1,
        clearcoat: 1.0,
      });
      const pipeMesh = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 20, 0.36, 14, false), this.pipeMat);
      this.boardFloorGroup.add(pipeMesh);

      const nozzle = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.09, 10, 22), this.trimMat);
      nozzle.position.set(b.spawnX, 0.42, b.spawnY);
      nozzle.rotation.x = Math.PI / 4;
      this.boardFloorGroup.add(nozzle);

      // 4. 底部寵物自動守門員（發光擋板＋2.5D 待機夥伴立牌）
      this.goalieGroup = new THREE.Group();
      this.goalieGroup.position.set(0, 0, b.goalieY);
      const paddle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.62, 0.24, 20),
        new THREE.MeshToonMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.3, gradientMap: this.factory._toonGrad })
      );
      paddle.position.y = 0.12;
      this.goalieGroup.add(paddle);
      this.goalieGroup.add(this.factory.createContactShadow(0.65));

      this.goaliePetMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.05 });
      const petPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), this.goaliePetMat);
      petPlane.position.set(0, 0.82, 0);
      petPlane.rotation.x = -0.45;
      this.goalieGroup.add(petPlane);
      this.boardFloorGroup.add(this.goalieGroup);

      // 5. Fever 彩虹彈簧床橫桿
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

    _bindEvents() {
      this.bus.on(Pinball.EVENTS.BOARD_REBUILT, ({ runtimeBoard }) => this.rebuildBoard(runtimeBoard));
      this.bus.on(Pinball.EVENTS.THEME_CHANGED, ({ themeId }) => this.applyTheme(themeId));
      this.bus.on(Pinball.EVENTS.MODE_CHANGED, ({ mode }) => {
        const isEdit = mode === "edit";
        this.slotOverlayGroup.visible = isEdit;
        this.container.style.pointerEvents = isEdit ? "auto" : "none";
        this.camTargetPos.set(0, isEdit ? 19.6 : 15.2, isEdit ? 2.2 : 11.4);
      });
      this.bus.on(Pinball.EVENTS.HOLE_SCORED, ({ hole, gainedScore }) => {
        this._spawnScoreBeam(hole.x, hole.y, hole.color);
        this._spawnFloatingScore(hole.x, hole.y, `+${formatShort(gainedScore)}`, "#" + hole.color.toString(16).padStart(6, "0"));
        const hv = this.holeMeshes.get(hole.slotId);
        if (hv) this.factory.updateHoleLabel(hv, hole);
      });
      this.bus.on(Pinball.EVENTS.BINGO_COMPLETED, ({ jackpot }) => {
        this._spawnScoreBeam(0, -1.8, 0xfde047, 1.7);
        this._spawnFloatingScore(0, -1.8, `🎉 BINGO +${formatShort(jackpot)}!`, "#fde047", 1.5);
        for (const [sid, hv] of this.holeMeshes.entries()) {
          if (hv.userData && hv.userData.hole) this.factory.updateHoleLabel(hv, hv.userData.hole);
        }
      });
      this.bus.on(Pinball.EVENTS.GADGET_TRIGGERED, ({ gadget }) => {
        const m = this.gadgetMeshes.get(gadget.slotId);
        if (m) m.scale.set(1.25, 0.82, 1.25);
      });
    }

    _getSharedTextures() {
      const s = new Set();
      if (this.factory) {
        if (this.factory._toonGrad) s.add(this.factory._toonGrad);
        if (this.factory._holeInnerTex) s.add(this.factory._holeInnerTex);
        if (this.factory._shadowTex) s.add(this.factory._shadowTex);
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

      // 更新待機守門寵物立牌貼圖
      const petId = runtimeBoard.standbyPetId || "shiba";
      this.goaliePetMat.map = this.factory._loadTexture(`assets/sliced/characters/${petId}/01_idle.png`);
      this.goaliePetMat.needsUpdate = true;

      // 釘陣（黃銅珍珠釘＋卡通描邊）
      const pegMat = new THREE.MeshToonMaterial({ color: skin.pegHex, gradientMap: this.factory._toonGrad });
      const pegCapMat = new THREE.MeshToonMaterial({ color: skin.trimHex, gradientMap: this.factory._toonGrad });
      for (const peg of runtimeBoard.pegs) {
        const g = new THREE.Group();
        g.position.set(peg.x, 0, peg.y);
        const body = new THREE.Mesh(new THREE.CylinderGeometry(peg.r * 0.85, peg.r * 1.05, 0.36, 12), pegCapMat);
        body.position.y = 0.18;
        this.factory.addOutline(body, skin.outlineHex, 1.12);
        const pearl = new THREE.Mesh(new THREE.SphereGeometry(peg.r * 0.92, 12, 10), pegMat);
        pearl.position.y = 0.38;
        g.add(body, pearl);
        this.dynamicGroup.add(g);
      }

      // 分數洞
      for (const hole of runtimeBoard.holes) {
        const hv = this.factory.createHoleVisual(hole, skin);
        hv.position.set(hole.x, 0, hole.y);
        this.dynamicGroup.add(hv);
        this.holeMeshes.set(hole.slotId, hv);
      }

      // 導流與倍率機關
      for (const gd of runtimeBoard.gadgets) {
        const gv = this.factory.createGadgetVisual(gd, skin);
        gv.position.set(gd.x, 0, gd.y);
        this.dynamicGroup.add(gv);
        this.gadgetMeshes.set(gd.slotId, gv);
      }
    }

    applyTheme(themeId) {
      const skin = Pinball.THEME_SKINS[themeId] || Pinball.THEME_SKINS.light;
      this.ambientLight.intensity = skin.ambientIntensity;
      this.dirLight.intensity = skin.dirIntensity;
      this.frameMat.color.setHex(skin.frameHex);
      this.trimMat.color.setHex(skin.trimHex);
      this.pipeMat.color.setHex(skin.pipeHex);
      this.floorMat.map = this.factory.getFloorTexture(themeId);
      this.floorMat.needsUpdate = true;
    }

    _spawnScoreBeam(x, y, colorHex, scale = 1.0) {
      const THREE = this.THREE;
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18 * scale, 0.52 * scale, 3.8, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      beam.position.set(x, 1.9, y);
      this.cabinetRoot.add(beam);
      this.beams.push({ mesh: beam, life: 0.38, maxLife: 0.38 });
    }

    _spawnFloatingScore(x, y, text, borderHex = "#fde047", scale = 1.0) {
      const THREE = this.THREE;
      const tex = this.factory.makePillTexture(text, "rgba(15,23,42,0.88)", borderHex);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(2.1 * scale, 0.7 * scale, 1);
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

      // 相機平滑過渡（遊玩 60° ↔ 編輯正俯視）
      this.camera.position.lerp(this.camTargetPos, Math.min(1, dt * 7));
      this.camera.lookAt(0, 0, this.sim.mode === "edit" ? 0 : 0.35);

      // 守門員同步與輕微跳動
      const showGoalie = !snap.disableKeepers && snap.board.rules.goalieChance > 0 && !snap.trampolineActive;
      this.goalieGroup.visible = showGoalie;
      if (showGoalie) {
        this.goalieGroup.position.x = snap.goalie.x;
        this.goalieGroup.position.y = Math.abs(Math.sin(snap.time * 5.5)) * 0.14;
      }

      // Fever 彩虹彈簧床動畫
      this.trampolineGroup.visible = snap.trampolineActive;
      if (snap.trampolineActive) {
        this.trampolineBarMat.color.setHSL((snap.time * 0.7) % 1, 0.92, 0.65);
      }

      // 編輯模式槽位脈衝動畫
      if (this.slotOverlayGroup.visible) {
        const pulse = 1 + Math.sin(snap.time * 6) * 0.08;
        for (const m of this.slotMarkers) {
          const base = m.userData.slotId === this.selectedSlotId ? 1.25 : 1.0;
          m.scale.setScalar(base * pulse);
        }
      }

      // 同步彈珠（含 3D 滾動旋轉與漏斗螺旋下沉縮小）
      const aliveIds = new Set();
      for (const ball of snap.balls) {
        aliveIds.add(ball.id);
        let mesh = this.ballMeshes.get(ball.id);
        if (!mesh) {
          mesh = this.factory.createBallVisual(ball);
          this.cabinetRoot.add(mesh);
          this.ballMeshes.set(ball.id, mesh);
        }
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
        }
      }
      for (const [id, mesh] of this.ballMeshes.entries()) {
        if (!aliveIds.has(id)) {
          this.cabinetRoot.remove(mesh);
          this.ballMeshes.delete(id);
        }
      }

      // 機關彈性回彈
      for (const m of this.gadgetMeshes.values()) {
        m.scale.lerp(new this.THREE.Vector3(1, 1, 1), Math.min(1, dt * 12));
      }

      // 洞口標籤 dirty 更新與賓果亮燈脈衝
      for (const hv of this.holeMeshes.values()) {
        const h = hv.userData && hv.userData.hole;
        if (!h) continue;
        if (h.labelDirty) this.factory.updateHoleLabel(hv, h);
        if (hv.userData.ringMat) {
          hv.userData.ringMat.emissiveIntensity = h.bingoLit ? 1.15 : (h.lockedTurns > 0 ? 0.05 : 0.42);
        }
      }

      // 落洞垂直光柱衰減
      for (let i = this.beams.length - 1; i >= 0; i--) {
        const bObj = this.beams[i];
        bObj.life -= dt;
        if (bObj.life <= 0) {
          this.cabinetRoot.remove(bObj.mesh);
          if (bObj.mesh.geometry) bObj.mesh.geometry.dispose();
          if (bObj.mesh.material) bObj.mesh.material.dispose();
          this.beams.splice(i, 1);
        } else {
          const r = bObj.life / bObj.maxLife;
          bObj.mesh.material.opacity = r * 0.82;
          bObj.mesh.scale.set(1 + (1 - r) * 0.65, 1, 1 + (1 - r) * 0.65);
        }
      }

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
      this.renderer.dispose();
    }
  }

  Pinball.VisualFactory = VisualFactory;
  Pinball.PinballView3D = PinballView3D;
})(window);
