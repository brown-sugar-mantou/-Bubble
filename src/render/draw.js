// 畫面：畫布、素材、盤面、HUD。2.5D 是畫出來的，物理座標不變
// ===== 圖片 =====
const BOSS_ART=['crab','octopus','puffer','squid','lobster','shark','turtle','croc','whale','dragon'].map(n=>'boss_'+n); // 順序同 BOSSES
const HOLE_ART={time:'double'}; // 洞口代號和圖檔名不同的
const ART={bubbles:['bubble_red','bubble_blue','bubble_yellow','bubble_bomb','bubble_rainbow','bubble_stone','gim_ice','gim_chain','gim_cham','gim_grow','gim_countdown','gim_fog','gim_crab'],
  pinball:['peg_shell','ball_soda','ball_gold','floor_beach','hole_p100','hole_p300','hole_ammo','hole_double','hole_bomb','hole_dragon','hole_goldframe','part_bumper','part_magnet','part_gem','part_vortex','part_flip','part_spinner'],
  'ui/launcher':['launcher_base','launcher_barrel'],'ui/icons':['icon_shots','icon_star_on','icon_star_off'],scene:['frame_cabinet','top_lagoon'],boss:BOSS_ART,vfx:['vfx_bomb_boom'],goal:['goal_lantern_on','goal_lantern_off','goal_fish','goal_key','goal_candy','goal_bingo'],
  hud:['hud_plate','hud_fill_gold','hud_fill_green','hud_fill_red','hud_fill_blue','hud_medal_on','hud_medal_off','hud_lamp_on','hud_lamp_off']};
// 會跟著風格換的圖：海洋版在原本的資料夾，傳統版在 retro/，檔名相同
const SKIN_ART=ART.pinball.filter(n=>n!=='ball_gold'&&n!=='hole_goldframe').concat(ART['ui/launcher'],'frame_cabinet','top_lagoon','hud_plate');let skin='retro';
const artUrl=n=>skin==='retro'&&SKIN_ART.includes(n)?'assets/sliced/retro/'+n+'.webp':'assets/sliced/'+(n.startsWith('icon')||n.startsWith('fairy')?'ui/icons':Object.keys(ART).find(k=>ART[k].includes(n)))+'/'+n+'.webp';
const IM={},newIm=n=>{const i=new Image();i.src=artUrl(n);return i;};for(const k in ART)for(const n of ART[k])if(!SKIN_ART.includes(n))IM[n]=newIm(n);
const SKIN_IM={}; // 每種風格第一次用到才下載
function setSkin(s){skin=s;if(!SKIN_IM[s]){SKIN_IM[s]={};for(const n of SKIN_ART)SKIN_IM[s][n]=newIm(n);}Object.assign(IM,SKIN_IM[s]);FIT.clear();PEGIM=null;PEGw=0;BGkey='';document.body.classList.toggle('sea',s==='sea');}
const skinReady=s=>Promise.all(Object.values(SKIN_IM[s]||{}).map(i=>i.decode().catch(()=>{})));
// 各風格的零件大小 [寬,高,往上移]；長條零件底下的厚度顏色
const LOOK={sea:{bumper:[36,34,17],magnet:[25,37,6],gem:[22,34,6],flip:9.5,spinner:10,edge:['#4f3016','#7a4e28'],barrel:[35,59,-27],base:'#4a2f18',water:['rgba(10,70,95,.55)','rgba(20,95,115,.28)','rgba(20,95,115,0)'],wood:'#5a3618'},
  retro:{bumper:[34,40,20],magnet:[33,29,2],gem:[22,37,8],flip:11,spinner:9,edge:['#4a0d07','#7d1a10'],barrel:[24,77,-17.5],base:'#3a2415',water:['rgba(0,24,16,.35)','rgba(0,24,16,.1)','rgba(0,24,16,0)'],wood:'#6e160d'}};
// ===== 畫面 =====
const FONT='Fredoka,Huninn,system-ui';
// 畫布上的字不放表情符號，跟整體美術不搭
const plain=s=>s.replace(/[\u{1F000}-\u{1FFFF}\u26A0\u2744\u23F3\u26D3\uFE0F]+\s*/gu,'');
const $=id=>document.getElementById(id);
const cv=$('cv'),ui=$('ui');let ctx=cv.getContext('2d'),sc=1,ox=0,oy=0;
function resize(){const vw=innerWidth,vh=innerHeight;sc=Math.min(vw/W,vh/H);const dpr=Math.min(devicePixelRatio||1,3);
  cv.style.width=W*sc+'px';cv.style.height=H*sc+'px';cv.width=W*sc*dpr;cv.height=H*sc*dpr;ctx.setTransform(sc*dpr,0,0,sc*dpr,0,0);
  const b=cv.getBoundingClientRect();ox=b.left;oy=b.top;ui.style.setProperty('--fh',vh/sc+'px');ui.style.setProperty('--ft',-oy/sc+'px');ui.style.transform='translate('+ox+'px,'+oy+'px) scale('+sc+')';}
