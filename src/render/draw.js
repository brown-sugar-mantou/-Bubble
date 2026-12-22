// 畫面：畫布、素材、盤面、HUD
// ===== 圖片 =====
const IM={};['bubble_red','bubble_blue','bubble_yellow','bubble_bomb','bubble_rainbow','peg_shell','ball_soda','ball_gold','floor_beach','launcher_base_light','launcher_barrel_light']
  .forEach(n=>{const i=new Image();i.src='assets/sliced/'+(n.startsWith('bubble')?'bubbles/':n.startsWith('launcher')?'ui/launcher/':'pinball/')+n+'.webp';IM[n]=i;});
// ===== 畫面 =====
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),ui=$('ui');let sc=1,ox=0,oy=0;
function resize(){const vw=innerWidth,vh=innerHeight;sc=Math.min(vw/W,vh/H);const dpr=Math.min(devicePixelRatio||1,3);
  cv.style.width=W*sc+'px';cv.style.height=H*sc+'px';cv.width=W*sc*dpr;cv.height=H*sc*dpr;ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);
  const b=cv.getBoundingClientRect();ox=b.left;oy=b.top;ui.style.transform='translate('+ox+'px,'+oy+'px) scale('+sc+')';}
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(S.paused)resumeGame();else pauseGame();}});
function sprite(n,x,y,w,h,ang){const i=IM[n];if(!i||!i.complete||!i.naturalWidth)return;ctx.save();ctx.translate(x,y);if(ang)ctx.rotate(ang);ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();}
function bub(v,x,y,s=1){if(v==='stone')return drawStone(x,y,s);if(v==='crab')return drawCrab(x,y,s);
  const col=colorOf(v),m=modOf(v);if(m==='fog')return drawFog(x,y,s);sprite('bubble_'+col,x,y,D*1.44*s,D*1.44*s);if(m)drawMod(m,x,y,s);}
function drawCrab(x,y,s){const r=R*0.98*s;ctx.fillStyle='rgba(255,246,225,.92)';ctx.strokeStyle='#e0a03c';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();
  ctx.font=Math.round(18*s)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('🦀',x,y+1);ctx.textBaseline='alphabetic';}
function drawFog(x,y,s){const r=R*0.98*s;const g=ctx.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'#f4f4f4');g.addColorStop(1,'#a9adb3');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
  ctx.fillStyle='#7d828a';ctx.font='900 '+Math.round(14*s)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',x,y+1);ctx.textBaseline='alphabetic';}
