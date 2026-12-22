# 第 1 階段：把原型搬進正式遊戲 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 正式遊戲的首頁換成原型那一台直式機台，玩法、數值、新手關跟原型一模一樣，而且規則和模擬可以在 node 裡自動測試。

**Architecture:** 原型單檔照功能拆成約 15 個一般 `<script>` 檔（不包 IIFE，最上層的 `const`／`let`／`function` 在各檔之間共用，等於原型原本的一個大區塊）。規則和模擬的檔案不碰 DOM，node 用 `vm` 依序載入就能跑模擬器。用固定亂數種子，把原型和新程式的模擬結果逐局比對，一樣才算搬完。最後刪掉舊的雙機台程式、用不到的素材和舊存檔（Task 9）。

**Tech Stack:** 原生 JavaScript（無打包）、Canvas 2D、`localStorage`、node（`vm`、`node:assert`）、預裝的 Playwright（`require('playwright')`）。

**Spec:** `docs/superpowers/specs/2026-12-22-repo-integration-design.md`（玩法數值另見 `2026-12-21-100-stage-plan-design.md`、`2026-12-21-meta-balance-endgame-design.md`）。這份計畫只做 spec 第 9 節的第 1 階段（已包含原本的「收尾」）；第 2～4 階段做到時各寫一份計畫。

## Global Constraints

- 沒有打包工具；`index.html` 用 `<script src>` 依序載入。
- 存檔只用 `localStorage`；新 key 是 `bubblePin.v1`。舊存檔不搬移：遊戲啟動時刪掉 `bubble_incremental_save_v3`、`bubble_incremental_save_v2`、`bubble_incremental_phase1_save_v1`（不讀內容）。
- `src/core/`、`src/rules/`、`src/sim/`、`src/save.js` 的檔案在最上層和模擬會跑到的函式裡都不能碰 `document`、`window`、canvas。
- 搬程式碼時一律**原封不動**搬，只能做本計畫列出的修改（E1–E7）。亂數呼叫的先後順序不能變。
- 手機直式優先；邏輯座標 360×720（原型的 `W`、`H`）。
- 素材路徑改成 repo 的 `assets/sliced/...`，不新增圖檔。
- 介面文字是繁體中文，照原型原文。
- 測試指令：node 測試 `node tests/<name>.js`；Playwright 測試需先在 repo 根目錄 `python3 -m http.server 8771`（背景），跑完 `pkill -f "http.server 8771"`。

**允許的修改（只有這些）：**
- **E1** 拿掉原型 `<script>` 裡包住全部程式的 `{ … }` 區塊。
- **E2** `tick()` 第一行 `$('pauseBtn').style.display=…` 移到 `src/ui/result.js` 的 `syncPauseBtn()`，由主迴圈在 `tick` 之前呼叫。
- **E3** `fire()` 裡的 `if(!SIM&&!tutCanFire())return;` 改成 `if(!SIM&&FIRE_GATE&&!FIRE_GATE())return;`；`if(!SIM&&TUT&&TUT_STEPS[TUT.i].aimAt)S.cur='red';` 改成 `if(!SIM&&AFTER_FIRE)AFTER_FIRE();`。`src/sim/bubbles.js` 宣告 `let FIRE_GATE=null,AFTER_FIRE=null;`，新手關在 `tutStart()` 設定、`tutFinish()` 清回 `null`。
- **E4** `persist()` 拿掉雲端存檔（`cloudDoc`、`cloudOK`、`writing`、`window.claude` 整段），改成寫 `localStorage` 後呼叫 `if(ON_SAVED)ON_SAVED();`；`src/save.js` 宣告 `let ON_SAVED=null;`，`src/main.js` 設成更新 `#hSave` 文字的函式（只剩「進度存在這台裝置的瀏覽器」一種說法）。
- **E5** `SAVE_KEY` 改成 `'bubblePin.v1'`。
- **E6** 拿掉「測試版只開 1–20 關」：改成照順序解鎖（Task 6）。
- **E7** 測試按鈕只在網址有 `?debug=1` 時顯示；彈珠速度移到「設定」（Task 6）。

## Review Focus

