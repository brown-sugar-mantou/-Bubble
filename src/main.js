// 輸入、按鈕、主迴圈、啟動
ON_SAVED=()=>{$('hSave').textContent=localOK?'':'這個瀏覽器不讓網頁存檔，關掉後進度會不見';};
// ===== 操作 =====
function pt(e){return {x:unbx((e.clientX-ox)/sc),y:unby((e.clientY-oy)/sc)};}
cv.addEventListener('pointerdown',e=>{if(S.paused)return;cv.setPointerCapture(e.pointerId);const q=pt(e);downAt=q;aimOut=!inCannon(q);
  if(mode==='edit'){edDown(q);return;} if(mode==='play')aim=q;});
cv.addEventListener('pointermove',e=>{if(S.paused)return;const q=pt(e);if(mode==='edit'){if(e.buttons||e.pointerType!=='mouse')edMove(q);return;}
  if(mode==='play'&&(e.buttons||e.pointerType==='mouse')){aim=q;if(!inCannon(q))aimOut=true;}});
cv.addEventListener('pointerup',e=>{if(S.paused){aim=null;return;}const q=pt(e);if(mode==='edit'){edUp();return;}if(mode!=='play')return;
  const d=downAt;downAt=null;if(!d){aim=null;return;}
  if(inSwap(q)&&inSwap(d)&&!(aimOut&&inCannon(d))){swap();aim=null;return;}
  if(!inCannon(q)){aim=q;shootOrQueue();}
  if(e.pointerType!=='mouse'||inCannon(q))aim=null;});
cv.addEventListener('pointercancel',()=>{aim=downAt=null;});
cv.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&mode==='play')aim=null;});
// 網址加 ?debug=1 或 #debug 才看得到測試按鈕
function syncDebug(){$('dbg').style.display=/[?&]debug=1(&|$)/.test(location.search)||location.hash==='#debug'?'flex':'none';}
syncDebug();addEventListener('hashchange',syncDebug);
$('hGo').onclick=()=>P.tut?showPanel('hub'):tutStart();$('tHome').onclick=()=>showPanel('home');
$('hShop').onclick=()=>showPanel('shop');$('nMap').onclick=()=>showPanel('hub');$('nPets').onclick=()=>showPanel('pets');$('nBadges').onclick=()=>showPanel('badges');
$('hSet').onclick=()=>showPanel('set');for(const id of ['pBack','setBack'])$(id).onclick=()=>{const y=$('hScroll').scrollTop;showPanel('hub');$('hScroll').scrollTop=y;};
for(const id of ['pick','set'])$(id).addEventListener('click',e=>{if(e.target.id===id)$(id==='pick'?'pBack':'setBack').click();});
$('hWork').onclick=()=>openWorkshop(0);
$('edTrial').onclick=startTrial;$('edTrait').onchange=e=>{E.cst=+e.target.value;E.trait=E.cst?traitOf(E.cst):'none';applyLayout(E.bp,E.trait);E.trialOK=false;msg(E.cst?E.trait==='none'?'':TRAITS[E.trait].desc:'');renderEd();};$('edSave').onclick=saveBp;
$('edCancel').onclick=()=>ifSaved('離開',()=>{const back=E.back;if(back)chooseBp(back.d?0:back.n,back.h,back.d);else showPanel('hub');});
$('tCheat').onclick=()=>{P.coins+=500;P.bonusStars+=5;while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[0]));persist();renderHub();};
$('tSkip').onclick=()=>{for(let n=1;n<=100;n++)if(!(P.stars[n]>=2))P.stars[n]=2;P.bossKills=P.bossKills||{};for(let n=10;n<=100;n+=10)P.bossKills[n]=1;P.coins+=30000;P.pearls=(P.pearls||0)+30;
  while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[0]));persist();renderHub();};
$('pauseBtn').onclick=()=>pauseGame();
$('tSpd').onclick=()=>{const ks=Object.keys(SPEEDS),i=ks.indexOf(P.spd||'slow');P.spd=ks[(i+1)%ks.length];persist();renderHub();};
$('tDay').onclick=()=>{P.dayOff=(P.dayOff||0)+1;persist();renderHub();};
$('tTut').onclick=()=>{P.tut=0;persist();tutStart();};
$('tReset').onclick=()=>showOver('清除全部進度？','清掉就救不回來。',[['不要清除',hideOver],['確定清除',()=>{hideOver();P=defaultProg();normalize();persist();tutStart();},'ghost']]);
// ===== 主迴圈 =====
let last=performance.now();
function loop(t){const dt=Math.min(0.033,(t-last)/1000);last=t;syncPauseBtn();syncPetBtn(dt);tick(dt);flushAim();draw();tutPoll(dt);requestAnimationFrame(loop);}
idleBoard();applyLayout(P.bps[0]);resize();showPanel('home');
requestAnimationFrame(loop);
window.__proto={simRun,_startD:()=>{curBp=0;startStage(DAILY.ref);},get DAILY(){return DAILY},dailyOf,_start:(n,h)=>{curBp=0;HARD=!!h&&n<=100;startStage(n);},_end:w=>end("測試","",w),get P(){return P},get S(){return S},get mode(){return mode},get E(){return E},get TUT(){return TUT},_skipTut:()=>{if(TUT)tutFinish();P.tut=1;persist();hideOver();showPanel("hub");},_shoot:()=>{SIM={jit:0};botAim();SIM=null;fire();aim=null;},_shootAt:(x,y)=>{aim={x,y};fire();aim=null;},chooseBp,openWorkshop,showPanel,autoFix,stageConds,checkCond,setHard:h=>{HARD=h;},defaultBp};