addEventListener('resize',resize);
// ===== 2.5D：桌面整塊縮小一點放進機台木框（只縮放、不變形）；光從左上來 =====
const BK=.945,bx=x=>180+(x-180)*BK,by=y=>H-(H-y)*BK;           // 桌面座標 → 畫面座標
const unbx=x=>180+(x-180)/BK,unby=y=>H-(H-y)/BK;                // 畫面座標 → 桌面座標（觸控用）
const onBoard=fn=>{ctx.save();ctx.transform(BK,0,0,BK,180*(1-BK),H*(1-BK));ctx.beginPath();ctx.rect(-2,64,W+4,H);ctx.clip();fn();ctx.restore();};
const SHADE=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(50,28,10,1)');r.addColorStop(.55,'rgba(50,28,10,.7)');r.addColorStop(1,'rgba(50,28,10,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c;})();
function shade(x,y,rx,ry,a,rot){const o=ctx.globalAlpha;ctx.globalAlpha=o*a;if(rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.drawImage(SHADE,-rx,-ry,rx*2,ry*2);ctx.restore();}else ctx.drawImage(SHADE,x-rx,y-ry,rx*2,ry*2);ctx.globalAlpha=o;}
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,206,92,.95)');r.addColorStop(.45,'rgba(255,178,60,.5)');r.addColorStop(1,'rgba(255,160,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return c;})();
const glow=(x,y,r,a=1)=>{const o=ctx.globalAlpha;ctx.globalAlpha=o*a;ctx.drawImage(GLOW,x-r,y-r,r*2,r*2);ctx.globalAlpha=o;};
function oval(x,y,rx,ry,f){ctx.fillStyle=f;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fill();}
function box(x,y,w,h,r,f){ctx.fillStyle=f;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
const grad=(c,x0,y0,x1,y1,...cs)=>{const g=c.createLinearGradient(x0,y0,x1,y1);cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g;};
const pill=(tx,x,y,right,col)=>{ctx.font='800 12px '+FONT;const w=ctx.measureText(tx).width+16,l=right==='mid'?x-w/2:right?x-w:x;box(l,y+3,w,20,10,'rgba(60,35,12,.5)');box(l,y,w,20,10,'#fbf1da');ctx.textAlign='center';ctx.fillStyle=col||'#3d2a1c';ctx.fillText(tx,l+w/2,y+14);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame();});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='p'||e.key==='P'){if(S.paused)resumeGame();else pauseGame();}});
// 圖片先縮成實際顯示大小存起來，之後每格直接貼，比每次從大圖縮小省時間
const FIT=new Map();let fitW=0;
function fit(n,w,h){const i=IM[n];if(!i||!i.complete||!i.naturalWidth)return null;if(fitW!==cv.width){FIT.clear();fitW=cv.width;}
  const k=cv.width/W*BK,a=Math.max(1,Math.round(w)),b=Math.max(1,Math.round(h)),id=n+a+'x'+b;let c=FIT.get(id);
  if(!c){c=document.createElement('canvas');c.width=Math.ceil(a*k);c.height=Math.ceil(b*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);FIT.set(id,c);}return c;}
function sprite(n,x,y,w,h,ang){const i=fit(n,w,h);if(!i)return;if(!ang){ctx.drawImage(i,x-w/2,y-h/2,w,h);return;}ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();}
// 素材畫布比泡泡本體大多少：泡泡本體在原圖直徑 615，框是 2×半徑
const BUBW={bubble_bomb:860/534,bubble_rainbow:698/671},GIMW=D*760/615;
function bub(v,x,y,s=1){if(v==='stone')return sprite('bubble_stone',x,y,D*640/615*s,D*640/615*s);if(v==='crab')return sprite('gim_crab',x,y,D*1.06*s,D*1.06*s);if(v==='key')return bubKey(x,y,s);
  const col=colorOf(v),m=modOf(v);if(m==='fog')return sprite('gim_fog',x,y,D*1.2*s,D*1.2*s);const w=D*(BUBW['bubble_'+col]||640/615)*s;sprite('bubble_'+col,x,y,w,w);if(m)drawMod(m,x,y,s);}
function drawMod(m,x,y,s){if(m==='ice'){ctx.globalAlpha*=.45;oval(x,y,R*.9*s,R*.9*s,'#dff3ff');ctx.globalAlpha/=.45;sprite('gim_ice',x,y,D*1.12*s,D*1.12*s);}
  else if(m.startsWith('cd')){const n=+m.slice(2),w=36*s;sprite('gim_countdown',x+3*s,y+3*s,w,w);ctx.fillStyle=n<=2?'#c0261a':'#3d2a1c';ctx.font='900 '+Math.round(14*s)+'px '+FONT;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n,x+3*s,y+4*s);ctx.textBaseline='alphabetic';}
  else sprite('gim_'+m,x,y,GIMW*s,GIMW*s);}
