// 新手關和小精靈
// ===== 新手關：做完全部基本功能才能開始第 1 關 =====
// 步驟：1 射泡泡消 3 顆 → 2 看彈珠出現 → 3 彈珠落洞 → 4 暫停／繼續 → 5 工坊（拖洞、試跑、存檔）→ 6 商店升級 → 7 選藍圖開始第 1 關
let TUT=null;
// 小精靈：每一步飛到「要按的地方」用魔杖指著，做對了才會說「做得好！」並進下一步
const cvP=(x,y,r)=>({x:ox+x*sc,y:oy+y*sc,r:(r||20)*sc});
const elP=el=>{if(!el||!el.offsetParent&&el.id!=='pauseBtn')return null;const b=el.getBoundingClientRect();if(!b.width)return null;return {x:b.left+b.width/2,y:b.top+b.height/2,r:Math.max(b.width,b.height)/2+6};};
const findBtn=f=>[...document.querySelectorAll('#ui button,#ovBtns button')].find(f);
const TUT_DEST=[[180,604],[180,585],[60,600]];
const TUT_STEPS=[
 {n:1,txt:'嗨！我是泡泡精靈 ✨ 把<b>紅泡泡</b>射到我指的<b>發光圈圈</b>：拖曳瞄準那裡，放開發射。湊滿 3 顆同色就會消掉！',
  aimAt:true,target:()=>cvP(TUT.spot.x,TUT.spot.y,R+6),done:()=>S.score>0},
 {n:2,txt:'看！每消 <b>3 顆泡泡</b>就變出 <b>1 顆彈珠</b>，從上面掉下去～',watch:true,
  target:()=>{const m=S.marbles[0];return m?cvP(m.x,m.y,14):TUT.last;},done:()=>S.made>0&&TUT.t>1.5},
 {n:3,txt:'彈珠掉進<b>洞口</b>就會得分！繼續射泡泡，讓彈珠掉進我指的洞。',
  target:()=>{const m=S.marbles[0];let h=HOLES[0];if(m)h=HOLES.reduce((a,b)=>Math.abs(b.x-m.x)<Math.abs(a.x-m.x)?b:a);return h?cvP(h.x,h.y,HR+8):null;},done:()=>S.landed>0},
 {n:4,txt:'想休息的時候，按我指的 <b>⏸ 暫停</b>，再按「<b>繼續</b>」回來。',
  target:()=>S.paused?elP(findBtn(b=>b.textContent==='繼續')):elP($('pauseBtn')),done:()=>TUT.sawPause&&!S.paused,
  ok:b=>b.id==='pauseBtn'||b.textContent==='繼續',enter:()=>{TUT.sawPause=false;}},
 {n:4,txt:'射擊學會了！接下來去改造你的彈珠台，按「<b>下一步</b>」。',target:()=>elP(findBtn(b=>b.textContent==='下一步：機台工坊')),done:()=>false,
  ok:b=>b.textContent==='下一步：機台工坊',
  enter:()=>{S.paused=false;S.state='end';S.marbles=[];S.spawnQ=[];S.proj=[];showOver('新手關：射擊完成！','你學會了：射泡泡、消 3 顆變彈珠、彈珠落洞得分、暫停。',[['下一步：機台工坊',()=>{hideOver();openWorkshop(0);tutGo();}]]);}},
 {n:5,txt:'這是<b>機台工坊</b>！用手指按住我指的<b>洞口</b>，拖到<b>發光圈圈</b>裡再放開。',
  target:()=>{const h=E&&E.bp.holes[0];if(!h)return null;const d=TUT.dest;return Math.hypot(h.x-d[0],h.y-d[1])<26?cvP(d[0],d[1],HR+10):cvP(h.x,h.y,HR+8);},
  ring2:()=>cvP(TUT.dest[0],TUT.dest[1],HR+10),
  enter:()=>{const h=E.bp.holes[0];TUT.dest=TUT_DEST.find(d=>Math.hypot(h.x-d[0],h.y-d[1])>40&&!validAt('hole',0,d[0],d[1],HR,E.bp))||TUT_DEST[0];},
  done:()=>{const h=E&&E.bp.holes[0];return h&&E.dirty&&Math.hypot(h.x-TUT.dest[0],h.y-TUT.dest[1])<26&&!E.drag;},
  nudge:()=>{const h=E&&E.bp.holes[0];return E&&E.dirty&&!E.drag&&h&&Math.hypot(h.x-TUT.dest[0],h.y-TUT.dest[1])>=26?'差一點！把洞口拖進<b>發光圈圈</b>裡喔～':'';}},
 {n:5,txt:'改過機台要先<b>試跑</b>，確認彈珠掉得進洞。按「<b>試跑 20 顆</b>」。',target:()=>elP($('edTrial')),done:()=>E&&E.trialOK,ok:b=>b.id==='edTrial'},
 {n:5,txt:'試跑過了！按「<b>存檔</b>」把這張藍圖存起來。',target:()=>elP($(E&&E.trialOK?'edSave':'edTrial')),done:()=>E&&!E.dirty,ok:b=>b.id===(E&&E.trialOK?'edSave':'edTrial'),
  nudge:()=>E&&!E.trialOK?'機台又改過了，要再按一次「<b>試跑 20 顆</b>」，跑完才能存檔。':''},
 {n:6,txt:'送你 <b>🪙 300</b>！按「<b>升級</b>」把 100 分洞升到 Lv2，洞口分數會變高。',
  target:()=>elP(findBtn(b=>b.textContent.startsWith('升級'))),done:()=>(P.lv.p100||1)>=2,ok:b=>b.textContent.startsWith('升級'),
  enter:()=>{if((P.lv.p100||1)<2)P.coins=Math.max(P.coins,300);persist();showPanel('shop');}},
 {n:7,txt:'都學會了！跟著我：按「返回」→ 選<b>第 1 關</b> → 選藍圖開始。分數越高星星越多：★、★★、★★★！',done:()=>false,
  target:()=>curPanel==='shop'?elP($('sBack')):curPanel==='hub'?elP(findBtn(b=>b.parentNode&&b.parentNode.id==='hStages'&&/^1(?!\d)/.test(b.textContent))):curPanel==='pick'?elP(document.querySelector('#pList .card')):null,
  ok:b=>b.id==='sBack'||(curPanel==='hub'&&b.parentNode&&b.parentNode.id==='hStages'&&/^1(?!\d)/.test(b.textContent))||b.classList.contains('card')},
];
function tutStart(){TUT={i:0,t:0,ok:0,last:null};hideOver();curBp=0;stage=1;HARD=false;DAILY=null;hidePanels();newGame();
  // 固定的教學盤面：上面藍黃，最下排中間一排紅，精靈指著紅泡泡正下方的空格
  S.grid=new Map();S.shift=0;for(let r=0;r<3;r++)fillRow(r,['blue','yellow']);
  for(let c=0;c<cols(3);c++){const x=cellXY(3,c).x;S.grid.set(key(3,c),Math.abs(x-180)<80?'red':(c%2?'blue':'yellow'));}
  let bc=0;for(let c=0;c<cols(4);c++)if(Math.abs(cellXY(4,c).x-180)<Math.abs(cellXY(4,bc).x-180))bc=c;TUT.spot=cellXY(4,bc);
  S.cur='red';S.queue=['red','red','blue'];S.shots=99;S.target=Infinity;S.banner=null;S.tut=true;
  FIRE_GATE=tutCanFire;AFTER_FIRE=()=>{if(TUT&&TUT_STEPS[TUT.i].aimAt)S.cur='red';};tutEnter();}
