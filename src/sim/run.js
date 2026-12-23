// 每一格的更新，和機器人模擬器
let SIM=null;
function tick(dt){
  if(S.paused)return;
  if(S.spawnQ&&S.spawnQ.length){S.spawnQ.forEach(q=>q.t-=dt);const due=S.spawnQ.filter(q=>q.t<=0);S.spawnQ=S.spawnQ.filter(q=>q.t>0);if(mode==='play')due.forEach(q=>spawnMarble(q.x,q.y,q.gold,q));}
  if(mode==='edit'&&E)stepEdit(dt);
  else if(S.state==='play'||S.state==='ending'){stepShot(dt);stepMarbles(S.marbles,dt,scoreHole,lostMarble,partScore);}
  S.pops.forEach(p=>{p.t+=dt;if(p.fall){p.vy+=G*dt;p.y+=p.vy*dt;}});S.pops=S.pops.filter(p=>p.t<0.8);
  S.fx.forEach(f=>f.t+=dt);S.fx=S.fx.filter(f=>f.t<1.1);
  if(S.state==='play'||S.state==='ending'){bossStep(dt);projStep(dt);if(S.goal)goalStep(dt);}
  HOLES.forEach(h=>{if(h.sealed>0)h.sealed-=dt;});
  const need=()=>S.boss?S.boss.emo+' '+S.boss.name+' 還剩 '+S.boss.hp+' HP':'還差 '+Math.max(0,S.target-S.score)+' 分';
  if(S.state==='play'&&S.shots<=0&&!S.shot&&!S.marbles.length&&!S.spawnQ.length&&!S.proj.length){
    if(S.boss)end('泡泡打完了',need());
    else if(S.goal){const w=goalStars()>0;end(w?'第 '+stage+' 關過關！':'泡泡打完了',w?'':'還差 '+(S.goal.need[0]-S.goal.n)+' '+goalWord(S.goal),w);}
    else{const w=S.score>=S.target&&crabOK();end(w?(stage>100?'第 '+stage+' 層過關！':DAILY?'每日挑戰過關！':'第 '+stage+' 關過關！'):'泡泡打完了',w?'':need(),w);}}
  HOLES.forEach(h=>{if(h.flash>0)h.flash-=dt;});PARTS.forEach(q=>{if(q.flash>0)q.flash-=dt;if(q.t==='spinner'&&(mode==='edit'||S.state==='play'||S.state==='ending'))q.a+=q.s.w*dt;});
  if(TR==='flicker'&&(mode==='edit'||S.state==='play'||S.state==='ending')){FL.t-=dt;if(FL.t<=0){FL.t=3;PEGS.forEach(p=>p.off=Math.random()<0.3);}}
  if(S.banner){S.banner.t+=dt;if(S.banner.next&&S.banner.t>=2.4)S.banner=S.banner.next;}
  if(S.state==='ending'&&!S.marbles.length&&!S.spawnQ.length&&!S.proj.length){if(SIM){S.state='end';SIM.done=true;}else if((S.endT=(S.endT||0)+dt)>.8)finish();}
}
// 找鑰匙的關卡：消掉這一群會不會讓鑰匙掉下來；旁邊有鑰匙也加一點分
function botSees(r,c){const p=cellXY(r,c),a=Math.atan2(p.y+R-CANNON.y,p.x-CANNON.x),L=[...S.grid.keys()].map(k=>[k,xyk(k)]);for(let d=30;d<700;d+=6){const x=CANNON.x+Math.cos(a)*d,y=CANNON.y+Math.sin(a)*d,h=L.find(([,q])=>(q.x-x)**2+(q.y-y)**2<(D*.86)**2);if(h)return h[0];}return '';}
function botKey(r,c,v){if(!matchable(v))return 0;const G=flood(r,c,colorOf(v));if(G.length<2||!G.includes(botSees(r,c)))return 0;const keep=S.grid;S.grid=new Map(keep);G.forEach(k=>S.grid.delete(k));const f=floating().filter(k=>S.grid.get(k)==='key').length;S.grid=keep;
  return f*20+(G.some(k=>nbrs(...k.split(',').map(Number)).some(([a,b])=>S.grid.get(key(a,b))==='key'))?3:0);}
function botAim(){
  const cand=[];for(const [k,v] of S.grid){const [r,c]=k.split(',').map(Number);if(!(nbrs(r,c).some(([a,b])=>a>=r&&!S.grid.has(key(a,b)))||r===maxRow()))continue;
    const ok=S.cur==='rainbow'||S.cur==='bomb'||(matchable(v)&&colorOf(v)===S.cur);if(!ok)continue;cand.push({k,n:(matchable(v)?flood(r,c,colorOf(v)).length:1)+(S.goal&&S.goal.id==='key'?botKey(r,c,v):0)});}
  if(S.goal&&S.goal.id==='candy'){const w=CANDY[S.goal.at];if(S.cur!==w&&S.queue[0]===w&&!S.bombNext){swap();return botAim();}}
  if(!cand.length&&S.queue[0]&&S.queue[0]!==S.cur){swap();}
  cand.sort((a,b)=>b.n-a.n);const pickC=cand.length?cand[Math.min(cand.length-1,Math.random()*Math.min(3,cand.length)|0)]:null;
  if(pickC){const p=xyk(pickC.k);aim={x:p.x+(Math.random()-.5)*SIM.jit,y:p.y+R};}else aim={x:40+Math.random()*280,y:S.top+60};
}
function simRun(n,build,o){o=o||{};
  const saveP=P,saveStage=stage,saveMode=mode;P=JSON.parse(JSON.stringify(P));P.lv=build.lv||{};P.bossKills={};for(let i=1;i<=(build.kills||0);i++)P.bossKills[i*10]=1;
  P.bps=[{holes:build.holes,pegs:build.pegs||clone(P.bps[0].pegs),parts:(build.parts||[]).map((q,i)=>Object.assign({a:0},q)),last:0}];
  HARD=!!o.hard;SIM={done:false,jit:o.jit==null?24:o.jit,cool:o.cool||1.8,pet:o.pet||null,badges:o.badges||[]};stage=n;curBp=0;newGame();if(o.noTarget)S.target=Infinity;if(o.goalInf&&S.goal){S.goal.want=S.goal.need;S.goal.need=[1e9,1e9,1e9];}if(o.bossInf&&S.boss){S.boss.hp=1e6;S.boss.max=1e6;}S.banner=null;
  let g=0,cool=0;while(!SIM.done&&g++<30000){if(o.pet)petUlt();if(S.state==='play'&&!S.shot&&S.shots>0&&(cool-=1/60)<=0){botAim();fire();cool=SIM.cool;}tick(1/60);}
  const r={goal:S.goal&&{id:S.goal.id,n:S.goal.n,miss:S.goal.miss,need:S.goal.want||S.goal.need,stars:goalStars()},maxY:Math.round(Math.max(0,...[...S.grid.keys()].map(k=>xyk(k).y))),grid:S.grid.size,score:S.score,pegPts:S.pegPts,target:S.target,lines:S.lines,win:S.win,rescued:S.rescued,need:S.crabNeed,made:S.made,landed:S.landed,lost:S.lost,shots:S.shots,time:Math.round(S.time),hp:S.boss?S.boss.hp:null,fired:S.fired,ults:S.petUses,coins:S.bonusCoins,bl:S.boss?bossStarLines():null};
  SIM=null;HARD=false;P=saveP;stage=saveStage;mode=saveMode;idleBoard();applyLayout(P.bps[curBp],'none');return r;}
