// 主選單、商店、選藍圖、彈出視窗
function fixBp(k,n){const conds=stageConds(n),nb=autoFix(P.bps[k],conds),ok=conds.every(c=>checkCond(nb,c).ok);
  if(!ok){showOver('沒辦法自動修正','請到工坊手動調整。',[['知道了',hideOver]]);return;}
  nb.last=0;P.bps[k]=nb;persist();chooseBp(DAILY?0:n,HARD,!!DAILY);}
function condsHtml(bp,conds){return conds.map(c=>{const r=checkCond(bp,c);return '<span style="color:'+(r.ok?'#2f5a22':'#9b2f1c')+'">'+(r.ok?'✅':'❌')+' '+r.txt+'</span>';}).join('<br>');}
// ===== 介面面板 =====
let curPanel=null;
function showPanel(id){curPanel=id;for(const p of ['hub','shop','pick','ed'])$(p).style.display=p===id?'block':'none';
  if(id==='hub'||id==='shop'||id==='pick'){mode='menu';E=null;idleBoard();applyLayout(P.bps[0]);}
  if(id==='hub'){hubOld=false;renderHub();$('hub').scrollTop=0;}
  if(id==='shop')renderShop();}
function hidePanels(){curPanel=null;for(const p of ['hub','shop','pick','ed'])$(p).style.display='none';}
// 主選單的兩張大卡：開放了放最上面，還沒開放的放最下面
function dailyCard(){const open=maxStage()>=30,dd=dailyOf(),R=DAILY_RULES[dd.rule],h=document.createElement('div');h.className='ch';h.textContent='📅 每日挑戰';
   const b=document.createElement('button');b.className='card daily';b.style.gridColumn='1 / -1';
   if(open){const sk=P.daily.last===dd.key||P.daily.last===dayKey(-1)?P.daily.streak:0,done=P.daily.done===dd.key;b.innerHTML='<b>'+dd.label+'：'+R.icon+' '+R.name+(done?' ✅':'')+'</b><br><small>'+R.desc+(sk?'・連續 '+sk+' 天':'')+(P.daily.best[dd.key]?'・今日最高 '+P.daily.best[dd.key]:'')+'</small>';b.onclick=()=>chooseBp(0,false,true);}
   else{b.disabled=true;b.innerHTML='🔒 打完第 30 關後開放';}
   
  return [{open,els:[h,b]}];}
function abyssCard(){const done=!!(P.bossKills||{})[100],h=document.createElement('div');h.className='ch';h.textContent='🌊 無盡深淵';
   const b=document.createElement('button');b.className='card abyss';b.style.gridColumn='1 / -1';
   if(done){b.innerHTML='<b>從第 '+P.abyss.cp+' 層出發</b><br><small>'+(P.abyss.best>100?'最深第 '+P.abyss.best+' 層・':'')+'🦪 '+P.pearls+'</small>';b.onclick=()=>chooseBp(P.abyss.cp);}
   else{b.disabled=true;b.innerHTML='🔒 打倒第 100 關的 🐉 海龍王後開放';}
   
  return [{open:done,els:[h,b]}];}
