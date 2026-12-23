// 真的在瀏覽器裡玩：新手關全流程、暫停、結算、解鎖、設定、存檔。node tests/ui_flow.js [情境名稱的一部分]
const assert=require('node:assert');const {run,G,PHONE,DESK,SMALL}=require('./lib/page');
const X='window.__proto';
const enter=pg=>G(pg,()=>window.__proto._skipTut());
async function tutorial(pg){
  const tap=s=>pg.click(s),step=()=>G(pg,()=>window.__proto.TUT?window.__proto.TUT.i:'done');
  const to=n=>pg.waitForFunction(n=>window.__proto.TUT&&window.__proto.TUT.i>=n,n,{timeout:40000});
  const box=await pg.locator('#cv').boundingBox(),sc=box.height/720,k=await G(pg,()=>BK),X=x=>box.x+(180+(x-180)*k)*sc,Y=y=>box.y+(720-(720-y)*k)*sc;
  assert.equal(await step(),0,'一開始就要進新手關');
  // 切到背景會自動暫停，回來要能按繼續
  await G(pg,()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{value:false,configurable:true});});
  await tap('#ovBtns button:has-text("繼續")');assert.equal(await G(pg,()=>window.__proto.S.paused),false);
  const sp=await G(pg,()=>window.__proto.TUT.spot),hx=180+(sp.x-180)*.5,hy=676+(sp.y-676)*.5;
  await pg.mouse.move(X(180),Y(556));await pg.mouse.down();await pg.mouse.move(X(hx),Y(hy),{steps:5});await pg.mouse.up();
  await tap('#tGo');await to(2);
  for(let k=0;k<80&&await step()===2;k++){if(!await G(pg,()=>window.__proto.S.shot))await G(pg,()=>window.__proto._shoot());await pg.waitForTimeout(400);}
  await to(3);await tap('#pauseBtn');await tap('#ovBtns button:has-text("繼續")');
  await tap('#ovBtns button:has-text("下一步")');await to(5);await pg.waitForTimeout(300);
  const [h,d]=await G(pg,()=>[window.__proto.E.bp.holes[0],window.__proto.TUT.dest]);
  await pg.mouse.move(X(h.x),Y(h.y));await pg.mouse.down();await pg.mouse.move(X(d[0]+8),Y(d[1]-6),{steps:8});await pg.mouse.up();
  await to(6);await tap('#edTrial');await to(7);await tap('#edSave');await to(8);await tap('#sList button:has-text("升級")');await to(9);
  await tap('#nMap');await tap('#hStages button >> nth=0');await tap('#pGo');await pg.waitForTimeout(400);
  const r=await G(pg,()=>({t:window.__proto.TUT,tut:window.__proto.P.tut,m:window.__proto.mode,f:document.getElementById('fairy').style.display,saved:JSON.parse(localStorage.getItem('bubblePin.v1')).tut}));
  assert.deepEqual(r,{t:null,tut:1,m:'play',f:'none',saved:1});
}
const finish=(pg,k)=>G(pg,k=>{const S=window.__proto.S;S.score=Math.round(S.target*k)+5;S.shots=0;},k).then(()=>pg.waitForSelector('#over',{state:'visible'}));
const btn=(pg,n)=>G(pg,n=>{const b=[...document.querySelectorAll('#hStages > .node')][n-1];return {dis:b.disabled,txt:b.innerText.replace(/\s+/g,'')};},n);
const hub=pg=>G(pg,()=>window.__proto.showPanel('hub'));
const until=async f=>{for(let i=0;i<100;i++){if(f())return;await new Promise(r=>setTimeout(r,100));}throw new Error('等不到：'+f);};
const login=async pg=>{await pg.waitForFunction(()=>AUTH.fb&&!AUTH.busy);await pg.click('#hGoogle');};
// 假的 Firebase：cloud＝雲端原有的進度，stars／coins＝這台的進度
async function fake(pg,cloud,stars,coins,tut=1){const C={doc:cloud?{json:JSON.stringify(Object.assign({v:2,t:1000},cloud)),t:1000}:null,sets:0,uid:'u1',fail:false};
  await pg.exposeFunction('fbLoad',()=>{if(C.fail)throw new Error('offline');return C.doc;});await pg.exposeFunction('fbSave',(json,t,base)=>{if(C.fail)throw new Error('offline');if(C.doc&&C.doc.t!==base)return C.doc;C.doc={json,t};C.sets++;return null;});await pg.exposeFunction('fbUid',()=>C.uid);
  await pg.route('**/vendor/firebase/bridge.js*',r=>r.fulfill({contentType:'text/javascript',body:`let cb,u=localStorage.fakeU?{uid:localStorage.fakeU,name:'小明'}:null;export const watch=f=>{cb=f;setTimeout(()=>f(u));};export const signIn=async()=>{localStorage.fakeU=await fbUid();u={uid:localStorage.fakeU,name:'小明'};cb(u);};export const logOut=async()=>{delete localStorage.fakeU;cb(null);};export const load=()=>fbLoad();export const save=(uid,j,t,b)=>fbSave(j,t,b);`}));
  await G(pg,([s,c,k])=>{const P=window.__proto.P;P.stars=s;P.coins=c;P.tut=k;if(k)persist();},[stars,coins,tut]);await pg.reload();await pg.waitForFunction(()=>window.__proto);return C;}