function drawMod(m,x,y,s){const r=R*0.98*s;
  if(m==='ice'){ctx.fillStyle='rgba(215,240,255,.6)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-r*.5,y-r*.2);ctx.lineTo(x-r*.1,y-r*.55);ctx.moveTo(x+r*.1,y+r*.4);ctx.lineTo(x+r*.45,y+r*.05);ctx.stroke();}
  else if(m==='chain'){ctx.strokeStyle='#4a4a4a';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x-r*.75,y-r*.75);ctx.lineTo(x+r*.75,y+r*.75);ctx.moveTo(x+r*.75,y-r*.75);ctx.lineTo(x-r*.75,y+r*.75);ctx.stroke();
    ctx.fillStyle='#6b6b6b';ctx.beginPath();ctx.arc(x,y,r*.28,0,7);ctx.fill();}
  else if(m==='cham'){const cs=['#e0574a','#f2c14e','#5aa9d6'];for(let i=0;i<3;i++){ctx.strokeStyle=cs[i];ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(x,y,r-1,i*2.1,i*2.1+1.9);ctx.stroke();}}
  else if(m==='grow'){ctx.fillStyle='#4f9a3a';ctx.beginPath();ctx.ellipse(x-4*s,y-r*.55,4*s,2.4*s,-0.6,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(x+4*s,y-r*.55,4*s,2.4*s,0.6,0,7);ctx.fill();}
  else if(m.startsWith('cd')){const n=+m.slice(2);ctx.fillStyle=n<=2?'#b3261e':'#3d2a1c';ctx.beginPath();ctx.arc(x,y,r*.5,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 '+Math.round(11*s)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n,x,y+1);ctx.textBaseline='alphabetic';}}
function drawStone(x,y,s){const r=R*0.98*s;const g=ctx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#c9c3b8');g.addColorStop(.6,'#8f877b');g.addColorStop(1,'#5e574d');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='rgba(50,40,30,.55)';ctx.lineWidth=1.4;
  ctx.beginPath();ctx.moveTo(x-r*.5,y-r*.1);ctx.lineTo(x-r*.1,y+r*.15);ctx.lineTo(x+r*.25,y-r*.25);ctx.moveTo(x-r*.1,y+r*.15);ctx.lineTo(x+r*.05,y+r*.55);ctx.stroke();}
function drawPeg(p,bad){ctx.fillStyle='rgba(60,40,20,.18)';ctx.beginPath();ctx.ellipse(p.x+1,p.y+5,9,4,0,0,7);ctx.fill();sprite('peg_shell',p.x,p.y-4,26,26);
  if(bad){ctx.strokeStyle='#d33';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,13,0,7);ctx.stroke();}}
function drawHole(ho,bad){
  const glow=ho.flash>0?ho.flash/0.4:0;
  ctx.fillStyle=bad?'#e0574a':ho.ring;ctx.beginPath();ctx.ellipse(ho.x,ho.y,ho.r+6+glow*4,ho.r*0.66+5+glow*3,0,0,7);ctx.fill();
  if(P.pb&&P.pb.goldRing&&!bad){ctx.strokeStyle='#ffd84a';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(ho.x,ho.y,ho.r+8+glow*4,ho.r*0.66+7+glow*3,0,0,7);ctx.stroke();}
  ctx.fillStyle='#5a3f2a';ctx.beginPath();ctx.ellipse(ho.x,ho.y,ho.r+1,ho.r*0.62+1,0,0,7);ctx.fill();
  ctx.fillStyle=ho.t==='dragon'?'#3a1f05':'#24170e';ctx.beginPath();ctx.ellipse(ho.x,ho.y+2,ho.r-3,ho.r*0.52,0,0,7);ctx.fill();
  if(ho.t==='dragon'){ctx.fillStyle='rgba(255,216,74,.55)';ctx.beginPath();ctx.ellipse(ho.x,ho.y+3,ho.r*0.55,ho.r*0.25,0,0,7);ctx.fill();}
  ctx.font='900 12px system-ui';ctx.textAlign='center';const tw=ctx.measureText(ho.label).width+10,cy=ho.y-ho.r*0.66-16;
  ctx.fillStyle='#f6ebd2';ctx.strokeStyle=ho.ring;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(ho.x-tw/2,cy-11,tw,22,11);ctx.fill();ctx.stroke();
  ctx.fillStyle='#3d2a1c';ctx.fillText(ho.label,ho.x,cy+5);
}
function drawPart(q,bad){
  const fl=q.flash>0?q.flash/0.3:0;
  if(q.t==='bumper'){ctx.fillStyle='rgba(60,40,20,.2)';ctx.beginPath();ctx.ellipse(q.x+1,q.y+6,13,5,0,0,7);ctx.fill();
    ctx.fillStyle=bad?'#e0574a':'#fff';ctx.beginPath();ctx.arc(q.x,q.y,q.r+2+fl*4,0,7);ctx.fill();
    ctx.fillStyle=PT.bumper.col;ctx.beginPath();ctx.arc(q.x,q.y,q.r-1,0,7);ctx.fill();
    ctx.fillStyle='#fff3f5';ctx.beginPath();ctx.arc(q.x,q.y,4,0,7);ctx.fill();
    for(let k=0;k<6;k++){const a=k*Math.PI/3;ctx.beginPath();ctx.arc(q.x+Math.cos(a)*8,q.y+Math.sin(a)*8,1.8,0,7);ctx.fill();}
  }else if(q.t==='magnet'){
    if(mode==='edit'){ctx.strokeStyle='rgba(201,75,75,.35)';ctx.setLineDash([3,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.s.rad,0,7);ctx.stroke();ctx.setLineDash([]);}
    ctx.fillStyle='rgba(60,40,20,.2)';ctx.beginPath();ctx.ellipse(q.x+1,q.y+6,11,4,0,0,7);ctx.fill();
    ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle=bad?'#e0574a':PT.magnet.col;ctx.beginPath();ctx.arc(q.x,q.y-1,7,Math.PI*0.05,Math.PI*0.95,true);ctx.stroke();
    ctx.strokeStyle='#e8e8e8';ctx.beginPath();ctx.moveTo(q.x-7,q.y);ctx.lineTo(q.x-7,q.y+5);ctx.moveTo(q.x+7,q.y);ctx.lineTo(q.x+7,q.y+5);ctx.stroke();ctx.lineCap='butt';
  }else if(q.t==='gem'){const g=1+fl*0.4;ctx.save();ctx.translate(q.x,q.y);ctx.scale(g,g);
    ctx.fillStyle='rgba(79,184,196,.25)';ctx.beginPath();ctx.arc(0,0,q.r+3,0,7);ctx.fill();
    ctx.fillStyle=bad?'#e0574a':PT.gem.col;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(9,-3);ctx.lineTo(0,11);ctx.lineTo(-9,-3);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(-9,-3);ctx.lineTo(9,-3);ctx.stroke();ctx.restore();
  }else if(q.t==='vortex'){const t=performance.now()/400;
    ctx.strokeStyle=bad?'#e0574a':'rgba(123,92,196,.35)';ctx.setLineDash([3,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.s.rad,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle=bad?'#e0574a':PT.vortex.col;ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,7);ctx.fill();
    ctx.strokeStyle='#efe6ff';ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(q.x,q.y,4+k*3,t+k*2,t+k*2+2.2);ctx.stroke();}
  }else if(q.t==='spinner'){const L=PT.spinner.len;
    ctx.fillStyle='rgba(60,40,20,.15)';ctx.beginPath();ctx.arc(q.x+1,q.y+4,q.r,0,7);ctx.fill();
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);ctx.fillStyle=bad?'#e0574a':PT.spinner.col;ctx.strokeStyle='#5a3f2a';ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(-L/2,-4,L,8,4);ctx.fill();ctx.stroke();ctx.restore();
    ctx.fillStyle='#5a3f2a';ctx.beginPath();ctx.arc(q.x,q.y,5,0,7);ctx.fill();ctx.fillStyle='#f2c14e';ctx.beginPath();ctx.arc(q.x,q.y,2.5,0,7);ctx.fill();
  }else{ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.a);const L=PT.flip.len;
    ctx.fillStyle='rgba(60,40,20,.22)';ctx.beginPath();ctx.roundRect(-L/2+2,1,L,9,4);ctx.fill();
    ctx.fillStyle=bad?'#e0574a':PT.flip.col;ctx.strokeStyle='#5a3f2a';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(-L/2,-4,L,8,4);ctx.fill();ctx.stroke();
    ctx.fillStyle='#e7c99b';ctx.fillRect(-L/2+5,-1.5,L-10,2);
    ctx.fillStyle='#5a3f2a';ctx.beginPath();ctx.arc(-L/2+4,0,2.2,0,7);ctx.arc(L/2-4,0,2.2,0,7);ctx.fill();ctx.restore();}
}
function drawBall(m){const k=m.age!=null?Math.min(1,0.35+0.65*m.age/Math.max(0.01,SPD().hold||0.2)):1;
  if(k<1){ctx.strokeStyle='rgba(255,247,214,'+(1-k)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,MR*2.6*(1.6-k),0,7);ctx.stroke();}
  ctx.fillStyle='rgba(60,40,20,.22)';ctx.beginPath();ctx.ellipse(m.x+2,m.y+6,8*k,3.5*k,0,0,7);ctx.fill();sprite(m.gold?'ball_gold':'ball_soda',m.x,m.y,MR*2.3*k,MR*2.3*k);}
function drawBoss(){
  const B=S.boss,y=B.y,a=B.hp>0?1:0.35,down=B.phase!=='top'&&B.phase!=='warn',sc2=down?0.66:1;
  if(B.phase==='warn'&&Math.floor(B.warnT*8)%2===0){ctx.strokeStyle='#c9553e';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(B.tx,B.ty,34,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#c9553e';ctx.font='900 22px system-ui';ctx.textAlign='center';ctx.fillText('!',B.tx,B.ty+8);}
  ctx.globalAlpha=a;ctx.save();ctx.translate(B.x,y);ctx.scale(sc2,sc2);
  ctx.fillStyle='rgba(60,40,20,.2)';ctx.beginPath();ctx.ellipse(0,34,40,8,0,0,7);ctx.fill();
  ctx.fillStyle=B.flash>0?'#fff':B.col;ctx.strokeStyle=down&&B.act==='eat'?'#9b2f1c':'#5a3f2a';ctx.lineWidth=down?5:3;ctx.beginPath();ctx.ellipse(0,0,46,34,0,0,7);ctx.fill();ctx.stroke();
  ctx.font='44px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(B.emo,0,2);ctx.textBaseline='alphabetic';
  if(B.guardT>0){ctx.strokeStyle='rgba(120,200,255,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,54,42,0,0,7);ctx.stroke();}
  if(B.act==='push'&&B.phase==='down'){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,90/sc2*0.9,0,7);ctx.stroke();}
  if(B.hp>0&&B.phase==='top'){const k=1-B.t/B.every;ctx.strokeStyle='#c9553e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(50,-22,7,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke();}
  ctx.restore();
  if(down&&B.phase==='down'){ctx.font='800 11px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fff';const t=HARASS[B.act].replace(/（.*）/,'');ctx.strokeText(t,B.x,y+36);ctx.fillStyle='#9b2f1c';ctx.fillText(t,B.x,y+36);}
  ctx.globalAlpha=1;
}
function frame(){ctx.strokeStyle='#6b4a30';ctx.lineWidth=6;ctx.strokeRect(3,3,W-6,H-6);}
function draw(){
  ctx.clearRect(0,0,W,H);
  const f=IM.floor_beach;if(f.complete&&f.naturalWidth)ctx.drawImage(f,0,0,W,H);else{ctx.fillStyle='#e8d6b4';ctx.fillRect(0,0,W,H);}
  const edit=mode==='edit';
  if(edit&&E&&E.cst){for(const c of stageConds(E.cst)){const ok=checkCond(E.bp,c).ok;ctx.fillStyle=ok?'rgba(93,145,80,.16)':'rgba(201,85,62,.18)';ctx.strokeStyle=ok?'rgba(93,145,80,.6)':'rgba(201,85,62,.7)';ctx.lineWidth=2;ctx.setLineDash([4,4]);
    if(c.t==='lane'){ctx.fillRect(LANE[0],ZONE.top,LANE[1]-LANE[0],ZONE.bottom-ZONE.top-30);ctx.strokeRect(LANE[0],ZONE.top,LANE[1]-LANE[0],ZONE.bottom-ZONE.top-30);}
    if(c.t==='upper'){ctx.fillRect(10,ZONE.top,W-20,UPPER_Y-ZONE.top);ctx.beginPath();ctx.moveTo(10,UPPER_Y);ctx.lineTo(W-10,UPPER_Y);ctx.stroke();}
    if(c.t==='left'){ctx.fillRect(10,ZONE.top,170,ZONE.bottom-ZONE.top);ctx.beginPath();ctx.moveTo(180,ZONE.top);ctx.lineTo(180,ZONE.bottom);ctx.stroke();}
    ctx.setLineDash([]);}}
  if(edit){ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(8,ZONE.top,W-16,ZONE.bottom-ZONE.top+20);
    ctx.strokeStyle='rgba(107,74,48,.5)';ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.strokeRect(8,ZONE.top,W-16,ZONE.bottom-ZONE.top+20);ctx.setLineDash([]);}
  const dg=edit&&E.drag;
  PEGS.forEach((p,i)=>{if(p.off)ctx.globalAlpha=0.22;drawPeg(p,dg&&dg.kind==='peg'&&dg.idx===i&&dg.why);ctx.globalAlpha=1;});
  PARTS.forEach((q,i)=>drawPart(q,dg&&dg.kind==='part'&&dg.idx===i&&dg.why));
  HOLES.forEach((h,i)=>drawHole(h,dg&&dg.kind==='hole'&&dg.idx===i&&dg.why));
  if(edit&&dg&&dg.why){const o=dg.kind==='hole'?HOLES[dg.idx]:dg.kind==='part'?PARTS[dg.idx]:PEGS[dg.idx];ctx.font='800 12px system-ui';ctx.textAlign='center';const tx=Math.max(60,Math.min(W-60,o.x));ctx.lineWidth=4;ctx.strokeStyle='#fff';
    ctx.strokeText(dg.why,tx,o.y+34);ctx.fillStyle='#b3261e';ctx.fillText(dg.why,tx,o.y+34);}
  if(edit){E.balls.forEach(drawBall);
    sprite('launcher_barrel_light',CANNON.x,CANNON.y-14,34,58);sprite('launcher_base_light',CANNON.x,CANNON.y+14,66,65);frame();return;}
  for(const [k,v] of S.grid){const p=xyk(k);bub(v,p.x,p.y);}
  for(const p of S.pops){const a=p.fall?1-p.t/0.7:1-p.t/0.25;if(a<=0)continue;ctx.globalAlpha=Math.max(0,a);bub(p.c,p.x,p.y,p.fall?1:1+p.t*2);ctx.globalAlpha=1;}
  S.marbles.forEach(drawBall);
  if(S.boss)drawBoss();
  for(const pj of S.proj){const B=S.boss;if(!B)break;const tt=Math.min(1,pj.t),x=pj.x+(B.x-pj.x)*tt,y=pj.y+(S.boss.y-pj.y)*tt-Math.sin(tt*Math.PI)*60;
    ctx.fillStyle='rgba(255,180,80,.35)';ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.fillStyle='#ffdf8a';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();}
  for(const ho of HOLES)if(ho.sealed>0){ctx.fillStyle='#8d8579';ctx.strokeStyle='#5a3f2a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(ho.x,ho.y,ho.r+4,ho.r*0.7+3,0,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='900 11px system-ui';ctx.textAlign='center';ctx.fillText('封 '+Math.ceil(ho.sealed),ho.x,ho.y+4);}
  const playing=S.state==='play';
  if(aim&&!S.shot&&playing){
    const a=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x));
    let x=CANNON.x,y=CANNON.y-30,vx=Math.cos(a),vy=Math.sin(a);ctx.fillStyle='rgba(255,255,255,.9)';
    for(let i=0;i<70;i++){x+=vx*9;y+=vy*9;if(x<R||x>W-R)vx=-vx;if(y<S.top)break;if(i%2===0){ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill();}}
  }
  let ang=0;if(aim&&playing)ang=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x))+Math.PI/2;
  sprite('launcher_barrel_light',CANNON.x,CANNON.y-14,34,58,ang);
  sprite('launcher_base_light',CANNON.x,CANNON.y+14,66,65);
  if(S.state==='idle'){frame();return;}
  if(playing&&!S.shot)bub(S.bombNext?'bomb':S.cur,CANNON.x,CANNON.y+10,0.8);
  S.queue.forEach((q,i)=>bub(q,CANNON.x+50+i*22,CANNON.y+24-(i?0:4),i?0.5:0.68));
  ctx.font='700 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText('點砲台',CANNON.x-58,CANNON.y+14);ctx.fillText('交換',CANNON.x-58,CANNON.y+27);
  if(S.trait&&S.trait!=='none'){const T=TRAITS[S.trait],tx=T.icon+' '+T.name;ctx.font='800 12px system-ui';const tw=ctx.measureText(tx).width+16;
    ctx.fillStyle='rgba(246,235,210,.92)';ctx.beginPath();ctx.roundRect(W-8-tw,DEAD-24,tw,20,10);ctx.fill();ctx.fillStyle='#3d2a1c';ctx.textAlign='center';ctx.fillText(tx,W-8-tw/2,DEAD-10);}
  if(TR==='windL'||TR==='windR'){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;const dir=TR==='windL'?-1:1,ph=(performance.now()/1000*120)%W;
    for(let k=0;k<6;k++){const y=360+k*50,x=((dir>0?ph:W-ph)+k*67)%W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*22,y);ctx.stroke();}}
  if(S.shot)bub(S.shot.color,S.shot.x,S.shot.y);
  for(const t of S.fx){const a=1-t.t/1.1;if(a<=0)continue;ctx.globalAlpha=a;ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#3d2a1c';ctx.strokeText(t.txt,t.x,t.y-t.t*30);ctx.fillStyle=t.col;ctx.fillText(t.txt,t.x,t.y-t.t*30);ctx.globalAlpha=1;}
  ctx.fillStyle='rgba(246,235,210,.96)';ctx.fillRect(0,0,W,64);ctx.fillStyle='#6b4a30';ctx.fillRect(0,62,W,3);
  ctx.textAlign='left';ctx.fillStyle='#3d2a1c';ctx.font='900 15px system-ui';
  ctx.fillText(DAILY?'📅 每日挑戰':(HARD?'🔥':'')+(stage>100?'深淵 '+stage+' 層':'第 '+stage+' 關'),12,24);
  ctx.fillStyle=S.shots<=5?'#c9553e':'#3d2a1c';ctx.fillText('🫧 泡泡 '+S.shots,130,24);
  ctx.fillStyle='#3d2a1c';ctx.fillText('彈珠',248,24);
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(292+i*15,19,5.5,0,7);ctx.fillStyle=i<S.carry?'#c9553e':'rgba(61,42,28,.2)';ctx.fill();}
  if(S.boss){const B=S.boss,pr=B.hp/B.max;ctx.fillStyle='rgba(61,42,28,.15)';ctx.beginPath();ctx.roundRect(12,36,W-24,18,9);ctx.fill();
    if(pr>0){ctx.fillStyle=B.guardT>0?'#7fb8e0':'#c9553e';ctx.beginPath();ctx.roundRect(12,36,Math.max(18,(W-24)*pr),18,9);ctx.fill();}
    ctx.font='800 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText(B.emo+' '+B.name+'  HP '+B.hp+' ／ '+B.max,W/2,49);}
  else{
  drawStarBar(S.score,S.target);}
  if(S.dbl>0){ctx.textAlign='left';ctx.font='900 13px system-ui';ctx.fillStyle='#2f8f86';ctx.fillText('×2 剩 '+S.dbl+' 顆',50,78);}
  if((S.combo||0)>=2){ctx.textAlign='right';ctx.font='900 13px system-ui';ctx.fillStyle='#e07a1f';ctx.fillText('🔥 連擊 '+S.combo+'（×'+(1+0.1*Math.min(10,S.combo-1)).toFixed(1)+'）',W-12,72);}
  if(S.banner&&S.banner.t<2.4){const a=Math.min(1,(2.4-S.banner.t)/0.5);ctx.globalAlpha=a;ctx.fillStyle='rgba(61,42,28,.85)';ctx.beginPath();ctx.roundRect(30,440,W-60,66,14);ctx.fill();
    ctx.fillStyle='#ffe27a';ctx.font='900 18px system-ui';ctx.textAlign='center';ctx.fillText(S.banner.txt,W/2,468);ctx.fillStyle='#f6ebd2';ctx.font='600 13px system-ui';ctx.fillText(S.banner.sub,W/2,492);ctx.globalAlpha=1;}
  frame();
}
// 分數條：滿格 = 3 星；1 星（過關線）在 50%、2 星在 75%
function drawStarBar(sc,tg){if(tg===Infinity){ctx.font='800 13px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText('🎓 新手關・分數 '+sc,W/2,49);return;}const x0=12,w=W-24,full=tg*STAR3,pr=Math.min(1,sc/full),st=starsFor(sc,tg);
  ctx.fillStyle='rgba(61,42,28,.15)';ctx.beginPath();ctx.roundRect(x0,38,w,17,8.5);ctx.fill();
  ctx.fillStyle=st>=1&&crabOK()?'#7bb36a':'#e0a03c';ctx.beginPath();ctx.roundRect(x0,38,Math.max(18,w*pr),17,8.5);ctx.fill();
  [1,STAR2,STAR3].forEach((k,i)=>{const x=x0+w*k/STAR3-(i===2?9:0);ctx.fillStyle='rgba(61,42,28,.45)';if(i<2)ctx.fillRect(x-1,38,2,17);
    ctx.font='900 10px system-ui';ctx.textAlign='center';ctx.fillStyle=st>i?'#e0a01c':'rgba(61,42,28,.45)';ctx.fillText('★'.repeat(i+1),Math.min(x,W-24),35);});
  ctx.font='800 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText('分數 '+sc+'・過關 '+tg+(S.crabNeed?'・🦀 '+S.rescued+'／'+S.crabNeed:''),W/2,49);}