// 裝著鑰匙的玻璃泡泡
function bubKey(x,y,s){const r=R*s;glow(x,y,r*1.5,.55+.25*Math.sin(performance.now()/300));oval(x,y,r-.5,r-.5,'rgba(255,240,196,.5)');sprite('goal_key',x,y,r*1.7,r*1.7,.6);ctx.strokeStyle='rgba(255,250,228,.95)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,r-1.2,0,7);ctx.stroke();oval(x-r*.38,y-r*.5,r*.24,r*.14,'rgba(255,255,255,.9)');}
// 燈籠（釘子變的）：撞一下會晃，亮了有光暈；要撞兩下的先半亮
function drawLantern(p){const k=p.lit/S.goal.hits,w=p.wob?(performance.now()-p.wob)/500:1,a=w<1?Math.sin(w*16)*.32*(1-w):0,x=p.x-a*9,y=p.y-1;if(k>0)glow(p.x,p.y,k<1?19:27,k<1?.5:.85+.1*Math.sin(performance.now()/380+p.x));
  sprite(k<1?'goal_lantern_off':'goal_lantern_on',x,y,29,29,a);if(k>0&&k<1){ctx.globalAlpha=.25+.45*k;sprite('goal_lantern_on',x,y,29,29,a);ctx.globalAlpha=1;}}
const redRing=(x,y,r)=>{ctx.strokeStyle='#d33';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();};
let PEGIM=null,PEGw=0;
function drawPeg(p,bad){if(p.lit!=null&&S.goal&&S.goal.hits)return drawLantern(p);
  if(skin==='retro'){const w=p.wob?(performance.now()-p.wob)/260:1;sprite('peg_shell',p.x+(w<1?Math.sin(w*19)*2.2*(1-w):0),p.y-9.5,24,24);if(bad)redRing(p.x,p.y-3,15);return;}
  const s=IM.peg_shell,k=cv.width/W*BK;
  if(s.complete&&s.naturalWidth&&PEGw!==cv.width){PEGw=cv.width;PEGIM=document.createElement('canvas');PEGIM.width=Math.ceil(32*k);PEGIM.height=Math.ceil(36*k);const g=PEGIM.getContext('2d');g.scale(k,k);g.imageSmoothingQuality='high';
    for(const [y,rx,ry,x,c] of [[28,9.5,5.2,16,'#5f3d1e'],[25.6,9.5,5.2,16,'#c28f55'],[25,7.4,3.8,15,'#dcae74']]){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();}g.drawImage(s,1.5,1.5,29,29);}
  if(PEGIM)ctx.drawImage(PEGIM,p.x-16,p.y-23,32,36);if(bad)redRing(p.x,p.y-3,15);}
function drawHole(ho,bad){
  const gl=ho.flash>0?ho.flash/0.4:0,x=ho.x,y=ho.y,w=50*(1+gl*.1),h=w*488/628,name='hole_'+(HOLE_ART[ho.t]||ho.t);
  shade(x+4,y+8,34,22,.55);oval(x,y+4,w*.485,h*.485,LOOK[skin].base);                                   // 影子、外框厚度
  if(P.pb&&P.pb.goldRing){const i=fit('hole_goldframe',58,45);oval(x,y+4.5,28.5,21.5,'#6b4a12');if(i)ctx.drawImage(i,x-w*.58,y-h*.58,w*1.16,h*1.16);}
  const im=fit(name,50,39);if(im)ctx.drawImage(im,x-w/2,y-h/2,w,h);
  const L=SINK.filter(k=>k.h===ho);if(L.length){ctx.save();ctx.beginPath();ctx.ellipse(x,y-1.5,18.2,13.6,0,0,7);ctx.clip();
    for(const k of L){const t=k.q;ctx.globalAlpha=1-t*t;sprite(k.n,k.x+(x-k.x)*Math.min(1,t*2),k.y+(y+t*15-k.y)*Math.min(1,t*2),MR*2.4*(1-t*.45),MR*2.4*(1-t*.45));}ctx.restore();ctx.globalAlpha=1;}
  if(ho.on){glow(x,y,38,.95);sprite('goal_lantern_on',x,y-1,31,31);}
  if(gl>0){ctx.globalAlpha=gl*.8;ctx.strokeStyle='#fff3c4';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(x,y,w*.5,h*.5,0,0,7);ctx.stroke();ctx.globalAlpha=1;}
  if(bad){ctx.strokeStyle='#d33';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(x,y,w*.5,h*.5,0,0,7);ctx.stroke();}}
// 分數牌：最後才畫，才不會被釘子蓋住
function drawSign(ho){const x=ho.x,cy=ho.y-ho.r*.66-18;ctx.font='900 12.5px '+FONT;ctx.textAlign='center';const tw=ctx.measureText(ho.label).width+14;
  shade(x+3,cy+13,tw/2+4,5,.4);box(x-tw/2,cy-8,tw,21,7,'#6b4524');box(x-tw/2,cy-11,tw,20,7,'#fbf1da');ctx.strokeStyle=ho.ring;ctx.lineWidth=2.4;ctx.stroke();ctx.fillStyle='#3d2a1c';ctx.fillText(ho.label,x,cy+3.5);
}
// 掉進洞的彈珠：物理上已經拿掉了，這裡只負責把「滾進洞裡」畫完
let SINK=[],LASTM=[];
const ballArt=m=>m.key?'goal_key':m.gold?'ball_gold':m.c?'bubble_'+m.c:'ball_soda';
function trackSinks(list){const now=performance.now();for(const m of LASTM)if(!list.includes(m)){const h=HOLES.find(h=>Math.hypot(h.x-m.x,h.y-m.y)<h.r+MR);if(h)SINK.push({h,x:m.x,y:m.y,n:ballArt(m),t:now,q:0});}
  LASTM=list.slice();SINK=SINK.filter(k=>(k.q=(now-k.t)/320)<1);}
function shadePart(q){if(q.t==='flip')shade(q.x+8,q.y+10,34,9,.55,q.a);else if(q.t==='spinner')shade(q.x+7,q.y+9,28,9,.5,q.a);else if(q.t==='gem')shade(q.x+7,q.y+12,13,6,.5);else shade(q.x+8,q.y+8,q.r+8,(q.r+8)*.55,.55);}
// 長條零件：底下疊深色厚度，上面貼圖
function plank(n,q,len,h){const c=Math.cos(q.a)*(len-h)/2,s=Math.sin(q.a)*(len-h)/2;ctx.lineCap='round';ctx.lineWidth=h*.94;
  for(let i=0;i<4;i++){ctx.strokeStyle=LOOK[skin].edge[i<2?0:1];ctx.beginPath();ctx.moveTo(q.x-c,q.y-s+3-i*1.6);ctx.lineTo(q.x+c,q.y+s+3-i*1.6);ctx.stroke();}ctx.lineCap='butt';sprite(n,q.x,q.y-3.5,len+2,h,q.a);}
function reach(q,col){ctx.strokeStyle=col;ctx.setLineDash([3,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(q.x,q.y,q.s.rad,0,7);ctx.stroke();ctx.setLineDash([]);}
function drawPart(q,bad){const K=LOOK[skin],fl=q.flash>0?q.flash/0.3:0,x=q.x,y=q.y;
  if(q.t==='bumper'){const k=1+fl*.16;ctx.save();ctx.translate(x,y+13);ctx.scale(k,1/k);sprite('part_bumper',0,-K.bumper[2],K.bumper[0],K.bumper[1]);ctx.restore();}
  else if(q.t==='magnet'){if(mode==='edit')reach(q,'rgba(201,75,75,.35)');sprite('part_magnet',x,y-K.magnet[2],K.magnet[0],K.magnet[1]);}
  else if(q.t==='gem'){const g=1+fl*.4;ctx.save();ctx.translate(x,y-K.gem[2]+Math.sin(performance.now()/420+x)*1.5);ctx.scale(g,g);sprite('part_gem',0,0,K.gem[0],K.gem[1]);ctx.restore();}
  else if(q.t==='vortex'){reach(q,'rgba(123,92,196,.4)');oval(x,y+4,16,12.5,'#3b2870');ctx.save();ctx.translate(x,y);ctx.scale(1,.8);sprite('part_vortex',0,0,33,33,performance.now()/700);ctx.restore();}
  else if(q.t==='spinner'){if(skin==='retro')sprite('part_spinner',x,y-3.5,PT.spinner.len+6,K.spinner,q.a);else{oval(x,y+4,7,5,'#4a2f18');plank('part_spinner',q,PT.spinner.len,K.spinner);}}
  else plank('part_flip',q,PT.flip.len,K.flip);
  if(bad)redRing(x,y-3,q.t==='flip'||q.t==='spinner'?27:20);}
const ballK=m=>m.age!=null?Math.min(1,0.35+0.65*m.age/Math.max(0.01,SPD().hold||0.2)):1;
function shadeBall(m){const k=ballK(m),v=Math.min(1,Math.hypot(m.vx||0,m.vy||0)/600);shade(m.x+7,m.y+9,(12+v*3)*k,(6.5+v*3)*k,.6*k);}
function drawBall(m){const k=ballK(m);
  if(k<1){ctx.strokeStyle='rgba(255,247,214,'+(1-k)+')';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,MR*2.6*(1.6-k),0,7);ctx.stroke();}
  const d=MR*2.45*k,y=m.y-3;if(m.key){glow(m.x,y,24*k,.8);sprite('goal_key',m.x,y,d*1.5,d*1.5,m.x/16);return;}sprite(ballArt(m),m.x,y,d,d);if(m.c&&!m.gold)return;oval(m.x-3*k,y-4*k,2.6*k,1.8*k,'rgba(255,255,255,.85)');}
// 桌面上的東西照前後順序畫：後面的先畫，彈珠經過釘子後面會被擋到一點
// 剛變出來的彈珠先從計分牌的小燈飛到定位（那時它本來就停著等，只是畫面，不影響玩法）
const flyK=m=>{const h=SPD().hold;return mode!=='play'||!h||m.key||m.age==null||m.age>=h?0:1-m.age/h;};
function drawFly(m){const k=flyK(m);if(!k)return;const e=k*k,x0=unbx(268),y0=unby(30),x=m.x+(x0-m.x)*e,y=m.y+(y0-m.y)*e;ctx.globalAlpha=.35;for(let i=1;i<4;i++){const q=Math.min(1,(k+i*.07))**2;ctx.fillStyle=m.gold?'#ffd36b':'#fff';ctx.beginPath();ctx.arc(m.x+(x0-m.x)*q,m.y+(y0-m.y)*q,MR*(1-i*.2),0,7);ctx.fill();}ctx.globalAlpha=1;
  drawBall(Object.assign({},m,{x,y,age:9}));}
// 金魚：左右游、尾巴擺；被撈到就往上跳起來，過一下再游出來
function drawFish(f){const t=performance.now()/1000,up=f.cd>1.55?(2-f.cd)/.45:0,al=f.cd>1.55?1-up:f.cd>.5?0:1-f.cd*2*.8;if(al<=0)return;const x=f.cd>1.55?f.gx:f.x,y=f.y-up*34,s=47*(1+up*.35);
  if(!up){ctx.strokeStyle='rgba(255,255,255,'+.5*al+')';ctx.lineWidth=1.5;for(const q of [(t*.8+f.p)%1,(t*.8+f.p+.5)%1]){ctx.globalAlpha=1-q;ctx.beginPath();ctx.ellipse(f.x,f.y+3,20+q*14,(20+q*14)*.5,0,0,7);ctx.stroke();}ctx.globalAlpha=al;oval(f.x,f.y+4,25,12,'rgba(96,190,220,.35)');}
  ctx.globalAlpha=al;shade(x+5,y+9+up*20,19,8,.45);ctx.save();ctx.translate(x,y);ctx.scale(f.dir,1);sprite('goal_fish',0,0,s,s,Math.sin(t*7+f.p)*.1-up*.9);ctx.restore();ctx.globalAlpha=1;}
function drawTable(list,dg){const fish=mode!=='edit'&&list===S.marbles&&S.goal&&S.goal.fish;
  const bad=(kind,i)=>dg&&dg.kind===kind&&dg.idx===i&&dg.why;trackSinks(list);list=list.filter(m=>!flyK(m));
  HOLES.forEach((h,i)=>drawHole(h,bad('hole',i)));
  const dim=(p,fn)=>{if(p.off)ctx.globalAlpha=.22;fn();ctx.globalAlpha=1;};
  for(const p of PEGS)dim(p,()=>shade(p.x+9,p.y+7,17,6.5,.5,.42));PARTS.forEach(shadePart);list.forEach(shadeBall);
  const L=[];PEGS.forEach((p,i)=>L.push([p.y,()=>dim(p,()=>drawPeg(p,bad('peg',i)))]));PARTS.forEach((q,i)=>L.push([q.y,()=>drawPart(q,bad('part',i))]));list.forEach(m=>L.push([m.y,()=>drawBall(m)]));if(fish)S.goal.fish.forEach(f=>L.push([f.y,()=>drawFish(f)]));
  L.sort((a,b)=>a[0]-b[0]);for(const o of L)o[1]();HOLES.forEach(drawSign);}
// 被打中時的白色剪影
function whiteOf(n,w){const id=n+'白';let c=FIT.get(id);if(!c){const i=fit(n,w,w);if(!i)return null;c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);FIT.set(id,c);}return c;}
function drawBoss(){
  const B=S.boss,y=B.y,a=B.hp>0?1:0.35,down=B.phase!=='top'&&B.phase!=='warn',sc2=down?0.66:1;
  if(B.phase==='warn'&&Math.floor(B.warnT*8)%2===0){ctx.strokeStyle='#c9553e';ctx.lineWidth=3;ctx.setLineDash([6,5]);ctx.beginPath();ctx.arc(B.tx,B.ty,34,0,7);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#c9553e';ctx.font='900 22px '+FONT;ctx.textAlign='center';ctx.fillText('!',B.tx,B.ty+8);}
  const air=B.phase==='dive'||B.phase==='back'?16:0;ctx.globalAlpha=a; // 衝下來的途中離桌面比較高：影子離得遠、比較淡
  shade(B.x+9+air*.7,y+(down?18:16)+air,(52+air*.6)*sc2,(30+air*.3)*sc2,air?.35:.55);ctx.save();ctx.translate(B.x,y-air*.5);ctx.scale(sc2,sc2);
  const bn=BOSS_ART[Math.max(0,BOSSES.findIndex(b=>b[1]===B.emo))],hop=B.hp>0?Math.sin(performance.now()/260)*1.5:0;
  if(down&&B.act==='eat'){ctx.strokeStyle='#c9402a';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,26,40,13,0,0,7);ctx.stroke();}
  const bz=88,bo=(down?-6:Math.max(-6,67+bz/2-y))+hop; // 停在上面時往下挪，頭才不會被木框切到
  sprite(bn,0,bo,bz,bz);if(B.flash>0){const i=whiteOf(bn,bz);if(i){ctx.globalAlpha=a*.75;ctx.drawImage(i,-bz/2,bo-bz/2,bz,bz);ctx.globalAlpha=a;}}
  if(B.guardT>0){ctx.strokeStyle='rgba(120,200,255,.9)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,0,54,42,0,0,7);ctx.stroke();}
  if(B.act==='push'&&B.phase==='down'){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,90/sc2*0.9,0,7);ctx.stroke();}
  if(B.hp>0&&B.phase==='top'){const k=1-B.t/B.every;ctx.strokeStyle='#c9553e';ctx.lineWidth=3;ctx.beginPath();ctx.arc(50,-22,7,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke();}
  ctx.restore();
  if(down&&B.phase==='down'){ctx.font='800 11px '+FONT;ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fff';const t=HARASS[B.act].replace(/（.*）/,'');ctx.strokeText(t,B.x,y+36);ctx.fillStyle='#9b2f1c';ctx.fillText(t,B.x,y+36);}
  ctx.globalAlpha=1;
}
// 不會動的底：桌面、淺海、木框、招牌。畫一次存起來，視窗大小改變或圖片載好才重畫
let BG=null,BGkey='';
function buildBG(){const f=IM.floor_beach,lg=IM.top_lagoon,fr=IM.frame_cabinet,rd=i=>i.complete&&i.naturalWidth>0,ok=rd(f),key=cv.width+'x'+cv.height+[ok,rd(lg),rd(fr),rd(IM.hud_plate)];if(key===BGkey)return;BGkey=key;
  BG=document.createElement('canvas');BG.width=cv.width;BG.height=cv.height;const c=BG.getContext('2d'),k=cv.width/W;c.setTransform(k,0,0,k,0,0);
  const L=bx(0),Rr=bx(W),T=by(64),poly=(p,fill)=>{c.fillStyle=fill;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill();},
    rr=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();},dot=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,7);c.fill();},g=(...a)=>grad(c,...a);
  c.fillStyle='#e8d6b4';c.fillRect(0,0,W,H);if(ok)c.drawImage(f,L,by(0),W*BK,H*BK);
  // 上半部潟湖：浪邊落在泡泡區下緣，再往下淡出到沙灘
  if(rd(lg)){const lh=(by(345)-T)/.77;c.drawImage(lg,0,0,lg.naturalWidth,lg.naturalHeight,L,T,Rr-L,lh);}
  c.fillStyle=g(0,T,0,by(330),...LOOK[skin].water);c.fillRect(L,T,Rr-L,by(330)-T);
  c.fillStyle=g(0,T,0,H,'rgba(40,24,10,.28)','rgba(40,24,10,.05)','rgba(255,240,205,.16)');c.fillRect(L,T,Rr-L,H-T);
  // 木框：左牆影子落在桌面、右牆內側受光
  c.fillStyle=g(L,0,L+22,0,'rgba(45,25,8,.55)','rgba(45,25,8,0)');c.fillRect(L,T,22,H-T);c.fillStyle=g(0,T,0,T+26,'rgba(30,16,6,.6)','rgba(30,16,6,0)');c.fillRect(L,T,Rr-L,26);
  c.fillStyle=g(L,0,L+5,0,'#4a2c14','#6b4322');c.fillRect(L-1,T,6,H-T);c.fillStyle=g(Rr-5,0,Rr,0,'#d9a566','#a06c38');c.fillRect(Rr-5,T,6,H-T);
  // 木框美術切片：側邊用繩子＋銅邊那一段，招牌用整圈框，四角貼銅角
  c.fillStyle=LOOK[skin].wood;c.fillRect(0,0,W,T-6);if(!rd(fr))return;const F=(sx,sy,sw,sh,x,y,w,h)=>c.drawImage(fr,sx,sy,sw,sh,x,y,w,h),fw=fr.naturalWidth,fh=fr.naturalHeight;
  c.imageSmoothingQuality='high';F(28,140,73,960,0,T-8,L+1,H-T+8);F(fw-101,140,73,960,Rr-1,T-8,W-Rr+1,H-T+8);
  F(140,0,420,101,0,T-15,W,15);
  rr(5,8,W-10,80,8,'rgba(30,14,4,.5)');const pl=IM.hud_plate;if(rd(pl))c.drawImage(pl,4,2,W-8,79);else rr(4,2,W-8,79,7,LOOK[skin].wood);
  F(0,fh-128,127,128,0,H-24,24,24);F(fw-127,fh-128,127,128,W-24,H-24,24,24);}