1. **舊存檔還在的玩家打開新版**：舊 key 被刪掉，金幣從 0 開始、新手關照常開始，不能有錯誤 → Task 6 加測試。
2. **新 key 裡是殘缺或舊格式的資料**（例如只有 `{"coins":5}`）→ 不能壞掉，`normalize()` 補齊；金幣保留，新手關照常開始 → Task 6 加測試。
3. **瀏覽器不讓寫 `localStorage`**（Safari 無痕模式 `setItem` 丟錯）→ 遊戲照樣能玩，不能有頁面錯誤 → Task 5 加測試。
4. **電腦寬螢幕**（1280×800）：畫面置中，瞄準、工坊拖曳、小精靈位置一樣準 → Task 5 的新手關流程在手機和電腦尺寸各跑一次。
5. **新手關第 1 步按 Esc／P** → 會暫停，「繼續」按得到，新手關照常往下走 → Task 5 加測試。

---

## 檔案對照（原型行號以 Task 1 存進 repo 的 `tools/prototype/index.html` 為準）

| 新檔 | 搬原型哪幾行 | 主要全域名稱 |
|---|---|---|
| `src/core/const.js` | 147–157、190（`hashN`）、395（`clone`） | `W H R D ROWH TOP DEAD COLORS MR G REST SPEEDS SPD CANNON HR PEG_R PEG_CAP ZONE hashN clone` |
| `src/rules/catalog.js` | 158–174、299–336、377–387 | `PT PT_ORDER PT_ALL partStats kills lvCap upCost HT HT_ORDER HT_ALL FEAT SHOP_FEAT totalStars has nextFeat partCap holeCap bpSlots chStars GATE gateOK maxStage holeStats` |
| `src/rules/stages.js` | 175–189、191、207–264、337–352、429–438（表格和 `GIM_*`）、449（`stoneRate`） | `TRAITS … traitOf traitOf0 TR FL GUST MAX_STAGE isBoss chapterOf BOSSES MOVES bossDef HARASS LANE UPPER_Y EXTRA stageConds stageConds0 checkCond EXPT BREF EXP tRatio targetOf targetOf0 stageDef STAR2 STAR3 starsFor colorOf modOf matchable GIM_CH GIM_RATE GIM_ALL GIM_INFO stoneRate` |
| `src/rules/endgame.js` | 192–206、1170–1175（`PEARL_SHOP` 資料） | `HARD hubHard DAILY DAILY_RULES DR_KEYS dayKey dailyOf PEARL_SHOP` |
| `src/save.js` | 354–364（`let P` 那行只留 `P`，拿掉雲端變數）、396–405（`normalize`）；365–376 是雲端存檔和 `saveNote`，不搬，但裡面讀 `localStorage` 的那段要搬 | `defaultPegs defaultBp defaultProg SAVE_KEY P persist normalize ON_SAVED` |
| `src/sim/marbles.js` | 388–394、579–650 | `HOLES PEGS PARTS applyLayout spawnMarble stepMarbles kick segEnds segBounce spinBounce bounce EFF_CAP scoreHole partScore` |
| `src/sim/bubbles.js` | 410–428、439–448、450–578、716–727 | `S pendingSpawn stage mode curBp MIX newGame idleBoard gimmicksOf placeSpecials fillRow present pick … aim downAt clampA fire stepShot land tickGimmicks xyk popAt flood floating roomForRow addRow check end crabOK bossLeft bossStarLines FIRE_GATE AFTER_FIRE` |
| `src/sim/boss.js` | 651–715 | `bossDamage bossHit bossStep bossMarble projStep lostMarble` |
| `src/sim/blueprint.js` | 265–292（`autoFix`）、801–809（`validAt`） | `autoFix validAt` |
| `src/sim/run.js` | 1076（`SIM`）、1082–1101（`tick`，去掉 E2 那行）、1258–1272（`botAim`、`simRun`） | `SIM tick botAim simRun` |
| `src/render/draw.js` | 406–409（`IM`，路徑改 `assets/sliced/...`）、853–1004、1102–1107 | `$ cv ctx ui sc ox oy resize sprite bub draw… drawStarBar` |
| `src/ui/workshop.js` | 762–800、810–852 | `E NAMEK openWorkshop objList objR … stepEdit saveBp` |
| `src/ui/result.js` | 728–761（`finish`）、1077–1081（暫停） | `finish pauseGame resumeGame quitGame syncPauseBtn` |
| `src/ui/panels.js` | 293–298（`fixBp condsHtml`）、1119–1169、1176–1240 | `curPanel showPanel hidePanels renderHub renderPearlShop renderShop chooseBp startStage ov showOver hideOver` |
| `src/ui/tutorial.js` | 1008–1075 | `TUT cvP elP findBtn TUT_DEST TUT_STEPS tutStart tutEnter tutGo tutFinish tutCanFire placeRing tutPoll` |
| `src/main.js` | 1005–1007（主迴圈，加呼叫 `syncPauseBtn()`）、1108–1118（輸入）、1241–1257（按鈕、啟動）、1273（`window.__proto` 測試入口） | `last loop pt …` |

