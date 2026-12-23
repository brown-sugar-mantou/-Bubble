// Boss：巡邏、衝下來騷擾、招式、受傷
function bossDamage(dmg,x,y,src){
  const B=S.boss;if(!B||B.hp<=0)return;
  if(B.guardT>0){S.fx.push({x:B.x,y:S.top-20,t:0,txt:'擋住了！',col:'#bfe3ff'});emit('guard',B.x);return;}
  B.hp=Math.max(0,B.hp-dmg);emit(B.hp<=0?'bossDown':src==='砲擊'?'cannon':'bossHit',B.x,B.y);B.flash=0.25;S.score+=dmg*20;S.fx.push({x:x,y:y,t:0,txt:'-'+dmg+(src?' '+src:''),col:'#ffb4a0'});
  if(B.hp<=0){S.fx.push({x:B.x,y:S.top-10,t:0,txt:'打倒了！',col:'#ffe27a'});
    if(S.state==='play'){const sb=S.shots*bossLeft(B);S.score+=sb;end('打倒 '+B.emo+' '+B.name+'！','剩 '+S.shots+' 發 ×'+bossLeft(B)+' = +'+sb,true);}
    else if(S.state==='ending'&&!S.win){S.win=true;S.endMsg=['驚險打倒 '+B.name+'！','最後的砲彈打倒了 Boss'];}}
}
function bossHit(s){
  S.shot=null;bossDamage(s.color==='bomb'?8:3,s.x,S.top+10,s.color==='bomb'?'炸彈':'');
  S.missStreak=0;S.press=Math.max(0,S.press-1);sanitize();
}
// Boss 階段：top 巡邏 → warn 預警 → dive 衝下 → down 騷擾 → back 回上方
function bossStep(dt){
  const B=S.boss;if(!B)return;
  if(B.flash>0)B.flash-=dt;
  const topY=S.top-40;
  if(B.hp<=0||S.state!=='play'){if(B.hole){B.hole.sealed=0;B.hole=null;}return;}
  if(B.guardT>0)B.guardT-=dt;
  if(B.gustT>0){B.gustT-=dt;if(B.gustT<=0)GUST=0;}
  const moveTo=(tx,ty,sp)=>{const dx=tx-B.x,dy=ty-B.y,d=Math.hypot(dx,dy);if(d<=sp*dt){B.x=tx;B.y=ty;return true;}B.x+=dx/d*sp*dt;B.y+=dy/d*sp*dt;return false;};
  const randPt=()=>({x:50+Math.random()*260,y:PIN_TOP+30+Math.random()*(ZONE.bottom-PIN_TOP-90)});
  if(B.phase==='top'){
    B.y=topY;B.x+=B.dir*B.patrol*dt;if(B.x>290){B.x=290;B.dir=-1;}if(B.x<70){B.x=70;B.dir=1;}
    B.t-=dt;if(B.t<=0){B.t=B.every;const mv=B.moves[Math.random()*B.moves.length|0];B.last=mv;
      if(mv==='spit'){addRow();check();}
      if(mv==='seal'){const open=HOLES.filter(h=>!(h.sealed>0));if(open.length)open[Math.random()*open.length|0].sealed=6;}
      if(mv==='gust'){GUST=(Math.random()<.5?-1:1)*170;B.gustT=5;}
      if(mv==='guard')B.guardT=3;
      S.fx.push({x:B.x,y:S.top+30,t:0,txt:B.name+'：'+MOVES[mv].replace(/（.*）/,''),col:'#ffd0c0'});}
    B.diveT-=dt;
    if(B.diveT<=0){
      B.act=B.harass[Math.random()*B.harass.length|0];
      const open=HOLES.filter(h=>!(h.sealed>0));
      if(B.act==='sit'&&open.length){const h=open[Math.random()*open.length|0];B.hole=h;B.tx=h.x;B.ty=h.y-4;}
      else{if(B.act==='sit')B.act='block';const q=randPt();B.tx=q.x;B.ty=q.y;}
      B.phase='warn';emit('bossWarn');B.warnT=0.9;S.fx.push({x:B.x,y:topY+50,t:0,txt:'⚠ '+B.name+' 要衝下來了！',col:'#ffd0c0'});}
  }else if(B.phase==='warn'){B.warnT-=dt;if(B.warnT<=0){B.phase='dive';emit('bossDive',B.x);}}
  else if(B.phase==='dive'){if(moveTo(B.tx,B.ty,B.speed*2.2)){B.phase='down';B.downT=B.stay;B.roamT=B.roam;
      if(B.act==='sit'&&B.hole)B.hole.sealed=B.stay+0.2;
      S.fx.push({x:B.x,y:B.y-40,t:0,txt:HARASS[B.act].replace(/（.*）/,''),col:'#ffd0c0'});}}
  else if(B.phase==='down'){
    B.downT-=dt;
    if(B.roam&&B.act!=='sit'){B.roamT-=dt;if(B.roamT<=0){B.roamT=B.roam;const q=randPt();B.tx=q.x;B.ty=q.y;}moveTo(B.tx,B.ty,B.speed);}
    if(B.downT<=0){B.phase='back';if(B.hole){B.hole.sealed=0;B.hole=null;}}}
  else if(B.phase==='back'){if(moveTo(B.x<70?70:B.x>290?290:B.x,topY,B.speed*2.2)){B.phase='top';B.diveT=B.diveEvery*(0.8+Math.random()*0.4);}}
}
// 彈珠碰到在彈珠台的 Boss
function bossMarble(m,h){
  const B=S.boss;if(!B||B.hp<=0||B.phase==='top'||B.phase==='warn')return;
  const dx=m.x-B.x,dy=m.y-B.y,d=Math.hypot(dx,dy),R0=28;
  if(B.act==='push'&&d<90&&d>1){const f=900*(1-d/90)*h/d;m.vx+=dx*f;m.vy+=dy*f;}
  if(d<R0+MR){
    if(B.act==='eat'&&B.phase==='down'){m.done=true;S.lost++;S.fx.push({x:m.x,y:m.y-14,t:0,txt:'被吃掉了！',col:'#ffd0c0'});return;}
    bounce(m,B.x,B.y,R0);
    if(!(m.hitCD>0)){m.hitCD=0.35;bossDamage(2,B.x,B.y-30,'撞擊');}
  }
  if(m.hitCD>0)m.hitCD-=h;
}
function projStep(dt){
  const B=S.boss;if(!S.proj||!S.proj.length)return;
  for(const pj of S.proj){pj.t+=dt/0.5;if(pj.t>=1&&!pj.done){pj.done=true;if(B)bossDamage(pj.dmg,B.x,B.y-20,'砲擊');}}
  S.proj=S.proj.filter(pj=>!pj.done);
}
function lostMarble(m){S.lost++;S.fx.push({x:m.x,y:H-24,t:0,txt:'漏球',col:'#ffd0c0'});if(S.goal)goalLost(m);}
