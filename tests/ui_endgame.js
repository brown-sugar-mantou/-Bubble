// 後期內容：深淵、困難模式、珍珠商店、每日挑戰、各章機關。node tests/ui_endgame.js [情境名稱的一部分]
const assert=require('node:assert');const {run,G,SMALL}=require('./lib/page');
const Q={query:'?debug=1'},p=()=>window.__proto;
const all=async pg=>{await G(pg,()=>window.__proto._skipTut());await G(pg,()=>{document.getElementById('tSkip').click();window.__proto.showPanel('hub');});};
const done=(pg,win)=>G(pg,w=>window.__proto._end(w),win).then(()=>pg.waitForSelector('#over',{state:'visible'}));
const score=(pg,k)=>G(pg,k=>{const S=window.__proto.S;S.score=Math.round(S.target*k)+10;S.shots=0;},k).then(()=>pg.waitForSelector('#over',{state:'visible'}));
const get=(pg,s)=>G(pg,s=>{const P=window.__proto.P,S=window.__proto.S,E=window.__proto.E;return new Function('P','S','E','return '+s)(P,S,E);},s);
const menu=pg=>pg.click('#ovBtns button:has-text("地圖")');
const btns=pg=>pg.$$eval('#ovBtns button',b=>b.map(x=>x.textContent));
run([
 ['深淵',SMALL,async pg=>{await G(pg,()=>window.__proto._skipTut());assert.equal(await pg.isDisabled('.abyss'),true);await G(pg,()=>{document.getElementById('tSkip').click();window.__proto.showPanel('hub');});
   await pg.click('.abyss');assert.match(await pg.textContent('#pTitle'),/無盡深淵・第 101 層/);
   await G(pg,()=>window.__proto._start(101));await done(pg,true);assert.equal(await get(pg,'P.abyss.best'),101);assert.ok((await btns(pg)).includes('下一層'));
   const pearls=await get(pg,'P.pearls');await G(pg,()=>{window.__proto._start(110);window.__proto.S.boss.hp=0;});await done(pg,true);
   assert.deepEqual(await get(pg,'[P.pearls,P.abyss.cp,P.abyss.best]'),[pearls+3,111,110]);
   await G(pg,()=>window.__proto._start(115));await done(pg,false);assert.ok((await btns(pg)).includes('從第 111 層重來'));},Q],
 ['困難模式',SMALL,async pg=>{await G(pg,()=>window.__proto._skipTut());assert.equal(await pg.isVisible('#hHard'),false);await G(pg,()=>{document.getElementById('tSkip').click();window.__proto.showPanel('hub');});
   await G(pg,()=>window.__proto._start(11));const t=await get(pg,'S.target'),c=await G(pg,()=>window.__proto.stageConds(11).length);
   await G(pg,()=>window.showPanel('hub'));await pg.click('#hHard');
   const hb=n=>pg.$$eval('#hStages > .node',(b,n)=>b[n-1].disabled,n);assert.equal(await hb(1),false);assert.equal(await hb(2),true);
   await G(pg,()=>window.__proto._start(11,true));assert.equal(await get(pg,'S.target'),Math.round(t*1.5/50)*50);assert.equal(await G(pg,()=>window.__proto.stageConds(11).length),c+1);
   await score(pg,await G(pg,()=>S.lines[2]/S.lines[0]));assert.equal(await get(pg,'P.hstars[11]'),3);
   await get(pg,'P.hstars={1:3,2:3,3:3}');const pr=await get(pg,'P.pearls');await G(pg,()=>window.__proto._start(5,true));await score(pg,1);assert.equal(await get(pg,'P.pearls'),pr+2);
   await menu(pg);assert.equal(await pg.isVisible('#hub'),true);},Q],
 ['珍珠商店',SMALL,async pg=>{await G(pg,()=>window.__proto._skipTut());await pg.click('#hShop');assert.match(await pg.innerText('#sList'),/打倒第 100 關的海龍王後開放/);await pg.click('#nMap');
   await G(pg,()=>{document.getElementById('tSkip').click();window.__proto.showPanel('hub');});await pg.click('#hShop');
   for(const n of ['龍宮寶箱','漩渦','藍圖第 4 格','金色洞框'])await pg.click('#sList .row:has-text("'+n+'") button');
   assert.deepEqual(await get(pg,'[P.pearls,P.owned.dragon,P.owned.vortex,P.pb.bp4,P.pb.goldRing,P.bps.length]'),[3,1,1,1,1,4]);
   await pg.click('#nMap');await pg.click('#hWork');for(const n of ['龍宮寶箱','漩渦'])await pg.click('#edInv button:has-text("'+n+'")');
   assert.deepEqual(await get(pg,'[E.bp.holes.filter(h=>h.t==="dragon").length,E.bp.parts.filter(q=>q.t==="vortex").length]'),[1,1]);
   await pg.click('#edTrial');await pg.waitForFunction(()=>window.__proto.E.trialOK,null,{timeout:40000});await pg.click('#edSave');assert.equal(await get(pg,'P.bps[0].holes.some(h=>h.t==="dragon")'),true);},Q],
 ['每日挑戰',SMALL,async pg=>{await G(pg,()=>window.__proto._skipTut());assert.equal(await pg.isDisabled('.daily'),true);await G(pg,()=>{document.getElementById('tSkip').click();window.__proto.showPanel('hub');});
   const play=async win=>{await pg.click('.daily');await G(pg,()=>window.__proto._startD());if(win)await score(pg,1);else await done(pg,false);await menu(pg);return get(pg,'[P.daily.streak,P.pearls]');};
   const [,p0]=await play(false);assert.deepEqual(await play(true),[1,p0+1]);assert.deepEqual(await play(true),[1,p0+1],'同一天只領一次');
   let pr=p0+1;for(let d=2;d<=7;d++){await G(pg,()=>document.getElementById('tDay').click());pr+=d===7?4:1;assert.deepEqual(await play(true),[d,pr]);}
   await G(pg,()=>document.getElementById('tDay').click());await G(pg,()=>document.getElementById('tDay').click());assert.doesNotMatch(await pg.innerText('.daily'),/連續/);assert.equal((await play(true))[0],1);},Q],
 ['各章機關',SMALL,async pg=>{await all(pg);
   for(const [n,re] of [[11,/^stone$/],[21,/\|ice/],[31,/^crab$/],[41,/\|chain/],[51,/\|cham/],[61,/\|fog/],[71,/\|grow/],[81,/\|cd/]]){
     let ok=false;for(let k=0;k<4&&!ok;k++){await G(pg,n=>window.__proto._start(n),n);ok=(await G(pg,()=>[...window.__proto.S.grid.values()])).some(v=>re.test(v));}assert.ok(ok,'第 '+n+' 關沒有機關 '+re);
     for(let i=0;i<3;i++){await G(pg,()=>window.__proto._shoot());await pg.waitForTimeout(450);}}},Q],
 ['Boss 戰',SMALL,async pg=>{await all(pg);
   for(const n of [10,50,100]){await G(pg,n=>window.__proto._start(n),n);for(let i=0;i<3;i++){await G(pg,()=>window.__proto._shoot());await pg.waitForTimeout(500);}
     await G(pg,()=>{window.__proto.S.boss.phase='warn';window.__proto.S.boss.warnT=0;window.__proto.S.boss.tx=180;window.__proto.S.boss.ty=480;window.__proto.S.boss.act='block';});await pg.waitForTimeout(1200);
     await G(pg,()=>{window.__proto.S.boss.hp=0;});await done(pg,true);assert.match(await pg.textContent('#ovS'),/★/);}},Q],
]);