`index.html` 的 `<head>`／`<body>` 標記照原型 1–146 行（CSS 移到 `src/style.css`），載入順序：`core/const` → `rules/catalog` → `rules/stages` → `rules/endgame` → `save` → `sim/marbles` → `sim/bubbles` → `sim/boss` → `sim/blueprint` → `sim/run` → `render/draw` → `ui/workshop` → `ui/result` → `ui/panels` → `ui/tutorial` → `main`。node 只載入前 10 個（到 `sim/run`）。

如果某一行在表裡找不到歸屬，放進「第一個用到它的檔」，並在該檔頂端註解寫原型行號。

---

### Task 1: 原型和比對基準存進 repo

**Files:**
- Create: `tools/prototype/index.html`（原型最後一版，原樣）
- Create: `tests/lib/builds.js`
- Create: `tools/make_parity.js`
- Create: `tests/fixtures/parity.json`（由腳本產生）

**Interfaces:**
- Produces: `tests/lib/builds.js` 匯出 `build(c, stars?, opt?) -> {holes, parts, pegs, lv, kills}`、`mulberry32(seed) -> () => number`；`tests/fixtures/parity.json` 是陣列，每筆 `{n, hard, seed, c, result:{score, win, made, landed, lost, fired, maxY, hp}}`。

- [ ] **Step 1：複製原型**
  來源：`/tmp/claude-0/s/976296921594/scratchpad/proto/index.html`。如果這個暫存檔已經不在，用 `read_artifact` 讀 slug `22cf6fc4-1bf4-4d89-9928-8212428c2d53`（最新版是 2026-12-21 那版）存成同一個檔。確認：`grep -c "" tools/prototype/index.html` 是 `1276`，而且有 `function tutPoll`、`const STAR2=1.6,STAR3=2.5`。

- [ ] **Step 2：寫 `tests/lib/builds.js`**
  `build()` 的內容和原型模擬用的 `simlib.js` 相同，但洞口上限表是 `CAPS=[[6,3],[26,4],[62,5],[115,6]]`、預設 2 個洞；`stars` 預設 `20*(c-1)+10`。`mulberry32`：

```js
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
```

- [ ] **Step 3：寫 `tools/make_parity.js`**
  用 Playwright 開 `http://localhost:8771/tools/prototype/index.html`，先呼叫 `window.__proto._skipTut()`。每一筆：在頁面裡把 `Math.random` 換成 `mulberry32(seed)`，再呼叫 `window.__proto.simRun(n, build(c), hard?{hard:true}:{})`，取結果的 8 個欄位。
  案例（共 27 筆，seed 1、2、3）：一般 `n=1,11,31,61,91`（`c=chapterOf(n)`）、Boss `n=10,100`、深淵 `n=105`（`c=10`）、困難 `n=41`（`hard:true`）。

- [ ] **Step 4：產生基準並檢查**
  Run：`python3 -m http.server 8771 &` → `node tools/make_parity.js > tests/fixtures/parity.json`（`tools/prototype/` 在 Task 9 刪掉前都要留著） → `node -e "const a=require('./tests/fixtures/parity.json');console.log(a.length,a.filter(x=>x.result.score>0).length)"`
  Expected：`27 27`。再跑一次產生到 `/tmp` 比對，兩次內容要完全一樣（證明有種子就固定）。

- [ ] **Step 5：Commit**
  `git add tools/prototype/index.html tools/make_parity.js tests/lib/builds.js tests/fixtures/parity.json` → `git commit -m "Add prototype reference and parity baseline"`

---

### Task 2: 常數、規則、存檔可以在 node 載入

**Files:**
- Create: `src/core/const.js`、`src/rules/catalog.js`、`src/rules/stages.js`、`src/rules/endgame.js`、`src/save.js`
- Create: `tests/lib/load.js`
- Test: `tests/rules.test.js`