// 搬釘子、加釘子時才顯示每根釘子的安全區：圈圈不能重疊
function drawSafe(E){const me=E.drag&&E.drag.kind==='peg'?E.bp.pegs[E.drag.idx]:null;if(!me&&(E.drag||E.tool!=='peg'))return;
  const bad=!!me&&!!validAt('peg',E.drag.idx,me.x,me.y,PEG_R,E.bp),ring=(o,r,own)=>{const hit=own?bad:me&&Math.hypot(o.x-me.x,o.y-me.y)<r+SAFE_R;
    ctx.beginPath();ctx.arc(o.x,o.y,r,0,7);ctx.fillStyle=hit?'rgba(214,52,40,.34)':own?'rgba(58,160,92,.36)':'rgba(255,248,225,.3)';ctx.fill();
    ctx.lineWidth=own||hit?2.2:1.4;ctx.strokeStyle=hit?'#c62d20':own?'#2f8f50':'rgba(120,72,30,.55)';ctx.setLineDash(own||hit?[]:[4,3]);ctx.stroke();};
  E.bp.parts.forEach(q=>ring(q,PT[q.t].r+GAP/2));E.bp.pegs.forEach(p=>{if(p!==me)ring(p,SAFE_R);});if(me)ring(me,SAFE_R,true);ctx.setLineDash([]);}
