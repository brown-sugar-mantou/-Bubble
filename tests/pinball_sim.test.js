// 彈珠台物理回歸測試（不需安裝套件）：node tests/pinball_sim.test.js
const fs=require('fs'),vm=require('vm');
function boot(){
  const store={};
  const ctx={console,Math,JSON,Date,setTimeout,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>store[k]=v}};
  ctx.window=ctx;vm.createContext(ctx);
  const R=require('path').join(__dirname,'..','src','pinball')+'/';
  for(const f of ['event_bus','pinball_slots','pinball_catalog','pinball_synergy','pinball_stats','pinball_state','pinball_sim','index'])
    vm.runInContext(fs.readFileSync(R+f+'.js','utf8'),ctx,{filename:f});
  return ctx;
}
const prelude=`
const P=window.BubbleGame.Pinball; const m=new P.PinballModule({}); m.setMode('play'); m.resetRun();
const b0r=()=>P.BALL_TYPES.soda.radius*0.6;
const run=(sec)=>{let t=0; while(m.hasActiveBalls() && t<sec){ m.step(1/60); t+=1/60;} return t;};
const holdInCannon=()=>{ const c=m.sim.board.holes.find(h=>h.effect==='cannon'); const b=m.sim.spawnBall('basic'); m.sim._startCapture(b,c); let k=0; while(!b.heldByCannon&&k<200){m.step(1/60);k++;} return {c,b}; };
let fired=0; m.on(P.EVENTS.CANNON_FIRED,()=>fired++);
`;
const cases={
 '1 基準：20 顆彈珠自然落完':`for(let i=0;i<20;i++) m.spawnMarble('basic'); const t=run(60); out(!m.hasActiveBalls(), 't='+t.toFixed(1)+'s');`,
 '2 大砲吸住時旋轉插槽（同道具重建）→ 照常發射':`const {c,b}=holdInCannon(); c.runBonusScore=120; m.rotateSlot('gd_top_l'); const nc=m.sim.board.holes.find(h=>h.slotId===c.slotId); const t=run(60); out(b.heldByCannon===false && !m.hasActiveBalls() && fired===1 && nc.runBonusScore>=120, 'fired='+fired+' 成長保留='+nc.runBonusScore+' t='+t.toFixed(1));`,
 '3 大砲吸住時把大砲洞換成別的道具 → 彈珠被放開':`const {c,b}=holdInCannon(); m.sim.state.data.coins=9999; m.buyItemCopy('hole_mid_score'); const r=m.equipSlot(c.slotId,'hole_mid_score'); const still=m.sim.board.holes.find(h=>h.slotId===c.slotId).itemId; const t=run(60); out(r&&r.ok!==false && !m.hasActiveBalls(), 'equip='+JSON.stringify(r)+' 新道具='+still+' t='+t.toFixed(1));`,
 '4 Boss 封鎖在換道具後仍保留':`const h=m.sim.board.holes.find(h=>h.group==='midHoles'); h.lockedTurns=3; m.rotateSlot('gd_top_l'); out(m.sim.board.holes.find(x=>x.slotId===h.slotId).lockedTurns===3,'');`,
 '5 孤兒彈珠（舊版遺留狀態）自我修復':`const b=m.sim.spawnBall('basic'); b.heldByCannon=true; const t=run(60); out(!m.hasActiveBalls(),'t='+t.toFixed(1));`,
 '7 洞緣斜坡：慢速擦過洞緣的彈珠會滾進洞（不是瞬間判定）':`m.sim.board.pegs=[]; m.sim.board.gadgets=[]; const h=m.sim.board.holes.find(h=>h.group==='midHoles'&&h.effect!=='jackpot'); const b=m.sim.spawnBall('basic',{x:h.x+h.radius*0.8+0.13,y:h.y-0.6,vx:0,vy:0}); let cap=null; m.on(P.EVENTS.HOLE_CAPTURED,(e)=>{ if(e.ball===b) cap={hole:e.hole.slotId,d:Math.hypot(e.ball.x-h.x,e.ball.y-h.y)}; }); let k=0; while(!cap&&k<240){m.step(1/120);k++;} out(cap&&cap.hole===h.slotId&&cap.d<=h.radius*0.8+1e-6, JSON.stringify(cap));`,
 '8 底洞正上方落下的彈珠會滾進底洞，不會被回收槽吃掉':`let bottom=0,lost=0; m.on(P.EVENTS.HOLE_CAPTURED,(e)=>{ if(e.hole.group==='bottomHoles') bottom++; }); m.on(P.EVENTS.BALL_LOST,()=>lost++); const bh=m.sim.board.holes.filter(x=>x.group==='bottomHoles'); for(let i=0;i<30;i++){ const h=bh[i%bh.length]; m.sim.spawnBall('basic',{x:h.x+(i%3-1)*0.15,y:h.y-1.6,vx:0,vy:1}); } run(30); out(bottom===30&&lost===0&&!m.hasActiveBalls(),'底洞='+bottom+' 漏球='+lost);`,
 '11 沒落到任何洞的彈珠滾進回收槽算漏球（0 分）':`m.sim.board.holes=[]; m.sim.board.gadgets=[]; let lost=0; m.on(P.EVENTS.BALL_LOST,()=>lost++); for(let i=0;i<10;i++) m.spawnMarble('basic'); const s0=m.sim.state.runScore||0; run(40); const rep=m.stats?m.stats.getReport():null; out(lost===10&&!m.hasActiveBalls()&&(!rep||rep.lostBalls===10),'漏球='+lost+' 戰報='+(rep&&rep.lostBalls));`,
 '12 v4 舊存檔升級成 v5 擺放清單並贈送中層道具':`const old={version:4,coins:321,loadout:{mh_2:'hole_mid_cannon',bh_2:'hole_bottom_capacitor'},slotAngles:{gd_top_l:0},ownedItems:{hole_mid_score:{lv:3,count:5},hole_mid_cannon:{lv:2,count:1},hole_bottom_capacitor:{lv:1,count:1}},pegPresetId:'center_funnel'}; localStorage.setItem('bubble_pinball_state_v1',JSON.stringify(old)); const m2=new P.PinballModule({}); const d=m2.state.data; const pl=Object.fromEntries(d.placements.map(x=>[x.id,x])); const ok=d.version===5&&d.coins===321&&pl.mh_2.itemId==='hole_mid_cannon'&&Math.abs(pl.mh_2.y-(-2.25-2.4))<1e-9&&Math.abs(pl.bh_2.y-(5.6+2.4-0.6))<1e-9&&pl.gd_top_l.angle===0&&pl.lh_1&&pl.lh_1.itemId==='hole_mid_score'&&d.ownedItems.hole_mid_score.count===7&&d.ownedItems.gadget_crystal_ramp.count>=2&&d.pegs.length>0&&m2.state.getAvailableCount('hole_mid_score')>=0; out(ok,'score='+d.ownedItems.hole_mid_score.count+' ramp='+JSON.stringify(d.ownedItems.gadget_crystal_ramp)+' mh_2.y='+pl.mh_2.y+' pegs='+d.pegs.length);`,
 '13 空間協同用實際距離判定（LINK_RANGE 內才連線）':`const H=(x,y)=>({slotId:'h',itemId:'hole_mid_score',effect:'score',x,y}); const G={slotId:'g',itemId:'gadget_rainbow_arch',x:0,y:0}; const near=P.Synergy.analyzeBoard([H(0,P.LINK_RANGE-0.1)],[G]).links.length; const far=P.Synergy.analyzeBoard([H(0,P.LINK_RANGE+0.1)],[G]).links.length; out(near===1&&far===0,'near='+near+' far='+far);`,
 '9 釘子不會讓球多出能量（從靜止落下，碰釘後彈不回起點高度）':`m.sim.board.gadgets=[]; m.sim.board.holes=[]; let worst=-9, hits=0; m.on(P.EVENTS.BALL_PEG_HIT,()=>hits++); for(const p of m.sim.board.pegs){ for(const off of [-0.12,0.05,0.2]){ const y0=p.y-1.0; const b=m.sim.spawnBall('basic',{x:p.x+off,y:y0,vx:0,vy:0}); let t=0; while(t<1.2&&!b.removed){ m.step(1/120); t+=1/120; worst=Math.max(worst, y0-b.y); } m.sim.balls=[]; } } out(hits>0&&worst<0.05,'碰釘 '+hits+' 次，最高回彈超過起點 '+worst.toFixed(3));`,
 '10 舊存檔的守門/彈簧床升級轉成連擊/大潮':`m.sim.state.data.globalUpgrades.goalieAssist=8; m.sim.state.data.globalUpgrades.feverDuration=8; m.resetRun(); const r=m.sim.board.rules; m.activateBossTide(3); out(Math.abs(r.comboStep-0.29)<1e-9 && Math.abs(r.tideDuration-16.6)<1e-9 && Math.abs(m.sim.highTideTimer-16.6)<1e-9 && !('goalies' in m.getSnapshot()), JSON.stringify(r));`,
 '6 卡住不動的彈珠 30 秒後送進回收槽':`let stale=0; m.on(P.EVENTS.BALL_LOST,(e)=>{ if(e.stale) stale++; }); const b=m.sim.spawnBall('basic'); m.sim.rushGravity=false; const bb=m.sim.board.bounds; let t=0; while(t<40 && m.hasActiveBalls()){ b.x=0; b.y=(bb.top+bb.bottom)/2; b.vx=0; b.vy=0; m.step(1/60); t+=1/60;} out(!m.hasActiveBalls() && stale===1 && t>29 && t<32.5,'t='+t.toFixed(1));`,
};
let fail=0;
for(const [name,code] of Object.entries(cases)){
  const ctx=boot(); let res;
  ctx.out=(ok,info)=>{res=[ok,info];};
  try{ vm.runInContext(prelude+code,ctx);}catch(e){res=[false,'例外 '+e.message];}
  console.log((res[0]?'PASS':'FAIL')+'  '+name+'  '+res[1]); if(!res[0]) fail++;
}
process.exit(fail?1:0);