**Interfaces:**
- Produces：`tests/lib/load.js` 匯出 `NODE_FILES`（第 1～10 個檔的路徑陣列）、`load(files = NODE_FILES) -> {ctx, ev(expr: string): any}`。`load` 建一個 `vm` context（**不要**傳入宿主的 `Math`／`JSON`，用 context 自己的），提供假的 `localStorage`（`getItem/setItem/removeItem`，存在物件裡），依序 `vm.runInContext` 每個檔；`ev` 在同一個 context 執行字串並回傳結果。檔案還沒建立時跳過不載（讓 Task 2 只載自己的 5 個檔）。
- 全域名稱見上面檔案對照表。

- [ ] **Step 1：寫失敗的測試 `tests/rules.test.js`**

```js
const assert=require('node:assert');const {load}=require('./lib/load');const {ev}=load();
const t=(name,f)=>{try{f();console.log('ok  ',name);}catch(e){console.log('FAIL',name,e.message);process.exitCode=1;}};
t('目標分數',()=>{assert.equal(ev('stageDef(1).target'),900);assert.equal(ev('stageDef(21).target'),1850);assert.equal(ev('stageDef(41).target'),3900);assert.equal(ev('stageDef(61).target'),8250);});
t('泡泡數',()=>{assert.equal(ev('stageDef(1).shots'),25);assert.equal(ev('stageDef(21).shots'),24);assert.equal(ev('stageDef(41).shots'),23);assert.equal(ev('stageDef(61).shots'),22);});
t('Boss 血量',()=>{assert.equal(ev('bossDef(10).hp'),60);assert.equal(ev('bossDef(50).hp'),150);assert.equal(ev('bossDef(100).hp'),315);assert.equal(ev('bossDef(110).hp'),350);assert.equal(ev('bossDef(10).bref'),6000);assert.equal(ev('bossDef(100).bref'),33000);});
t('星數',()=>{assert.equal(ev('starsFor(1549,1550)'),0);assert.equal(ev('starsFor(2480,1550)'),2);assert.equal(ev('starsFor(3875,1550)'),3);});
t('升級價',()=>{assert.equal(ev('upCost("hole","p100",1)'),225);assert.equal(ev('upCost("hole","p300",1)'),420);});
t('條件與特性',()=>{assert.deepEqual(ev('JSON.parse(JSON.stringify(stageConds(31)))'),[{t:'minPegs',n:28},{t:'lane'}]);assert.equal(ev('traitOf(12)'),'windL');});
t('新存檔',()=>{assert.equal(ev('holeCap()'),2);assert.equal(ev('P.bps[0].holes.length'),2);assert.equal(ev('P.tut'),0);assert.equal(ev('SAVE_KEY'),'bubblePin.v1');});
t('存檔寫入新 key',()=>{ev('persist()');assert.ok(ev('localStorage.getItem("bubblePin.v1")').includes('"coins"'));});
```

- [ ] **Step 2：跑測試確認失敗**
  Run：`node tests/rules.test.js`
  Expected：每一項 `FAIL`（`stageDef is not defined` 之類）。

- [ ] **Step 3：照對照表把原型的程式搬進 5 個檔**
  只做 E1、E4、E5。`save.js` 最上層要有 `P=defaultProg();normalize();` 讀存檔的那段（原型讀 `localStorage` 的部分），讀不到或解析失敗就用預設值。

- [ ] **Step 4：跑測試確認通過**
  Run：`node tests/rules.test.js`
  Expected：8 行全部 `ok`，exit code 0。

- [ ] **Step 5：Commit**
  `git add src/core src/rules src/save.js tests/lib/load.js tests/rules.test.js` → `git commit -m "Port prototype rules and save into node-loadable files"`

---

### Task 3: 模擬器搬家，逐局比對一模一樣

**Files:**
- Create: `src/sim/marbles.js`、`src/sim/bubbles.js`、`src/sim/boss.js`、`src/sim/run.js`
- Test: `tests/sim_parity.test.js`

**Interfaces:**
- Consumes：Task 1 的 `parity.json`、`build`、`mulberry32`；Task 2 的 `load`。
- Produces：`simRun(n, build, opts) -> {maxY, grid, score, target, win, rescued, need, made, landed, lost, shots, time, hp, fired, bl}`（跟原型同）；`FIRE_GATE`、`AFTER_FIRE`（E3）。

