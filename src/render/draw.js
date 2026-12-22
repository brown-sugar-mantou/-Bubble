// 畫面：畫布、素材、盤面、HUD。2.5D 是畫出來的，物理座標不變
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
// ===== 2.5D：桌面整塊縮小一點放進機台木框（只縮放、不變形）；光從左上來 =====
const BK=.945,bx=x=>180+(x-180)*BK,by=y=>H-(H-y)*BK;           // 桌面座標 → 畫面座標
const unbx=x=>180+(x-180)/BK,unby=y=>H-(H-y)/BK;                // 畫面座標 → 桌面座標（觸控用）
const onBoard=fn=>{ctx.save();ctx.transform(BK,0,0,BK,180*(1-BK),H*(1-BK));ctx.beginPath();ctx.rect(-2,64,W+4,H);ctx.clip();fn();ctx.restore();};
const SHADE=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(50,28,10,1)');r.addColorStop(.55,'rgba(50,28,10,.7)');r.addColorStop(1,'rgba(50,28,10,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c;})();
function shade(x,y,rx,ry,a,rot){const o=ctx.globalAlpha;ctx.globalAlpha=o*a;if(rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(SHADE,-rx,-ry,rx*2,ry*2);ctx.restore();}else ctx.drawImage(SHADE,x-rx,y-ry,rx*2,ry*2);ctx.globalAlpha=o;}
function oval(x,y,rx,ry,f){ctx.fillStyle=f;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();}
function box(x,y,w,h,r,f){ctx.fillStyle=f;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
const grad=(c,x0,y0,x1,y1,...cs)=>{const g=c.createLinearGradient(x0,y0,x1,y1);cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g;};
const pill=(tx,x,y,right,col)=>{ctx.font='800 12px system-ui';const w=ctx.measureText(tx).width+16,l=right?x-w:x;box(l,y+3,w,20,10,'rgba(60,35,12,.5)');box(l,y,w,20,10,'#fbf1da');ctx.textAlign='center';ctx.fillStyle=col||'#3d2a1c';ctx.fillText(tx,l+w/2,y+14);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(S.paused)resumeGame();else pauseGame();}});
// 圖片先縮成實際顯示大小存起來，之後每格直接貼，比每次從大圖縮小省時間
const FIT=new Map();let fitW=0;
function fit(n,w,h){const i=IM[n];if(!i||!i.complete||!i.naturalWidth)return null;if(fitW!==cv.width){FIT.clear();fitW=cv.width;}
  const k=cv.width/W*BK,a=Math.max(1,Math.round(w)),b=Math.max(1,Math.round(h)),id=n+a+'x'+b;let c=FIT.get(id);
  if(!c){c=document.createElement('canvas');c.width=Math.ceil(a*k);c.height=Math.ceil(b*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);FIT.set(id,c);}return c;}
function sprite(n,x,y,w,h,ang){const i=fit(n,w,h);if(!i)return;if(!ang){ctx.drawImage(i,x-w/2,y-h/2,w,h);return;}ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();}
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
const redRing=(x,y,r)=>{ctx.strokeStyle='#d33';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();};
let PEGIM=null,PEGw=0;
function drawPeg(p,bad){const s=IM.peg_shell,k=cv.width/W*BK;
  if(s.complete&&s.naturalWidth&&PEGw!==cv.width){PEGw=cv.width;PEGIM=document.createElement('canvas');PEGIM.width=Math.ceil(32*k);PEGIM.height=Math.ceil(36*k);const g=PEGIM.getContext('2d');g.scale(k,k);g.imageSmoothingQuality='high';
    for(const [y,rx,ry,x,c] of [[28,9.5,5.2,16,'#5f3d1e'],[25.6,9.5,5.2,16,'#c28f55'],[25,7.4,3.8,15,'#dcae74']]){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();}g.drawImage(s,1.5,1.5,29,29);}
  if(PEGIM)ctx.drawImage(PEGIM,p.x-16,p.y-23,32,36);if(bad)redRing(p.x,p.y-3,15);}