run([
 ['新手關（手機）',PHONE,tutorial],
 ['新手關（電腦）',DESK,tutorial],
 ['新手關暫停鍵',SMALL,async pg=>{
   await pg.keyboard.press('Escape');assert.equal(await G(pg,()=>window.__proto.S.paused),true,'Esc 要能暫停');
   await pg.click('#ovBtns button:has-text("繼續")');assert.equal(await G(pg,()=>window.__proto.S.paused),false);
   await pg.keyboard.press('p');assert.equal(await G(pg,()=>window.__proto.S.paused),true,'P 要能暫停');
   await pg.keyboard.press('Escape');assert.equal(await G(pg,()=>window.__proto.S.paused),false,'再按一次要能繼續');
   await G(pg,()=>window.__proto._shootAt(window.__proto.TUT.spot.x,window.__proto.TUT.spot.y));
   await pg.waitForFunction(()=>window.__proto.TUT.i===1);}],
 ['特別關：準備頁、玩、計分牌、暫停、結算、地圖',SMALL,async pg=>{await enter(pg);await G(pg,()=>{for(let i=1;i<=100;i++)P.stars[i]=2;for(let i=10;i<100;i+=10)(P.bossKills=P.bossKills||{})[i]=1;delete P.stars[8];window.ERR=[];addEventListener('error',e=>ERR.push(e.message));});
   for(const [n,name,line] of [[4,'點燈籠','全亮'],[8,'賓果','6 條'],[14,'糖葫蘆','4 串'],[24,'撈金魚','24 隻'],[34,'找鑰匙','3 把']]){await G(pg,n=>{hideOver();chooseBp(n);},n);const t=await pg.innerText('#pick');assert.ok(t.includes(name)&&t.includes(line),n+t);
     const b=await pg.locator('#pGo').boundingBox(),v=pg.viewportSize();assert.ok(b.y+b.height<=v.height,n+' 開始鍵要看得到');await pg.click('#pGo');
     for(let k=0;k<3;k++){await G(pg,()=>window.__proto._shoot());await pg.waitForTimeout(450);}assert.equal(await G(pg,()=>S.goal.id),await G(pg,n=>GOAL_AT[n],n));
     await pg.click('#pauseBtn');assert.ok((await pg.innerText('#over')).includes(name));await pg.click('#ovBtns button:has-text("繼續")');}
   // 沒做到一顆星：可以直接重來；做滿三顆星：馬上過關
   await G(pg,()=>{S.goal.n=0;S.shots=0;S.marbles=[];S.spawnQ=[];S.shot=null;});await pg.waitForSelector('#over',{state:'visible'});assert.ok((await pg.innerText('#over')).includes('還差 1 把'));
   await pg.click('#ovBtns button:has-text("再試一次")');assert.deepEqual(await G(pg,()=>[mode,stage]),['play',34]);
   const last=await G(pg,()=>P.bps[0].last);await G(pg,()=>{hideOver();startStage(8);for(const i of [0,1,2,3,4,5])scoreHole(HOLES[i],{gold:false});for(const i of [6,7,8])scoreHole(HOLES[i],{gold:false});});await pg.waitForSelector('#over',{state:'visible'});
   assert.equal(await G(pg,()=>P.stars[8]),3);assert.match(await pg.innerText('#over'),/賓果 8 條/);assert.equal(await G(pg,()=>P.bps[0].last),last,'固定機台的分數不算進玩家的藍圖');
   await G(pg,()=>{hideOver();startStage(3);S.score=9999;S.shots=0;});await pg.waitForSelector('#over',{state:'visible'});await pg.click('#ovBtns button:has-text("下一關")');assert.match(await pg.textContent('#pTitle'),/第 4 關/,'特別關先看說明');
   await hub(pg);assert.equal(await G(pg,()=>[...document.querySelectorAll('#hStages > .node')].filter((b,i)=>GOAL_AT[i+1]&&b.querySelector('em .ic')).length),20);assert.deepEqual(await G(pg,()=>ERR),[]);}],
 ['一般關結算',SMALL,async pg=>{await enter(pg);await G(pg,()=>window.__proto._start(12));await G(pg,()=>{S.score=S.lines[1]-1;S.shots=0;});await pg.waitForSelector('#over',{state:'visible'});assert.equal(await pg.textContent('#ovS'),'★☆☆','差一分就不是兩顆星');
   await G(pg,()=>{hideOver();startStage(12);S.score=S.lines[1];S.shots=0;});await pg.waitForSelector('#over',{state:'visible'});assert.ok((await pg.textContent('#ovP')).includes(String(await G(pg,()=>starLines(12)[2]))));
   assert.equal(await pg.textContent('#ovT'),'第 12 關過關！');assert.equal(await pg.textContent('#ovS'),'★★☆');
   await pg.click('#ovBtns button:has-text("地圖")');assert.equal(await pg.isVisible('#hub'),true);
   assert.equal(await G(pg,()=>!!document.querySelector('script[src*="three"]')),false);}],
 ['不能寫存檔',SMALL,async pg=>{await enter(pg);await pg.click('#hSet');assert.match(await pg.textContent('#hSave'),/不讓網頁存檔/);
   await G(pg,()=>window.__proto._start(1));for(let i=0;i<4;i++){await G(pg,()=>window.__proto._shoot());await pg.waitForTimeout(700);}
   assert.ok(await G(pg,()=>window.__proto.S.fired)>=3);},{init:()=>{Storage.prototype.setItem=()=>{throw new Error('QuotaExceeded');};}}],
 ['射擊手感：取消、交換、連點',SMALL,async pg=>{await enter(pg);await G(pg,()=>{window.__proto._start(3);S.banner=null;});
   const [ox,oy,sc]=await G(pg,()=>{const r=document.getElementById('cv').getBoundingClientRect();return [r.left,r.top,r.width/360];}),at=(x,y)=>G(pg,([x,y])=>[180+(x-180)*BK,720-(720-y)*BK],[x,y]).then(([a,b])=>[ox+a*sc,oy+b*sc]),mv=async(x,y)=>pg.mouse.move(...await at(x,y),{steps:4}),fired=()=>G(pg,()=>S.fired);
   await mv(180,676);await pg.mouse.down();await mv(120,300);assert.equal(await G(pg,()=>aimCancel()),false);await mv(182,674);assert.equal(await G(pg,()=>aimCancel()),true);await pg.mouse.up();assert.equal(await fired(),0,'拖回砲台＝取消');
   await mv(150,300);await pg.mouse.down();await mv(180,676);await pg.mouse.up();assert.equal(await fired(),0,'從外面拖回來也是取消');
   const q=()=>G(pg,()=>[S.cur,S.queue[0]]);await G(pg,()=>{S.cur='red';S.queue[0]='blue';});await mv(180,676);await pg.mouse.down();await pg.mouse.up();assert.deepEqual(await q(),['blue','red']);await mv(230,696);await pg.mouse.down();await pg.mouse.up();assert.deepEqual(await q(),['red','blue'],'點旁邊那顆也能換');
   await G(pg,()=>{S.grid=new Map();S.shift=0;for(let r=0;r<3;r++)for(let c=0;c<cols(r);c++)S.grid.set(key(r,c),r||c?'blue':'red');S.cur=S.queue[0]=S.queue[1]='red';});await mv(180,300);await pg.mouse.down();await pg.mouse.up();await mv(100,300);await pg.mouse.down();await pg.mouse.up();assert.equal(await fired(),1,'第一發還在飛');await pg.waitForFunction(()=>S.fired===2,null,{timeout:3000});}],
 ['沒過關：直接重來，或換機台',SMALL,async pg=>{await enter(pg);await G(pg,()=>window.__proto._start(1));await finish(pg,0);await pg.click('#ovBtns button:has-text("再試一次")');assert.equal(await G(pg,()=>window.__proto.mode),'play');await finish(pg,0);await pg.click('#ovBtns button:has-text("換機台")');assert.match(await pg.textContent('#pTitle'),/第 1 關/);
   await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=11;i++)P.stars[i]=3;P.bossKills={10:1};window.__proto._start(9);});await finish(pg,1);await pg.click('#ovBtns button:has-text("下一關")');assert.match(await pg.textContent('#pTitle'),/第 10 關/,'Boss 先看準備頁');
   await G(pg,()=>{window.__proto._start(11);window.__proto.P.bps[0].pegs.length=3;});await finish(pg,1);await pg.click('#ovBtns button:has-text("下一關")');assert.match(await pg.textContent('#pTitle'),/第 12 關/,'機台不符合條件先跳準備頁');}],
 ['照順序解鎖',SMALL,async pg=>{await enter(pg);
   assert.equal((await btn(pg,1)).dis,false);assert.equal((await btn(pg,2)).dis,true);assert.match((await btn(pg,2)).txt,/🔒/);
   assert.equal(await G(pg,()=>document.querySelectorAll('#hStages > .node').length),100);
   assert.doesNotMatch(await pg.innerText('#hub'),/測試/);
   await G(pg,()=>window.__proto._start(1));await finish(pg,1);await pg.click('#ovBtns button:has-text("下一關")');assert.deepEqual(await G(pg,()=>[window.__proto.mode,S.state,stage]),['play','play',2],'符合條件就直接開打');
   await hub(pg);assert.equal((await btn(pg,2)).dis,false);assert.equal((await btn(pg,3)).dis,true);
   await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=9;i++)P.stars[i]=i<=5?2:1;});await hub(pg);
   let b=await btn(pg,10);assert.equal(b.dis,true);assert.match(b.txt,/★14\/15/);
   await G(pg,()=>{window.__proto.P.stars[9]=2;});await hub(pg);b=await btn(pg,10);assert.equal(b.dis,false);assert.equal((await btn(pg,11)).dis,true);
   await G(pg,()=>{const P=window.__proto.P;P.stars[10]=1;});await hub(pg);assert.equal((await btn(pg,11)).dis,false);
   // 前 9 關有 15 顆但第 9 關沒過：Boss 還不能打
   await G(pg,()=>{const P=window.__proto.P;P.stars={};for(let i=1;i<=8;i++)P.stars[i]=2;});await hub(pg);assert.equal((await btn(pg,10)).dis,true);}],
 ['寵物：打倒 Boss 解鎖、選擇、放大招、重開還在',PHONE,async pg=>{await enter(pg);await pg.click('#nPets');assert.equal(await pg.locator('.pet.lock').count(),4);
   await G(pg,()=>{for(let i=1;i<=30;i++)P.stars[i]=2;delete P.stars[10];delete P.stars[20];__proto._start(5);});await pg.waitForTimeout(150);assert.equal(await pg.isVisible('#petBtn'),false,'沒寵物就沒有按鈕');
   await G(pg,()=>{__proto._start(10);__proto._end(true);});assert.match(await pg.innerText('.newPet'),/水手小貓/);assert.equal(await pg.locator('.newPet button').count(),0,'第一隻自動出場');
   await G(pg,()=>{__proto._start(20);__proto._end(true);});await pg.click('.newPet button');assert.equal(await G(pg,()=>P.pet),'shiba');
   await G(pg,()=>{__proto._start(20);__proto._end(true);});await pg.waitForSelector('#over',{state:'visible'});assert.equal(await pg.locator('.newPet').count(),0,'重打不再出現');
   await pg.click('#ovBtns button:has-text("地圖")');await pg.click('#nPets');assert.equal(await pg.locator('.pet.lock').count(),2);await pg.click('[data-pet="cat"] button');assert.match(await pg.innerText('[data-pet="cat"] button'),/出場中/);
   await pg.reload();await pg.waitForFunction(()=>window.__proto);assert.equal(await G(pg,()=>petNow()),'cat');
   await G(pg,()=>chooseBp(5));await pg.click('.petRow button[aria-label="元氣赤柴"]');await pg.click('#pGo');await pg.waitForSelector('#petBtn');assert.equal(await pg.isDisabled('#petBtn'),true);
   const f=await G(pg,()=>{S.charge=100;return [S.grid.size,S.shots,S.pet];});assert.equal(f[2],'shiba');await pg.waitForSelector('#petBtn.rdy');await pg.click('#petBtn',{force:true});
   const g=await G(pg,()=>[S.grid.size,S.shots,S.petUses,P.petUsed]);assert.ok(g[0]<f[0]);assert.deepEqual(g.slice(1),[f[1],1,1],'放大招不能順便射一發');
   await pg.click('#pauseBtn');await G(pg,()=>{S.charge=100;});assert.equal(await G(pg,()=>petUlt()),false,'暫停不能放');}],
 ['徽章：開格子、買、裝卸、進關生效、重開還在',PHONE,async pg=>{await enter(pg);const row=k=>pg.locator('[data-badge="'+k+'"] button');await G(pg,()=>{P.coins=20000;});await pg.click('#nBadges');assert.equal(await row('gold').isDisabled(),true,'40 顆星才開');
   await G(pg,()=>{P.bonusStars=95;showPanel('badges');});await row('gold').click();await row('wall').click();assert.equal(await G(pg,()=>P.coins),16500);assert.equal(await G(pg,()=>P.badges.on.join()),'gold,wall','買了有空格就裝上');
   await row('ammo').click();assert.match(await row('ammo').innerText(),/格子滿了/);await row('wall').click();await row('ammo').click();assert.equal(await G(pg,()=>P.badges.on.join()),'gold,ammo');
   await pg.reload();await pg.waitForFunction(()=>window.__proto);assert.equal(await G(pg,()=>badgesOn().join()),'gold,ammo');
   await G(pg,()=>{P.coins=0;__proto._start(5);});assert.equal(await G(pg,()=>S.shots-stageDef(5).shots),2);await G(pg,()=>{S.score=1000;S.bonusCoins=40;__proto._end(true);});await pg.waitForSelector('#over',{state:'visible'});assert.equal(await G(pg,()=>P.coins),140);
   await G(pg,()=>{hideOver();showPanel('badges');});await pg.click('#bSlots button >> nth=0');assert.equal(await G(pg,()=>P.badges.on.join()),'ammo');}],
 ['音效：點一下才啟動、開關、切到背景停、重開還在',PHONE,async pg=>{assert.equal(await G(pg,()=>AUDIO.state.ctx),'running','按了開始遊戲就要有聲音');await pg.waitForFunction(()=>AUDIO.state.music&&AUDIO.state.kit);await enter(pg);
   const heard=await G(pg,async()=>{const got=new Set(),f=ON_EV;ON_EV=(n,...a)=>{got.add(n);f(n,...a);};__proto._start(5);for(let k=0;k<24&&!(got.has('peg')&&got.has('pop'));k++){__proto._shoot();for(let i=0;i<240;i++)tick(1/60);}spawnMarble(HOLES[0].x,HOLES[0].y-14);S.marbles.at(-1).vx=0;for(let i=0;i<120;i++)tick(1/60);ON_EV=f;const bad=[...got].filter(n=>!AUDIO.names.includes(n)&&!FXE[n]);return {got:[...got],bad};});
   for(const n of ['shoot','bub','pop','marble','peg','hole'])assert.ok(heard.got.includes(n),n);assert.deepEqual(heard.bad,[]);
   const n0=await G(pg,()=>{let n=0;const f=ON_EV;ON_EV=()=>n++;simRun(3,{holes:[{t:'p100',x:180,y:600}],pegs:P.bps[0].pegs},{});ON_EV=f;return n;});assert.equal(n0,0,'模擬跑關不能出聲');
   await G(pg,()=>{hideOver();__proto._start(5);});await pg.click('#pauseBtn');await pg.click('#ovSnd [data-k="snd"]');await pg.click('#ovSnd [data-k="bgm"]');assert.deepEqual([await pg.getAttribute('#ovSnd [data-k="bgm"]','aria-checked'),await pg.getAttribute('#ovSnd [data-k="snd"]','aria-checked')],['false','false']);assert.equal(await G(pg,()=>AUDIO.state.music),false);
   await pg.reload();await pg.waitForFunction(()=>window.__proto);await pg.click('#hGo');assert.deepEqual(await G(pg,()=>[P.snd,P.bgm,AUDIO.state.ctx]),[0,0,null],'都關掉就不啟動');
   await pg.click('#hSet');assert.equal(await pg.getAttribute('#setSnd [data-k="snd"]','aria-checked'),'false');await pg.click('#setSnd [data-k="bgm"]');await pg.waitForFunction(()=>AUDIO.state.music);
   await G(pg,()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});await pg.waitForFunction(()=>AUDIO.state.ctx==='suspended'&&!AUDIO.state.music);
   await G(pg,()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});await pg.waitForFunction(()=>AUDIO.state.ctx==='running'&&AUDIO.state.music);}],
 ['換音樂、換音效套組：立刻換、每個檔案都能播、重開還在',SMALL,async pg=>{await enter(pg);await pg.click('#hSet');
   for(const k of ['B','C','D','E','F','A','B','C','D']){await pg.click('#setSnd [data-song]');await pg.waitForFunction(k=>AUDIO.state.song===k&&AUDIO.state.music,k);}
   for(const k of ['wood','bell','water','classic','wood','bell']){await pg.click('#setSnd [data-kit]');await pg.waitForFunction(k=>AUDIO.state.kit===k,k);}
   assert.match(await pg.innerText('#setSnd'),/海邊度假[\s\S]*鈴鐺/);await pg.click('#setSnd [data-k="bgm"]');assert.equal(await G(pg,()=>AUDIO.state.music),false);await pg.click('#setSnd [data-song]');await pg.waitForFunction(()=>AUDIO.state.song==='E');assert.equal(await G(pg,()=>P.bgm),1,'選了歌就打開音樂');
   const bad=await G(pg,async()=>{const r=[];for(const k in KITS)for(const n of AUDIO.names){const a={hole:[180,600,{pts:100},false],pop:[180,200,1,3],peg:[180,500,400],star:[0],boom:[180,200,0]}[n]||[180,300],d=(await AUDIO.offline(1,[[.05,n,...a]],null,k)).getChannelData(0);let p=0;for(const v of d)p=Math.max(p,Math.abs(v));if(!(p>.015&&p<1))r.push(k+'/'+n+' '+p);}return r;});assert.deepEqual(bad,[],'每個聲音都要聽得到、不能爆音');
   await pg.reload();await pg.waitForFunction(()=>window.__proto);assert.deepEqual(await G(pg,()=>[P.song,P.kit]),['E','bell']);await G(pg,()=>{__proto._start(5);});await pg.click('#pauseBtn');await pg.click('#ovSnd [data-song]');await pg.waitForFunction(()=>AUDIO.state.song==='F');assert.match(await pg.innerText('#ovSnd'),/廟會熱鬧/);
   assert.deepEqual(await G(pg,()=>{const o=repair({song:'x',kit:7});return [o.song,o.kit];}),['A','classic'],'壞掉的選擇用預設');}],
 ['測試按鈕藏起來',SMALL,async pg=>{await enter(pg);for(const id of ['tCheat','tSkip','tDay','tReset','tTut'])assert.equal(await pg.isVisible('#'+id),false,id);
   await pg.click('#hSet');assert.doesNotMatch(await pg.innerText('#set'),/速度/);}],
 ['debug 網址看得到測試按鈕',SMALL,async pg=>{await enter(pg);await pg.click('#hSet');for(const id of ['tCheat','tSkip','tDay','tReset','tTut'])assert.equal(await pg.isVisible('#'+id),true,id);},{query:'?debug=1'}],
 ['舊存檔被清掉',SMALL,async pg=>{const r=await G(pg,()=>({l:Object.keys(localStorage).filter(k=>/incremental/.test(k)),c:window.__proto.P.coins,i:window.__proto.TUT.i}));assert.deepEqual(r,{l:[],c:0,i:0});},
   {init:()=>{for(const k of ['bubble_incremental_save_v3','bubble_incremental_save_v2','bubble_incremental_phase1_save_v1'])localStorage.setItem(k,'{"coins":77}');}}],
 ['殘缺的新存檔',SMALL,async pg=>{const r=await G(pg,()=>({c:window.__proto.P.coins,i:window.__proto.TUT.i,b:window.__proto.P.bps.length}));assert.deepEqual(r,{c:5,i:0,b:1});},{init:()=>localStorage.setItem('bubblePin.v1','{"coins":5}')}],
 ['內容壞掉的新存檔',SMALL,async pg=>{assert.equal(await G(pg,()=>window.__proto.TUT.i),0);await enter(pg);assert.equal((await btn(pg,1)).dis,false);},{init:()=>localStorage.setItem('bubblePin.v1','{"stars":null,"bps":[],"owned":null,"lv":null}')}],
 // ---- 檢查員找到的情況 ----
 ['新手關：試跑後又動到機台不會卡',SMALL,async pg=>{
   const to=n=>pg.waitForFunction(n=>window.__proto.TUT.i>=n&&window.__proto.TUT.ok<=0,n,{timeout:40000});
   const box=await pg.locator('#cv').boundingBox(),sc=box.height/720,k=await G(pg,()=>BK),X=x=>box.x+(180+(x-180)*k)*sc,Y=y=>box.y+(720-(720-y)*k)*sc,drag=async(x,y,a,b)=>{await pg.mouse.move(X(x),Y(y));await pg.mouse.down();await pg.mouse.move(X(a),Y(b),{steps:6});await pg.mouse.up();};
   const hole=()=>G(pg,()=>[window.__proto.E.bp.holes[0].x,window.__proto.E.bp.holes[0].y]);
   await G(pg,()=>{window.__proto.TUT.i=4;window.tutEnter();});await pg.click('#ovBtns button:has-text("下一步")');await to(5);
   await drag(...await hole(),...await G(pg,()=>window.__proto.TUT.dest));await to(6);await pg.click('#edTrial');await to(7);
   const [x,y]=await hole();await drag(x,y,x-12,y-4);assert.equal(await G(pg,()=>window.__proto.E.trialOK),false);
   await pg.click('#edTrial');await pg.waitForFunction(()=>window.__proto.E.trialOK,null,{timeout:40000});await pg.click('#edSave');await to(8);}],
 ['新手關：暫停步驟連按 Esc 不會卡',SMALL,async pg=>{await G(pg,()=>{window.__proto.TUT.i=3;window.tutEnter();});
   for(let i=0;i<3;i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(i===1?450:150);}
   await pg.waitForTimeout(1200);await pg.keyboard.press('Escape');await pg.waitForTimeout(1300);
   for(let i=0;i<2;i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(100);}
   await pg.click('#ovBtns button:has-text("下一步")');await pg.waitForFunction(()=>window.__proto.TUT.i===5);}],
 ['新手關：重來不會多拿金幣',SMALL,async pg=>{const gift=()=>G(pg,()=>{window.__proto.TUT.i=8;window.tutEnter();return window.__proto.P.coins;});
   assert.equal(await gift(),300);await pg.click('#sList button:has-text("升級")');const c=await G(pg,()=>window.__proto.P.coins);await pg.reload();await pg.waitForFunction(()=>window.__proto);await pg.click('#hGo');assert.equal(await gift(),c);
   // 洞口已經在目標位置：要換一個目標
   await G(pg,()=>{window.__proto.P.bps[0].holes[0]={t:'p100',x:180,y:604};window.openWorkshop(0);window.__proto.TUT.i=5;window.tutEnter();});
   assert.ok(await G(pg,()=>Math.hypot(window.__proto.TUT.dest[0]-180,window.__proto.TUT.dest[1]-604))>40);}],
 ['從每日和困難去工坊，回來還是原本那關',SMALL,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=40;i++)P.stars[i]=3;P.bossKills={100:1};while(P.bps.length<3)P.bps.push(JSON.parse(JSON.stringify(P.bps[0])));});await hub(pg);
   for(const a of ['0,false,true','11,true'])  {await G(pg,a=>{const v=a==='11,true'?[11,true]:[0,false,true];window.__proto.chooseBp(...v);window.__proto.P.bps[0].pegs=[];if(window.__proto.DAILY)window.__proto.DAILY.rule='holes3';window.__proto.P.bps[0].holes=[1,2,3,4].map(i=>({t:'p100',x:i*70,y:604}));},a);
     const title=await pg.textContent('#pTitle').then(t=>t.split('：')[0]);
     await G(pg,a=>{const o=window.dailyOf;if(a!=='11,true')window.dailyOf=()=>Object.assign(o(),{rule:'holes3'});window.__proto.chooseBp(...(a==='11,true'?[11,true]:[0,false,true]));},a);
     await pg.click('#pList .card >> nth=0');assert.equal(await pg.isVisible('#pGo'),false,'不符合條件的機台不能開始');await pg.click('#pList button:has-text("去工坊改")');
     if(a!=='11,true'){const o=await pg.$$eval('#edTrait option',a=>a.map(x=>x.textContent));assert.equal(o.length,2,'只列自由試跑和每日那關');assert.match(o[1],/每日挑戰/);assert.match(await pg.innerText('#edCond'),/洞最多 3/);}
     await pg.click('#edCancel');assert.equal((await pg.textContent('#pTitle')).split('：')[0],title);await hub(pg);}}],
 ['第 4 格藍圖工坊選得到',SMALL,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;P.bonusStars=200;P.pb.bp4=1;while(P.bps.length<4)P.bps.push(JSON.parse(JSON.stringify(P.bps[0])));window.openWorkshop(0);});
   assert.match(await pg.innerText('#edCount'),/釘/);await pg.click('#edTabs button >> nth=3');assert.equal(await G(pg,()=>window.__proto.E.i),3);}],
 ['地圖一打開就看得到目前這關和開放的模式',SMALL,async pg=>{await enter(pg);
   const seen=s=>G(pg,s=>{const b=document.querySelector(s).getBoundingClientRect(),t=document.getElementById('hTop').getBoundingClientRect().bottom,n=document.getElementById('nav').getBoundingClientRect().top;return b.height>0&&b.top>=t-2&&b.bottom<=n+2;},s);
   assert.ok(await seen('[data-n="1"]'));assert.equal(await pg.isVisible('#hHard'),false);
   await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=35;i++)P.stars[i]=2;});await hub(pg);assert.ok(await seen('.daily'),'每日');assert.ok(await seen('.node.cur'),'目前這關');assert.equal(await pg.getAttribute('.node.cur','data-n'),'36');assert.match(await pg.textContent('#hTitle'),/第 4 章/);
   await G(pg,()=>{document.getElementById('hScroll').scrollTop=1e5;});await pg.waitForFunction(()=>/第 1 章/.test(document.getElementById('hTitle').textContent));assert.ok(await seen('[data-n="1"]'),'往回捲看得到第 1 關');
   await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=100;i++)P.stars[i]=2;P.bossKills={100:1};});await hub(pg);for(const s of ['.daily','.abyss','#hHard','[data-n="100"]'])assert.ok(await seen(s),s);}],
 ['電腦：滑鼠可以拖曳和滾動地圖',DESK,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=36;i++)P.stars[i]=2;});await hub(pg);const top=()=>G(pg,()=>document.getElementById('hScroll').scrollTop);
   const at=await pg.locator('.node.cur').boundingBox(),x=at.x+at.width/2,y=at.y+at.height/2,a=await top();await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x,y+150,{steps:6});await pg.mouse.up();const b=await top();assert.ok(a-b>100,'拖曳要會動 '+(a-b));assert.equal(await pg.isVisible('#pick'),false,'拖曳不能當成點關卡');
   await pg.mouse.wheel(0,300);await pg.waitForFunction(b=>document.getElementById('hScroll').scrollTop>b+200,b);await hub(pg);await pg.click('.node.cur');assert.equal(await pg.isVisible('#pick'),true,'點一下還是能開關卡');}],
 ['關卡數字對準圓面中心',DESK,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;P.stars={1:3,2:3};});await hub(pg);
   for(const [n,k] of [[1,.367],[3,.351],[4,.367]]){const r=await G(pg,n=>{const b=document.querySelector('[data-n="'+n+'"]'),q=b.getBoundingClientRect(),g=document.createRange();g.selectNodeContents(b.querySelector('b'));const c=(b.querySelector('b .ic')||g).getBoundingClientRect();return [(c.x+c.width/2-q.x)/q.width,(c.y+c.height/2-q.y)/q.height];},n);assert.ok(Math.abs(r[0]-.5)<.03&&Math.abs(r[1]-k)<.03,n+' '+r);}}],
 ['商店：風格預設傳統，海洋版可以買、可以換回來',SMALL,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;P.coins=1400;});await hub(pg);await pg.click('#hShop');assert.equal(await pg.isVisible('.skins'),false);await pg.click('#tabSkin');
   const btn=s=>pg.locator('.skin[data-skin="'+s+'"] button'),src=()=>G(pg,()=>IM.peg_shell.src);assert.equal(await btn('retro').textContent(),'使用中');assert.ok(await btn('sea').isDisabled(),'錢不夠不能買');assert.match(await src(),/retro/);
   await G(pg,()=>{window.__proto.P.coins=2000;renderShop();});await btn('sea').click();assert.deepEqual(await G(pg,()=>[P.coins,P.skin,P.skins.sea]),[500,'sea',1]);assert.match(await src(),/pinball\/peg/);assert.match(await pg.getAttribute('#nWork','src'),/pinball/);const bg=()=>G(pg,()=>[getComputedStyle(document.getElementById('home')).backgroundImage,document.querySelector('#hStages .bg').getAttribute('src')].join());await pg.click('#nMap');assert.match(await bg(),/scene\/home_bg.*sliced\/map\/map_00/);
   await pg.reload();await pg.waitForFunction(()=>window.__proto);assert.equal(await G(pg,()=>skin),'sea','重開要記得');await hub(pg);await pg.click('#hShop');await pg.click('#tabSkin');await btn('retro').click();assert.deepEqual(await G(pg,()=>[P.coins,P.skin]),[500,'retro']);await pg.click('#nMap');assert.match(await bg(),/retro\/home_bg.*retro\/map_00/);
   assert.equal(await G(pg,()=>repair({skin:'sea',skins:{}}).skin),'retro','沒買過的不能用');}],
 ['歡迎頁和底部選單',PHONE,async pg=>{assert.equal(await pg.isVisible('#home'),true);assert.equal(await G(pg,()=>window.__proto.TUT),null,'按開始之前不會進新手關');await G(pg,()=>{window.__proto.P.tut=1;window.__proto.P.stars={1:3};});
   await pg.click('#hGo');assert.equal(await pg.isVisible('#hub'),true);await pg.click('#hShop');assert.equal(await pg.isVisible('#shop'),true);await pg.click('#nPets');assert.equal(await pg.isVisible('#pets'),true);assert.equal(await pg.isVisible('#shop'),false);await pg.click('#nBadges');assert.equal(await pg.isVisible('#badges'),true);assert.equal(await pg.isVisible('#pets'),false);
   await pg.click('#hWork');assert.equal(await pg.isVisible('#ed'),true);assert.equal(await pg.isVisible('#nav'),false);await pg.click('#edCancel');await pg.click('#hSet');await pg.click('#tHome');assert.equal(await pg.isVisible('#home'),true);},{home:true}],
 ['選機台：點卡片換一台，按開始才開打',SMALL,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;P.stars={1:2};P.bonusStars=60;while(P.bps.length<3)P.bps.push(JSON.parse(JSON.stringify(P.bps[0])));P.bps[1].pegs.splice(0,5);});await hub(pg);await pg.click('[data-n="2"]');
   const px=await G(pg,()=>[...document.querySelectorAll('.bps canvas')].map(c=>c.toDataURL().length));assert.ok(px.length>=2&&px[0]>9000&&px[0]!==px[1],'縮圖要畫出各自的機台 '+px);
   await pg.click('#pList .card >> nth=1');assert.equal(await G(pg,()=>window.__proto.mode),'menu');assert.equal(await pg.isVisible('#hub'),true,'地圖留在後面');await pg.click('#pGo');assert.deepEqual(await G(pg,()=>[window.__proto.mode,PEGS.length===window.__proto.P.bps[1].pegs.length]),['play',true]);}],
 ['暫停時放開手指不會射出去',SMALL,async pg=>{await enter(pg);await G(pg,()=>window.__proto._start(1));await pg.mouse.move(195,500);await pg.mouse.down();await pg.mouse.move(200,300);await pg.keyboard.press('Escape');await pg.mouse.up();
   assert.equal(await G(pg,()=>window.__proto.S.fired),0);}],
 // 遊戲連結的環境：沒有 confirm／alert，用帳號存檔
 ['沒存檔要離開工坊，用網頁內視窗問',SMALL,async pg=>{await enter(pg);await G(pg,()=>{window.openWorkshop(0);window.__proto.E.dirty=true;});
   await pg.click('#edCancel');assert.equal(await pg.textContent('#ovT'),'還沒存檔');await pg.click('#ovBtns button:has-text("繼續編輯")');assert.equal(await pg.isVisible('#ed'),true);
   await pg.click('#edCancel');await pg.click('#ovBtns button:has-text("不存")');assert.equal(await pg.isVisible('#hub'),true);},{init:()=>{window.confirm=()=>false;window.alert=()=>{};}}],
 ['清除進度',SMALL,async pg=>{await enter(pg);await G(pg,()=>{window.__proto.P.coins=50;});await pg.click('#hSet');await pg.click('#tReset');await pg.click('#ovBtns button:has-text("確定清除")');assert.deepEqual(await G(pg,()=>[window.__proto.P.coins,window.__proto.TUT.i]),[0,0]);},{query:'#debug',init:()=>{window.confirm=()=>false;}}],
 ['帳號存檔：讀回進度、之後存回去',SMALL,async pg=>{await pg.waitForFunction(()=>window.__proto.P.coins===321&&!window.__proto.TUT);assert.equal(await pg.isVisible('#hub'),true);assert.equal(await pg.textContent('#hSave'),'');assert.equal(await pg.isVisible('#fairy'),false);
   await pg.click('#hSet');await pg.click('#setSnd [data-song]');await pg.waitForFunction(()=>window.CLOUD.sets>=1);assert.deepEqual(await G(pg,()=>{const p=JSON.parse(window.CLOUD.json);return [p.coins,p.song,p.stars[1]];}),[321,'B',3]);},
   {init:()=>{window.CLOUD={sets:0,json:JSON.stringify({v:2,t:9e12,tut:1,coins:321,stars:{1:3}})};window.claude={use:async n=>n==='user'?{id:async()=>'u1'}:{doc:()=>({get:async()=>({exists:true,data:()=>({json:window.CLOUD.json})}),set:async o=>{window.CLOUD.json=o.json;window.CLOUD.sets++;}})}};}}],
 // ---- 2.5D ----
 ['點哪裡就是哪裡（手機）',PHONE,async pg=>{await enter(pg);await G(pg,()=>{window.__proto.P.bonusStars=60;window.openWorkshop(0);window.__proto.E.tool='del';});
   for(const i of [0,6,20]){const [p,at]=await G(pg,i=>{const p=window.__proto.E.bp.pegs[i];return [p,cvP(p.x,p.y)];},i);await pg.mouse.click(at.x,at.y);assert.equal(await G(pg,p=>window.__proto.E.bp.pegs.some(q=>q.x===p.x&&q.y===p.y),p),false,'點到的釘子要被移除');}
   assert.equal(await G(pg,()=>window.__proto.E.bp.pegs.length),await G(pg,()=>window.__proto.P.bps[0].pegs.length-3));
   const r=await G(pg,()=>{const a=cvP(123,456),q=pt({clientX:a.x,clientY:a.y});return [q.x,q.y].map(v=>Math.round(v*100)/100);});assert.deepEqual(r,[123,456]);}],
 ['點哪裡就是哪裡（電腦）',DESK,async pg=>{await enter(pg);await G(pg,()=>{window.__proto.P.bonusStars=60;window.openWorkshop(0);window.__proto.E.tool='del';});
   for(const i of [0,6,20]){const [p,at]=await G(pg,i=>{const p=window.__proto.E.bp.pegs[i];return [p,cvP(p.x,p.y)];},i);await pg.mouse.click(at.x,at.y);assert.equal(await G(pg,p=>window.__proto.E.bp.pegs.some(q=>q.x===p.x&&q.y===p.y),p),false,'點到的釘子要被移除');}
   assert.equal(await G(pg,()=>window.__proto.E.bp.pegs.length),await G(pg,()=>window.__proto.P.bps[0].pegs.length-3));
   const r=await G(pg,()=>{const a=cvP(123,456),q=pt({clientX:a.x,clientY:a.y});return [q.x,q.y].map(v=>Math.round(v*100)/100);});assert.deepEqual(r,[123,456]);}],
 ['零件和釘子可以自由拖曳',PHONE,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;P.bps[0].parts=[{t:'bumper',x:180,y:560,a:0}];P.owned.bumper=1;window.openWorkshop(0);});
   const drag=async(a,b)=>{const [p,q]=await G(pg,L=>L.map(v=>cvP(v[0],v[1])),[a,b]);await pg.mouse.move(p.x,p.y);await pg.mouse.down();await pg.mouse.move(q.x,q.y,{steps:6});await pg.mouse.up();};
   const bp=()=>G(pg,()=>JSON.parse(JSON.stringify(window.__proto.E.bp)));const b0=await bp(),n=b0.pegs.length,g=b0.pegs[9];
   await drag([b0.parts[0].x,b0.parts[0].y],[g.x,g.y]);let b=await bp();assert.ok(Math.hypot(b.parts[0].x-g.x,b.parts[0].y-g.y)<4,'零件放得進釘子那一區');assert.equal(b.pegs.length,n);
   const h=b.pegs[0];await drag([h.x,h.y],[180,338]);b=await bp();assert.ok(b.pegs.some(p=>Math.hypot(p.x-180,p.y-338)<12),'0 星也能搬釘子，最上面也能放');
   {const q=b.pegs[8],o=b.pegs[15];await drag([q.x,q.y],[o.x+14,o.y+6]);b=await bp();assert.equal(b.pegs.length,n);assert.equal(await G(pg,()=>{const b=window.__proto.E.bp;return b.pegs.every((p,i)=>!validAt('peg',i,p.x,p.y,PEG_R,b));}),true,'疊到別根的安全區會自己靠到旁邊');}
   await pg.click('#edModes button:has-text("移除")');const k=b.pegs[5],at=await G(pg,k=>cvP(k.x,k.y),k);await pg.mouse.click(at.x,at.y);assert.equal((await bp()).pegs.length,n,'增減釘子還是要解鎖');}],
 ['工坊面板不會蓋到桌面',SMALL,async pg=>{await enter(pg);await G(pg,()=>{const P=window.__proto.P;P.bonusStars=300;for(const k of [...HT_ALL,...PT_ALL])P.owned[k]=1;for(let i=1;i<=69;i++)P.stars[i]=2;window.openWorkshop(0,68);});
   const r=await G(pg,()=>{const b=document.getElementById('ed').getBoundingClientRect(),c=document.getElementById('edCancel').getBoundingClientRect();return {b:b.bottom,c:c.bottom,z:cvP(0,ZONE.top).y};});assert.ok(r.b<=r.z+1&&r.c<=r.b,JSON.stringify(r));
   await pg.click('#edInv button >> nth=-1',{trial:true}).catch(()=>{});assert.ok(await G(pg,()=>{const v=document.getElementById('edInv');v.scrollLeft=999;return v.scrollLeft>0;}),'背包可以左右滑');}],
 // ---- Google 登入（假的 Firebase，雲端資料放在測試這邊）----
 ['Google：第一次登入把這台的進度存上去，之後自動存',SMALL,async pg=>{const C=await fake(pg,null,{1:3},500);await login(pg);await until(()=>C.doc&&C.sets===1);assert.equal(JSON.parse(C.doc.json).coins,500);assert.match(await pg.textContent('#hWho'),/小明.*已登入/);
   await G(pg,()=>{window.__proto.P.coins=777;persist();});await until(()=>C.sets===2);assert.equal(JSON.parse(C.doc.json).coins,777);await pg.reload();await pg.waitForFunction(()=>AUTH.ready);assert.equal(await pg.isVisible('#over'),false,'同一份進度不要再問');assert.equal(C.sets,2);},{home:true}],
 ['Google：新裝置登入就接回進度',SMALL,async pg=>{const C=await fake(pg,{stars:{1:3,2:2},coins:888,tut:1},{},0,0);await login(pg);await pg.waitForFunction(()=>window.__proto.P.coins===888&&AUTH.ready);await pg.click('#hGo');assert.equal(await pg.isVisible('#hub'),true);assert.equal(await G(pg,()=>window.__proto.TUT),null);assert.equal(C.sets,0);},{home:true}],
 ['Google：兩邊都有進度要先問',SMALL,async pg=>{const C=await fake(pg,{stars:{1:3,2:2},coins:888,tut:1},{1:1},50);await login(pg);await pg.waitForSelector('#over',{state:'visible'});assert.equal(await pg.textContent('#ovT'),'要用哪一份進度？');assert.equal(C.sets,0,'還沒選之前不能寫');assert.equal(await G(pg,()=>window.__proto.P.coins),50);
   await pg.click('#ovBtns button:has-text("用這台的")');await until(()=>C.sets===1);assert.equal(JSON.parse(C.doc.json).coins,50);
   // 別台裝置後來又存了一次：這台再存就要問，不能蓋掉
   C.doc={json:JSON.stringify({v:2,tut:1,coins:999,stars:{1:3},t:9e12}),t:9e12};await G(pg,()=>{window.__proto.P.coins=60;persist();});await pg.waitForSelector('#over',{state:'visible'});assert.equal(JSON.parse(C.doc.json).coins,999);
   await pg.click('#ovBtns button:has-text("用雲端的")');assert.equal(await G(pg,()=>window.__proto.P.coins),999);},{home:true}],
 ['Google：登出後換帳號，不會把別人的進度存進去',SMALL,async pg=>{const C=await fake(pg,null,{1:3},500);await login(pg);await until(()=>C.sets===1);await pg.click('#hGo');await pg.click('#hSet');await pg.click('#tOut');await pg.waitForFunction(()=>!AUTH.user);C.uid='u2';C.doc=null;await pg.click('#tOut');await pg.waitForSelector('#over',{state:'visible'});assert.equal(await pg.textContent('#ovT'),'這個帳號還沒有進度');assert.equal(C.doc,null);
   await pg.click('#ovBtns button:has-text("從頭開始")');await until(()=>C.doc);assert.equal(JSON.parse(C.doc.json).coins,0);},{home:true}],
 ['Google：存不上去時照樣能玩',SMALL,async pg=>{const C=await fake(pg,null,{1:3},500);C.fail=true;await login(pg);await pg.waitForFunction(()=>/暫時存不到雲端/.test(document.getElementById('hWho').textContent+AUTH.err));await pg.click('#hGo');assert.equal(await pg.isVisible('#hub'),true);C.fail=false;await G(pg,()=>resync());await until(()=>C.sets===1);},{home:true}],
 ['Google：真的 Firebase 程式載得起來',SMALL,async pg=>{await pg.waitForFunction(()=>AUTH.on&&AUTH.fb&&!document.getElementById('hGoogle').disabled);assert.equal(await pg.isVisible('#hGoogle'),true);},{home:true}],
 ['Google：claude.ai 的連結不顯示登入',SMALL,async pg=>{await pg.waitForTimeout(300);assert.equal(await pg.isVisible('#hGoogle'),false);assert.equal(await G(pg,()=>AUTH.on),false);},{home:true,init:()=>{window.claude={};}}],
]);
