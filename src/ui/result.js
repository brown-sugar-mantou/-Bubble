// 結算和暫停
// 結算：星星、金幣、新解鎖
function finish(){
  S.state='end';mode='result';
  if(!S.win&&!S.boss&&S.score>=S.target&&crabOK()){S.win=true;S.endMsg=['過關！',''];}
  if(!S.win&&S.goal&&goalStars()>0){S.win=true;S.endMsg=['過關！',''];}
  const before=totalStars(),[t,p]=S.endMsg,GL=S.goal;
  const B=S.boss,firstKill=B&&S.win&&!DAILY&&!(P.bossKills||{})[stage];
  const BL=B?bossStarLines():null,st=!S.win?0:B?1+(S.score>=BL[0]?1:0)+(S.score>=BL[1]?1:0):GL?Math.max(1,goalStars()):starsFor(S.score,S.target);
  const cs=S.score-S.pegPts; // 撞釘加分不換金幣，成長速度才不會變
  const DY=!!DAILY,dFirst=DY&&S.win&&P.daily.done!==DAILY.key,AB=stage>100,replay=DY?!dFirst:AB?stage<=P.abyss.best:HARD?(P.hstars[stage]||0)>0:(P.stars[stage]||0)>0,coins=DY?(dFirst?Math.floor(cs/10):0):Math.floor(cs/10*(replay?0.5:1))+(firstKill?200+B.c*50:0)+(DY&&!dFirst?0:Math.floor((S.bonusCoins||0)*(replay?0.5:1)));
  if(firstKill){P.bossKills=P.bossKills||{};P.bossKills[stage]=1;}
  let abTxt='';const totalH=()=>Object.values(P.hstars).reduce((a,b)=>a+b,0);
  if(AB){if(S.win){if(stage>P.abyss.best)P.abyss.best=stage;if(isBoss(stage))P.abyss.cp=stage+1;if(firstKill){P.pearls+=3;abTxt='<div class="unl">🦪 珍珠 +3・等級上限 +1</div>';}}}
  const SB=HARD?P.hstars:P.stars,prevBest=AB?0:(SB[stage]||0);
  let dBest=false;if(DY&&S.score>(P.daily.best[DAILY.key]||0)){P.daily.best[DAILY.key]=S.score;dBest=true;}
  if(DY){if(dFirst){const y=dayKey(-1);P.daily.streak=P.daily.last===y?P.daily.streak+1:1;P.daily.last=DAILY.key;P.daily.done=DAILY.key;P.daily.clears=(P.daily.clears||0)+1;
      let pr=1;if(P.daily.streak%7===0)pr+=3;P.pearls+=pr;abTxt='<div class="unl">今日挑戰完成！🦪 +'+pr+(P.daily.streak%7===0?'（連續 7 天）':'')+'・連續 '+P.daily.streak+' 天</div>';}
    else abTxt=S.win?'<div class="unl">今天的獎勵領過了</div>':'';}
  else if(HARD){const hb=totalH();if(st>prevBest)SB[stage]=st;const got=(Math.floor(totalH()/10)-Math.floor(hb/10))*2;if(got>0){P.pearls+=got;abTxt='<div class="unl">🦪 珍珠 +'+got+'</div>';}}
  else if(!AB&&!DY&&st>prevBest)SB[stage]=st;
  P.coins+=coins;if(!GL||GL.id!=='bingo')P.bps[curBp].last=S.score;
  const newly=FEAT.filter(f=>f.s>before&&f.s<=totalStars());
  while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[P.bps.length-1]));
  persist();
  const body=(p?p+'<br>':'')+(GL?'<b>'+GOALS[GL.id].icon+' '+GOALS[GL.id].name+' '+GL.n+' '+goalWord(GL)+'</b><br>':'')+'分數 '+S.score+(DY?' ／ '+S.target:'')+(dBest?'（今日最高）':'')+(B&&!S.win?'・Boss 剩 '+B.hp:'')+'<br><b>🪙 +'+coins+'</b>'+(replay&&!DY?'（重玩減半）':'')+(firstKill?'（含首次打倒 '+(200+B.c*50)+'）':'')+(B?'<br><span class="muted">★ 打倒・★★ '+BL[0]+'・★★★ '+BL[1]+'</span>':DY?'':GL?'<br><span class="muted">★ '+GL.need[0]+'・★★ '+GL.need[1]+'・★★★ '+GL.need[2]+' '+goalWord(GL)+'</span>':'<br><span class="muted">★ '+S.target+'・★★ '+Math.round(S.target*STAR2)+'・★★★ '+Math.round(S.target*STAR3)+'</span>');
  const stTxt=DY?'':S.win?(HARD?'🌟'.repeat(st)+'☆'.repeat(3-st):'★'.repeat(st)+'☆'.repeat(3-st)):'';
  const unl=newly.length?'<div class="unl">新解鎖：'+newly.map(f=>f.txt).join('、')+'</div>':'';
  const fin=AB||HARD||DY?abTxt:S.win&&stage===MAX_STAGE?'<div class="unl">100 關全破！困難模式、無盡深淵、珍珠商店開放了</div>':'';
  const btns=[];
  if(DY)btns.push(['再挑戰一次',()=>goStage(0,false,true),S.win?'ghost':'']);
  else if(AB){if(S.win)btns.push(['下一層',()=>(isBoss(stage+1)?chooseBp:goStage)(stage+1)]);else btns.push(['從第 '+P.abyss.cp+' 層重來',()=>goStage(P.abyss.cp)]);}
  else{const h=HARD;if(S.win&&stage<MAX_STAGE){if(stageOpen(stage+1,h))btns.push(['下一關',()=>(isBoss(stage+1)||goalOf(stage+1)?chooseBp:goStage)(stage+1,h)]);else btns.push(['Boss 要 '+GATE+' 顆星（現在 '+chStars(stage+1,h)+'）',()=>{hideOver();showPanel('hub');},'sec']);}
  btns.push([S.win?'重玩':'再試一次',()=>goStage(stage,h),S.win?'ghost':'']);}
  if(!S.win&&!(GL&&GL.id==='bingo')){const st=stage,h=HARD,again=AB?P.abyss.cp:st;btns.push(['換機台',()=>chooseBp(DY?0:again,h,!!DY),'ghost']);}
  btns.push(['地圖',()=>{hideOver();showPanel('hub');},'sec']);
  if(S.win){emit('win');[...stTxt].filter(c=>c!=='☆').forEach((_,i)=>setTimeout(()=>{if(mode==='result')AUDIO.play('star',i);},650+i*230));}else emit('lose');
  showOver(t,body,btns,stTxt,(firstKill?petCard(stage):'')+unl+fin);
}
function syncPauseBtn(){$('pauseBtn').style.display=mode==='play'&&S.state==='play'?'block':'none';}
function pauseGame(){if(mode!=='play'||S.state!=='play'||S.paused)return;S.paused=true;
  showOver('暫停','第 '+(stage>100?stage+' 層':stage+' 關')+'・'+(S.goal?GOALS[S.goal.id].name+' '+S.goal.n+' ／ '+S.goal.need[2]+' '+goalWord(S.goal):'分數 '+S.score+(S.target!==Infinity?' ／ '+S.target:''))+'<br>剩 '+S.shots+' 發',
    [['繼續',resumeGame],['重新開始',()=>{hideOver();S.paused=false;startStage(stage);},'ghost'],['返回地圖',quitGame,'sec']],'','<div class="muted" style="font-size:12px">返回地圖拿不到金幣</div><div id="ovSnd"></div>');sndBtns($('ovSnd'));}
function resumeGame(){hideOver();S.paused=false;}
function quitGame(){if(TUT)return;hideOver();S.paused=false;S.state='end';S.marbles=[];S.spawnQ=[];S.proj=[];HARD=false;DAILY=null;showPanel('hub');}