function drawHole(ho,bad){
  const gl=ho.flash>0?ho.flash/0.4:0,x=ho.x,y=ho.y,r=ho.r,e=.66,R1=r+7+gl*4;
  shade(x+4,y+7,r+15,(r+13)*e,.5);
  oval(x,y+4.5,R1,R1*e,'#5a3a1d');oval(x,y,R1,R1*e,bad?'#e0574a':ho.ring);                       // 外框厚度＋上緣
  if(P.pb&&P.pb.goldRing&&!bad){ctx.strokeStyle='#ffd84a';ctx.lineWidth=2.5;ctx.beginPath();ctx.ellipse(x,y,R1+1.5,(R1+1.5)*e,0,0,7);ctx.stroke();}
  ctx.lineWidth=1.6;ctx.strokeStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(x,y,R1-1.4,(R1-1.4)*e,0,Math.PI*.95,Math.PI*1.75);ctx.stroke();
  ctx.save();ctx.beginPath();ctx.ellipse(x,y,r,r*e,0,0,7);ctx.clip();
  ctx.fillStyle=grad(ctx,x-r,0,x+r,0,'#5b3a1e','#a87443','#8a5b31');ctx.fillRect(x-r,y-r,r*2,r*2);  // 看得到的內壁
  oval(x,y+9,r*.97,r*e*.98,ho.t==='dragon'?'#5a3208':'#2a1709');oval(x,y+13,r*.86,r*e*.8,ho.t==='dragon'?'rgba(255,216,74,.7)':'#0d0603');
  for(const k of SINK)if(k.h===ho){const t=k.q;ctx.globalAlpha=1-t*t;sprite(k.gold?'ball_gold':'ball_soda',k.x+(x-k.x)*Math.min(1,t*2),k.y+(y+t*15-k.y)*Math.min(1,t*2),MR*2.4*(1-t*.45),MR*2.4*(1-t*.45));ctx.globalAlpha=1;}
  ctx.restore();}
// 分數牌：最後才畫，才不會被釘子蓋住
function drawSign(ho){const x=ho.x,cy=ho.y-ho.r*.66-18;ctx.font='900 12.5px system-ui';ctx.textAlign='center';const tw=ctx.measureText(ho.label).width+14;
  shade(x+3,cy+13,tw/2+4,5,.4);box(x-tw/2,cy-8,tw,21,7,'#6b4524');box(x-tw/2,cy-11,tw,20,7,'#fbf1da');ctx.strokeStyle=ho.ring;ctx.lineWidth=2.4;ctx.stroke();ctx.fillStyle='#3d2a1c';ctx.fillText(ho.label,x,cy+3.5);
}
// 掉進洞的彈珠：物理上已經拿掉了，這裡只負責把「滾進洞裡」畫完
let SINK=[],LASTM=[];
function trackSinks(list){const now=performance.now();for(const m of LASTM)if(!list.includes(m)){const h=HOLES.find(h=>Math.hypot(h.x-m.x,h.y-m.y)<h.r+MR);if(h)SINK.push({h,x:m.x,y:m.y,gold:m.gold,t:now,q:0});}
  LASTM=list.slice();SINK=SINK.filter(k=>(k.q=(now-k.t)/320)<1);}