function draw(){if(skin!==P.skin)setSkin(P.skin);buildBG();ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BG,0,0);ctx.restore();stepJuice();const q=JU.shake;onBoard(q>.1?()=>{ctx.translate((Math.random()-.5)*q,(Math.random()-.5)*q);drawBoard();}:drawBoard);if(S.state!=='idle'&&mode!=='edit')drawHud();}
function bingoLine(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),x=(b.x-a.x)/d*18,y=(b.y-a.y)/d*18;ctx.lineCap='round';for(const [w,c] of [[13,'rgba(255,155,45,.28)'],[7,'rgba(255,190,70,.55)'],[3.5,'#fff0b0']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(a.x-x,a.y-y);ctx.lineTo(b.x+x,b.y+y);ctx.stroke();}ctx.lineCap='butt';}
function drawBoard(){
  const edit=mode==='edit';
  if(edit&&E&&E.cst){for(const c of stageConds(E.cst)){const ok=checkCond(E.bp,c).ok;ctx.fillStyle=ok?'rgba(93,145,80,.16)':'rgba(201,85,62,.18)';ctx.strokeStyle=ok?'rgba(93,145,80,.6)':'rgba(201,85,62,.7)';ctx.lineWidth=2;ctx.setLineDash([4,4]);
    if(c.t==='lane'){ctx.fillRect(LANE[0],ZONE.top,LANE[1]-LANE[0],ZONE.bottom-ZONE.top-30);ctx.strokeRect(LANE[0],ZONE.top,LANE[1]-LANE[0],ZONE.bottom-ZONE.top-30);}
    if(c.t==='upper'){ctx.fillRect(10,ZONE.top,W-20,UPPER_Y-ZONE.top);ctx.beginPath();ctx.moveTo(10,UPPER_Y);ctx.lineTo(W-10,UPPER_Y);ctx.stroke();}
    if(c.t==='left'){ctx.fillRect(10,ZONE.top,170,ZONE.bottom-ZONE.top);ctx.beginPath();ctx.moveTo(180,ZONE.top);ctx.lineTo(180,ZONE.bottom);ctx.stroke();}
    ctx.setLineDash([]);}}
  if(edit){ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(8,ZONE.top,W-16,ZONE.bottom-ZONE.top+20);
    ctx.strokeStyle='rgba(107,74,48,.5)';ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.strokeRect(8,ZONE.top,W-16,ZONE.bottom-ZONE.top+20);ctx.setLineDash([]);}
  if(edit&&E)drawSafe(E);
  const dg=edit&&E.drag;drawTable(edit?E.balls:S.marbles,dg);if(edit)drawJuice();if(!edit&&S.goal&&S.goal.lines)S.goal.lines.forEach(k=>bingoLine(HOLES[BINGO[k][0]],HOLES[BINGO[k][2]]));
  if(edit&&dg&&dg.why){const o=dg.kind==='hole'?HOLES[dg.idx]:dg.kind==='part'?PARTS[dg.idx]:PEGS[dg.idx];ctx.font='800 12px '+FONT;ctx.textAlign='center';const tx=Math.max(60,Math.min(W-60,o.x));ctx.lineWidth=4;ctx.strokeStyle='#fff';
    ctx.strokeText(dg.why,tx,o.y+34);ctx.fillStyle='#b3261e';ctx.fillText(dg.why,tx,o.y+34);}
  if(edit){drawCannon(0);return;}
  for(const k of S.grid.keys()){const p=xyk(k);shade(p.x+6,p.y+11,19,17,.55);}
  for(const [k,v] of S.grid){const p=xyk(k);bub(v,p.x,p.y);}
  for(const p of S.pops){const a=p.fall?1-p.t/0.7:1-p.t/0.25;if(a<=0)continue;ctx.globalAlpha=Math.max(0,a);bub(p.c,p.x,p.y,p.fall?1:1+p.t*2);ctx.globalAlpha=1;}
  if(S.boss)drawBoss();
  for(const pj of S.proj){const B=S.boss;if(!B)break;const tt=Math.min(1,pj.t),x=pj.x+(B.x-pj.x)*tt,y=pj.y+(S.boss.y-pj.y)*tt-Math.sin(tt*Math.PI)*60;
    ctx.fillStyle='rgba(255,180,80,.35)';ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.fillStyle='#ffdf8a';ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill();}
  for(const ho of HOLES)if(ho.sealed>0){const r=ho.r+5,e=.68;for(let i=0;i<=5;i++)oval(ho.x,ho.y+1-i,r,r*e,'#5f584e');oval(ho.x,ho.y-5,r,r*e,'#a49b8d');ctx.strokeStyle='#5a3f2a';ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(ho.x,ho.y-5,r-3,(r-3)*e,0,0,7);ctx.stroke();
    ctx.fillStyle='#fff';ctx.font='900 12px '+FONT;ctx.textAlign='center';ctx.fillText('封 '+Math.ceil(ho.sealed),ho.x,ho.y-1);}
  const playing=S.state==='play';
  const gd=S.tut?'full':guideOf(stage);
  const cancel=playing&&aimCancel();
  if(aim&&playing&&!inCannon(aim)&&(gd==='full'||gd==='wall')){ctx.fillStyle='rgba(255,255,255,.9)';
    for(const [x,y] of traceAim(gd==='full')){ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill();}
  }else if(aim&&playing&&!inCannon(aim)&&gd==='short'){
    const a=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x));
    let x=CANNON.x,y=CANNON.y-30,vx=Math.cos(a),vy=Math.sin(a);ctx.fillStyle='rgba(255,255,255,.9)';
    for(let i=0;i<10;i++){x+=vx*9;y+=vy*9;if(x<R||x>W-R)break;
      if(i%2===0){ctx.globalAlpha=1-i/10*.7;ctx.beginPath();ctx.arc(x,y,2.4,0,7);ctx.fill();}}ctx.globalAlpha=1;
  }
  let ang=0;if(aim&&playing&&!inCannon(aim))ang=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x))+Math.PI/2;
  drawCannon(ang);if(S.state==='idle')return;
  drawQueue(playing);if(cancel)pill('放開＝取消',CANNON.x,CANNON.y-58,'mid','#b3261e');
  if(TR==='windL'||TR==='windR'){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=2;const dir=TR==='windL'?-1:1,ph=(performance.now()/1000*120)%W;
    for(let k=0;k<6;k++){const y=360+k*50,x=((dir>0?ph:W-ph)+k*67)%W;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+dir*22,y);ctx.stroke();}}
  if(S.trait&&S.trait!=='none')pill(TRAITS[S.trait].name,W-10,DEAD-24,true);
  if(S.goal&&S.goal.id==='candy'){const c=CANDY[S.goal.at];pill('下一顆：'+{red:'紅',yellow:'黃',blue:'藍'}[c],W-10,DEAD-24,true,{red:'#c4301c',yellow:'#8a5a00',blue:'#1c5fa8'}[c]);}
  if(S.crabNeed)pill('小螃蟹 '+S.rescued+'／'+S.crabNeed,W-10,DEAD-(S.trait&&S.trait!=='none'?50:24),true);
  if(S.dbl>0)pill('×2 剩 '+S.dbl+' 顆',10,DEAD-24,false,'#1f7a71');
  if((S.combo||0)>=2)pill('連擊 '+S.combo,10,DEAD-(S.dbl>0?50:24),false,'#b9560c');
  S.marbles.forEach(drawFly);
  if(S.shot){shade(S.shot.x+7,S.shot.y+12,19,17,.45);bub(S.shot.color,S.shot.x,S.shot.y);}
  for(const t of S.fx){const a=1-t.t/1.1;if(a<=0)continue;if(!t.txt){drawPetFx(t);continue;}ctx.globalAlpha=a;ctx.font='900 17px '+FONT;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#3d2a1c';const tx=plain(t.txt),hw=ctx.measureText(tx).width/2+12,fx=Math.max(hw,Math.min(W-hw,t.x));ctx.strokeText(tx,fx,t.y-t.t*30);ctx.fillStyle=t.col;ctx.fillText(tx,fx,t.y-t.t*30);ctx.globalAlpha=1;}
  drawJuice();
  if(S.banner&&S.banner.t<2.4){const a=Math.min(1,(2.4-S.banner.t)/0.5);ctx.globalAlpha=a;ctx.fillStyle='rgba(61,42,28,.85)';ctx.beginPath();ctx.roundRect(30,440,W-60,66,14);ctx.fill();
    ctx.fillStyle='#ffe27a';ctx.font='900 18px '+FONT;ctx.textAlign='center';ctx.fillText(plain(S.banner.txt),W/2,468);ctx.fillStyle='#f6ebd2';ctx.font='600 13px '+FONT;ctx.fillText(S.banner.sub,W/2,492);ctx.globalAlpha=1;}
}
// 砲台裡的泡泡和排隊的泡泡：射出後往前遞補、交換時兩顆繞一圈換位置。只畫還射得到的，最後一發仍留一顆可以交換
function drawQueue(playing){const at=i=>i<0?[CANNON.x,CANNON.y+10,.8]:[CANNON.x+50+i*22,CANNON.y+24-(i?0:4),i?.5:.68],ez=k=>k*k*(3-2*k),L=ez(JU.load),X=ez(JU.swap),n=S.bombNext?1:0,left=S.shots-1-n;
  const put=(v,i)=>{let [x,y,s]=at(i);if(L>0&&!n){const [a,b,c]=at(i+1);x+=(a-x)*L;y+=(b-y)*L;s+=(c-s)*L;}
    if(X>0&&i<1){const [a,b,c]=at(i<0?0:-1);x+=(a-x)*X;y+=(b-y)*X+Math.sin(X*Math.PI)*(i<0?-26:12);s+=(c-s)*X;}
    if(i>=0)shade(x+3,y+8,13,6,.45);bub(v,x,y,Math.round(s*20)/20);};
  for(let i=S.queue.length-1;i>=0;i--)if(i<Math.max(1,left)&&S.shots>0)put(S.queue[i],i);
  if(playing&&S.shots>0)put(n?'bomb':S.cur,-1);
  // 交換的圖示：砲台和旁邊那顆之間的雙向箭頭
  if(playing&&S.shots>0&&!n&&S.queue.length){const x=CANNON.x+37,y=CANNON.y+2,r=13,a0=-2.55,a1=-.35;ctx.lineCap='round';for(const [w,c] of [[5,'#fff6e0'],[2.4,'#7a2a16']]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,a0,a1);ctx.stroke();
    for(const [a,d] of [[a0,-1],[a1,1]]){const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r,t=a+d*Math.PI/2;ctx.beginPath();ctx.moveTo(px-Math.cos(t-.7)*6,py-Math.sin(t-.7)*6);ctx.lineTo(px,py);ctx.lineTo(px-Math.cos(t+.7)*6,py-Math.sin(t+.7)*6);ctx.stroke();}}ctx.lineCap='butt';}}
