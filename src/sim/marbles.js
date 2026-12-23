// 彈珠、洞口、釘子、零件的物理和計分
// 把藍圖套到盤面：建立 HOLES／PEGS
let HOLES=[],PEGS=[],PARTS=[];
function applyLayout(bp,trait){
  TR=trait||'none';FL.t=0;const hm=TR==='bigHole'?1.3:TR==='smallHole'?0.8:1;
  PARTS=(bp.parts||[]).map((q,i)=>({id:i,t:q.t,x:q.x,y:q.y,a:q.a||0,r:PT[q.t].r,s:partStats(q.t),flash:0}));
  HOLES=bp.holes.map(h=>{const s=holeStats(h.t);return {t:h.t,x:h.x,y:h.y,r:HR*hm,pts:s.pts,n:s.n,eff:h.t==='ammo'?'ammo':h.t==='time'?'time':h.t==='bomb'?'bomb':h.t==='dragon'?'dragon':'',label:s.label,ring:s.ring,flash:0};});
  PEGS=bp.pegs.map(p=>({x:p.x,y:p.y,r:PEG_R}));
}
// ===== 彈珠（遊戲與工坊試跑共用）=====
function spawnMarble(x,y,g,o){if(o&&o.key){S.marbles.push({x,y,vx:(Math.random()-.5)*60,vy:20,gold:false,key:1,hold:SPD().hold,age:0});emit('marble',x,y);return;}
  const gold=g||S.nextGold||S.goldLeft>0||(DAILY&&DAILY.rule==='goldRush')||Math.random()<.15;if(!g){if(!S.nextGold&&S.goldLeft>0)S.goldLeft--;S.nextGold=false;}S.marbles.push({x,y,vx:(Math.random()-.5)*60,vy:20,gold,hold:SPD().hold,age:0});if(S.goal&&S.goal.id==='candy')S.marbles[S.marbles.length-1].c=o&&o.c||COLORS[Math.random()*3|0];S.made++;emit('marble',x,y);}