- [ ] **Step 1：寫失敗的測試 `tests/sim_parity.test.js`**
  對 `parity.json` 每一筆：`const {ctx,ev}=load();` 把 `mulberry32` 的原始碼注入 context，`ev('Math.random=mulberry32('+seed+')')`，再 `ev('simRun('+n+','+JSON.stringify(build(c))+','+(hard?'{hard:true}':'{}')+')')`，8 個欄位都要 `assert.deepEqual` 等於基準。另加一項：`ev('S={boss:null};JSON.stringify(gimmicksOf(31))')` 等於 `'["crab"]'`。印出 `27/27 一致` 才算過。

- [ ] **Step 2：跑測試確認失敗**
  Run：`node tests/sim_parity.test.js`
  Expected：`simRun is not defined`。

- [ ] **Step 3：照對照表搬 4 個檔，套用 E2、E3**
  `tick` 裡 `stepEdit`、`finish` 只在 `mode==='edit'`／`!SIM` 時才會用到，在 node 不會被呼叫，保持原樣引用即可。

- [ ] **Step 4：跑測試確認通過**
  Run：`node tests/sim_parity.test.js`
  Expected：`27/27 一致`、exit code 0。如果不一致：先檢查有沒有改到亂數呼叫順序（多呼叫或少呼叫 `Math.random`）；找不到原因才改用 spec 5 的統計比對（200 局，過關率、平均分數、Boss 勝率差距都在 3 個百分點內），並在 spec 第 5 節記下是哪一處。

- [ ] **Step 5：Commit**
  `git add src/sim tests/sim_parity.test.js` → `git commit -m "Port simulator; seeded runs match prototype"`

---

### Task 4: 藍圖檢查和自動修正

**Files:**
- Create: `src/sim/blueprint.js`
- Test: `tests/autofix.test.js`

**Interfaces:**
- Produces：`autoFix(bp, conds) -> bp`、`validAt(kind, idx, x, y, r, bp?) -> string|null`（`bp` 不給時用工坊的 `E.bp`）。

- [ ] **Step 1：寫失敗的測試 `tests/autofix.test.js`**
  在 node context 裡（`Math.random=mulberry32(7)`）做 8 張藍圖：`defaultBp()`、`P.bps[0]`，再 6 張「隨機拿掉 40%～4% 的釘子、加 4 個零件（bumper×2、flip、gem）、加 ammo／time／p300 洞」（同原型 pt19）。對 `HARD=false` 第 11–160 關、`HARD=true` 第 11–100 關，只要 `stageConds(n)` 不是空的，就跑 `autoFix` 再用 `checkCond` 檢查。斷言：成功數 = 總數，而且總數是 `2400`。

- [ ] **Step 2：跑測試確認失敗**
  Run：`node tests/autofix.test.js` → Expected：`autoFix is not defined`。

- [ ] **Step 3：照對照表搬 `src/sim/blueprint.js`**，並把它加進 `NODE_FILES`（`sim/run` 之前）。

- [ ] **Step 4：跑測試確認通過**
  Run：`node tests/autofix.test.js` → Expected：`2400/2400`，exit 0。再跑 `node tests/rules.test.js && node tests/sim_parity.test.js` 仍全過。

- [ ] **Step 5：Commit**
  `git add src/sim/blueprint.js tests/autofix.test.js tests/lib/load.js` → `git commit -m "Port blueprint validation and auto-fix"`

---

### Task 5: 首頁換成原型，可以玩、新手關可以走完

**Files:**
- Modify: `index.html`（整個換成原型版面）、`src/style.css`（換成原型 CSS）
- Create: `src/render/draw.js`、`src/ui/workshop.js`、`src/ui/result.js`、`src/ui/panels.js`、`src/ui/tutorial.js`、`src/main.js`
- Test: `tests/ui_flow.js`

**Interfaces:**
- Consumes：Task 2–4 全部全域名稱。
- Produces：`syncPauseBtn()`；`window.__proto`（跟原型相同的測試入口：`simRun, _start, _end, _skipTut, _shoot, _shootAt, chooseBp, openWorkshop, autoFix, stageConds, checkCond, setHard, defaultBp`，以及 `P S E TUT DAILY mode` 的 getter）。