function drawCannon(ang){shade(CANNON.x+9,CANNON.y+30,48,17,.6);ctx.save();ctx.translate(CANNON.x,CANNON.y+12);ctx.rotate(ang);const b=LOOK[skin].barrel;sprite('launcher_barrel',0,b[2]+JU.recoil*9,b[0],b[1]);ctx.restore();sprite('launcher_base',CANNON.x,CANNON.y+14,60,60);}
// 寵物大招：貓的橫斬光、柴犬的爆炸、兔子的染色圈
function drawPetFx(t){const k=t.t/(t.slash?.55:.5);if(k<0||k>=1)return;ctx.save();
  if(t.boom){const s=70+90*Math.sqrt(k);ctx.globalAlpha=1-k*k;sprite('vfx_bomb_boom',t.x,t.y,s,s);}
  else if(t.dye){ctx.globalAlpha=1-k;ctx.strokeStyle='#fff';ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.arc(t.x,t.y,R*(.6+k*.8),0,7);ctx.stroke();}
  else{const x=-60+(W+120)*Math.min(1,k*1.8),h=60*(1-k);ctx.globalAlpha=1-k*k;const g=ctx.createLinearGradient(x-W,0,x,0);['#ff6b6b00','#ff6b6b','#ffd84d','#6fdc8c','#5cc8ff','#ffffff'].forEach((c,i)=>g.addColorStop(i/5,c));ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-W,t.y);ctx.quadraticCurveTo(x-60,t.y-h,x,t.y);ctx.quadraticCurveTo(x-60,t.y+h,x-W,t.y);ctx.fill();}
  ctx.restore();}