function tutEnter(){TUT.t=0;TUT.ok=0;TUT.go=false;TUT.msg='';const st=TUT_STEPS[TUT.i];if(st.enter)st.enter();}
function tutGo(){TUT.i++;if(TUT.i>=TUT_STEPS.length)return;tutEnter();}
function tutFinish(){P.tut=1;persist();tutStop();}
function tutStop(){TUT=null;FIRE_GATE=AFTER_FIRE=null;['coach','fairy','tRing','tRing2'].forEach(id=>$(id).style.display='none');document.querySelectorAll('.tutLock').forEach(b=>b.classList.remove('tutLock'));}
// 第 1 步只准射精靈指的地方
function tutCanFire(){if(!TUT)return true;const st=TUT_STEPS[TUT.i];if(TUT.ok>0)return false;if(!st.aimAt)return true;
  const a1=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x)),a2=clampA(Math.atan2(TUT.spot.y-CANNON.y,TUT.spot.x-CANNON.x));if(Math.abs(a1-a2)<0.12)return true;TUT.msg='方向偏了一點！讓瞄準線對著<b>發光圈圈</b>再放開喔～';TUT.msgT=2.2;return false;}
function placeRing(el,p){if(!p){el.style.display='none';return;}el.style.display='block';const d=p.r*2;el.style.width=d+'px';el.style.height=d+'px';el.style.left=(p.x-p.r)+'px';el.style.top=(p.y-p.r)+'px';}
function tutPoll(dt){if(!TUT)return;
  const st=TUT_STEPS[TUT.i],c=$('coach'),fy=$('fairy');TUT.t+=dt;if(S.paused)TUT.sawPause=true;if(TUT.msgT>0)TUT.msgT-=dt;
  // 做對了：先說「做得好！」0.9 秒，期間全部鎖住，再進下一步
  if(TUT.ok>0){if(!S.paused)TUT.ok-=dt;if(TUT.ok<=0){tutGo();return;}}
  else if(st.done()&&TUT.t>0.4){if(st.watch&&!TUT.go){TUT.wait=true;}else{TUT.ok=0.9;TUT.wait=false;}}
  let p=st.target?st.target():null;if(p)TUT.last=p;else p=TUT.last;
  const nd=st.nudge?st.nudge():'';
  let html='<small>新手關 '+st.n+' / 7</small>'+(TUT.ok>0?'✨ <b>做得好！</b>':(TUT.msgT>0?TUT.msg:nd||st.txt));
  if(TUT.wait&&TUT.ok<=0)html+='<button id="tGo">好！下一步</button>';
  if(c.dataset.h!==html){c.innerHTML=html;c.dataset.h=html;const g=$('tGo');if(g)g.onclick=()=>{TUT.go=true;TUT.ok=0.9;TUT.wait=false;};}
  c.style.display='block';const p0=p;if(p0){c.style.top=p0.y>innerHeight*0.55?'12px':'';c.style.bottom=p0.y>innerHeight*0.55?'':'12px';}
  // 精靈：魔杖尖端對準目標（靠左邊就翻面）；按鈕「好！」出現時改指那顆
  const g=$('tGo');if(g&&TUT.ok<=0)p=elP(g)||p;
  if(p){fy.style.display='block';const flip=p.x<80;fy.classList.toggle('flip',flip);
    fy.style.left=Math.max(2,Math.min(innerWidth-62,flip?p.x-4:p.x-56))+'px';fy.style.top=Math.max(2,p.y-62)+'px';}
  else fy.style.display='none';
  fy.classList.toggle('happy',TUT.ok>0);
  placeRing($('tRing'),TUT.ok>0?null:(g?null:p));placeRing($('tRing2'),st.ring2&&TUT.ok<=0?st.ring2():null);
  document.querySelectorAll('#ui button,#ovBtns button').forEach(b=>{const ok=(S.paused&&b.textContent==='繼續')||(TUT.ok<=0&&!TUT.wait&&st.ok?st.ok(b):false);b.classList.toggle('tutLock',!ok);});}