- [ ] **Step 1：寫失敗的 Playwright 測試 `tests/ui_flow.js`**
  跑 4 個情境，任何一個有 `pageerror` 就失敗：
  1. **新手關（手機）**：`devices['iPhone 13']`，清空 `localStorage` 後開首頁，照原型 pt23 的動作走完（切背景暫停→按繼續、拖曳到一半放開射擊、按「好！下一步」、讓彈珠落洞、暫停繼續、下一步、拖洞口進圈、試跑、存檔、升級、返回、第 1 關、選藍圖）。斷言：`__proto.TUT` 是 `null`、`P.tut===1`、`mode==='play'`、`#fairy` 隱藏。
  2. **新手關（電腦）**：viewport 1280×800，同一套動作。斷言同上。
  3. **新手關按 Esc**：開始後立刻按 `Escape`，斷言 `S.paused===true`，按「繼續」後 `S.paused===false`，再射一發對準 `TUT.spot` 後 `TUT.i===1`（Review Focus 5）。
  4. **一般一關**：`_skipTut()`、`_start(12)`，把 `S.score` 設成 `S.target*1.8`、`S.shots=0`，1.5 秒後結算視窗標題是 `第 12 關過關！`，星數文字是 `★★☆`；按「主選單」回到主選單。
  5. **不能寫存檔**：`addInitScript` 讓 `Storage.prototype.setItem` 丟錯，開首頁、`_skipTut()`、`_start(1)` 玩 3 秒，斷言沒有 `pageerror`（Review Focus 3）。
  另外斷言首頁沒有載入 `three.min.js`（`document.querySelector('script[src*="three"]')===null`）。

- [ ] **Step 2：跑測試確認失敗**
  Run：`python3 -m http.server 8771 &` → `node tests/ui_flow.js`
  Expected：失敗（舊首頁沒有 `__proto`）。

- [ ] **Step 3：搬畫面和介面程式**
  照對照表；`index.html` 照原型標記、載入順序照上面。`IM` 的路徑：`bubble_*` → `assets/sliced/bubbles/`、`ball_*`、`peg_shell`、`floor_beach` → `assets/sliced/pinball/`、`launcher_*` → `assets/sliced/ui/launcher/`。新手關在 `tutStart()` 設定 `FIRE_GATE=tutCanFire`、`AFTER_FIRE=()=>{if(TUT&&TUT_STEPS[TUT.i].aimAt)S.cur='red';}`，`tutFinish()` 清成 `null`。`persist()` 寫入失敗時要接住錯誤、不中斷遊戲（Review Focus 3）。`manifest.webmanifest` 先不動。

- [ ] **Step 4：跑測試確認通過**
  Run：`node tests/ui_flow.js` → Expected：5 個情境都 `ok`、`errors []`。

- [ ] **Step 5：Commit**
  `git add index.html src/style.css src/render src/ui src/main.js tests/ui_flow.js` → `git commit -m "Replace home page with the single-board game"`

---

### Task 6: 正式版規則：照順序解鎖、測試按鈕藏起來、清掉舊存檔

**Files:**
- Modify: `src/rules/stages.js`、`src/ui/panels.js`、`src/ui/result.js`、`src/main.js`、`index.html`
- Test: `tests/ui_flow.js`（加情境）

**Interfaces:**
- Produces：`clearOldSaves()`（在 `src/save.js`，啟動時在讀新存檔之前呼叫，`removeItem` 三個舊 key，丟錯就忽略）；`stageOpen(n: number, hard: boolean) -> boolean`（在 `src/rules/catalog.js`）：`n===1 || (星數表[n-1]||0)>0`，而且 `gateOK(n, hard)`；`DEBUG`（`src/main.js`，`/[?&]debug=1/.test(location.search)`）。

- [ ] **Step 1：加失敗的測試情境到 `tests/ui_flow.js`**
  6. **照順序解鎖**：`_skipTut()` 後回主選單，第 1 關按鈕可按、第 2 關 `disabled`；`P.stars[1]=1` 後重畫主選單，第 2 關可按；第 10 關（Boss）在第 1–9 關合計 14 顆星時 `disabled` 並顯示 `★14/15`，15 顆時可按。主選單不再出現「測試版」字樣。打完第 1 關的結算視窗「下一關」要能進第 2 關。
  7. **測試按鈕**：一般網址 `#tCheat`、`#tSkip`、`#tDay`、`#tReset`、`#tTut` 都看不到；`?debug=1` 時看得到。主選單有「⚙️ 設定」區，裡面的「彈珠速度」按鈕三段切換（原本／慢一點／更慢），預設顯示「慢一點」。
  8. **舊存檔被清掉**（Review Focus 1）：開頁前在 `localStorage` 放三個舊 key（例如 `bubble_incremental_save_v3 = '{"coins":77}'`），開頁後三個都是 `null`、`P.coins===0`、新手關有開始、沒有錯誤。
  9. **殘缺的新存檔**（Review Focus 2）：開頁前放 `bubblePin.v1 = '{"coins":5}'`，開頁沒有錯誤、`P.coins===5`、新手關有開始（`TUT.i===0`）。