// 計分牌上會變的東西（底板是 hud_plate 圖，座標跟 docs/art/blender/hud.py 對齊；畫面座標，不跟桌面縮放）
const TUBE={x:19,y:49.5,w:322,h:17};
function hudTxt(t,x,y,px,fill,line,max){ctx.font='900 '+px+'px '+FONT;ctx.textAlign='center';if(line){ctx.lineJoin='round';ctx.lineWidth=3.2;ctx.strokeStyle=line;ctx.strokeText(t,x,y,max);}ctx.fillStyle=fill;ctx.fillText(t,x,y,max);}
function drawHud(){const ink='#3d2414';
  hudTxt(TUT?'新手關':DAILY?'每日挑戰':(HARD?'困難 ':'')+(stage>100?'深淵 '+stage+' 層':'第 '+stage+' 關'),74,31.3,15.5,ink,null,104);
  sprite('icon_shots',150,26,21,21);hudTxt(S.shots,176,31.8,17,S.shots<=5?'#c4301c':ink,null,32);
  hudTxt('彈珠',223,31.2,14.5,ink);for(let i=0;i<3;i++){const x=252+i*16.5,f=JU.lamp;if(f>0){ctx.globalAlpha=f*.8;ctx.fillStyle=grad(ctx,0,14,0,38,'#fff3b0','#ffb347');ctx.beginPath();ctx.arc(x,26,7+f*4,0,7);ctx.fill();ctx.globalAlpha=1;}sprite(f>0||i<S.carry?'hud_lamp_on':'hud_lamp_off',x,26,16+f*3,16+f*3);}
  if(S.boss){const B=S.boss;tube(B.hp/B.max,B.guardT>0?'blue':'red');hudTxt(B.name+'  HP '+B.hp+' ／ '+B.max,W/2,62.6,13,'#fff6e0','#3a0f08',300);}
  else if(S.goal)drawGoalBar(S.goal);
  else drawStarBar(S.score,S.target);
}
// 玻璃分數管：整條亮面圓柱依比例裁切，前端加一圈亮邊
function tube(pr,col){const T=TUBE,l=Math.max(T.h,T.w*Math.min(1,pr)),i=pr>0&&fit('hud_fill_'+col,Math.round(T.w/BK),Math.round(T.h/BK));if(!i)return;ctx.save();ctx.beginPath();ctx.roundRect(T.x,T.y,l,T.h,T.h/2);ctx.clip();ctx.drawImage(i,T.x,T.y,T.w,T.h);
  if(l<T.w-4){ctx.fillStyle=grad(ctx,T.x+l-12,0,T.x+l,0,'rgba(255,255,255,0)','rgba(255,255,255,.5)');ctx.fillRect(T.x+l-12,T.y,12,T.h);}ctx.restore();}