let hubOld=false; // 打過的章有沒有點開
function renderHub(){HARD=false;DAILY=null;$('tSpd').textContent='彈珠速度：'+SPD().name;
  const ts=totalStars();$('hCoins').textContent='🪙 '+P.coins;$('hStars').textContent='⭐ '+ts;
  const nx=FEAT.find(f=>f.s>ts);
  $('hNext').style.display=nx?'block':'none';
  if(nx){const prev=[...FEAT].reverse().find(f=>f.s<=ts),base=prev?prev.s:0;
    $('hNext').innerHTML='<b>⭐ '+nx.s+'</b> 解鎖 '+nx.txt+'<div class="prog"><i style="width:'+Math.round((ts-base)/(nx.s-base)*100)+'%"></i></div>';}
  const g=$('hStages');g.innerHTML='';const beat100=!!(P.bossKills||{})[100];if(!beat100)hubHard=false;
  if(beat100){const sw=document.createElement('div');sw.className='ch';sw.style.display='flex';sw.style.gap='8px';
    for(const [lab,v] of [['一般模式',false],['🔥 困難模式',true]]){const b=document.createElement('button');b.textContent=lab;b.className=hubHard===v?'':'ghost';b.style.flex='1';b.onclick=()=>{hubHard=v;renderHub();};sw.appendChild(b);}
    g.appendChild(sw);}
  const cards=dailyCard().concat(abyssCard());cards.filter(c=>c.open).forEach(c=>c.els.forEach(e=>g.appendChild(e)));
  const h=hubHard;
  if(h){const info=document.createElement('div');info.className='ch muted';info.textContent='🌟 '+Object.values(P.hstars).reduce((a,b)=>a+b,0)+'・每 10 顆換 🦪 2';g.appendChild(info);}
  // 打過的章先收起來，一打開就看得到目前這章（新手關要指第 1 關，所以全部打開）
  const SB=h?P.hstars:P.stars;let cur=1;while(cur<MAX_STAGE&&SB[cur]>0)cur++;const old=TUT||hubOld?0:chapterOf(cur)-1;
  if(old){const b=document.createElement('button');b.id='hOld';b.className='card';b.style.cssText='grid-column:1/-1;margin:0;font-size:14px';b.textContent='▸ 第 1'+(old>1?'–'+old:'')+' 章';b.onclick=()=>{hubOld=true;renderHub();};g.appendChild(b);}
  HARD=h;const on1=h?'🌟':'★',off=h?'':'☆';
  for(let n=1;n<=MAX_STAGE;n++){const bs=isBoss(n),bd=bs?bossDef(n):null,st=SB[n]||0;
    if(n%10===1){const c=document.createElement('div'),cb=bossDef(n+9);c.className='ch';c.textContent='第 '+chapterOf(n)+' 章・Boss：'+cb.emo+' '+cb.name;c.dataset.ch=chapterOf(n);if(chapterOf(n)<=old)c.style.display='none';g.appendChild(c);}
    const b=document.createElement('button');if(chapterOf(n)<=old)b.style.display='none';
    if(stageOpen(n,h)){b.className=(st?'ghost':'')+(bs?' boss':'');b.innerHTML=(bs?bd.emo:n+(traitOf(n)==='none'?'':TRAITS[traitOf(n)].icon))+'<small>'+(bs?'BOSS ':'')+(st?on1.repeat(st)+off.repeat(3-st):'新')+'</small>';b.onclick=()=>chooseBp(n,h);}
    else{b.disabled=true;if(bs)b.className='boss';const gate=bs&&!gateOK(n,h);
      b.innerHTML=(bs?bd.emo:'🔒')+'<small>'+(gate?'🔒 '+on1+chStars(n,h)+'/'+GATE:bs?'🔒 BOSS':n)+'</small>';if(gate)b.title='同章前 9 關湊滿 '+GATE+' 顆星才能挑戰 Boss';}
    g.appendChild(b);}
  HARD=false;
  cards.filter(c=>!c.open).forEach(c=>c.els.forEach(e=>g.appendChild(e)));
  const w=$('hWork');w.disabled=!has('workshop');w.textContent=has('workshop')?'機台工坊':'機台工坊（⭐2 解鎖）';
  ON_SAVED();
}
function renderPearlShop(L){
  const h=document.createElement('div');h.style.cssText='font-weight:800;margin:14px 0 6px';h.textContent='🦪 珍珠商店・'+P.pearls;L.appendChild(h);
  if(!(P.bossKills||{})[100]){const m=document.createElement('p');m.className='muted';m.textContent='打倒第 100 關的海龍王後開放';L.appendChild(m);return;}
  for(const it of PEARL_SHOP){const row=document.createElement('div');row.className='row';
    row.innerHTML='<span class="dot" style="background:#7b5cc4"></span><div class="info"><b>'+it.name+'</b><span class="muted">'+it.desc+'</span></div>';
    const b=document.createElement('button');if(it.own()){b.textContent='已擁有';b.disabled=true;}else{b.textContent='🦪 '+it.price;b.disabled=P.pearls<it.price;b.onclick=()=>{P.pearls-=it.price;it.buy();persist();renderShop();};}
    row.appendChild(b);L.appendChild(row);}
}
function renderShop(){
  $('sCoins').textContent='🪙 '+P.coins;$('sCap').textContent='每台：洞 '+holeCap()+'・零件 '+partCap();
  const L=$('sList');L.innerHTML='';
  for(const t of HT_ORDER){const d=HT[t],fid=SHOP_FEAT[t],open=has(fid),lv=P.lv[t]||1,s=holeStats(t),own=P.owned[t]||0;
    const row=document.createElement('div');row.className='row';const f=FEAT.find(x=>x.id===fid);
    row.innerHTML='<span class="dot" style="background:'+d.ring+'"></span><div class="info"><b>'+d.name+(d.maxLv>1&&own?' Lv'+lv:'')+'</b><span class="muted">'+(open||own?d.desc(s)+(own?'・有 '+own+' 個':''):'⭐ '+f.s+' 解鎖')+'</span></div>';
    if(open){const buy=document.createElement('button');buy.textContent='買 🪙'+d.price;buy.disabled=P.coins<d.price;
      buy.onclick=()=>{P.coins-=d.price;P.owned[t]=own+1;persist();renderShop();};row.appendChild(buy);}
    if(own&&d.maxLv>1&&has('upgrade')){const up=document.createElement('button');up.className='sec';
      if(lv>=lvCap(d)){up.textContent=d.grow?'打倒 Boss 解鎖':'已滿級';up.disabled=true;}
      else{const c=upCost('hole',t,lv);up.textContent='升級 🪙'+c;up.disabled=P.coins<c;
        up.onclick=()=>{P.coins-=c;P.lv[t]=lv+1;persist();renderShop();};}
      row.appendChild(up);}
    L.appendChild(row);}
  for(const t of PT_ORDER){const d=PT[t],f=FEAT.find(x=>x.id===SHOP_FEAT[t]),open=has(f.id),own=P.owned[t]||0;
    const row=document.createElement('div');row.className='row';
    const lv=P.lv[t]||1;
    row.innerHTML='<span class="dot" style="background:'+d.col+';border-radius:'+(t==='flip'||t==='spinner'?'6px':'50%')+'"></span><div class="info"><b>'+d.name+(own?' Lv'+lv:'')+'</b><span class="muted">'+(open||own?d.desc(partStats(t))+(own?'・有 '+own+' 個':''):'⭐ '+f.s+' 解鎖')+'</span></div>';
    if(open){const buy=document.createElement('button');buy.textContent='買 🪙'+d.price;buy.disabled=P.coins<d.price;
      buy.onclick=()=>{P.coins-=d.price;P.owned[t]=own+1;persist();renderShop();};row.appendChild(buy);}
    if(own&&has('pupgrade')){const up=document.createElement('button');up.className='sec';
      if(lv>=lvCap(d)){up.textContent=d.grow?'打倒 Boss 解鎖':'已滿級';up.disabled=true;}
      else{const c=upCost('part',t,lv);up.textContent='升級 🪙'+c;up.disabled=P.coins<c;
        up.onclick=()=>{P.coins-=c;P.lv[t]=lv+1;persist();renderShop();};}
      row.appendChild(up);}
    L.appendChild(row);}
  renderPearlShop(L);
}
function chooseBp(n,h,d){
  HARD=!!h&&n<=100;DAILY=d?dailyOf():null;if(DAILY)n=DAILY.ref;hideOver();
  const T=TRAITS[traitOf(n)];$('pTitle').textContent=DAILY?'📅 每日挑戰・'+DAILY.label+'：'+DAILY_RULES[DAILY.rule].icon+' '+DAILY_RULES[DAILY.rule].name:HARD?'🔥 困難模式・第 '+n+' 關':n>100?'🌊 無盡深淵・第 '+n+' 層':'第 '+chapterOf(n)+' 章・第 '+n+' 關';const L=$('pList');L.innerHTML='';
  const conds=stageConds(n);
  const tb=document.createElement('div');tb.className='next';tb.style.margin='0 0 10px';
  const BD=isBoss(n)?bossDef(n):null;
  tb.innerHTML=(BD?'<b>'+BD.emo+' '+BD.name+'（HP '+BD.hp+'）</b><br>招式：'+BD.moves.map(m=>MOVES[m].replace(/（.*）/,'')).join('、')+'<br>每 '+Math.round(BD.diveEvery)+' 秒衝進彈珠台：'+BD.harass.map(h=>HARASS[h].replace(/（.*）/,'')).join('、')+'<br>打它：射中它、消掉它下方的泡泡、彈珠進洞':traitOf(n)==='none'?'':'<b>'+T.icon+' '+T.name+'</b>：'+T.desc);if(tb.innerHTML)L.appendChild(tb);
  if(curBp>=bpSlots())curBp=0;
  for(let k=0;k<bpSlots();k++){const bp=P.bps[k],b=document.createElement('button');b.className='card';
    const kinds=HT_ALL.filter(t=>bp.holes.some(h=>h.t===t)).map(t=>HT[t].name+'×'+bp.holes.filter(h=>h.t===t).length).join('、');
    b.innerHTML='<b>藍圖 '+(k+1)+(k===curBp?'・上次用':'')+'</b><br><span class="muted">'+kinds+(bp.parts&&bp.parts.length?'<br>'+PT_ALL.filter(t=>bp.parts.some(q=>q.t===t)).map(t=>PT[t].name+'×'+bp.parts.filter(q=>q.t===t).length).join('、'):'')+'<br>釘子 '+bp.pegs.length+(bp.last?'・上次 '+bp.last+' 分':'')+'</span>';
    const okAll=conds.every(c=>checkCond(bp,c).ok);
    if(conds.length)b.innerHTML+='<div style="margin-top:6px;font-size:13px;font-weight:700;line-height:1.4">'+condsHtml(bp,conds)+'</div>';
    if(okAll)b.onclick=()=>{curBp=k;startStage(n);};else{b.style.opacity='.75';b.style.borderColor='#e5a08f';b.onclick=null;b.setAttribute('aria-disabled','true');}
    L.appendChild(b);
    if(!okAll){const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;margin:-4px 0 10px';
      const af=document.createElement('button');af.style.cssText='flex:1';af.textContent='🪄 自動修正';af.onclick=()=>fixBp(k,n);row.appendChild(af);
      const fx=document.createElement('button');fx.className='sec';fx.style.cssText='flex:1';fx.textContent=has('workshop')?'去工坊改':'工坊還沒解鎖';fx.disabled=!has('workshop');
      fx.onclick=()=>{openWorkshop(k,n);E.back={n,h:HARD,d:!!DAILY};renderEd();};row.appendChild(fx);L.appendChild(row);}}
  showPanel('pick');
}
function startStage(n){if(TUT)tutFinish();hideOver();hidePanels();stage=n;newGame();}
// 結果視窗
const ov=$('over');
function showOver(t,p,btns,stars,unl){$('ovT').textContent=t;$('ovP').innerHTML=p;$('ovS').textContent=stars||'';$('ovU').innerHTML=unl||'';
  const B=$('ovBtns');B.innerHTML='';for(const [l,fn,cls] of btns){const b=document.createElement('button');b.textContent=l;if(cls)b.className=cls;b.onclick=fn;B.appendChild(b);}
  ov.style.display='flex';}
function hideOver(){ov.style.display='none';}