- [ ] **Step 2：跑測試確認新情境失敗**
  Run：`node tests/ui_flow.js` → Expected：情境 6、7 失敗（8、9 可能已經過）。

- [ ] **Step 3：實作 E6、E7 和 `clearOldSaves()`**
  拿掉 `OPEN_STAGE`、`openMax()` 和所有「測試版」文字（包括 `finish()` 裡「恭喜打完測試版第 1–20 關」）；主選單 100 關都顯示，沒開的顯示 `🔒` 並 `disabled`。結算的「下一關」用 `stageOpen`。困難模式的關卡格同樣用 `stageOpen(n,true)`。測試區整塊只在 `DEBUG` 時顯示；速度按鈕移到新的「⚙️ 設定」區（一般玩家看得到）。

- [ ] **Step 4：跑全部測試**
  Run：`node tests/rules.test.js && node tests/sim_parity.test.js && node tests/autofix.test.js && node tests/ui_flow.js`
  Expected：全部通過。

- [ ] **Step 5：Commit**
  `git add src index.html tests/ui_flow.js` → `git commit -m "Sequential unlock, hide debug tools, drop old saves"`

---

### Task 7: 後期內容回歸測試（深淵、困難、每日、珍珠、機關）

**Files:**
- Test: `tests/ui_endgame.js`
- Modify：只有測試失敗時才改相關的 `src/ui/*.js`

**Interfaces:**
- Consumes：`window.__proto`，網址加 `?debug=1` 才有測試按鈕。

- [ ] **Step 1：寫 `tests/ui_endgame.js`**（照原型 pt13–pt17，打開 `http://localhost:8771/index.html?debug=1`，每段開始前 `_skipTut()`）
  - **深淵**：按「直接打完 100 關」後主選單出現深淵卡；`_start(101)` 打贏後 `P.abyss.best===101`；第 110 層打倒 Boss 後 `P.pearls` 增加 3、`P.abyss.cp===111`；輸掉時按鈕是 `從第 111 層重來`。
  - **困難**：打完 100 關後切到困難模式，第 11 關目標是一般的 1.5 倍（四捨五入到 50），藍圖條件比一般多 1 條；拿到 3 星後 `P.hstars[11]===3`；金色星累計到 10 顆時珍珠 +2。
  - **珍珠商店**：有 30 顆珍珠時可以買龍宮寶箱、漩渦、藍圖第 4 格、金色洞框，買完 `bpSlots()===4`。
  - **每日**：`maxStage()>=30` 才出現；連續按「換到明天」再打贏 7 天，第 7 天珍珠 +4；中間跳過一天後連續天數歸 0。
  - **機關**：第 21、31、41、51、61、71、81 關開局的泡泡裡分別有冰凍、寄居蟹、鎖鏈、變色、霧、增生、倒數（看 `S.grid` 的值有沒有含 `|ice`、`crab`、`|chain`、`|cham`、`|fog`、`|grow`、`|cd`）。
  任何一段有 `pageerror` 就失敗。

- [ ] **Step 2：跑測試**
  Run：`node tests/ui_endgame.js` → Expected：5 段都 `ok`。有失敗就對照 `tools/prototype/index.html` 找出搬漏的地方，修好再跑。

- [ ] **Step 3：Commit**
  `git add tests/ui_endgame.js src` → `git commit -m "Endgame regression tests for the ported game"`

---

### Task 8: 平衡報表搬進 repo

**Files:**
- Create: `tests/balance.js`

**Interfaces:**
- Consumes：`load`、`build`（不設種子，用真亂數）。

