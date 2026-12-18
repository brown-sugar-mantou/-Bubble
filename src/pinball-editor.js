// 彈珠台機關編輯器 Modal（12 格點選/拖曳換位、即時 SVG 鄰接協同亮線、買入/升級、底部桶自訂、守門員升級）
(function (global) {
  const BubbleGame = (global.BubbleGame = global.BubbleGame || {});

  let selectedSlot = null;
  let activeBucketSide = 4; // 0 = 最左桶, 4 = 最右桶

  function renderPinballEditor(engine, onChanged) {
    const body = document.getElementById("pinball-editor-content");
    const coinEl = document.getElementById("pb-coins");
    const countEl = document.getElementById("pb-placed-count");
    if (!body || !engine) return;

    const layout = engine.save.pinballLayout || [];
    const levels = engine.save.gadgetLevels || {};
    const buckets = engine.save.buckets || BubbleGame.DEFAULT_BUCKETS;
    const placedTotal = layout.filter(Boolean).length;
    if (coinEl) coinEl.textContent = engine.save.coins;
    if (countEl) countEl.textContent = `${placedTotal} / 12`;

    const slots = BubbleGame.PINBALL_SLOTS || [];
    const neighbors = BubbleGame.SLOT_NEIGHBORS || [];
    const defs = BubbleGame.GADGET_DEFS || [];
    const findSyn = BubbleGame.findSynergy;
    const PW = BubbleGame.PW || 540;
    const PH = 540; // 編輯器預覽盤面裁切高度（不含底部 5 桶）

    // 計算啟用中的鄰接協同
    const edges = [];
    const activeSynMap = new Map();
    for (let i = 0; i < slots.length; i++) {
      const ta = layout[i];
      if (!ta) continue;
      for (const j of neighbors[i] || []) {
        if (j <= i) continue;
        const tb = layout[j];
        if (!tb) continue;
        const syn = findSyn ? findSyn(ta, tb) : null;
        if (syn) {
          edges.push({ a: slots[i], b: slots[j], syn });
          activeSynMap.set(syn.id, syn);
        }
      }
    }

    body.innerHTML = "";

    // 1. 12 格互動盤面預覽
    const boardWrap = document.createElement("div");
    boardWrap.className = "pb-board-wrap";

    const svgLines = edges.map((e) =>
      `<line x1="${(e.a.x / PW) * 100}%" y1="${((e.a.y - 60) / PH) * 100}%" x2="${(e.b.x / PW) * 100}%" y2="${((e.b.y - 60) / PH) * 100}%" stroke="${e.syn.color}" stroke-width="3.5" stroke-dasharray="6 6" stroke-linecap="round" opacity="0.88" />`
    ).join("");

    const board = document.createElement("div");
    board.className = "pb-board";
    board.innerHTML = `<svg class="pb-syn-svg" viewBox="0 0 100 100" preserveAspectRatio="none">${svgLines}</svg>`;

    slots.forEach((s, idx) => {
      const type = layout[idx];
      const def = type ? defs.find((d) => d.id === type) : null;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pb-slot" + (def ? " filled" : "") + (selectedSlot === idx ? " selected" : "");
      btn.style.left = `${(s.x / PW) * 100}%`;
      btn.style.top = `${((s.y - 60) / PH) * 100}%`;
      btn.draggable = Boolean(def);
      if (def) {
        btn.style.setProperty("--slot-col", def.color);
        btn.innerHTML = `<span class="pb-slot-ico">${def.emoji}</span><span class="pb-slot-lv">Lv${levels[type] || 1}</span>`;
        btn.title = `${def.name} Lv.${levels[type] || 1}（點擊選擇交換位置）`;
      } else {
        btn.innerHTML = `<span class="pb-slot-plus">+</span>`;
        btn.title = "空插槽（點擊可移入或交換）";
      }

      btn.addEventListener("click", () => {
        if (selectedSlot === null) {
          selectedSlot = idx;
        } else if (selectedSlot === idx) {
          selectedSlot = null;
        } else {
          engine.swapPinballSlots(selectedSlot, idx);
          selectedSlot = null;
          if (onChanged) onChanged();
        }
        renderPinballEditor(engine, onChanged);
      });

      btn.addEventListener("dragstart", (ev) => {
        ev.dataTransfer.setData("text/plain", String(idx));
        selectedSlot = idx;
      });
      btn.addEventListener("dragover", (ev) => ev.preventDefault());
      btn.addEventListener("drop", (ev) => {
        ev.preventDefault();
        const from = Number(ev.dataTransfer.getData("text/plain"));
        if (!Number.isNaN(from) && from !== idx) {
          engine.swapPinballSlots(from, idx);
          selectedSlot = null;
          if (onChanged) onChanged();
          renderPinballEditor(engine, onChanged);
        }
      });

      board.appendChild(btn);
    });

    boardWrap.appendChild(board);

    // 底部操作提示列（選中已放置格時顯示卸下鈕）
    const hintBar = document.createElement("div");
    hintBar.className = "pb-hint-bar";
    if (selectedSlot !== null && layout[selectedSlot]) {
      const def = defs.find((d) => d.id === layout[selectedSlot]);
      hintBar.innerHTML = `<span>已選中：<b>${def ? def.emoji + " " + def.name : ""}</b>（點另一格互換）</span>`;
      const rmBtn = document.createElement("button");
      rmBtn.type = "button";
      rmBtn.className = "g-btn g-btn--red g-btn--sm";
      rmBtn.textContent = "卸下";
      rmBtn.addEventListener("click", () => {
        engine.assignGadgetToSlot(selectedSlot, null);
        selectedSlot = null;
        if (onChanged) onChanged();
        renderPinballEditor(engine, onChanged);
      });
      hintBar.appendChild(rmBtn);
    } else if (selectedSlot !== null) {
      hintBar.innerHTML = `<span>已選中空插槽（點其他機關移入，或從下方點「放入」）</span>`;
    } else {
      hintBar.innerHTML = `<span>💡 點選兩格互換位置（桌面可拖曳）· 上層擴散 / 中層連鎖 / 下層回收</span>`;
    }
    boardWrap.appendChild(hintBar);

    // 啟用中的鄰接協同標籤
    const synRow = document.createElement("div");
    synRow.className = "pb-syn-list";
    if (activeSynMap.size === 0) {
      synRow.innerHTML = `<span class="pb-syn-chip pb-syn-chip--empty">尚未啟用鄰接協同（試著把不同機關擺相鄰）</span>`;
    } else {
      for (const syn of activeSynMap.values()) {
        const chip = document.createElement("span");
        chip.className = "pb-syn-chip";
        chip.style.borderColor = syn.color;
        chip.textContent = `✨ ${syn.label}`;
        synRow.appendChild(chip);
      }
    }
    boardWrap.appendChild(synRow);
    body.appendChild(boardWrap);

    // 2. 6 種機關商店 / 庫存 / 升級
    const secTitle = document.createElement("div");
    secTitle.className = "path-header";
    secTitle.innerHTML = `<span>🛠️ 彈珠台機關庫</span><span class="path-count">同類最多買 6 個</span>`;
    body.appendChild(secTitle);

    const list = document.createElement("div");
    list.className = "upgrade-list";
    defs.forEach((def) => {
      const lv = levels[def.id] || 1;
      const owned = engine.getGadgetOwned(def.id);
      const placed = engine.getGadgetPlacedCount(def.id);
      const spare = Math.max(0, owned - placed);
      const buyCost = engine.getGadgetBuyCost(def.id);
      const upgCost = engine.getGadgetUpgradeCost(def.id);
      const isMax = lv >= def.maxLv;

      const item = document.createElement("div");
      item.className = "upgrade-item pb-gadget-row";
      item.innerHTML = `
        <div class="pb-gadget-ico" style="background:${def.color};">${def.emoji}</div>
        <div class="upgrade-info">
          <div class="upgrade-title">${def.name} <span class="lv-pill">Lv.${lv}/${def.maxLv}</span> <span class="lv-pill lv-pill--green">已放 ${placed}/${owned}</span></div>
          <div class="upgrade-desc">${def.desc(lv)}</div>
          <div class="pb-gadget-actions"></div>
        </div>
      `;
      const act = item.querySelector(".pb-gadget-actions");

      if (spare > 0) {
        const putBtn = document.createElement("button");
        putBtn.type = "button";
        putBtn.className = "g-btn g-btn--blue g-btn--sm";
        putBtn.textContent = `放入 (${spare})`;
        putBtn.addEventListener("click", () => {
          const target = selectedSlot !== null && !layout[selectedSlot] ? selectedSlot : layout.indexOf(null);
          if (target >= 0) {
            engine.assignGadgetToSlot(target, def.id);
            selectedSlot = null;
            if (onChanged) onChanged();
            renderPinballEditor(engine, onChanged);
          }
        });
        act.appendChild(putBtn);
      }

      if (owned < 6) {
        const buyBtn = document.createElement("button");
        buyBtn.type = "button";
        buyBtn.className = "g-btn g-btn--green g-btn--sm";
        buyBtn.disabled = engine.save.coins < buyCost;
        buyBtn.textContent = `買 +1 · 💰${buyCost}`;
        buyBtn.addEventListener("click", () => {
          if (engine.buyGadget(def.id)) {
            if (onChanged) onChanged();
            renderPinballEditor(engine, onChanged);
          }
        });
        act.appendChild(buyBtn);
      }

      if (!isMax && owned > 0) {
        const upBtn = document.createElement("button");
        upBtn.type = "button";
        upBtn.className = "g-btn g-btn--amber g-btn--sm";
        upBtn.disabled = engine.save.coins < upgCost;
        upBtn.textContent = `升級 · 💰${upgCost}`;
        upBtn.addEventListener("click", () => {
          if (engine.upgradeGadget(def.id)) {
            if (onChanged) onChanged();
            renderPinballEditor(engine, onChanged);
          }
        });
        act.appendChild(upBtn);
      } else if (isMax) {
        const mx = document.createElement("span");
        mx.className = "max-badge";
        mx.textContent = "MAX";
        act.appendChild(mx);
      }

      list.appendChild(item);
    });
    body.appendChild(list);

    // 3. 底部得分桶自訂（左右兩格）
    const bHeader = document.createElement("div");
    bHeader.className = "path-header";
    bHeader.innerHTML = `<span>🪣 自訂兩側得分桶</span><span class="path-count">中央固定 ×2 / ×5 / ×2</span>`;
    body.appendChild(bHeader);

    const sideSeg = document.createElement("div");
    sideSeg.className = "pb-bucket-side-row";
    [
      { idx: 0, label: `最左桶（目前：${(BubbleGame.BUCKET_DEFS.find((b) => b.id === buckets[0]) || {}).label || "×1"}）` },
      { idx: 4, label: `最右桶（目前：${(BubbleGame.BUCKET_DEFS.find((b) => b.id === buckets[4]) || {}).label || "🔥FEV"}）` },
    ].forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pb-side-pill" + (activeBucketSide === s.idx ? " active" : "");
      btn.textContent = s.label;
      btn.addEventListener("click", () => {
        activeBucketSide = s.idx;
        renderPinballEditor(engine, onChanged);
      });
      sideSeg.appendChild(btn);
    });
    body.appendChild(sideSeg);

    const bGrid = document.createElement("div");
    bGrid.className = "pb-bucket-grid";
    BubbleGame.BUCKET_DEFS.filter((b) => b.custom).forEach((b) => {
      const unlocked = engine.save.unlockedBuckets.includes(b.id);
      const equipped = buckets[activeBucketSide] === b.id;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pb-bucket-card" + (equipped ? " equipped" : "");
      card.disabled = !unlocked && engine.save.coins < b.unlockCost;
      card.innerHTML = `
        <span class="pb-bucket-badge" style="background:${b.color};">${b.label}</span>
        <span class="pb-bucket-desc">${b.desc}</span>
        <span class="pb-bucket-state">${equipped ? "已裝備" : unlocked ? "點擊裝備" : `解鎖 💰${b.unlockCost}`}</span>
      `;
      card.addEventListener("click", () => {
        if (engine.buyOrEquipBucket(activeBucketSide, b.id)) {
          if (onChanged) onChanged();
          renderPinballEditor(engine, onChanged);
        }
      });
      bGrid.appendChild(card);
    });
    body.appendChild(bGrid);

    // 4. 守門員默契升級
    const kLv = engine.save.keeperLv || 1;
    const kCost = engine.getKeeperUpgradeCost();
    const kBox = document.createElement("div");
    kBox.className = "upgrade-item";
    kBox.style.marginTop = "12px";
    kBox.innerHTML = `
      <div class="pb-gadget-ico" style="background:linear-gradient(135deg,#38bdf8,#6366f1);">🧤</div>
      <div class="upgrade-info">
        <div class="upgrade-title">寵物守門默契 <span class="lv-pill">Lv.${kLv}/5</span></div>
        <div class="upgrade-desc">3 隻未出戰寵物自動分區守門：基礎頂回率 ${Math.min(90, 34 + (kLv - 1) * 8)}%（每級提升移速、機率與反彈力道）</div>
      </div>
    `;
    if (kLv < 5) {
      const kb = document.createElement("button");
      kb.type = "button";
      kb.className = "g-btn g-btn--amber g-btn--sm";
      kb.disabled = engine.save.coins < kCost;
      kb.textContent = `💰 ${kCost}`;
      kb.addEventListener("click", () => {
        if (engine.upgradeKeeper()) {
          if (onChanged) onChanged();
          renderPinballEditor(engine, onChanged);
        }
      });
      kBox.appendChild(kb);
    } else {
      const mx = document.createElement("span");
      mx.className = "max-badge";
      mx.textContent = "MAX";
      kBox.appendChild(mx);
    }
    body.appendChild(kBox);
  }

  function resetSelection() {
    selectedSlot = null;
  }

  BubbleGame.PinballEditor = { render: renderPinballEditor, resetSelection };
})(window);
