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
 '7 洞緣斜坡：慢速擦過洞緣的彈珠會滾進洞（不是瞬間判定）':`const h=m.sim.board.holes.find(h=>h.group==='midHoles'&&h.effect!=='jackpot'); const b=m.sim.spawnBall('basic',{x:h.x+h.radius+b0r(),y:h.y-0.6,vx:0,vy:0.4}); let cap=null; m.on(P.EVENTS.HOLE_CAPTURED,(e)=>{ if(e.ball===b) cap={hole:e.hole.slotId,d:Math.hypot(e.ball.x-h.x,e.ball.y-h.y)}; }); let k=0; while(!cap&&k<240){m.step(1/120);k++;} out(cap&&cap.hole===h.slotId&&cap.d<=h.radius*0.8+1e-6, JSON.stringify(cap));`,
 '8 底部集球槽：所有彈珠都自己滾進底洞，不靠掉出台面的保底判定':`let fb=0,bottom=0; m.on(P.EVENTS.HOLE_CAPTURED,(e)=>{ if(e.ball.y>m.sim.board.bounds.bottom) fb++; if(e.hole.group==='bottomHoles') bottom++; }); for(let i=0;i<30;i++){ const h=m.sim.board.holes.filter(x=>x.group==='bottomHoles')[i%5]; m.sim.spawnBall('basic',{x:h.x+(i%3-1)*0.7,y:4.6,vx:(i%2?1:-1)*1.5,vy:2}); } run(30); out(fb===0&&bottom>0&&!m.hasActiveBalls(),'底洞='+bottom+' 保底='+fb);`,
 '9 釘子不會讓球多出能量（從靜止落下，碰釘後彈不回起點高度）':`m.sim.board.gadgets=[]; m.sim.board.holes=[]; let worst=-9, hits=0; m.on(P.EVENTS.BALL_PEG_HIT,()=>hits++); for(const p of m.sim.board.pegs){ for(const off of [-0.12,0.05,0.2]){ const y0=p.y-1.0; const b=m.sim.spawnBall('basic',{x:p.x+off,y:y0,vx:0,vy:0}); let t=0; while(t<1.2&&!b.removed){ m.step(1/120); t+=1/120; worst=Math.max(worst, y0-b.y); } m.sim.balls=[]; } } out(hits>0&&worst<0.05,'碰釘 '+hits+' 次，最高回彈超過起點 '+worst.toFixed(3));`,
 '10 舊存檔的守門/彈簧床升級轉成連擊/大潮':`m.sim.state.data.globalUpgrades.goalieAssist=8; m.sim.state.data.globalUpgrades.feverDuration=8; m.resetRun(); const r=m.sim.board.rules; m.activateBossTide(3); out(Math.abs(r.comboStep-0.29)<1e-9 && Math.abs(r.tideDuration-16.6)<1e-9 && Math.abs(m.sim.highTideTimer-16.6)<1e-9 && !('goalies' in m.getSnapshot()), JSON.stringify(r));`,
 '6 卡住不動的彈珠 30 秒後強制落洞':`const b=m.sim.spawnBall('basic'); m.sim.rushGravity=false; const bb=m.sim.board.bounds; let t=0; while(t<40 && m.hasActiveBalls()){ b.x=0; b.y=(bb.top+bb.bottom)/2; b.vx=0; b.vy=0; m.step(1/60); t+=1/60;} out(!m.hasActiveBalls() && t>29 && t<32.5,'t='+t.toFixed(1));`,
};
let fail=0;
for(const [name,code] of Object.entries(cases)){
  const ctx=boot(); let res;
  ctx.out=(ok,info)=>{res=[ok,info];};
  try{ vm.runInContext(prelude+code,ctx);}catch(e){res=[false,'例外 '+e.message];}
  console.log((res[0]?'PASS':'FAIL')+'  '+name+'  '+res[1]); if(!res[0]) fail++;
}
process.exit(fail?1:0);
