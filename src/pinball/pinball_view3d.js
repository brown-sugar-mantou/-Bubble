// src/pinball/pinball_view3d.js
// 層級 4：Three.js 3D 歐式手繪繪本 × 海岸微縮桌遊沙盤渲染引擎（v5）
// 特色：舊橡木古銅木框＋手繪暖水彩沙灘海灣底盤＋全 11 種微縮建築／機關 2.5D 立牌＋貝殼／珊瑚釘陣＋手繪水彩彈珠＋羊皮紙分數牌（完整保留 GLB 熱替換）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});
  const Pinball = (BubbleGame.Pinball = BubbleGame.Pinball || {});

  const PLAY_CAM = Object.freeze({ y: 15.6, z: 18.6 });
  const EDIT_CAM = Object.freeze({ y: 29.5, z: 3.2 });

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
      this.glbCache = new Map();
      this._shadowTex = this._createBlobShadowTex();
      this._toonGrad = this._createToonGradTex();
      this._causticTex = this._createCausticOverlayTex();
      this._woodTex = this._createWoodTex();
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
      g.addColorStop(0, "rgba(56, 38, 24, 0.46)");
      g.addColorStop(0.65, "rgba(56, 38, 24, 0.18)");
      g.addColorStop(1, "rgba(56, 38, 24, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new this.THREE.CanvasTexture(c);
    }

    _createToonGradTex() {
      const data = new Uint8Array([
        135, 135, 135, 255,
        188, 188, 188, 255,
        232, 232, 232, 255,
        255, 255, 255, 255,
      ]);
      const tex = new this.THREE.DataTexture(data, 4, 1, this.THREE.RGBAFormat);
      tex.minFilter = this.THREE.NearestFilter;
      tex.magFilter = this.THREE.NearestFilter;
      tex.needsUpdate = true;
      return tex;
    }

    /** 程序化繪本舊橡木紋貼圖（疊加在機台木框上消除塑膠色塊感） */
    _createWoodTex() {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 256;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#e8dcc8";
      ctx.fillRect(0, 0, 256, 256);
      // 溫潤木紋筆觸
      for (let i = 0; i < 36; i++) {
        const y = (i * 7.2) % 256;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(92, 61, 40, 0.22)" : "rgba(130, 96, 65, 0.14)";
        ctx.lineWidth = 1.5 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(85, y + Math.sin(i) * 5, 170, y - Math.cos(i) * 5, 256, y);
        ctx.stroke();
      }
      // 細微紙張顆粒
      for (let i = 0; i < 240; i++) {
        const px = (i * 73 + 11) % 256;
        const py = (i * 41 + 29) % 256;
        ctx.fillStyle = i % 2 === 0 ? "rgba(74, 53, 37, 0.08)" : "rgba(255, 248, 232, 0.12)";
        ctx.fillRect(px, py, 2, 2);
      }
      const tex = new this.THREE.CanvasTexture(c);
      tex.wrapS = this.THREE.RepeatWrapping;
      tex.wrapT = this.THREE.RepeatWrapping;
      tex.repeat.set(2, 2);
      applySRGB(this.THREE, tex);
      return tex;
    }

    /** 柔和手繪海浪墨線與白沫水波焦散覆蓋層 */
    _createCausticOverlayTex() {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 256;
      const ctx = c.getContext("2d");
      ctx.clearRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(255, 250, 236, 0.34)";
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      const waves = [
        [24, 42, 42], [136, 36, 52], [72, 110, 48],
        [184, 132, 44], [34, 188, 50], [148, 210, 46],
      ];
      for (const [x, y, len] of waves) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + len * 0.5, y - 9, x + len, y);
        ctx.stroke();
      }
      const tex = new this.THREE.CanvasTexture(c);
      tex.wrapS = this.THREE.RepeatWrapping;
      tex.wrapT = this.THREE.RepeatWrapping;
      tex.repeat.set(2.0, 2.4);
      return tex;
    }

    /** 手繪水彩沙灘海灣／古董月夜航海圖底盤貼圖 */
    getFloorTexture(themeId) {
      // 微縮沙灘地板貼圖（日夜共用同一張，夜間用材質色調暗）；沒設定時退回程式繪製的水彩地板
      if (Pinball.FLOOR_TEXTURE_PATH) {
        const tex = this._loadTexture(Pinball.FLOOR_TEXTURE_PATH);
        tex.anisotropy = 8;
        return tex;
      }
      if (this._floorCache[themeId]) return this._floorCache[themeId];
      const isDark = themeId === "dark";
      const c = document.createElement("canvas");
      c.width = 512; c.height = 736;
      const ctx = c.getContext("2d");

      // 1. 基底水彩漸層（上層海玻璃海灣 → 中段淺灘波浪 → 下層暖米沙坡）
      const g = ctx.createLinearGradient(0, 0, 0, 736);
      if (isDark) {
        g.addColorStop(0, "#1c334a");
        g.addColorStop(0.32, "#244963");
        g.addColorStop(0.64, "#316075");
        g.addColorStop(0.75, "#5c676b");
        g.addColorStop(0.84, "#857a67");
        g.addColorStop(1, "#6f6351");
      } else {
        g.addColorStop(0, "#75b3b8");
        g.addColorStop(0.30, "#8fc5c4");
        g.addColorStop(0.60, "#b8dbd2");
        g.addColorStop(0.72, "#e8dec0");
        g.addColorStop(0.84, "#ecdba9");
        g.addColorStop(1, "#dfc693");
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 736);

      // 2. 柔和水彩暈染雲塊（營造手工水彩紙感）
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const rx = (i * 97 + 40) % 480 + 16;
        const ry = (i * 67 + 30) % 500 + 20;
        const rad = 52 + (i % 4) * 26;
        const rg = ctx.createRadialGradient(rx, ry, 8, rx, ry, rad);
        const col = isDark
          ? (i % 2 === 0 ? "rgba(110, 178, 190, 0.11)" : "rgba(18, 30, 50, 0.14)")
          : (i % 2 === 0 ? "rgba(255, 250, 232, 0.16)" : "rgba(86, 152, 158, 0.12)");
        rg.addColorStop(0, col);
        rg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(rx, ry, rad, 0, Math.PI * 2); ctx.fill();
      }

      // 3. 古董航海圖暗紋（星夜模式下特別顯眼，白晝為極淡羅盤水紋）
      ctx.strokeStyle = isDark ? "rgba(218, 188, 126, 0.16)" : "rgba(74, 53, 37, 0.08)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(256, 260, 148, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(256, 260, 134, 0, Math.PI * 2); ctx.stroke();
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(256 + Math.cos(ang) * 34, 260 + Math.sin(ang) * 34);
        ctx.lineTo(256 + Math.cos(ang) * 185, 260 + Math.sin(ang) * 185);
        ctx.stroke();
      }

      // 4. 雙層手繪白沫海岸線（附深棕細墨線）
      for (const [baseY, amp, lw, alpha] of [[522, 11, 13, 0.65], [542, 8, 6, 0.42]]) {
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= 512; x += 24) {
          ctx.lineTo(x, baseY + Math.sin(x * 0.032 + baseY) * amp);
        }
        ctx.lineWidth = lw;
        ctx.strokeStyle = isDark ? `rgba(186, 222, 228, ${alpha * 0.55})` : `rgba(255, 251, 240, ${alpha})`;
        ctx.stroke();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = isDark ? "rgba(24, 38, 58, 0.45)" : "rgba(92, 68, 48, 0.25)";
        ctx.stroke();
      }

      // 5. 沙灘上的手繪小石子與小貝殼點綴
      for (let i = 0; i < 34; i++) {
        const px = (i * 113 + 21) % 484 + 14;
        const py = 562 + ((i * 53 + 17) % 154);
        const r = 2.4 + (i % 3) * 1.4;
        ctx.fillStyle = isDark
          ? (i % 3 === 0 ? "rgba(186, 168, 136, 0.45)" : "rgba(98, 90, 78, 0.5)")
          : (i % 3 === 0 ? "rgba(232, 168, 138, 0.65)" : "rgba(168, 140, 104, 0.55)");
        ctx.strokeStyle = "rgba(74, 53, 37, 0.42)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(px, py, r * 1.25, r * 0.85, (i % 5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // 6. 羊皮紙邊緣微暗角＋細墨框線
      const vig = ctx.createRadialGradient(256, 368, 180, 256, 368, 440);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, isDark ? "rgba(12, 16, 30, 0.34)" : "rgba(92, 64, 38, 0.18)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, 512, 736);

      ctx.strokeStyle = isDark ? "rgba(204, 174, 114, 0.28)" : "rgba(74, 53, 37, 0.28)";
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 492, 716);
      ctx.restore();

      const tex = new this.THREE.CanvasTexture(c);
      applySRGB(this.THREE, tex);
      this._floorCache[themeId] = tex;
      return tex;
    }

    addOutline(mesh, outlineHex = 0x4a3525, scale = 1.07) {
      const mat = new this.THREE.MeshBasicMaterial({ color: outlineHex, side: this.THREE.BackSide });
      const outline = new this.THREE.Mesh(mesh.geometry, mat);
      outline.scale.setScalar(scale);
      mesh.add(outline);
      return outline;
    }

    createContactShadow(radius = 0.65) {
      const geo = new this.THREE.PlaneGeometry(radius * 2.35, radius * 2.35);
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

    /**
     * 往下凹的洞：遮罩圓盤把洞口寫進模板緩衝，坑壁與坑底只在洞口範圍內畫出，
     * 所以不用在地板上真的挖洞；掉落中的彈珠也用同一個模板值，被洞口邊緣自然遮住。
     */
    createPit(radius, depth = 0.9) {
      const THREE = this.THREE;
      this._stencilSeq = ((this._stencilSeq || 0) % 250) + 1;
      const ref = this._stencilSeq;
      const group = new THREE.Group();
      const mask = new THREE.Mesh(
        new THREE.CircleGeometry(radius, 48),
        new THREE.MeshBasicMaterial({
          colorWrite: false, depthWrite: false,
          stencilWrite: true, stencilRef: ref,
          stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
        })
      );
      mask.rotation.x = -Math.PI / 2;
      mask.position.y = 0.03;
      mask.renderOrder = 2;
      group.add(mask);

      const inPit = { stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc, depthTest: false, depthWrite: false };
      const wall = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius * 0.92, depth, 48, 1, true),
        new THREE.MeshBasicMaterial(Object.assign({ map: this._pitWallTex || (this._pitWallTex = this._createPitWallTex()), side: THREE.BackSide }, inPit))
      );
      wall.position.y = -depth / 2 + 0.03;
      wall.renderOrder = 3;
      group.add(wall);
      const bottom = new THREE.Mesh(
        new THREE.CircleGeometry(radius * 0.92, 48),
        new THREE.MeshBasicMaterial(Object.assign({ color: 0x120b07 }, inPit))
      );
      bottom.rotation.x = -Math.PI / 2;
      bottom.position.y = -depth + 0.03;
      bottom.renderOrder = 2.5;
      group.add(bottom);
      return { group, ref, radius, depth };
    }

    /** 長方形凹槽（回收槽）：固定用模板值 255，不會跟洞口的 1~250 撞號 */
    createTroughPit(width, length, depth = 0.7) {
      const THREE = this.THREE;
      const ref = 255;
      const group = new THREE.Group();
      const mask = new THREE.Mesh(
        new THREE.PlaneGeometry(width, length),
        new THREE.MeshBasicMaterial({
          colorWrite: false, depthWrite: false,
          stencilWrite: true, stencilRef: ref,
          stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
        })
      );
      mask.rotation.x = -Math.PI / 2;
      mask.position.y = 0.03;
      mask.renderOrder = 2;
      group.add(mask);
      const inner = new THREE.Mesh(
        new THREE.BoxGeometry(width, depth, length),
        new THREE.MeshBasicMaterial({
          map: this._pitWallTex || (this._pitWallTex = this._createPitWallTex()),
          side: THREE.BackSide,
          stencilWrite: true, stencilRef: ref, stencilFunc: THREE.EqualStencilFunc,
          depthTest: false, depthWrite: false,
        })
      );
      inner.position.y = -depth / 2 + 0.03;
      inner.renderOrder = 3;
      group.add(inner);
      return { group, ref, depth };
    }

    _createPitWallTex() {
      const c = document.createElement("canvas");
      c.width = 4; c.height = 128;
      const ctx = c.getContext("2d");
      const g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, "#b98d5c");
      g.addColorStop(0.35, "#6e4a2e");
      g.addColorStop(1, "#1c120c");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 4, 128);
      return new this.THREE.CanvasTexture(c);
    }

    /** 帶透明貼圖的立牌投出跟圖形一樣的影子（而不是一整塊方形） */
    castAlphaShadow(mesh) {
      const m = mesh.material;
      mesh.castShadow = true;
      mesh.customDepthMaterial = new this.THREE.MeshDepthMaterial({
        depthPacking: this.THREE.RGBADepthPacking,
        map: m.map,
        alphaTest: 0.4,
      });
    }

    /** 底洞建築上方的分數小牌：細邊圓角底＋置中文字 */
    makeTagTexture(text, bgColor, borderColor, textColor) {
      const c = document.createElement("canvas");
      c.width = 256; c.height = 80;
      const ctx = c.getContext("2d");
      ctx.font = 'bold 44px "Noto Sans TC", "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const w = Math.min(244, ctx.measureText(text).width + 34);
      const x = 128 - w / 2, y = 12, h = 56, r = 28;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.fillStyle = bgColor;
      ctx.globalAlpha = 0.95;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 4;
      ctx.strokeStyle = borderColor;
      ctx.stroke();
      ctx.fillStyle = textColor;
      ctx.fillText(text, 128, 42, 230);
      return new this.THREE.CanvasTexture(c);
    }

    /** 洞緣弧形分數貼圖：半圈底帶＋沿弧排列的字 */
    makeArcLabelTexture(text, geo, bgColor, borderColor, textColor) {
      const S = 512;
      const c = document.createElement("canvas");
      c.width = S; c.height = S;
      const ctx = c.getContext("2d");
      const scale = S / (2 * geo.outerR);
      const midR = ((geo.innerR + geo.outerR) / 2) * scale;
      const band = (geo.outerR - geo.innerR) * scale;
      const center = geo.front ? Math.PI / 2 : -Math.PI / 2;
      ctx.translate(S / 2, S / 2);

      const fontPx = Math.round(band * 0.72);
      ctx.font = `bold ${fontPx}px "Noto Sans TC", "PingFang TC", sans-serif`;
      const chars = Array.from(text);
      const widths = chars.map((ch) => ctx.measureText(ch).width * 0.92);
      const total = widths.reduce((a, w) => a + w, 0) / midR;
      const half = Math.min(geo.maxHalf || Math.PI * 0.46, total / 2 + band * 0.55 / midR);

      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, midR, center - half, center + half);
      ctx.lineWidth = band + 6;
      ctx.strokeStyle = borderColor;
      ctx.stroke();
      ctx.lineWidth = band;
      ctx.strokeStyle = bgColor;
      ctx.stroke();

      ctx.fillStyle = textColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // 後半圈順時針排字；前半圈逆時針排並把字轉正，兩邊從鏡頭看都是由左到右
      const dir = geo.front ? -1 : 1;
      let a = center - dir * total / 2;
      chars.forEach((ch, i) => {
        const step = widths[i] / midR;
        a += dir * step / 2;
        ctx.save();
        ctx.rotate(a);
        ctx.translate(midR, 0);
        ctx.rotate(geo.front ? -Math.PI / 2 : Math.PI / 2);
        ctx.fillText(ch, 0, 2);
        ctx.restore();
        a += dir * step / 2;
      });
      const tex = new this.THREE.CanvasTexture(c);
      tex.anisotropy = 4;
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

    /** 建立 2.5D 微縮立牌洞口（底層海濱小屋／沙堡燈塔 ＋ 中段沙灘機關地標） */
    createHoleVisual(hole, themeSkin) {
      const THREE = this.THREE;
      const { root, baseNode, animNode, fxAnchor } = this.createRigRoot();

      // 1. 地面接觸陰影＋真的往下凹的坑（模板緩衝只在洞口範圍內畫坑壁、坑底與落下的彈珠）
      baseNode.add(this.createContactShadow(hole.radius * 1.18));
      const pit = this.createPit(hole.radius * 0.95);
      baseNode.add(pit.group);

      // 洞緣：古銅細邊＋往洞內的斜面＋依洞種類上色的發光環（洞的種類靠顏色辨識）
      const R = pit.radius;
      const bronze = new THREE.Mesh(
        new THREE.TorusGeometry(R + 0.02, 0.045, 10, 48),
        new THREE.MeshStandardMaterial({ color: 0x8a6a3c, roughness: 0.45, metalness: 0.5 })
      );
      bronze.rotation.x = Math.PI / 2;
      bronze.position.y = 0.04;
      bronze.castShadow = true;
      bronze.renderOrder = 4;
      baseNode.add(bronze);
      const bevel = new THREE.Mesh(
        new THREE.CylinderGeometry(R + 0.14, R, 0.06, 48, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xc9a46a, roughness: 0.6, side: THREE.DoubleSide })
      );
      bevel.position.y = 0.02;
      bevel.receiveShadow = true;
      bevel.renderOrder = 4;
      baseNode.add(bevel);
      const ringMat = new THREE.MeshStandardMaterial({
        color: hole.color,
        emissive: hole.color,
        emissiveIntensity: 0.22,
        roughness: 0.4,
      });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.1, 0.06, 10, 48), ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.06;
      ring.castShadow = true;
      ring.renderOrder = 4;
      baseNode.add(ring);

      const extras = {};
      const reg = Pinball.VISUAL_REGISTRY[hole.itemId];

      // 2. 視覺主體：優先支援 GLB 熱替換，預設載入歐式繪本 2.5D 微縮立牌
      if (reg && reg.mode === "glb" && reg.glbPath && this.gltfLoader) {
        this.loadGLBModel(reg.glbPath, hole.radius * 2.1 * (reg.scale || 1), hole.maxHeight || 1.1)
          .then((model) => {
            model.position.z += reg.crestOffsetZ || 0;
            animNode.add(model);
          })
          .catch(() => {});
      } else if (reg && reg.mode === "sprite25d" && reg.spritePath && hole.group !== "midHoles") {
        // 中段懸賞洞只留洞口；底洞的建築退到洞的後方當招牌，不遮住洞口
        // 左右基礎海濱小屋自動交錯藍瓦／綠瓦變體，呈現完整海岸村落感
        const useAlt = Boolean(reg.altSpritePath && hole.x > 0.2);
        const tex = this._loadTexture(useAlt ? reg.altSpritePath : reg.spritePath);
        const sz = hole.radius * 2.15 * (reg.scale || 1.15);
        const standeeMat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.08,
          side: THREE.DoubleSide,
        });
        const standee = new THREE.Mesh(new THREE.PlaneGeometry(sz, sz), standeeMat);
        standee.position.set(0, sz * 0.42, (reg.crestOffsetZ != null ? reg.crestOffsetZ : -0.38) - R * 0.75);
        standee.rotation.x = reg.tiltX != null ? reg.tiltX : -0.48;
        standee.renderOrder = 8;
        this.castAlphaShadow(standee);
        animNode.add(standee);
        extras.standee = standee;
      }

      // 3. 特殊狀態機輔助 3D 指示器（疊加在微縮立牌周圍，不遮擋主畫風）
      if (hole.effect === "capacitor") {
        const chargeMat = new THREE.MeshBasicMaterial({
          color: 0x7ec4bc, transparent: true, opacity: 0.62,
          side: THREE.DoubleSide, depthWrite: false,
        });
        const chargeCyl = new THREE.Mesh(
          new THREE.CylinderGeometry(hole.radius * 0.86, hole.radius * 0.86, 0.56, 24, 1, true),
          chargeMat
        );
        chargeCyl.position.y = 0.06;
        chargeCyl.scale.y = 0.05;
        animNode.add(chargeCyl);
        extras.chargeCyl = chargeCyl;
        extras.chargeMat = chargeMat;
      } else if (hole.effect === "cannon") {
        const turret = new THREE.Group();
        turret.position.y = 0.20;
        const laser = new THREE.Mesh(
          new THREE.PlaneGeometry(0.11, 4.6),
          new THREE.MeshBasicMaterial({ color: 0xebd18a, transparent: true, opacity: 0.80, side: THREE.DoubleSide, depthWrite: false })
        );
        laser.rotation.x = -Math.PI / 2;
        laser.position.set(0, 0.12, 2.5);
        laser.visible = false;
        turret.add(laser);
        animNode.add(turret);
        extras.turret = turret;
        extras.laser = laser;
      } else if (hole.effect === "portal") {
        const pRing = new THREE.Mesh(
          new THREE.RingGeometry(hole.radius * 0.34, hole.radius * 0.66, 8),
          new THREE.MeshBasicMaterial({ color: 0x8cc7cc, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
        );
        pRing.rotation.x = -Math.PI / 2;
        pRing.position.y = 0.09;
        animNode.add(pRing);
        extras.portalRing = pRing;
      }

      // 4. 分數：中段洞沿洞口後半圈排成窄弧形平貼台面（弧長有上限，不擠到隔壁洞）；
      //    底洞改成掛在後方建築屋頂上方的小牌
      let labelSprite;
      if (hole.group === "bottomHoles") {
        labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
        labelSprite.scale.set(1.15, 0.36, 1);
        labelSprite.renderOrder = 22;
        const st = extras.standee;
        const top = st ? st.position.y + st.geometry.parameters.height * 0.5 : 1.4;
        labelSprite.position.set(0, top + 0.12, st ? st.position.z : -R - 0.5);
        labelSprite.userData = { tag: true };
        animNode.add(labelSprite);
      } else {
        const labelR = R + 0.46;
        labelSprite = new THREE.Mesh(
          new THREE.PlaneGeometry(labelR * 2, labelR * 2),
          new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })
        );
        labelSprite.rotation.x = -Math.PI / 2;
        labelSprite.position.y = 0.07;
        labelSprite.renderOrder = 6;
        labelSprite.userData = { innerR: R + 0.08, outerR: labelR, maxHalf: Math.PI * 0.38 };
        baseNode.add(labelSprite);
      }
      fxAnchor.position.set(0, 0.56, 0);

      root.userData = Object.assign({ baseNode, animNode, fxAnchor, ring, ringMat, labelSprite, pit, hole }, extras);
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

      let bg = "#f6ebd2";
      let border = "#4a3525";
      let textCol = "#3d281a";

      if (hole.lockedTurns > 0) {
        bg = "#c9dce3"; border = "#3b596b"; textCol = "#1f3747";
      } else if (hole.preheatMult > 1) {
        bg = "#d4ece8"; border = "#3d7a80"; textCol = "#1e474d";
      } else if (hole.state === "ARMED") {
        bg = "#e8927c"; border = "#5c2419"; textCol = "#fff8ec";
      } else if (hole.bingoLit) {
        bg = "#ebd07a"; border = "#6b4714"; textCol = "#3d2608";
      }

      if (sprite.material.map) sprite.material.map.dispose();
      sprite.material.map = sprite.userData.tag
        ? this.makeTagTexture(txt, bg, border, textCol)
        : this.makeArcLabelTexture(txt, sprite.userData, bg, border, textCol);
      sprite.material.needsUpdate = true;
      hole.labelDirty = false;
    }

    /** 建立 2.5D 微縮導流與乘區機關（海堤擋板／木製水車／水彩彩虹拱門／手繪大漩渦） */
    createGadgetVisual(gadget, themeSkin) {
      const THREE = this.THREE;
      const { root, baseNode, animNode, fxAnchor } = this.createRigRoot();
      const reg = Pinball.VISUAL_REGISTRY[gadget.itemId] || { mode: "procedural", scale: 1.0 };

      baseNode.add(this.createContactShadow(gadget.triggerRadius * 0.90));
      const extras = {};

      // 優先支援自訂 GLB 模型熱替換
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
        // 可調角度古銅木質海堤擋板（結合實體 3D 木樑底板 + 精繪 2.5D 木樑貼圖）
        const barLen = gadget.segLen || 1.65;
        const rampGroup = new THREE.Group();
        rampGroup.rotation.y = -gadget.angle;

        const strip = new THREE.Mesh(
          new THREE.PlaneGeometry(barLen + 0.16, 0.42),
          new THREE.MeshBasicMaterial({ color: 0xc2954d, transparent: true, opacity: 0.30, side: THREE.DoubleSide, depthWrite: false })
        );
        strip.rotation.x = -Math.PI / 2;
        strip.position.y = 0.025;
        rampGroup.add(strip);

        const barMat = new THREE.MeshToonMaterial({
          color: 0x8b623f,
          map: this._woodTex,
          gradientMap: this._toonGrad,
        });
        const bar = new THREE.Mesh(new THREE.BoxGeometry(barLen, 0.34, 0.22), barMat);
        bar.position.y = 0.18;
        this.addOutline(bar, themeSkin.outlineHex, 1.07);
        // 有立牌圖時，海堤擋板圖本身就是完整木欄，不再疊程式畫的木條（碰撞不受影響）
        if (!(reg.mode === "sprite25d" && reg.spritePath)) rampGroup.add(bar);

        if (reg.mode === "sprite25d" && reg.spritePath) {
          const tex = this._loadTexture(reg.spritePath);
          const spW = barLen * 1.12;
          const spH = spW * (142 / 320);
          const face = new THREE.Mesh(
            new THREE.PlaneGeometry(spW, spH),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
          );
          face.position.set(0, 0.39, 0.05);
          face.rotation.x = -0.62;
          face.renderOrder = 9;
          rampGroup.add(face);
        }

        animNode.add(rampGroup);
        extras.rampGroup = rampGroup;
      } else if (gadget.collider === "rotor") {
        // 復古木製古銅水車（底部旋轉古銅齒輪盤 + 手繪水車 2.5D 立牌）
        const rotorHub = new THREE.Group();
        rotorHub.position.y = 0.07;
        const hubMat = new THREE.MeshToonMaterial({ color: 0xc2954d, gradientMap: this._toonGrad });
        const gearRing = new THREE.Mesh(new THREE.TorusGeometry(gadget.triggerRadius * 0.62, 0.06, 8, 20), hubMat);
        gearRing.rotation.x = Math.PI / 2;
        this.addOutline(gearRing, themeSkin.outlineHex, 1.08);
        rotorHub.add(gearRing);

        const bladeMat = new THREE.MeshToonMaterial({ color: 0x8b623f, gradientMap: this._toonGrad });
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          const blade = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.42), bladeMat);
          blade.position.set(Math.sin(ang) * 0.46, 0.02, Math.cos(ang) * 0.46);
          blade.rotation.y = ang;
          this.addOutline(blade, themeSkin.outlineHex, 1.08);
          rotorHub.add(blade);
        }
        baseNode.add(rotorHub);
        extras.rotorHub = rotorHub;

        if (reg.mode === "sprite25d" && reg.spritePath) {
          const tex = this._loadTexture(reg.spritePath);
          const sz = gadget.triggerRadius * 1.95 * (reg.scale || 1.15);
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(sz, sz),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
          );
          plane.position.set(0, sz * 0.44, -0.10);
          plane.rotation.x = -0.48;
          plane.renderOrder = 9;
          animNode.add(plane);
        }
      } else {
        // 彩虹拱門 / 手繪海浪大漩渦
        const baseRing = new THREE.Mesh(
          new THREE.RingGeometry(gadget.triggerRadius * 0.56, gadget.triggerRadius * 0.70, 24),
          new THREE.MeshBasicMaterial({ color: gadget.color, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
        );
        baseRing.rotation.x = -Math.PI / 2;
        baseRing.position.y = 0.028;
        baseNode.add(baseRing);

        if (reg.mode === "sprite25d" && reg.spritePath) {
          const tex = this._loadTexture(reg.spritePath);
          const sz = gadget.triggerRadius * 1.88 * (reg.scale || 1.15);
          const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(sz, sz),
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06, side: THREE.DoubleSide })
          );
          if (gadget.effect === "vortex_center") {
            plane.rotation.x = -Math.PI / 2;
            plane.position.y = 0.045;
            plane.renderOrder = 4;
            extras.vortexPlane = plane;
          } else {
            plane.position.set(0, sz * 0.42, -0.10);
            plane.rotation.x = -0.46;
            plane.renderOrder = 9;
          }
          animNode.add(plane);
        } else {
          animNode.add(this._createProceduralGadget(gadget, themeSkin));
        }
      }

      root.userData = Object.assign({ baseNode, animNode, fxAnchor, gadget }, extras);
      return root;
    }

    /** 建立 2.5D 微縮釘陣（貝殼木樁釘） */
    createPegVisual(peg, themeSkin) {
      const THREE = this.THREE;
      const g = new THREE.Group();
      const reg = Pinball.VISUAL_REGISTRY.peg_shell;

      g.add(this.createContactShadow(peg.r * 1.35));

      if (reg && reg.spritePath) {
        const tex = this._loadTexture(reg.spritePath);
        const sz = peg.r * 3.7 * (reg.scale || 1);
        const plane = new THREE.Mesh(
          new THREE.PlaneGeometry(sz, sz),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide })
        );
        plane.position.set(0, sz * 0.43, 0);
        plane.rotation.x = -0.48;
        plane.renderOrder = 7;
        g.add(plane);
      } else {
        const mat = new THREE.MeshToonMaterial({
          color: themeSkin.pegHex,
          gradientMap: this._toonGrad,
        });
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(peg.r * 0.85, peg.r * 1.05, 0.36, 12), mat);
        cyl.position.y = 0.18;
        this.addOutline(cyl, themeSkin.outlineHex, 1.12);
        g.add(cyl);
      }
      return g;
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
        emissiveIntensity: themeSkin.emissiveBoost * 0.45,
        gradientMap: this._toonGrad,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = gadget.effect === "multiply" ? 0.18 : 0.34;
      this.addOutline(mesh, themeSkin.outlineHex, 1.07);
      return mesh;
    }

    /** 手繪水彩彈珠（使用 Batch 2 精繪 ball_*.webp 貼圖 + 接觸陰影，零塑膠反光） */
    createBallVisual(ball) {
      const THREE = this.THREE;
      const spec = Pinball.BALL_TYPES[ball.type] || Pinball.BALL_TYPES.soda;
      const group = new THREE.Group();

      const tex = this._loadTexture(spec.spritePath);
      const spMat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(spMat);
      const d = ball.radius * 2.28;
      sprite.scale.set(d, d, 1);
      sprite.position.y = ball.radius * 1.05;
      sprite.renderOrder = 14;
      group.add(sprite);

      // 玻璃外殼：保留手繪彈珠貼圖當內芯，外面包一層會反光、會投影的透明球
      const shellMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.08,
        metalness: 0.1,
        transparent: true,
        opacity: 0.10,
        depthWrite: false,
      });
      const shell = new THREE.Mesh(new THREE.SphereGeometry(ball.radius * 1.04, 24, 16), shellMat);
      shell.position.y = ball.radius * 1.05;
      shell.renderOrder = 15;
      shell.castShadow = true;
      group.add(shell);

      const contact = this.createContactShadow(ball.radius * 0.92);
      group.add(contact);
      group.userData = { sprite, spMat, shellMat, contact, lastType: ball.type, trailCd: 0, stencilRef: 0 };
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
    constructor({ container, THREE, bus, sim, onSlotClick = null, onEditEvent = null, gltfLoader = null }) {
      this.container = container;
      this.THREE = THREE;
      this.bus = bus;
      this.sim = sim;
      this.onSlotClick = onSlotClick;
      this.onEditEvent = onEditEvent;
      this.editTool = "select";
      this.selectedPegIndex = null;
      this.pegMeshes = [];

      this.factory = new VisualFactory(THREE, { gltfLoader });
      this.raycaster = new THREE.Raycaster();
      this.pointer = new THREE.Vector2();

      this.ballMeshes = new Map();
      this.holeMeshes = new Map();
      this.gadgetMeshes = new Map();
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
      // 鏡頭放低、往前拉，看得到盤面的透視與洞的深度
      this.camTargetPos = new THREE.Vector3(0, PLAY_CAM.y, PLAY_CAM.z);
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

      this.ambientLight = new THREE.AmbientLight(0xfff9ed, 1.05);
      this.scene.add(this.ambientLight);

      this.dirLight = new THREE.DirectionalLight(0xfff3d6, 0.90);
      this.dirLight.position.set(-4, 14, 4);
      const sc = this.dirLight.shadow.camera;
      Object.assign(sc, { left: -7, right: 7, top: 9, bottom: -9, near: 1, far: 40 });
      sc.updateProjectionMatrix();
      this.dirLight.shadow.bias = -0.0015;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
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
      this.slotMarkers = [];

      this.vfx = Pinball.PinballVFX3D
        ? new Pinball.PinballVFX3D(THREE, this.cabinetRoot, this.pipeCurve, this.sim.board.quality || "high")
        : null;

      this._onPointerDown = this._handlePointerDown.bind(this);
      this._onPointerMove = this._handlePointerMove.bind(this);
      this._onPointerUp = this._handlePointerUp.bind(this);
      const el = this.renderer.domElement;
      el.addEventListener("pointerdown", this._onPointerDown);
      el.addEventListener("pointermove", this._onPointerMove);
      el.addEventListener("pointerup", this._onPointerUp);
      el.addEventListener("pointercancel", this._onPointerUp);
    }

    _buildCabinetStructure() {
      const THREE = this.THREE;
      const b = Pinball.BOARD_BOUNDS;

      // 1. 歐式水彩海灣沙灘底盤 + 手繪波紋焦散層
      this.floorMat = new THREE.MeshStandardMaterial({
        map: this.factory.getFloorTexture("light"),
        roughness: 0.88,
        metalness: 0.0,
      });
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(b.width, b.height), this.floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.boardFloorGroup.add(floor);

      this.causticMat = new THREE.MeshBasicMaterial({
        map: this.factory._causticTex,
        transparent: true,
        opacity: 0.30,
        depthWrite: false,
      });
      const causticLayer = new THREE.Mesh(new THREE.PlaneGeometry(b.width * 0.95, b.height * 0.66), this.causticMat);
      causticLayer.rotation.x = -Math.PI / 2;
      causticLayer.position.set(0, 0.01, -1.95);
      this.boardFloorGroup.add(causticLayer);

      // 2. 舊橡木紋外框 + 古銅金鑲邊 + 深棕手繪墨線
      this.frameMat = new THREE.MeshToonMaterial({
        color: 0x7a5436,
        map: this.factory._woodTex,
        gradientMap: this.factory._toonGrad,
      });
      this.trimMat = new THREE.MeshToonMaterial({ color: 0xc2954d, gradientMap: this.factory._toonGrad });
      const wallH = 0.76;
      const thick = 0.50;
      const walls = [
        [b.left - thick / 2, 0, thick, b.height + thick * 2],
        [b.right + thick / 2, 0, thick, b.height + thick * 2],
        [0, b.top - thick / 2, b.width + thick * 2, thick],
        [0, b.bottom + thick / 2, b.width + thick * 2, thick],
      ];
      for (const [wx, wz, ww, wd] of walls) {
        const wMesh = new THREE.Mesh(new THREE.BoxGeometry(ww, wallH, wd), this.frameMat);
        wMesh.position.set(wx, wallH / 2, wz);
        this.factory.addOutline(wMesh, 0x4a3525, 1.03);
        this.boardFloorGroup.add(wMesh);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.07, 0.12, wd + 0.07), this.trimMat);
        cap.position.set(wx, wallH + 0.04, wz);
        this.factory.addOutline(cap, 0x4a3525, 1.03);
        this.boardFloorGroup.add(cap);
      }

      // 四角古銅鉚釘樁與溫潤飾珠
      const corners = [
        [b.left - 0.25, b.top - 0.25],
        [b.right + 0.25, b.top - 0.25],
        [b.left - 0.25, b.bottom + 0.25],
        [b.right + 0.25, b.bottom + 0.25],
      ];
      this.gemMat = new THREE.MeshToonMaterial({
        color: 0xc2954d, emissive: 0x8f6626, emissiveIntensity: 0.22, gradientMap: this.factory._toonGrad,
      });
      for (const [cx, cz] of corners) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.26, 12), this.trimMat);
        post.position.set(cx, wallH + 0.14, cz);
        this.factory.addOutline(post, 0x4a3525, 1.08);
        const capBall = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), this.gemMat);
        capBall.position.set(cx, wallH + 0.30, cz);
        this.factory.addOutline(capBall, 0x4a3525, 1.10);
        this.boardFloorGroup.add(post, capBall);
      }

      // 3. 左上角海玻璃導管 + 古銅接頭環
      this.pipeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.9, 1.85, -9.3),
        new THREE.Vector3(-3.9, 1.50, -9.1),
        new THREE.Vector3(-3.2, 0.90, -8.7),
        new THREE.Vector3(b.spawnX, 0.42, b.spawnY),
      ]);
      this.pipeMat = new THREE.MeshStandardMaterial({
        color: 0x7cb8b5,
        transparent: true,
        opacity: 0.54,
        roughness: 0.32,
        metalness: 0.08,
      });
      this.boardFloorGroup.add(new THREE.Mesh(new THREE.TubeGeometry(this.pipeCurve, 20, 0.35, 14, false), this.pipeMat));

      const nozzle = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.095, 10, 22), this.trimMat);
      nozzle.position.set(b.spawnX, 0.42, b.spawnY);
      nozzle.rotation.x = Math.PI / 4;
      this.factory.addOutline(nozzle, 0x4a3525, 1.08);
      this.boardFloorGroup.add(nozzle);

      // 4. 最下方回收槽：沒進任何洞的彈珠滾進這條長槽（漏球）
      const gutterD = b.bottom - b.gutterY + 0.12;
      this.gutterPit = this.factory.createTroughPit(b.width, gutterD, 0.7);
      this.gutterPit.group.position.set(0, 0, b.bottom - gutterD / 2);
      this.boardFloorGroup.add(this.gutterPit.group);
    }

    /** 頂部繪本微縮造景（暖沙色沙堡、鼠尾草綠搖曳椰子樹與海岸紅珊瑚） */
    _buildTopScenery() {
      const THREE = this.THREE;
      const b = Pinball.BOARD_BOUNDS;
      const g = this.sceneryGroup;

      this.castleMat = new THREE.MeshToonMaterial({ color: 0xe6cda0, gradientMap: this.factory._toonGrad });
      this.castleRoofMat = new THREE.MeshToonMaterial({ color: 0xc96b5c, gradientMap: this.factory._toonGrad });
      const castle = new THREE.Group();
      castle.position.set(3.45, 0.82, b.top - 0.12);
      const keep = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.65, 0.62), this.castleMat);
      keep.position.y = 0.32;
      this.factory.addOutline(keep, 0x4a3525, 1.06);
      castle.add(keep);

      for (const sx of [-0.46, 0.46]) {
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.85, 10), this.castleMat);
        tower.position.set(sx, 0.42, 0);
        this.factory.addOutline(tower, 0x4a3525, 1.08);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 10), this.castleRoofMat);
        roof.position.set(sx, 1.05, 0);
        this.factory.addOutline(roof, 0x4a3525, 1.08);
        castle.add(tower, roof);
      }
      g.add(castle);

      const palm = new THREE.Group();
      palm.position.set(4.55, 0.82, b.top + 0.45);
      const trunkMat = new THREE.MeshToonMaterial({ color: 0x8b623f, gradientMap: this.factory._toonGrad });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 1.32, 8), trunkMat);
      trunk.position.set(-0.1, 0.64, 0);
      trunk.rotation.z = 0.22;
      this.factory.addOutline(trunk, 0x4a3525, 1.09);
      palm.add(trunk);

      this.palmLeafMat = new THREE.MeshToonMaterial({ color: 0x739c6e, gradientMap: this.factory._toonGrad });
      this.palmCrown = new THREE.Group();
      this.palmCrown.position.set(-0.26, 1.28, 0);
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2;
        const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.80, 5), this.palmLeafMat);
        leaf.rotation.z = -Math.PI / 2.6;
        leaf.rotation.y = ang;
        leaf.position.set(Math.cos(ang) * 0.32, 0.04, Math.sin(ang) * 0.32);
        this.palmCrown.add(leaf);
      }
      palm.add(this.palmCrown);
      g.add(palm);

      this.coralMat = new THREE.MeshToonMaterial({ color: 0xd4786e, gradientMap: this.factory._toonGrad });
      const coralGroup = new THREE.Group();
      coralGroup.position.set(-1.35, 0.82, b.top - 0.14);
      const shards = [
        [0, 0.36, 0, 0.15, 0.72, 0.12],
        [-0.24, 0.24, 0.08, 0.12, 0.48, -0.25],
        [0.24, 0.26, -0.05, 0.13, 0.54, 0.28],
      ];
      for (const [cx, cy, cz, cr, ch, rotZ] of shards) {
        const sh = new THREE.Mesh(new THREE.ConeGeometry(cr, ch, 6), this.coralMat);
        sh.position.set(cx, cy, cz);
        sh.rotation.z = rotZ;
        this.factory.addOutline(sh, 0x4a3525, 1.08);
        coralGroup.add(sh);
      }
      g.add(coralGroup);
    }

    /** 編輯模式的圓環：每個擺放位置一圈（大小跟著佔地半徑）、每根釘子一小圈 */
    _buildSlotEditMarkers(placements, pegs) {
      const THREE = this.THREE;
      for (const m of (this.slotMarkers || []).concat(this.pegMarkers || [])) {
        this.slotOverlayGroup.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      }
      this.slotMarkers = [];
      this.pegMarkers = [];
      const L = Pinball.Layout;
      const rm = this._radiusMult();
      for (const pl of placements || []) {
        const kind = Pinball.PLACEMENT_KINDS[pl.kind];
        const fp = L ? L.footprint(pl, rm) : 0.6;
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(Math.max(0.2, fp - 0.04), fp + 0.2, 36),
          new THREE.MeshBasicMaterial({ color: 0x5ba4b5, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthTest: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pl.x, 0.28, pl.y);
        ring.renderOrder = 6;
        ring.userData = { slotId: pl.id, required: Boolean(kind && kind.min > 0), empty: !pl.itemId, fp };
        this.slotOverlayGroup.add(ring);
        this.slotMarkers.push(ring);
      }
      (pegs || []).forEach((peg, index) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.22, 0.34, 20),
          new THREE.MeshBasicMaterial({ color: 0xc9b48a, side: THREE.DoubleSide, transparent: true, opacity: 0.75, depthTest: false })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(peg.x, 0.3, peg.y);
        ring.renderOrder = 6;
        ring.userData = { pegIndex: index };
        this.slotOverlayGroup.add(ring);
        this.pegMarkers.push(ring);
      });
      this._paintMarkers();
    }

    _radiusMult() {
      const g = this.sim && this.sim.state ? this.sim.state.data.globalUpgrades : {};
      return 1 + ((g && g.holeRadius) || 0) * Pinball.GLOBAL_UPGRADES.holeRadius.perLv;
    }

    /** 依選取狀態與規則檢查結果上色：選中金色、違規紅色、空位虛色 */
    _paintMarkers() {
      const bad = new Set();
      const badPeg = new Set();
      if (this.sim && this.sim.state && this.sim.state.validateLayout) {
        for (const i of this.sim.state.validateLayout().issues) {
          if (i.type === "placement") bad.add(i.id);
          else if (i.type === "peg") badPeg.add(i.index);
        }
      }
      for (const m of this.slotMarkers || []) {
        const ud = m.userData;
        const isSel = this.selectedPegIndex == null && ud.slotId === this.selectedSlotId;
        const col = bad.has(ud.slotId) ? 0xd9534f : isSel ? 0xebd18a : ud.empty ? 0x9fb7bd : ud.required ? 0xd99f3b : 0x5ba4b5;
        m.material.color.setHex(col);
        m.material.opacity = ud.empty && !isSel ? 0.55 : 0.88;
        m.scale.setScalar(isSel ? 1.12 : 1.0);
      }
      for (const m of this.pegMarkers || []) {
        const isSel = m.userData.pegIndex === this.selectedPegIndex;
        m.material.color.setHex(badPeg.has(m.userData.pegIndex) ? 0xd9534f : isSel ? 0xebd18a : 0xc9b48a);
        m.scale.setScalar(isSel ? 1.35 : 1.0);
      }
    }

    setSelectedSlot(slotId) {
      this.selectedSlotId = slotId;
      this.selectedPegIndex = null;
      this._paintMarkers();
    }

    setSelectedPeg(index) {
      this.selectedPegIndex = index;
      this._paintMarkers();
    }

    setEditTool(tool) {
      this.editTool = tool === "peg" ? "peg" : "select";
    }

    applyQuality(quality) {
      const q = (Pinball.QUALITY_PRESETS && Pinball.QUALITY_PRESETS[quality]) ? quality : "high";
      const preset = Pinball.QUALITY_PRESETS ? Pinball.QUALITY_PRESETS[q] : { dprCap: 2, scenery: true };
      this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, preset.dprCap));
      this.sceneryGroup.visible = Boolean(preset.scenery);
      // 即時陰影：低畫質關掉省效能（仍保留貼地的圓形接觸陰影）
      const shadows = q !== "low";
      if (this.renderer.shadowMap.enabled !== shadows) {
        this.renderer.shadowMap.enabled = shadows;
        this.dirLight.castShadow = shadows;
        this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
      }
      const mapSize = q === "high" ? 2048 : 1024;
      if (this.dirLight.shadow.mapSize.x !== mapSize) {
        this.dirLight.shadow.mapSize.set(mapSize, mapSize);
        if (this.dirLight.shadow.map) { this.dirLight.shadow.map.dispose(); this.dirLight.shadow.map = null; }
      }
      if (this.vfx) this.vfx.setQuality(q);
      this.resize();
    }

    loadLocalGlbForItem(itemId, file) {
      if (!file || !Pinball.ITEM_CATALOG[itemId]) {
        return Promise.reject(new Error("無效的檔案或零件"));
      }
      if (!this.factory.gltfLoader) {
        return Promise.reject(new Error("GLTFLoader 尚未載入（需連網載入 Three.js GLTFLoader）"));
      }
      const blobUrl = URL.createObjectURL(file);
      return this.factory.loadGLBModel(blobUrl, 1.4, 1.2).then(() => {
        Pinball.VISUAL_REGISTRY[itemId] = Object.assign({}, Pinball.VISUAL_REGISTRY[itemId] || {}, {
          mode: "glb",
          glbPath: blobUrl,
          scale: 1.0,
        });
        this.rebuildBoard(this.sim.board);
        this.bus.emit(Pinball.EVENTS.GLB_LOADED, { itemId, fileName: file.name });
        return { ok: true, itemId, fileName: file.name };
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
            this.vfx.spawnShockwave(0, 0, 0xebd18a, 3.0);
            this.vfx.spawnSparks(0, -1.5, 0xebd18a, 16, 1.30);
          }
          this._spawnFloatingScore(0, -2.8, "🌊 滿潮增壓! 洞口×1.25", "#8a5a18", 1.32, "#f6e0a0");
        }
      });
      this.bus.on(Pinball.EVENTS.QUALITY_CHANGED, ({ quality }) => this.applyQuality(quality));
      this.bus.on(Pinball.EVENTS.MODE_CHANGED, ({ mode }) => {
        const isEdit = mode === "edit";
        this.slotOverlayGroup.visible = isEdit;
        this.container.style.pointerEvents = isEdit ? "auto" : "none";
        this.camTargetPos.set(0, isEdit ? EDIT_CAM.y : PLAY_CAM.y, isEdit ? EDIT_CAM.z : PLAY_CAM.z);
      });
      this.bus.on(Pinball.EVENTS.HOLE_SCORED, ({ hole, gainedScore, isGold }) => {
        if (this.vfx) {
          this.vfx.spawnBeam(hole.x, hole.y, hole.color, isGold ? 1.30 : 0.95);
          this.vfx.spawnShockwave(hole.x, hole.y, hole.color, isGold ? 1.30 : 0.95);
          this.vfx.spawnSparks(hole.x, hole.y, hole.color, isGold ? 14 : null, isGold ? 1.2 : 0.95);
        }
        this._spawnFloatingScore(hole.x, hole.y, `+${formatShort(gainedScore)}`, "#4a3525", isGold ? 1.15 : 1.0, isGold ? "#f4dc95" : "#f6ebd2");
        const hv = this.holeMeshes.get(hole.slotId);
        if (hv) {
          if (hv.userData.animNode) hv.userData.animNode.scale.set(1.16, 0.88, 1.16);
          this.factory.updateHoleLabel(hv, hole);
        }
      });
      this.bus.on(Pinball.EVENTS.CAPACITOR_BURST, ({ hole, burstScore }) => {
        if (this.vfx) {
          this.vfx.spawnBeam(hole.x, hole.y, 0x7ec4bc, 2.0);
          this.vfx.spawnShockwave(hole.x, hole.y, 0xebd18a, 2.4);
          this.vfx.spawnSparks(hole.x, hole.y, 0x7ec4bc, 22, 1.4);
        }
        this._spawnFloatingScore(hole.x, hole.y - 0.3, `⚡ 電容爆發 +${formatShort(burstScore)}!`, "#2e5c63", 1.42, "#d8f0ec");
      });
      this.bus.on(Pinball.EVENTS.PORTAL_TELEPORTED, ({ fromHole, toHole }) => {
        if (this.vfx) {
          this.vfx.spawnShockwave(fromHole.x, fromHole.y, 0x9b82b8, 1.25);
          this.vfx.spawnShockwave(toHole.x, toHole.y, 0x7ec4bc, 1.45);
          this.vfx.spawnSparks(toHole.x, toHole.y, 0x9b82b8, 10, 1.1);
        }
      });
      this.bus.on(Pinball.EVENTS.CANNON_FIRED, ({ hole }) => {
        if (this.vfx) {
          this.vfx.spawnShockwave(hole.x, hole.y, 0xd97a4a, 1.4);
          this.vfx.spawnSparks(hole.x, hole.y, 0xebd18a, 10, 1.2);
        }
        this._spawnFloatingScore(hole.x, hole.y, "🎯 砲射!", "#6e2e1d", 1.1, "#f2c2a8");
        const hv = this.holeMeshes.get(hole.slotId);
        if (hv && hv.userData.animNode) hv.userData.animNode.scale.set(1.26, 0.80, 1.26);
      });
      this.bus.on(Pinball.EVENTS.SYNERGY_TRIGGERED, ({ fromSlotId, toSlotId, label }) => {
        if (this.vfx) this.vfx.pulseSynergyArc(fromSlotId, toSlotId);
        const target = this.sim.board.holes.find((h) => h.slotId === toSlotId) || this.sim.board.gadgets.find((g) => g.slotId === toSlotId);
        if (target && label) {
          this._spawnFloatingScore(target.x, target.y - 0.35, label, "#6b4714", 1.04, "#f4e1a4");
        }
      });
      this.bus.on(Pinball.EVENTS.BINGO_COMPLETED, ({ jackpot }) => {
        if (this.vfx) {
          this.vfx.spawnBeam(0, -1.8, 0xebd18a, 1.8);
          this.vfx.spawnShockwave(0, -1.8, 0xebd18a, 2.5);
          this.vfx.spawnSparks(0, -1.8, 0xebd18a, 24, 1.45);
        }
        this._spawnFloatingScore(0, -1.8, `🎉 BINGO +${formatShort(jackpot)}!`, "#6b4714", 1.46, "#f5dfa0");
        for (const hv of this.holeMeshes.values()) {
          if (hv.userData && hv.userData.hole) this.factory.updateHoleLabel(hv, hv.userData.hole);
        }
      });
      this.bus.on(Pinball.EVENTS.GADGET_TRIGGERED, ({ gadget }) => {
        const m = this.gadgetMeshes.get(gadget.slotId);
        if (m && m.userData.animNode) m.userData.animNode.scale.set(1.20, 0.86, 1.20);
        if (this.vfx) this.vfx.spawnShockwave(gadget.x, gadget.y, gadget.color, 0.88);
      });
    }

    rebuildBoard(runtimeBoard) {
      while (this.dynamicGroup.children.length > 0) {
        this.dynamicGroup.remove(this.dynamicGroup.children[0]);
      }
      this.holeMeshes.clear();
      this.gadgetMeshes.clear();

      const skin = Pinball.THEME_SKINS[runtimeBoard.themeSkin] || Pinball.THEME_SKINS.light;

      if (this.vfx && runtimeBoard.synergies) {
        this.vfx.rebuildSynergyArcs(runtimeBoard.synergies.links || []);
      }

      // 微縮貝殼／珊瑚釘陣（2.5D 立牌＋接觸陰影）
      this.pegMeshes = [];
      for (const peg of runtimeBoard.pegs) {
        const pv = this.factory.createPegVisual(peg, skin);
        pv.position.set(peg.x, 0, peg.y);
        this.dynamicGroup.add(pv);
        this.pegMeshes.push(pv);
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
      this._applyShadowFlags(this.dynamicGroup);
      this._buildSlotEditMarkers(runtimeBoard.placements, runtimeBoard.pegs);
    }

    _pitRefOf(hole) {
      if (hole.isGutter) return this.gutterPit ? this.gutterPit.ref : 0;
      const hv = this.holeMeshes.get(hole.slotId);
      return hv && hv.userData.pit ? hv.userData.pit.ref : 0;
    }

    /** 落洞中的彈珠改用該洞的模板值、不做深度測試：沉到台面以下時只在洞口範圍內可見 */
    _setBallInPit(mesh, ref) {
      const THREE = this.THREE;
      const ud = mesh.userData;
      for (const m of [ud.spMat, ud.shellMat]) {
        if (!m) continue;
        m.stencilWrite = ref > 0;
        m.stencilRef = ref;
        m.stencilFunc = ref > 0 ? THREE.EqualStencilFunc : THREE.AlwaysStencilFunc;
        m.depthTest = ref === 0;
        m.needsUpdate = true;
      }
      if (ud.contact) ud.contact.visible = ref === 0;
      ud.stencilRef = ref;
    }

    /** 台面上的立體物件投影、會受光的表面接收影子（坑內與透明特效不參與） */
    _applyShadowFlags(root) {
      const CASTERS = { CylinderGeometry: 1, TorusGeometry: 1, TubeGeometry: 1, BoxGeometry: 1, OctahedronGeometry: 1 };
      root.traverse((o) => {
        if (!o.isMesh || !o.material || o.material.stencilWrite) return;
        const m = o.material;
        if (m.isMeshStandardMaterial || m.isMeshToonMaterial) o.receiveShadow = true;
        if (o.castShadow || m.transparent && !m.alphaTest) return;
        if (m.map && m.alphaTest > 0 && o.geometry.type === "PlaneGeometry") this.factory.castAlphaShadow(o);
        else if (CASTERS[o.geometry.type]) o.castShadow = true;
      });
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
        const gHex = ov ? ov.gemHex : (isDark ? 0xb08c54 : 0xc2954d);
        this.gemMat.color.setHex(gHex);
        this.gemMat.emissive.setHex(gHex);
      }
      this.floorMat.map = this.factory.getFloorTexture(themeId);
      if (Pinball.FLOOR_TEXTURE_PATH) this.floorMat.color.setHex(isDark ? 0x7d8aa3 : 0xffffff);
      this.floorMat.needsUpdate = true;
      // 圖片地板本身有細節，水波光紋只留一點點，免得蓋掉沙地質感
      this._baseCausticOpacity = Pinball.FLOOR_TEXTURE_PATH ? (isDark ? 0.05 : 0.06) : (isDark ? 0.20 : 0.30);
      this.causticMat.opacity = this._baseCausticOpacity;

      if (this.castleMat) this.castleMat.color.setHex(ov ? ov.castleHex : (isDark ? 0x616c80 : 0xe6cda0));
      if (this.castleRoofMat) this.castleRoofMat.color.setHex(ov ? ov.roofHex : (isDark ? 0x7b759c : 0xc96b5c));
      if (this.palmLeafMat) this.palmLeafMat.color.setHex(ov ? ov.palmHex : (isDark ? 0x4b7069 : 0x739c6e));
      if (this.coralMat) this.coralMat.color.setHex(ov ? ov.coralHex : (isDark ? 0x6ea6ad : 0xd4786e));
    }

    /** 落洞跳分：無底框的描邊小字，從洞口往上飄；同一處連續跳分會往上錯開，不疊在一起 */
    _spawnFloatingScore(x, y, text, borderHex = "#4a3525", scale = 1.0, bgHex = "#f6ebd2") {
      const THREE = this.THREE;
      const c = document.createElement("canvas");
      c.width = 512; c.height = 128;
      const ctx = c.getContext("2d");
      ctx.font = 'bold 80px "Noto Sans TC", "PingFang TC", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      ctx.lineWidth = 12;
      ctx.strokeStyle = borderHex;
      ctx.strokeText(text, 256, 66, 496);
      ctx.fillStyle = scale > 1.05 ? "#f4d77a" : (bgHex === "#f6ebd2" ? "#fff8ec" : bgHex);
      ctx.fillText(text, 256, 66, 496);
      const tex = new THREE.CanvasTexture(c);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      const k = 0.7 * Math.min(scale, 1.4);
      sp.scale.set(2.2 * k, 0.55 * k, 1);
      let stack = 0;
      for (const p of this.popSprites) {
        if (Math.abs(p.sprite.position.x - x) < 1.4 && Math.abs(p.sprite.position.z - (y - 0.2)) < 0.8) stack++;
      }
      sp.position.set(x, 0.9 + Math.min(stack, 4) * 0.44, y - 0.2);
      sp.renderOrder = 30;
      this.cabinetRoot.add(sp);
      this.popSprites.push({ sprite: sp, life: 0.85, maxLife: 0.85 });
    }

    /** 螢幕座標 → 台面座標（台面在 cabinetRoot 底下，y=0 平面；回傳 {x, y} 對應物理層） */
    _boardPoint(e) {
      const THREE = this.THREE;
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      this.cabinetRoot.updateMatrixWorld();
      const inv = new THREE.Matrix4().copy(this.cabinetRoot.matrixWorld).invert();
      const ray = this.raycaster.ray.clone().applyMatrix4(inv);
      const hit = new THREE.Vector3();
      if (!ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit)) return null;
      return { x: hit.x, y: hit.z };
    }

    /** 找手指底下的可編輯物件：釘子優先（比較小），再來是擺放位置 */
    _pickEditable(p) {
      let best = null;
      (this.sim.state.data.pegs || []).forEach((peg, index) => {
        const d = Math.hypot(p.x - peg.x, p.y - peg.y);
        if (d <= 0.42 && (!best || d - 0.42 < best.score)) {
          best = { target: { type: "peg", index }, x: peg.x, y: peg.y, score: d - 0.42 };
        }
      });
      if (best) return best;
      for (const m of this.slotMarkers || []) {
        const pl = this.sim.state.getPlacement(m.userData.slotId);
        if (!pl) continue;
        const d = Math.hypot(p.x - pl.x, p.y - pl.y);
        const score = d - (m.userData.fp + 0.2);
        if (score <= 0 && (!best || score < best.score)) {
          best = { target: { type: "placement", id: pl.id }, x: pl.x, y: pl.y, score };
        }
      }
      return best;
    }

    /** 拖曳時要跟著移動的 3D 物件 */
    _dragObjects(target) {
      if (target.type === "peg") {
        return [this.pegMeshes && this.pegMeshes[target.index], this.pegMarkers && this.pegMarkers[target.index]].filter(Boolean);
      }
      return [
        this.holeMeshes.get(target.id),
        this.gadgetMeshes.get(target.id),
        (this.slotMarkers || []).find((m) => m.userData.slotId === target.id),
      ].filter(Boolean);
    }

    _emitEdit(ev) {
      if (this.onEditEvent) this.onEditEvent(ev);
    }

    _handlePointerDown(e) {
      if (this.sim.mode !== "edit") return;
      const p = this._boardPoint(e);
      if (!p) return;
      const hit = this._pickEditable(p);
      this._drag = { pointerId: e.pointerId, sx: e.clientX, sy: e.clientY, origin: p, hit, moved: false, last: null };
      if (hit) {
        try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch (err) { /* 不支援時略過 */ }
      }
    }

    _handlePointerMove(e) {
      const d = this._drag;
      if (!d || d.pointerId !== e.pointerId || !d.hit) return;
      if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return;
      const p = this._boardPoint(e);
      if (!p) return;
      if (!d.moved) {
        d.moved = true;
        d.objects = this._dragObjects(d.hit.target);
        d.marker = d.objects.find((o) => o.userData && (o.userData.slotId || o.userData.pegIndex != null) && o.geometry && o.geometry.type === "RingGeometry");
        if (d.hit.target.type === "peg") this.setSelectedPeg(d.hit.target.index);
        else this.setSelectedSlot(d.hit.target.id);
        this._emitEdit({ type: "dragStart", target: d.hit.target });
      }
      const res = this.sim.state.checkMove(d.hit.target, d.hit.x + (p.x - d.origin.x), d.hit.y + (p.y - d.origin.y));
      d.last = res;
      for (const o of d.objects) {
        o.position.x = res.x;
        o.position.z = res.y;
      }
      if (d.marker) d.marker.material.color.setHex(res.ok ? 0x7cc48a : 0xd9534f);
      // 會被拔掉的釘子先半隱藏
      const gone = new Set(res.displaced || []);
      (this.pegMeshes || []).forEach((m, i) => { m.visible = !gone.has(i); });
      (this.pegMarkers || []).forEach((m, i) => { m.visible = !gone.has(i); });
      this._emitEdit({ type: "dragHint", ok: res.ok, reason: res.reason || null, displaced: gone.size });
    }

    _handlePointerUp(e) {
      const d = this._drag;
      if (!d || d.pointerId !== e.pointerId) return;
      this._drag = null;
      try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch (err) { /* 略過 */ }
      if (e.type === "pointercancel") {
        if (d.moved) this.rebuildBoard(this.sim.board);
        return;
      }
      if (d.moved && d.hit && d.last) {
        const target = d.hit.target;
        const res = d.last.ok ? this.sim.state.moveEntity(target, d.last.x, d.last.y) : d.last;
        if (!res.ok || (d.last.x === d.hit.x && d.last.y === d.hit.y)) this.rebuildBoard(this.sim.board);
        this._emitEdit({ type: "moved", target, ok: res.ok, reason: res.reason || null });
        return;
      }
      if (d.hit) {
        const t = d.hit.target;
        if (t.type === "peg") {
          this.setSelectedPeg(t.index);
          this._emitEdit({ type: "selectPeg", index: t.index });
        } else {
          this.setSelectedSlot(t.id);
          if (this.onSlotClick) this.onSlotClick(t.id);
        }
        return;
      }
      if (this.editTool === "peg") {
        const res = this.sim.state.addPeg(d.origin.x, d.origin.y);
        if (res.ok) this.setSelectedPeg(res.index);
        this._emitEdit({ type: "pegAdded", ok: res.ok, reason: res.reason || null, index: res.index });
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

      this.camera.position.lerp(this.camTargetPos, Math.min(1, dt * 7));
      this.camera.lookAt(0, 0, this.sim.mode === "edit" ? 0 : 0.35);

      if (this.factory._causticTex) {
        const tideSpeed = snap.highTideActive ? 0.14 : 0.05;
        this.factory._causticTex.offset.y = (this.factory._causticTex.offset.y - dt * tideSpeed) % 1;
        this.factory._causticTex.offset.x = Math.sin(snap.time * (snap.highTideActive ? 1.3 : 0.4)) * 0.07;
      }
      if (this.causticMat) {
        if (snap.highTideActive) {
          this.causticMat.color.setHex(0xebd18a);
          this.causticMat.opacity = Pinball.FLOOR_TEXTURE_PATH
            ? 0.24 + Math.sin(snap.time * 7) * 0.06
            : 0.48 + Math.sin(snap.time * 7) * 0.10;
        } else {
          this.causticMat.color.setHex(0xfffaf0);
          this.causticMat.opacity = this._baseCausticOpacity || 0.30;
        }
      }
      if (this.palmCrown && this.sceneryGroup.visible) {
        this.palmCrown.rotation.z = Math.sin(snap.time * 1.8) * 0.10;
        this.palmCrown.rotation.y = Math.cos(snap.time * 1.1) * 0.12;
      }

      // 編輯模式槽位脈衝
      if (this.slotOverlayGroup.visible) {
        const pulse = 1 + Math.sin(snap.time * 5.5) * 0.08;
        for (const m of this.slotMarkers) {
          const base = m.userData.slotId === this.selectedSlotId ? 1.25 : 1.0;
          m.scale.setScalar(base * pulse);
        }
      }

      // 同步手繪水彩彈珠 + 滾動自轉 + 柔光拖尾
      const aliveIds = new Set();
      for (const ball of snap.balls) {
        aliveIds.add(ball.id);
        let mesh = this.ballMeshes.get(ball.id);
        if (!mesh) {
          mesh = this.factory.createBallVisual(ball);
          this.cabinetRoot.add(mesh);
          this.ballMeshes.set(ball.id, mesh);
        }
        // 剛開始落洞時球還在洞緣上，等沉下去一點才切到坑內遮擋，避免球頂被切掉
        const sinkRef = ball.capturing && ball.capturing.hole && ball.capturing.sink > 0.3 ? this._pitRefOf(ball.capturing.hole) : 0;
        if (mesh.userData.stencilRef !== sinkRef) this._setBallInPit(mesh, sinkRef);
        if (mesh.userData.lastType !== ball.type && mesh.userData.spMat) {
          const spec = Pinball.BALL_TYPES[ball.type] || Pinball.BALL_TYPES.gold;
          mesh.userData.spMat.map = this.factory._loadTexture(spec.spritePath);
          mesh.userData.spMat.needsUpdate = true;
          mesh.userData.lastType = ball.type;
        }
        mesh.visible = !ball.heldByCannon;
        mesh.position.x = ball.x;
        mesh.position.z = ball.y;

        if (ball.capturing) {
          // 掉進洞：先在洞緣停一下，再加速往下沉（重力感 t²），縮小模擬遠離鏡頭
          const t = Math.min(1, ball.capturing.sink != null ? ball.capturing.sink : ball.capturing.elapsed / ball.capturing.duration);
          const fall = t * t;
          mesh.scale.setScalar(Math.max(0.05, 1 - fall * 0.7));
          mesh.position.y = -fall * 0.9;
          if (mesh.userData.spMat) mesh.userData.spMat.rotation -= dt * 4;
        } else {
          mesh.scale.setScalar(1);
          mesh.position.y = 0;
          if (mesh.userData.spMat) {
            // 依水平速度與速度大小自然滾轉貼圖
            mesh.userData.spMat.rotation -= (ball.vx * 1.6 + ball.vy * 0.45) * dt;
          }
          if (this.vfx && !ball.heldByCannon && (ball.scoreMult >= 3 || ball.ghostUntil > snap.time)) {
            mesh.userData.trailCd -= dt;
            if (mesh.userData.trailCd <= 0) {
              mesh.userData.trailCd = 0.036;
              let trailCol = 0xe6b85c;
              if (ball.ghostUntil > snap.time) {
                trailCol = 0x7ec4bc;
              } else if (ball.scoreMult >= 8) {
                const cObj = new this.THREE.Color().setHSL(((snap.time * 1.1 + ball.id * 0.15) % 1), 0.58, 0.72);
                trailCol = cObj.getHex();
              }
              this.vfx.spawnTrailDot(ball.x, ball.radius, ball.y, trailCol, ball.scoreMult >= 8 ? 1.2 : 0.9);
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
        if (ud.animNode) ud.animNode.scale.lerp(unitVec, Math.min(1, dt * 11));
        if (ud.rotorHub && ud.gadget) ud.rotorHub.rotation.y = ud.gadget.rotorAngle;
        if (ud.vortexPlane) ud.vortexPlane.rotation.z -= dt * 2.2;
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
            ? 0.78
            : (h.lockedTurns > 0 ? 0.04 : 0.22);
        }
        if (ud.chargeCyl) {
          const targetSy = Math.max(0.06, h.chargeRatio * 1.40);
          ud.chargeCyl.scale.y += (targetSy - ud.chargeCyl.scale.y) * Math.min(1, dt * 10);
          ud.chargeCyl.position.y = 0.04 + ud.chargeCyl.scale.y * 0.28;
          ud.chargeMat.color.setHex(h.chargeRatio >= 0.75 ? 0xebd18a : 0x7ec4bc);
          ud.chargeMat.opacity = h.chargeRatio > 0 ? (0.48 + Math.sin(snap.time * 8) * 0.14) : 0.10;
        }
        if (ud.turret) {
          ud.turret.rotation.y = Math.PI / 2 - h.aimAngle;
          if (ud.laser) {
            ud.laser.visible = h.state === "ARMED";
            if (ud.laser.visible) ud.laser.material.opacity = 0.50 + Math.sin(snap.time * 24) * 0.26;
          }
        }
        if (ud.portalRing) ud.portalRing.rotation.z += dt * 3.0;
      }

      if (this.vfx) this.vfx.update(dt, snap.time);

      for (let i = this.popSprites.length - 1; i >= 0; i--) {
        const pObj = this.popSprites[i];
        pObj.life -= dt;
        if (pObj.life <= 0) {
          if (pObj.sprite.material.map) pObj.sprite.material.map.dispose();
          this.cabinetRoot.remove(pObj.sprite);
          this.popSprites.splice(i, 1);
        } else {
          const r = pObj.life / pObj.maxLife;
          pObj.sprite.position.y += dt * 1.85;
          pObj.sprite.material.opacity = Math.min(1, r * 1.6);
        }
      }

      this.renderer.render(this.scene, this.camera);
    }

    dispose() {
      this.renderer.domElement.removeEventListener("pointerdown", this._onPointerDown);
      this.renderer.domElement.removeEventListener("pointermove", this._onPointerMove);
      this.renderer.domElement.removeEventListener("pointerup", this._onPointerUp);
      this.renderer.domElement.removeEventListener("pointercancel", this._onPointerUp);
      this.renderer.dispose();
    }
  }

  Pinball.VisualFactory = VisualFactory;
  Pinball.PinballView3D = PinballView3D;
})(window);