function stepMarbles(list,dt,onHole,onLost,onPart){
  const sp=SPD(),n=6,h=dt/n,g=(TR==='heavy'?G*1.35:G)*sp.g,wind=((TR==='windL'?-150:TR==='windR'?150:0)+GUST)*sp.g;
  for(let it=0;it<n;it++)for(const m of list){
    if(m.done)continue;
    if(it===0)m.age=(m.age||0)+dt;
    if(m.hold>0){if(it===0)m.hold-=dt;continue;}
    if(it===0){ // 卡住保險：1.5 秒都在原地，就穿過釘子和零件往下掉；掉超過 20 秒的一直穿到底，每一局都結束得了
      if(m.ax==null||Math.hypot(m.x-m.ax,m.y-m.ay)>14){m.ax=m.x;m.ay=m.y;m.at=0;}else if((m.at+=dt)>1.5){m.at=0;m.thru=.5;}
      if(m.age>20)m.thru=1;else if(m.thru>0)m.thru-=dt;}
    const solid=!(m.thru>0);
    m.vy+=g*h;m.vx+=wind*h;m.x+=m.vx*h;m.y+=m.vy*h;
    if(Math.hypot(m.vx,m.vy)<25){m.still=(m.still||0)+h;if(m.still>0.4){m.vx=(Math.random()<.5?-1:1)*90;m.vy=-60;m.still=0;}}else m.still=0;
    if(m.x<MR+4){m.x=MR+4;m.vx=Math.abs(m.vx)*REST;} if(m.x>W-MR-4){m.x=W-MR-4;m.vx=-Math.abs(m.vx)*REST;}
    if(solid)for(const p of PEGS)if(!p.off&&bounce(m,p.x,p.y,p.r)){if(list===S.marbles){S.score+=PEG_PTS;S.pegPts+=PEG_PTS;if(S.goal)goalPeg(p);}if(ON_EV)emit('peg',p.x,p.y,Math.hypot(m.vx,m.vy),p);if(sp.peg<1){m.vx*=sp.peg;m.vy*=sp.peg;}}
    {const v=Math.hypot(m.vx,m.vy);if(v>sp.vmax){m.vx*=sp.vmax/v;m.vy*=sp.vmax/v;}}
    if(solid)for(const q of PARTS){
      if(q.t==='bumper'){if(kick(m,q)){emit('bumper',q.x,q.y);if(onPart)onPart(q,m);}}
      else if(q.t==='flip'){const c=segBounce(m,q,PT.flip.len,q.s.slide);if(c&&Math.hypot(m.vx,m.vy)>120)emit('wood',m.x,m.y);}
      else if(q.t==='spinner')spinBounce(m,q);
      else if(q.t==='magnet'){const dx=q.x-m.x,dy=q.y-m.y,d=Math.hypot(dx,dy);if(d<q.s.rad&&d>1){const f=q.s.pull*sp.g*(1-d/q.s.rad)*h/d;m.vx+=dx*f;m.vy+=dy*f;}bounce(m,q.x,q.y,q.r-2);}
      else if(q.t==='vortex'){const d=Math.hypot(m.x-q.x,m.y-q.y);if(d<q.s.rad&&HOLES.length){let hb=null,hd=1e9;for(const ho of HOLES){if(ho.sealed>0)continue;const e=Math.hypot(ho.x-m.x,ho.y-m.y);if(e<hd){hd=e;hb=ho;}}
        if(hb&&hd>1){const f=q.s.pull*sp.g*(1-d/q.s.rad)*h/hd;m.vx+=(hb.x-m.x)*f;m.vy+=(hb.y-m.y)*f;}}}
      else if(q.t==='gem'){m.gems=m.gems||0;const bit=1<<q.id;if(!(m.gems&bit)&&Math.hypot(m.x-q.x,m.y-q.y)<q.r+MR){m.gems|=bit;q.flash=0.3;emit('gem',q.x,q.y);if(onPart)onPart(q,m);}}
    }
    if(S.tut&&m.y>PIN_TOP&&HOLES.length){const hb=HOLES.reduce((a,b)=>Math.abs(b.x-m.x)<Math.abs(a.x-m.x)?b:a);m.vx+=(hb.x-m.x)*6*h;m.vx*=1-1.5*h;}
    if(m.key)keyPull(m,h);
    bounce(m,CANNON.x,CANNON.y+6,30);
    if(S.boss&&list===S.marbles){bossMarble(m,h);if(m.done)continue;}
    for(const ho of HOLES){
      if(ho.sealed>0){bounce(m,ho.x,ho.y,ho.r);continue;}
      const d=Math.hypot(m.x-ho.x,m.y-ho.y);
      if(d<ho.r-4){m.done=true;ho.flash=0.4;emit('hole',ho.x,ho.y,ho,m.gold);onHole(ho,m);break;}
      if(d<ho.r+MR&&d>ho.r-4){m.vx+=(ho.x-m.x)*6*h;m.vy+=(ho.y-m.y)*6*h;}
    }
    if(!m.done&&m.y>H+20){m.done=true;emit('lost',m.x);onLost(m);}
  }
  for(let i=list.length-1;i>=0;i--)if(list[i].done)list.splice(i,1);
}
// 彈簧墊：反彈後法向速度至少 420
function kick(m,q){
  const dx=m.x-q.x,dy=m.y-q.y,d=Math.hypot(dx,dy),min=q.r+MR;
  if(d>=min||d===0)return false;const nx=dx/d,ny=dy/d;m.x=q.x+nx*min;m.y=q.y+ny*min;const vn=m.vx*nx+m.vy*ny;
  if(vn>=0)return false;const out=Math.max(-vn*1.1,q.s.kick*Math.sqrt(SPD().g));m.vx+=(out-vn)*nx;m.vy+=(out-vn)*ny;q.flash=0.3;return true;
}
// 導流板：線段碰撞
function segEnds(q,len){const c=Math.cos(q.a),s=Math.sin(q.a),L=len/2;return [q.x-c*L,q.y-s*L,q.x+c*L,q.y+s*L];}
function segBounce(m,q,len,slide){
  const [x1,y1,x2,y2]=segEnds(q,len),ex=x2-x1,ey=y2-y1,t=Math.max(0,Math.min(1,((m.x-x1)*ex+(m.y-y1)*ey)/(ex*ex+ey*ey)));
  const cx=x1+ex*t,cy=y1+ey*t,dx=m.x-cx,dy=m.y-cy,d=Math.hypot(dx,dy),min=MR+4;
  if(d>=min||d===0)return;const nx=dx/d,ny=dy/d;m.x=cx+nx*min;m.y=cy+ny*min;const vn=m.vx*nx+m.vy*ny;
  if(vn<0){const k=1+(slide==null?0.5:Math.min(0.5,1-slide));m.vx-=k*vn*nx;m.vy-=k*vn*ny;return {nx,ny,cx,cy};}
}
// 旋轉風車：木條撞到後再加上木條本身的轉動速度
function spinBounce(m,q){const c=segBounce(m,q,PT.spinner.len,0.5);if(!c)return;
  const rx=c.cx-q.x,ry=c.cy-q.y,vx=-q.s.w*ry,vy=q.s.w*rx,push=vx*c.nx+vy*c.ny;if(push>0){m.vx+=c.nx*push*1.2;m.vy+=c.ny*push*1.2;}q.flash=0.2;emit('wood',m.x,m.y);}
