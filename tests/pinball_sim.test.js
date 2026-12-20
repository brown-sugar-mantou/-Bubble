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
