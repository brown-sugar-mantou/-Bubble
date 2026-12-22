// 真的在瀏覽器裡玩：新手關全流程、暫停、結算、解鎖、設定、存檔。node tests/ui_flow.js [情境名稱的一部分]
const assert=require('node:assert');const {run,G,PHONE,DESK,SMALL}=require('./lib/page');
const X='window.__proto';
const enter=pg=>G(pg,()=>window.__proto._skipTut());
async function tutorial(pg){
  const tap=s=>pg.click(s),step=()=>G(pg,()=>window.__proto.TUT?window.__proto.TUT.i:'done');
  const to=n=>pg.waitForFunction(n=>window.__proto.TUT&&window.__proto.TUT.i>=n,n,{timeout:40000});
  const box=await pg.locator('#cv').boundingBox(),sc=box.height/720,X=x=>box.x+x*sc,Y=y=>box.y+y*sc;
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
  await tap('#sBack');await tap('#hStages button >> nth=0');await tap('#pList .card >> nth=0');await pg.waitForTimeout(400);
  const r=await G(pg,()=>({t:window.__proto.TUT,tut:window.__proto.P.tut,m:window.__proto.mode,f:document.getElementById('fairy').style.display,saved:JSON.parse(localStorage.getItem('bubblePin.v1')).tut}));
  assert.deepEqual(r,{t:null,tut:1,m:'play',f:'none',saved:1});
}
const finish=(pg,k)=>G(pg,k=>{const S=window.__proto.S;S.score=Math.round(S.target*k)+5;S.shots=0;},k).then(()=>pg.waitForSelector('#over',{state:'visible'}));
const btn=(pg,n)=>G(pg,n=>{const b=[...document.querySelectorAll('#hStages > button')][n-1];return {dis:b.disabled,txt:b.innerText.replace(/\s+/g,'')};},n);
const hub=pg=>G(pg,()=>window.__proto.showPanel('hub'));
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
 ['一般關結算',SMALL,async pg=>{await enter(pg);await G(pg,()=>window.__proto._start(12));await finish(pg,1.8);
   assert.equal(await pg.textContent('#ovT'),'第 12 關過關！');assert.equal(await pg.textContent('#ovS'),'★★☆');
   await pg.click('#ovBtns button:has-text("主選單")');assert.equal(await pg.isVisible('#hub'),true);
   assert.equal(await G(pg,()=>!!document.querySelector('script[src*="three"]')),false);}],
 ['不能寫存檔',SMALL,async pg=>{await enter(pg);assert.match(await pg.textContent('#hSave'),/不讓網頁存檔/);
   await G(pg,()=>window.__proto._start(1));for(let i=0;i<4;i++){await G(pg,()=>window.__proto._shoot());await pg.waitForTimeout(700);}
   assert.ok(await G(pg,()=>window.__proto.S.fired)>=3);},{init:()=>{Storage.prototype.setItem=()=>{throw new Error('QuotaExceeded');};}}],
 ['照順序解鎖',SMALL,async pg=>{await enter(pg);
   assert.equal((await btn(pg,1)).dis,false);assert.equal((await btn(pg,2)).dis,true);assert.match((await btn(pg,2)).txt,/🔒/);
   assert.equal(await G(pg,()=>document.querySelectorAll('#hStages > button:not(.card)').length),100);
   assert.doesNotMatch(await pg.innerText('#hub'),/測試/);
   await G(pg,()=>window.__proto._start(1));await finish(pg,1);await pg.click('#ovBtns button:has-text("下一關")');assert.match(await pg.textContent('#pTitle'),/第 2 關/);
   await hub(pg);assert.equal((await btn(pg,2)).dis,false);assert.equal((await btn(pg,3)).dis,true);
   await G(pg,()=>{const P=window.__proto.P;for(let i=1;i<=9;i++)P.stars[i]=i<=5?2:1;});await hub(pg);
   let b=await btn(pg,10);assert.equal(b.dis,true);assert.match(b.txt,/★14\/15/);
   await G(pg,()=>{window.__proto.P.stars[9]=2;});await hub(pg);b=await btn(pg,10);assert.equal(b.dis,false);assert.equal((await btn(pg,11)).dis,true);
   await G(pg,()=>{const P=window.__proto.P;P.stars[10]=1;});await hub(pg);assert.equal((await btn(pg,11)).dis,false);
   // 前 9 關有 15 顆但第 9 關沒過：Boss 還不能打
   await G(pg,()=>{const P=window.__proto.P;P.stars={};for(let i=1;i<=8;i++)P.stars[i]=2;});await hub(pg);assert.equal((await btn(pg,10)).dis,true);}],
 ['測試按鈕藏起來',SMALL,async pg=>{await enter(pg);for(const id of ['tCheat','tSkip','tDay','tReset','tTut'])assert.equal(await pg.isVisible('#'+id),false,id);
   assert.match(await pg.innerText('#hub'),/⚙️ 設定/);const sp=()=>pg.textContent('#tSpd');
   assert.match(await sp(),/慢一點/);await pg.click('#tSpd');assert.match(await sp(),/更慢/);await pg.click('#tSpd');assert.match(await sp(),/原本/);await pg.click('#tSpd');assert.match(await sp(),/慢一點/);}],
 ['debug 網址看得到測試按鈕',SMALL,async pg=>{await enter(pg);for(const id of ['tCheat','tSkip','tDay','tReset','tTut'])assert.equal(await pg.isVisible('#'+id),true,id);},{query:'?debug=1'}],
 ['舊存檔被清掉',SMALL,async pg=>{const r=await G(pg,()=>({l:Object.keys(localStorage).filter(k=>/incremental/.test(k)),c:window.__proto.P.coins,i:window.__proto.TUT.i}));assert.deepEqual(r,{l:[],c:0,i:0});},
   {init:()=>{for(const k of ['bubble_incremental_save_v3','bubble_incremental_save_v2','bubble_incremental_phase1_save_v1'])localStorage.setItem(k,'{"coins":77}');}}],
 ['殘缺的新存檔',SMALL,async pg=>{const r=await G(pg,()=>({c:window.__proto.P.coins,i:window.__proto.TUT.i,b:window.__proto.P.bps.length}));assert.deepEqual(r,{c:5,i:0,b:1});},{init:()=>localStorage.setItem('bubblePin.v1','{"coins":5}')}],
 ['內容壞掉的新存檔',SMALL,async pg=>{assert.equal(await G(pg,()=>window.__proto.TUT.i),0);await enter(pg);assert.equal((await btn(pg,1)).dis,false);},{init:()=>localStorage.setItem('bubblePin.v1','{"stars":null,"bps":[],"owned":null,"lv":null}')}],
]);