function bounce(m,x,y,r){
  const dx=m.x-x,dy=m.y-y,d=Math.hypot(dx,dy),min=r+MR;
  if(d<min&&d>0){const nx=dx/d,ny=dy/d;m.x=x+nx*min;m.y=y+ny*min;const vn=m.vx*nx+m.vy*ny;
    if(vn<0){const e=SPD().rest;m.vx-=(1+e)*vn*nx;m.vy-=(1+e)*vn*ny;m.vx+=(Math.random()-.5)*30;return true;}}
  return false;
}
const EFF_CAP=3;
function scoreHole(ho,m){
  S.landed++;let p=ho.pts*(m.gold?2:1);if(TR==='highOnly')p=ho.t==='p300'?p*2:Math.round(p/2);let dbl=false;if(S.dbl>0&&ho.eff!=='time'){p*=2;S.dbl--;dbl=true;}S.score+=p;
  // 加泡泡／加秒數：每關各最多觸發 EFF_CAP 次，避免無限循環
  let capped=false;if(ho.eff==='time'||ho.eff==='ammo'){S.effN=S.effN||{};const u=S.effN[ho.eff]||0;if(u>=EFF_CAP)capped=true;else{S.effN[ho.eff]=u+1;if(ho.eff==='time')S.dbl=(S.dbl||0)+ho.n;else S.shots+=ho.n;}}
  if(ho.eff==='bomb')S.bombNext=true;
  if(ho.eff==='dragon')S.nextGold=true;
  if(S.boss&&S.boss.hp>0)S.proj.push({x:ho.x,y:ho.y-10,t:0,dmg:Math.max(1,Math.round(p/50))});
  S.fx.push({x:ho.x,y:ho.y-60,t:0,txt:capped?'+'+p+'（本關已用完）':ho.eff==='time'?'接下來 '+ho.n+' 顆 ×2！':dbl?'+'+p+'（×2）':ho.eff==='ammo'?'+'+ho.n+' 發':ho.eff==='bomb'?'下一發炸彈！':ho.eff==='dragon'?'+'+p+' 金彈珠！':'+'+p,col:'#ffe27a'});
  if(S.goal)goalHole(ho,m);
}
function partScore(q,m){
  if(q.t==='bumper'&&TR==='springFest'){S.score+=30;S.fx.push({x:q.x,y:q.y-22,t:0,txt:'+30',col:'#ffd6e0'});}
  if(q.t==='gem'){const p=q.s.pts*(m.gold?2:1);S.score+=p;S.fx.push({x:q.x,y:q.y-22,t:0,txt:'+'+p,col:'#c9f3f7'});}
}