function shadePart(q){if(q.t==='flip')shade(q.x+8,q.y+10,34,9,.55,q.a);else if(q.t==='spinner')shade(q.x+7,q.y+9,28,9,.5,q.a);else if(q.t==='gem')shade(q.x+7,q.y+12,13,6,.5);else shade(q.x+8,q.y+8,q.r+8,(q.r+8)*.55,.55);}
// 有厚度的木條：一層一層往上疊
function slab(q,len,th,w,cols){const c=Math.cos(q.a)*len/2,s=Math.sin(q.a)*len/2,dx=c*(1-w/len),dy=s*(1-w/len);ctx.lineCap='round';
  for(let i=0;i<=th;i++){ctx.strokeStyle=i===th?cols[0]:i>th-2?cols[1]:cols[2];ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(q.x-dx,q.y-dy+4-i);ctx.lineTo(q.x+dx,q.y+dy+4-i);ctx.stroke();}
  ctx.strokeStyle='rgba(255,240,205,.8)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(q.x-dx*.85,q.y-dy*.85+2.6-th);ctx.lineTo(q.x+dx*.85,q.y+dy*.85+2.6-th);ctx.stroke();ctx.lineCap='butt';return [dx,dy];}
function drawPart(q,bad){
  const fl=q.flash>0?q.flash/0.3:0,x=q.x,y=q.y,red='#e0574a';
  if(q.t==='bumper'){const r=q.r+2,e=.76,h=Math.round(10-fl*5);for(let i=0;i<=h;i++)oval(x,y+4-i,r,r*e,i<h*.35?'#8e3547':i<h*.7?'#f7ead9':'#b84a60');
    const t=y+4-h;oval(x,t,r+fl*2,(r+fl*2)*e,'#fff');oval(x,t,r-2.4,(r-2.4)*e,bad?red:PT.bumper.col);oval(x-3,t-3,r*.5,r*.24,'rgba(255,255,255,.5)');oval(x,t,4.2,3,'#fff3f5');
  }else if(q.t==='magnet'){
    if(mode==='edit'){ctx.strokeStyle='rgba(201,75,75,.35)';ctx.setLineDash([3,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,q.s.rad,0,7);ctx.stroke();ctx.setLineDash([]);}
    for(let i=0;i<=7;i++){const z=y+3-i,top=i===7;ctx.lineWidth=7.5;ctx.strokeStyle=top?(bad?red:PT.magnet.col):'#7c2727';ctx.beginPath();ctx.arc(x,z-1,8,0,Math.PI,true);ctx.stroke();
      ctx.strokeStyle=top?'#f2f2f2':'#8f9296';ctx.beginPath();ctx.moveTo(x-8,z-1.5);ctx.lineTo(x-8,z+5);ctx.moveTo(x+8,z-1.5);ctx.lineTo(x+8,z+5);ctx.stroke();}
    ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(x,y-5,9.5,Math.PI*1.05,Math.PI*1.5);ctx.stroke();
  }else if(q.t==='gem'){const g=1+fl*.4,z=y-5+Math.sin(performance.now()/420+x)*1.5,c=bad?[red,red,red,red]:['#a5ecf2','#5cc7d3','#3aa3b2','#2a7f8f'];ctx.save();ctx.translate(x,z);ctx.scale(g,g);
    const tri=(p,f)=>{ctx.fillStyle=f;ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();ctx.fill();};
    tri([[-10,-4],[-5,-10],[5,-10],[10,-4]],c[0]);tri([[-10,-4],[-3,-4],[0,12]],c[1]);tri([[-3,-4],[4,-4],[0,12]],c[2]);tri([[4,-4],[10,-4],[0,12]],c[3]);tri([[-7,-5],[-4,-9],[0,-9],[-3,-5]],'rgba(255,255,255,.65)');ctx.restore();
  }else if(q.t==='vortex'){const t=performance.now()/400;
    ctx.strokeStyle=bad?red:'rgba(123,92,196,.4)';ctx.setLineDash([3,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,q.s.rad,0,7);ctx.stroke();ctx.setLineDash([]);
    const r=q.r+2,e=.76;for(let i=0;i<=4;i++)oval(x,y+3-i,r,r*e,'#4b3585');oval(x,y-1,r,r*e,bad?red:'#9a7fe0');oval(x,y,r-3,(r-3)*e,'#3b2870');
    ctx.strokeStyle='#e4d8ff';ctx.lineWidth=2;for(let k=0;k<3;k++){ctx.beginPath();ctx.ellipse(x,y,3+k*3.2,(3+k*3.2)*e,0,t+k*2,t+k*2+2.2);ctx.stroke();}
  }else if(q.t==='spinner'){
    oval(x,y+4,7,5,'#4a2f18');box(x-4,y-6,8,10,2,'#6e4a2a');slab(q,PT.spinner.len,10,8.5,bad?[red,red,'#8d3a2c']:['#f0b850','#a86f22','#7a4c18']);
    oval(x,y-5,5.5,4.4,'#5a3f2a');oval(x,y-6.5,5,4,'#f2c14e');oval(x-1.4,y-7.6,1.6,1.1,'#fff2c2');
  }else{const [dx,dy]=slab(q,PT.flip.len,11,8.5,bad?[red,red,'#8d3a2c']:['#d9a566','#8d5b30','#6e4421']);for(const k of [-1,1])oval(x+dx*k,y+dy*k-7,2.2,1.8,'#5a3f2a');}
}
const ballK=m=>m.age!=null?Math.min(1,0.35+0.65*m.age/Math.max(0.01,SPD().hold||0.2)):1;
function shadeBall(m){const k=ballK(m),v=Math.min(1,Math.hypot(m.vx||0,m.vy||0)/600);shade(m.x+7,m.y+9,(12+v*3)*k,(6.5+v*3)*k,.6*k);}
function drawBall(m){const k=ballK(m);
  if(k<1){ctx.strokeStyle='rgba(255,247,214,'+(1-k)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,MR*2.6*(1.6-k),0,7);ctx.stroke();}
  const d=MR*2.45*k,y=m.y-3;sprite(m.gold?'ball_gold':'ball_soda',m.x,y,d,d);oval(m.x-3*k,y-4*k,2.6*k,1.8*k,'rgba(255,255,255,.85)');}
// 桌面上的東西照前後順序畫：後面的先畫，彈珠經過釘子後面會被擋到一點
function drawTable(list,dg){
  const bad=(kind,i)=>dg&&dg.kind===kind&&dg.idx===i&&dg.why;trackSinks(list);
  HOLES.forEach((h,i)=>drawHole(h,bad('hole',i)));
  const dim=(p,fn)=>{if(p.off)ctx.globalAlpha=.22;fn();ctx.globalAlpha=1;};
  for(const p of PEGS)dim(p,()=>shade(p.x+9,p.y+7,17,6.5,.5,.42));PARTS.forEach(shadePart);list.forEach(shadeBall);
  const L=[];PEGS.forEach((p,i)=>L.push([p.y,()=>dim(p,()=>drawPeg(p,bad('peg',i)))]));PARTS.forEach((q,i)=>L.push([q.y,()=>drawPart(q,bad('part',i))]));list.forEach(m=>L.push([m.y,()=>drawBall(m)]));
  L.sort((a,b)=>a[0]-b[0]);for(const o of L)o[1]();HOLES.forEach(drawSign);}
function drawBoss(){
  const B=S.boss,y=B.y,a=B.hp>0?1:0.35,down=B.phase!=='top'&&B.phase!=='warn',sc2=down?0.66:1;
  if(B.phase==='warn'&&Math.floor(B.warnT*8)%2===0){ctx.strokeStyle='#c9553e';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(B.tx,B.ty,34,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#c9553e';ctx.font='900 22px system-ui';ctx.textAlign='center';ctx.fillText('!',B.tx,B.ty+8);}
  const air=B.phase==='dive'||B.phase==='back'?16:0;ctx.globalAlpha=a; // 衝下來的途中離桌面比較高：影子離得遠、比較淡
  shade(B.x+9+air*.7,y+(down?18:16)+air,(52+air*.6)*sc2,(30+air*.3)*sc2,air?.35:.55);ctx.save();ctx.translate(B.x,y-air*.5);ctx.scale(sc2,sc2);
  ctx.fillStyle='#5a3f2a';ctx.beginPath();ctx.ellipse(0,7,46,34,0,0,7);ctx.fill();
  ctx.fillStyle=B.flash>0?'#fff':B.col;ctx.strokeStyle=down&&B.act==='eat'?'#9b2f1c':'#5a3f2a';ctx.lineWidth=down?5:3;ctx.beginPath();ctx.ellipse(0,0,46,34,0,0,7);ctx.fill();ctx.stroke();oval(-14,-17,20,8,'rgba(255,255,255,.35)');
  ctx.fillStyle='#3d2a1c';ctx.font='44px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(B.emo,0,2);ctx.textBaseline='alphabetic';
  if(B.guardT>0){ctx.strokeStyle='rgba(120,200,255,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,54,42,0,0,7);ctx.stroke();}
  if(B.act==='push'&&B.phase==='down'){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,90/sc2*0.9,0,7);ctx.stroke();}
  if(B.hp>0&&B.phase==='top'){const k=1-B.t/B.every;ctx.strokeStyle='#c9553e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(50,-22,7,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke();}
  ctx.restore();
  if(down&&B.phase==='down'){ctx.font='800 11px system-ui';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fff';const t=HARASS[B.act].replace(/（.*）/,'');ctx.strokeText(t,B.x,y+36);ctx.fillStyle='#9b2f1c';ctx.fillText(t,B.x,y+36);}
  ctx.globalAlpha=1;
}
// 不會動的底：桌面、淺海、木框、招牌。畫一次存起來，視窗大小改變或圖片載好才重畫
let BG=null,BGkey='';
function buildBG(){const f=IM.floor_beach,ok=f.complete&&f.naturalWidth>0,key=cv.width+'x'+cv.height+ok;if(key===BGkey)return;BGkey=key;
  BG=document.createElement('canvas');BG.width=cv.width;BG.height=cv.height;const c=BG.getContext('2d'),k=cv.width/W;c.setTransform(k,0,0,k,0,0);
  const L=bx(0),Rr=bx(W),T=by(64),poly=(p,fill)=>{c.fillStyle=fill;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill();},
    rr=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();},dot=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill();},g=(...a)=>grad(c,...a);
  c.fillStyle='#e8d6b4';c.fillRect(0,0,W,H);if(ok)c.drawImage(f,L,by(0),W*BK,H*BK);
  // 上半部淺海（之後換成潟湖美術）
  const sy=by(345);c.beginPath();c.moveTo(L,T);c.lineTo(Rr,T);for(let i=0;i<=30;i++){const t=i/30;c.lineTo(Rr+(L-Rr)*t,sy+Math.sin(t*15)*4+Math.sin(t*7+1)*5);}c.closePath();
  c.fillStyle=g(0,T,0,sy,'rgba(28,112,140,.92)','rgba(62,168,180,.82)','rgba(140,214,208,.6)');c.fill();c.lineWidth=5;c.strokeStyle='rgba(255,255,255,.5)';c.stroke();
  c.fillStyle=g(0,T,0,H,'rgba(40,24,10,.28)','rgba(40,24,10,.05)','rgba(255,240,205,.16)');c.fillRect(L,T,Rr-L,H-T);
  // 木框：左牆影子落在桌面、右牆內側受光
  c.fillStyle=g(L,0,L+22,0,'rgba(45,25,8,.55)','rgba(45,25,8,0)');c.fillRect(L,T,22,H-T);c.fillStyle=g(0,T,0,T+26,'rgba(30,16,6,.6)','rgba(30,16,6,0)');c.fillRect(L,T,Rr-L,26);
  c.fillStyle=g(L,0,L+5,0,'#4a2c14','#6b4322');c.fillRect(L-1,T,6,H-T);c.fillStyle=g(Rr-5,0,Rr,0,'#d9a566','#a06c38');c.fillRect(Rr-5,T,6,H-T);
  c.fillStyle=g(0,0,L,0,'#8a5a2e','#b98148');c.fillRect(0,0,L,H);c.fillStyle=g(Rr,0,W,0,'#9a6636','#5f3b1c');c.fillRect(Rr,0,W-Rr,H);
  c.fillStyle='rgba(255,226,170,.75)';c.fillRect(L-1.4,T,1.4,H-T);c.fillStyle='rgba(255,226,170,.5)';c.fillRect(Rr,T,1.4,H-T);
  c.fillStyle='#5a3618';c.fillRect(0,0,W,T-12);c.fillStyle=g(0,T-12,0,T,'#7a4c25','#4d2e15');c.fillRect(L,T-12,Rr-L,12);
  for(const y of [170,390,610])for(const x of [L/2,W-L/2]){dot(x+.6,y+1,3.2,'rgba(40,20,5,.5)');dot(x,y,2.8,'#e0b04c');dot(x-.8,y-.9,1,'#fff2c2');}
  // 招牌（分數列）
  rr(4,7,W-8,80,14,'rgba(30,14,4,.45)');rr(4,5,W-8,78,14,'#6b4322');rr(4,2,W-8,77,14,g(0,0,0,80,'#d39a5a','#a8703a'));rr(11,8,W-22,65,10,'rgba(60,30,8,.5)');rr(11,10,W-22,63,10,g(0,8,0,74,'#fbf1da','#ecdcb8'));}
function draw(){buildBG();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BG,0,0);ctx.restore();onBoard(drawBoard);if(S.state!=='idle'&&mode!=='edit')drawHud();}
function drawBoard(){
  const edit=mode==='edit';
  if(edit&&E&&E.cst){for(const c of stageConds(E.cst)){const ok=checkCond(E.bp,c).ok;ctx.fillStyle=ok?'rgba(93,145,80,.16)':'rgba(201,85,62,.18)';ctx.strokeStyle=ok?'rgba(93,145,80,.6)':'rgba(201,85,62,.7)';ctx.lineWidth=2;ctx.setLineDash([4,4]);
    if(c.t==='lane'){ctx.fillRect(LANE[0],ZONE.top,LANE[1]-LANE[0],ZONE.bottom-ZONE.top-30);ctx.strokeRect(LANE[0],ZONE.top,LANE[1]-LANE[0],ZONE.bottom-ZONE.top-30);}
    if(c.t==='upper'){ctx.fillRect(10,ZONE.top,W-20,UPPER_Y-ZONE.top);ctx.beginPath();ctx.moveTo(10,UPPER_Y);ctx.lineTo(W-10,UPPER_Y);ctx.stroke();}
    if(c.t==='left'){ctx.fillRect(10,ZONE.top,170,ZONE.bottom-ZONE.top);ctx.beginPath();ctx.moveTo(180,ZONE.top);ctx.lineTo(180,ZONE.bottom);ctx.stroke();}
    ctx.setLineDash([]);}}
  if(edit){ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(8,ZONE.top,W-16,ZONE.bottom-ZONE.top+20);
    ctx.strokeStyle='rgba(107,74,48,.5)';ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.strokeRect(8,ZONE.top,W-16,ZONE.bottom-ZONE.top+20);ctx.setLineDash([]);}
  const dg=edit&&E.drag;drawTable(edit?E.balls:S.marbles,dg);
  if(edit&&dg&&dg.why){const o=dg.kind==='hole'?HOLES[dg.idx]:dg.kind==='part'?PARTS[dg.idx]:PEGS[dg.idx];ctx.font='800 12px system-ui';ctx.textAlign='center';const tx=Math.max(60,Math.min(W-60,o.x));ctx.lineWidth=4;ctx.strokeStyle='#fff';
    ctx.strokeText(dg.why,tx,o.y+34);ctx.fillStyle='#b3261e';ctx.fillText(dg.why,tx,o.y+34);}
  if(edit){drawCannon(0);return;}
  for(const k of S.grid.keys()){const p=xyk(k);shade(p.x+6,p.y+11,19,17,.55);}
  for(const [k,v] of S.grid){const p=xyk(k);bub(v,p.x,p.y);}
  for(const p of S.pops){const a=p.fall?1-p.t/0.7:1-p.t/0.25;if(a<=0)continue;ctx.globalAlpha=Math.max(0,a);bub(p.c,p.x,p.y,p.fall?1:1+p.t*2);ctx.globalAlpha=1;}
  if(S.boss)drawBoss();
  for(const pj of S.proj){const B=S.boss;if(!B)break;const tt=Math.min(1,pj.t),x=pj.x+(B.x-pj.x)*tt,y=pj.y+(S.boss.y-pj.y)*tt-Math.sin(tt*Math.PI)*60;
    ctx.fillStyle='rgba(255,180,80,.35)';ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.fillStyle='#ffdf8a';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();}
  for(const ho of HOLES)if(ho.sealed>0){const r=ho.r+5,e=.68;for(let i=0;i<=5;i++)oval(ho.x,ho.y+1-i,r,r*e,'#5f584e');oval(ho.x,ho.y-5,r,r*e,'#a49b8d');ctx.strokeStyle='#5a3f2a';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(ho.x,ho.y-5,r-3,(r-3)*e,0,0,7);ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='900 12px system-ui';ctx.textAlign='center';ctx.fillText('封 '+Math.ceil(ho.sealed),ho.x,ho.y-1);}
  const playing=S.state==='play';
  if(aim&&!S.shot&&playing){
    const a=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x));
    let x=CANNON.x,y=CANNON.y-30,vx=Math.cos(a),vy=Math.sin(a);ctx.fillStyle='rgba(255,255,255,.9)';
    for(let i=0;i<70;i++){x+=vx*9;y+=vy*9;if(x<R||x>W-R)vx=-vx;if(y<S.top)break;if(i%2===0){ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill();}}
  }
  let ang=0;if(aim&&playing)ang=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x))+Math.PI/2;
  drawCannon(ang);if(S.state==='idle')return;
  if(playing&&!S.shot)bub(S.bombNext?'bomb':S.cur,CANNON.x,CANNON.y+10,0.8);
  S.queue.forEach((q,i)=>{const x=CANNON.x+50+i*22,y=CANNON.y+24-(i?0:4);shade(x+3,y+8,13,6,.45);bub(q,x,y,i?0.5:0.68);});
  ctx.font='700 10px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText('點砲台交換',CANNON.x-60,CANNON.y+24);
  if(TR==='windL'||TR==='windR'){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;const dir=TR==='windL'?-1:1,ph=(performance.now()/1000*120)%W;
    for(let k=0;k<6;k++){const y=360+k*50,x=((dir>0?ph:W-ph)+k*67)%W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*22,y);ctx.stroke();}}
  if(S.trait&&S.trait!=='none')pill(TRAITS[S.trait].icon+' '+TRAITS[S.trait].name,W-10,DEAD-24,true);
  if(S.dbl>0)pill('×2 剩 '+S.dbl+' 顆',10,DEAD-24,false,'#1f7a71');
  if((S.combo||0)>=2)pill('🔥 連擊 '+S.combo,10,DEAD-(S.dbl>0?50:24),false,'#b9560c');
  if(S.shot){shade(S.shot.x+7,S.shot.y+12,19,17,.45);bub(S.shot.color,S.shot.x,S.shot.y);}
  for(const t of S.fx){const a=1-t.t/1.1;if(a<=0)continue;ctx.globalAlpha=a;ctx.font='900 17px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#3d2a1c';ctx.strokeText(t.txt,t.x,t.y-t.t*30);ctx.fillStyle=t.col;ctx.fillText(t.txt,t.x,t.y-t.t*30);ctx.globalAlpha=1;}
  if(S.banner&&S.banner.t<2.4){const a=Math.min(1,(2.4-S.banner.t)/0.5);ctx.globalAlpha=a;ctx.fillStyle='rgba(61,42,28,.85)';ctx.beginPath();ctx.roundRect(30,440,W-60,66,14);ctx.fill();
    ctx.fillStyle='#ffe27a';ctx.font='900 18px system-ui';ctx.textAlign='center';ctx.fillText(S.banner.txt,W/2,468);ctx.fillStyle='#f6ebd2';ctx.font='600 13px system-ui';ctx.fillText(S.banner.sub,W/2,492);ctx.globalAlpha=1;}
}
function drawCannon(ang){shade(CANNON.x+9,CANNON.y+30,48,17,.6);sprite('launcher_barrel_light',CANNON.x,CANNON.y-14,34,58,ang);sprite('launcher_base_light',CANNON.x,CANNON.y+14,66,65);}
// 招牌上的字（畫面座標，不跟桌面縮放）
function drawHud(){
  ctx.textAlign='left';ctx.fillStyle='#3d2a1c';ctx.font='900 15px system-ui';
  ctx.fillText(TUT?'新手關':DAILY?'📅 每日挑戰':(HARD?'🔥':'')+(stage>100?'深淵 '+stage+' 層':'第 '+stage+' 關'),21,31);
  ctx.fillStyle=S.shots<=5?'#c9553e':'#3d2a1c';ctx.fillText('🫧 '+S.shots,134,31);
  ctx.fillStyle='#3d2a1c';ctx.fillText('彈珠',204,31);
  for(let i=0;i<3;i++)oval(247+i*15,26,5.5,5.5,i<S.carry?'#c9553e':'rgba(61,42,28,.2)');
  if(S.boss){const B=S.boss;hudBar(B.hp/B.max,B.guardT>0?['#a9d6f2','#5f9fcb']:['#ee8a70','#b8432d'],B.emo+' '+B.name+'  HP '+B.hp+' ／ '+B.max);}
  else drawStarBar(S.score,S.target);
}
function hudBar(pr,cols,txt){const x=21,w=W-42,y=50;box(x,y,w,17,8.5,'rgba(61,42,28,.25)');if(pr>0){const l=Math.max(17,w*Math.min(1,pr));box(x,y,l,17,8.5,grad(ctx,0,y,0,y+17,...cols));if(l>24)box(x+6,y+3,l-12,3.5,2,'rgba(255,255,255,.4)');}
  ctx.font='800 12px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText(txt,W/2,y+13);}
// 分數條：滿格 = 3 星；1 星（過關線）在 50%、2 星在 75%
function drawStarBar(sc,tg){if(tg===Infinity){ctx.font='800 14px system-ui';ctx.textAlign='center';ctx.fillStyle='#3d2a1c';ctx.fillText('分數 '+sc,W/2,62);return;}const x=21,w=W-42,st=starsFor(sc,tg);
  hudBar(sc/(tg*STAR3),st>=1&&crabOK()?['#a9d68f','#62994f']:['#ffd277','#d98d22'],sc+' ／ '+tg+(S.crabNeed?'・🦀 '+S.rescued+'／'+S.crabNeed:''));
  [1,STAR2,STAR3].forEach((k,i)=>{const p=x+w*k/STAR3;if(i<2){ctx.fillStyle='rgba(61,42,28,.45)';ctx.fillRect(p-1,50,2,17);}
    ctx.font='900 10px system-ui';ctx.textAlign='center';ctx.fillStyle=st>i?'#d08a10':'rgba(61,42,28,.45)';ctx.fillText('★'.repeat(i+1),Math.min(p,x+w-15),47);});}