- [ ] **Step 1：寫 `tests/balance.js`**
  參數 `node tests/balance.js [章節清單] [每章一般局數=27] [Boss 局數=12]`。每章：一般關跑第 `10(c-1)+1+(i%9)` 關，記 1／2／3 星比例；Boss 關跑第 `10c` 關，記勝率和 2／3 星比例（用結果的 `bl`）。印出像下面的表，並在以下情況 exit code 1：任何一章 1 星比例 < 50%，或 Boss 勝率不在 30%～90% 之間。

```
ch1 ★96% ★★78% ★★★56% | Boss 勝45% ★★30% ★★★0%
```

- [ ] **Step 2：跑一次全部 10 章**
  Run：`node tests/balance.js 1,2,3,4,5,6,7,8,9,10`
  Expected：exit 0；數字和 `2026-12-21-meta-balance-endgame-design.md` 4.10 節的表大致相同（機器人亂瞄，同一章差 15 個百分點內都算正常）。

- [ ] **Step 3：Commit**
  `git add tests/balance.js` → `git commit -m "Add balance report script"`

---

### Task 9: 刪掉舊程式、用不到的素材，更新 App 名稱

**Files:**
- Delete：`src/data.js`、`src/layout.js`、`src/assets.js`、`src/.gitkeep`、`src/game/`、`src/pinball/`、`src/vendor/`、`tests/pinball_sim.test.js`、`tests/gameplay_replay.js`、`tools/palette_v5.py`、`tools/preview.html`、`tools/prototype/`（比對基準已存在 `tests/fixtures/parity.json`；原型本身留在 git 紀錄和原型網頁）、`tools/make_parity.js`、`audio/`、`assets/backgrounds/`、`assets/maps/`、`assets/sliced/bosses/`、`assets/sliced/ui/core_dark/`、`assets/sliced/ui/core_light/`、`assets/sliced/ui/modals/`、`assets/sliced/ui/game_title_logo.webp`、`assets/sliced/ui/launcher/*_dark.webp`、`assets/sliced/pinball/` 裡除了 `ball_soda.webp`、`ball_gold.webp`、`floor_beach.webp`、`peg_shell.webp` 以外的檔、`assets/sliced/bubbles/` 裡除了 `bubble_red/blue/yellow/bomb/rainbow.webp` 和 `bubble_rainbow.png` 以外的檔。
- Keep：`src/audio.js`、`assets/sliced/characters/`、`assets/sliced/ui/badges/`、`assets/sliced/vfx/`、`tools/build_webp.py`、`docs/art/gemini_asset_prompts.md`。
- Modify：`manifest.webmanifest`（`name`「泡泡彈珠合體」、`short_name`「泡泡彈珠」、`background_color` `#f6ebd2`、`theme_color` `#c98b3e`）；`index.html` 的 `<title>` 改成「泡泡彈珠合體」。
- Test：`tests/assets_refs.test.js`

- [ ] **Step 1：寫失敗的測試 `tests/assets_refs.test.js`**（node）
  - 掃 `index.html`、`src/**/*.js`、`src/style.css`、`manifest.webmanifest` 裡所有 `assets/...` 和 `src/...` 路徑，每一個都要真的存在。
  - `src/game`、`src/pinball`、`src/vendor`、`src/data.js` 不存在。
  - `manifest.webmanifest` 的 `name` 是 `泡泡彈珠合體`。

- [ ] **Step 2：跑測試確認失敗**
  Run：`node tests/assets_refs.test.js` → Expected：舊資料夾還在、manifest 名稱不對。

- [ ] **Step 3：`git rm -r` 上面列的檔案，改 manifest 和標題**

- [ ] **Step 4：跑全部測試**
  Run：`node tests/assets_refs.test.js && node tests/rules.test.js && node tests/sim_parity.test.js && node tests/autofix.test.js && node tests/ui_flow.js && node tests/ui_endgame.js && node tests/balance.js 1,5,10`
  Expected：全部通過（`sim_parity` 只讀 `parity.json`，不需要原型檔）。

- [ ] **Step 5：Commit**
  `git add -A src tests tools assets audio manifest.webmanifest index.html` → `git commit -m "Remove old dual-board game, unused assets and old saves"`

---

## 完成時

- 四個 node 測試、兩個 Playwright 測試全部通過。
- 在 repo 根目錄開 `index.html`（經由 `python3 -m http.server`）可以從新手關一路玩到第 1 關。
- 推到分支 `claude/nifty-bell-ngswmm`。
- 在 spec 第 9 節第 1 階段後面註明「完成」和日期。
