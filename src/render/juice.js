// 打擊感：收到遊戲事件就噴碎片、震一下、出聲。只影響畫面，不碰玩法
const JU={p:[],shake:0,recoil:0,last:0,load:0,swap:0,lamp:0},CALM=matchMedia('(prefers-reduced-motion:reduce)');
const DUST={red:['#ff8d7e','#d8402f','#ffe1da'],blue:['#8fd4ff','#2f86c9','#e6f6ff'],yellow:['#ffe08a','#e8a21c','#fff6d8'],stone:['#bdb5a8','#7d766b','#e6e0d6'],gold:['#ffe9a3','#ffc23a','#fff'],any:['#fff','#ffd36b','#ff9f7a']};
function puff(x,y,n,cols,sp,o={}){for(let i=0;i<n&&JU.p.length<150;i++){const a=Math.random()*Math.PI*2,v=sp*(.35+Math.random()*.75);
  JU.p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||0),g:o.g??700,t:0,d:(o.d||.5)*(.7+Math.random()*.5),r:(o.r||3)*(.6+Math.random()*.7),c:cols[i%cols.length],star:o.star});}}
const quake=n=>{if(!CALM.matches)JU.shake=Math.max(JU.shake,n);};
const FXE={
  marble:()=>{JU.lamp=1;},
  swap:()=>{if(!CALM.matches)JU.swap=1;},
  shoot:()=>{JU.recoil=1;if(!CALM.matches&&S.shot&&S.shot.color!=='bomb')JU.load=1;puff(CANNON.x,CANNON.y-34,4,['#fff','#ffe9c4'],70,{g:-40,d:.3,r:3.5});},
  bub:(x,y,v)=>puff(x,y,4,DUST[v==='crab'?'any':v==='stone'?'stone':colorOf(v)]||DUST.any,150),
  ice:(x,y)=>puff(x,y,5,['#e9f8ff','#a9d6f2'],130,{r:2.5}),
  peg:(x,y,sp,p)=>{if(sp>90)p.wob=performance.now();if(sp>260)puff(x,y,2,DUST.gold,70,{g:300,d:.25,r:1.6});},
  bumper:(x,y)=>puff(x,y-12,5,DUST.any,120,{up:60,d:.35,r:2.4}),
  gem:(x,y)=>puff(x,y-8,5,['#c9f3f7','#6fd3dd','#fff'],100,{d:.4,r:2.4}),
  hole:(x,y,ho,gold)=>{const big=ho.pts>=300||gold;puff(x,y-6,big?13:6,gold?DUST.gold:DUST.any,big?170:110,{up:big?130:80,d:big?.7:.5,r:big?3.4:2.6,star:big});},
  bomb:(x,y)=>{S.fx.push({x,y,t:0,boom:1});puff(x,y,12,['#ffb347','#5a4a40','#ffe08a'],260);quake(7);},
  boom:(x,y)=>{puff(x,y,7,['#ffb347','#5a4a40','#ffe08a'],230);quake(8);},
  cannon:(x,y)=>{puff(x,y,8,['#ffdf8a','#ff9f4a'],180);quake(4);},bossHit:(x,y)=>{puff(x,y,6,DUST.any,150);quake(2.5);},
  bossDown:(x,y)=>{for(const c of [DUST.gold,DUST.red,DUST.blue])puff(x,y,16,c,320,{up:120,d:1.1,r:4.5,g:520,star:1});quake(11);},
  goal:(x,y,id)=>id==='lantern'?puff(x,y,4,DUST.gold,90,{g:-60,d:.4,r:2}):id==='fish'?puff(x,y,9,['#bfe9ff','#fff','#ffb27a'],150,{up:90,d:.6}):puff(x,y,16,DUST.gold,210,{up:110,d:.9,r:4,star:1}),cell:(x,y)=>puff(x,y-4,6,DUST.gold,110,{up:50,star:1}),keyOut:(x,y)=>puff(x,y,8,DUST.gold,140,{star:1}),
  crab:()=>puff(180,250,14,DUST.gold,220,{up:80,star:1}),clear:()=>{for(const x of [90,180,270])puff(x,200,12,DUST.gold,220,{d:.9,star:1});},
  win:()=>{for(const x of [60,180,300])puff(x,330,12,DUST[COLORS[x/120|0]],300,{up:260,d:1.3,g:480,r:4});},ult:()=>quake(3)};
ON_EV=(n,...a)=>{if(FXE[n])FXE[n](...a);AUDIO.play(n,...a);};
function star5(x,y,r,a){ctx.beginPath();for(let i=0;i<10;i++){const q=a+i*Math.PI/5,k=i%2?r*.45:r;ctx.lineTo(x+Math.cos(q)*k,y+Math.sin(q)*k);}ctx.fill();}
function stepJuice(){const t=performance.now(),dt=Math.min(.033,(t-JU.last)/1000);JU.last=t;if(S.paused)return;JU.shake=Math.max(0,JU.shake-dt*22);JU.recoil=Math.max(0,JU.recoil-dt*6);JU.load=Math.max(0,JU.load-dt*5);JU.swap=Math.max(0,JU.swap-dt*4.5);JU.lamp=Math.max(0,JU.lamp-dt*2.6);
  if(!JU.p.length)return;for(const p of JU.p){p.t+=dt;p.vy+=p.g*dt;p.vx*=1-dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;}JU.p=JU.p.filter(p=>p.t<p.d);}
function drawJuice(){for(const p of JU.p){const k=1-p.t/p.d;ctx.globalAlpha=Math.min(1,k*2);ctx.fillStyle=p.c;if(p.star)star5(p.x,p.y,p.r*1.5*(.4+k*.6),p.t*7);else{ctx.beginPath();ctx.arc(p.x,p.y,p.r*(.3+k*.7),0,7);ctx.fill();}}ctx.globalAlpha=1;}