// 三面獎章的位置固定，跟門檻是幾倍無關；中間照比例走
const barK=(n,[a,b,c],X)=>n<a?n/a*X[0]:n<b?X[0]+(n-a)/(b-a)*(X[1]-X[0]):n>=c?1:X[1]+(n-b)/(c-b)*(X[2]-X[1]);
// 分數條：左邊寫「現在的分數／下一顆星要幾分」
const nextLine=()=>S.lines.find(v=>S.score<v)||S.lines[2];
function drawStarBar(sc,tg){if(tg===Infinity){hudTxt('分數 '+sc,W/2,63,14.5,'#fff1cf','#24140a');return;}const T=TUBE,X=[.45,.72,.97],st=starsFor(sc,S.lines);tube(barK(sc,S.lines,X),st>=1&&crabOK()?'green':'gold');
  hudTxt(st>2?'分數 '+sc:sc+' ／ '+nextLine(),T.x+67,62.8,13.5,'#fff6e0','#2c1a0c',122);X.forEach((k,i)=>sprite(st>i?'hud_medal_on':'hud_medal_off',T.x+T.w*k,58,27,27));}
// 特別關：三面獎章的位置固定，右邊寫要幾個；糖葫蘆多畫這一串串到哪裡
function drawGoalBar(g){const T=TUBE,X=[.45,.67,.89],a=g.need[0],n=g.n,k=barK(n,g.need,X),cd=g.id==='candy';tube(k,n>=a?'green':'gold');
  hudTxt(GOALS[g.id].name+' '+n,T.x+(cd?42:62),62.8,13.5,'#fff6e0','#2c1a0c',cd?72:104);
  if(cd)CANDY.forEach((v,i)=>{const x=T.x+88+i*13.5;if(i<g.at)sprite('bubble_'+v,x,58,14.5,14.5);else{ctx.strokeStyle={red:'#ff8d7e',yellow:'#ffd98a',blue:'#8fd4ff'}[v];ctx.lineWidth=i===g.at?2:1.1;ctx.beginPath();ctx.arc(x,58,5.2+(i===g.at?Math.sin(performance.now()/200)*.7:0),0,7);ctx.stroke();}});
  X.forEach((q,i)=>{const x=T.x+T.w*q;sprite(n>=g.need[i]?'hud_medal_on':'hud_medal_off',x,58,27,27);hudTxt(g.need[i],x+21,62.4,12.5,'#fff1cf','#2c1a0c');});}
// 藍圖縮圖：借用同一套畫法，畫到小畫布上
function bpThumb(bp,gun){const c=document.createElement('canvas'),k=.62;c.width=W*k;c.height=(H-300)*k;const o=[ctx,HOLES,PARTS,PEGS,TR,LASTM,SINK];ctx=c.getContext('2d');ctx.scale(k,k);ctx.translate(0,-300);const f=IM.floor_beach;if(f.complete&&f.naturalWidth)ctx.drawImage(f,0,0,W,H);
  try{applyLayout(bp);drawTable([]);if(gun)drawCannon(0);}finally{[ctx,HOLES,PARTS,PEGS,TR,LASTM,SINK]=o;}return c;}
// 風格試穿圖：自己的第一台機台換上那個風格的樣子（下半部，含砲台）
function skinThumb(s,bp){const was=skin;let c;try{setSkin(s);c=bpThumb(bp,true);}finally{setSkin(was);}return c;}
setSkin(P.skin);
