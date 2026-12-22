// 主選單、商店、選藍圖、彈出視窗
function fixBp(k,n){const conds=stageConds(n),nb=autoFix(P.bps[k],conds),ok=conds.every(c=>checkCond(nb,c).ok);
  if(!ok){alert('自動修正沒辦法完全符合條件，請到工坊手動調整。');return;}
  nb.last=0;P.bps[k]=nb;persist();chooseBp(DAILY?0:n,HARD,!!DAILY);}
function condsHtml(bp,conds){return conds.map(c=>{const r=checkCond(bp,c);return '<span style="color:'+(r.ok?'#2f5a22':'#9b2f1c')+'">'+(r.ok?'✅':'❌')+' '+r.txt+'</span>';}).join('<br>');}
// ===== 介面面板 =====
let curPanel=null;
function showPanel(id){curPanel=id;for(const p of ['hub','shop','pick','ed'])$(p).style.display=p===id?'block':'none';
  if(id==='hub'||id==='shop'||id==='pick'){mode='menu';E=null;idleBoard();applyLayout(P.bps[0]);}
  if(id==='hub')renderHub();
  if(id==='shop')renderShop();}
function hidePanels(){curPanel=null;for(const p of ['hub','shop','pick','ed'])$(p).style.display='none';}
function renderHub(){HARD=false;DAILY=null;$('tSpd').textContent='彈珠速度：'+SPD().name+'（點一下切換）';
  const ts=totalStars();$('hCoins').textContent='🪙 '+P.coins;$('hStars').textContent='⭐ '+ts;
  const nx=FEAT.find(f=>f.s>ts);
  if(nx){const prev=[...FEAT].reverse().find(f=>f.s<=ts),base=prev?prev.s:0;
    $('hNext').innerHTML='下一個解鎖：<b>⭐ '+nx.s+'</b> → '+nx.txt+'<div class="prog"><i style="width:'+Math.round((ts-base)/(nx.s-base)*100)+'%"></i></div>';}
  else $('hNext').textContent='全部功能都解鎖了！';
  const g=$('hStages');g.innerHTML='';const ms=maxStage();const beat100=!!(P.bossKills||{})[100];if(!beat100)hubHard=false;
  if(beat100){const sw=document.createElement('div');sw.className='ch';sw.style.display='flex';sw.style.gap='8px';
    for(const [lab,v] of [['一般模式',false],['🔥 困難模式',true]]){const b=document.createElement('button');b.textContent=lab;b.className=hubHard===v?'':'ghost';b.style.flex='1';b.onclick=()=>{hubHard=v;renderHub();};sw.appendChild(b);}
    g.appendChild(sw);}
  if(hubHard){const tot=Object.values(P.hstars).reduce((a,b)=>a+b,0),h0=document.createElement('div');h0.className='ch muted';h0.style.fontWeight='500';
    h0.textContent='金色星 🌟 '+tot+'（每 10 顆 → 🦪 +2）・目標 ×1.5、多 1 條藍圖條件、Boss HP ×1.5 且招式全開';g.appendChild(h0);
    HARD=true;
    for(let n=1;n<=100;n++){if(n%10===1){const h=document.createElement('div');h.className='ch';h.textContent='第 '+chapterOf(n)+' 章・Boss：'+bossDef(n+9).emo+' '+bossDef(n+9).name;g.appendChild(h);}
      const b=document.createElement('button'),st=P.hstars[n]||0,bs=isBoss(n);b.className=(st?'ghost':'')+(bs?' boss':'');
      b.innerHTML=(bs?bossDef(n).emo:n+(traitOf(n)==='none'?'':TRAITS[traitOf(n)].icon))+'<small>'+(bs?'BOSS ':'')+(st?'🌟'.repeat(st):'新')+'</small>';b.onclick=()=>chooseBp(n,true);
      if(!gateOK(n,true)){b.disabled=true;b.innerHTML=bossDef(n).emo+'<small>🔒 🌟'+chStars(n,true)+'/'+GATE+'</small>';}g.appendChild(b);}
    HARD=false;}
  else{
  const shown=openMax(); // 測試版：1–20 關全部直接開放，不用照順序解鎖
  for(let n=1;n<=shown;n++){
    if(n%10===1){const h=document.createElement('div');h.className='ch';const bd=bossDef(n+9);h.textContent='第 '+chapterOf(n)+' 章・Boss：'+bd.emo+' '+bd.name;g.appendChild(h);}
    const b=document.createElement('button');const st=P.stars[n]||0,bs=isBoss(n);
    if(n>shown){b.disabled=true;b.innerHTML=(bs?bossDef(n).emo:'🔒')+'<small>'+n+'</small>';}
    else{b.className=(st?'ghost':'')+(bs?' boss':'');b.innerHTML=(bs?bossDef(n).emo:n+(traitOf(n)==='none'?'':TRAITS[traitOf(n)].icon))+'<small>'+(bs?'BOSS ':'')+(st?'★'.repeat(st)+'☆'.repeat(3-st):'新')+'</small>';b.onclick=()=>chooseBp(n);
      if(!gateOK(n)){b.disabled=true;b.className='boss';b.innerHTML=bossDef(n).emo+'<small>🔒 ★'+chStars(n)+'/'+GATE+'</small>';b.title='同章前 9 關湊滿 '+GATE+' 顆星才能挑戰 Boss';}}
    g.appendChild(b);}
  if(ms>=OPEN_STAGE){const h=document.createElement('div');h.className='ch';h.textContent='🏆 測試版 1–20 關全破！第 21–100 關之後開放';g.appendChild(h);}
  else{const h=document.createElement('div');h.className='ch muted';h.style.fontWeight='500';h.textContent='測試版：第 1–20 關全部開放；Boss 關要同章前 9 關湊滿 15 顆星。分數越高星越多：★ 過關、★★ 1.6 倍、★★★ 2.5 倍';g.appendChild(h);}
  }
  {const open=maxStage()>=30,dd=dailyOf(),R=DAILY_RULES[dd.rule],h=document.createElement('div');h.className='ch';h.textContent='📅 每日挑戰（第 30 關之後）';g.appendChild(h);
   const b=document.createElement('button');b.className='card daily';b.style.gridColumn='1 / -1';
   if(open){const done=P.daily.done===dd.key;b.innerHTML='<b>'+dd.label+'：'+R.icon+' '+R.name+(done?'　✅ 今天完成了':'')+'</b><br><small>'+R.desc+'・連續 '+(P.daily.last===dd.key||P.daily.last===dayKey(-1)?P.daily.streak:0)+' 天・今日最高 '+(P.daily.best[dd.key]||0)+'</small>';b.onclick=()=>chooseBp(0,false,true);}
   else{b.disabled=true;b.innerHTML='🔒 打完第 30 關後開放<br><small>每天一條特殊規則，第一次過關送 🦪；連續 7 天加送</small>';}
   g.appendChild(b);}
  {const done=!!(P.bossKills||{})[100],h=document.createElement('div');h.className='ch';h.textContent='🌊 無盡深淵（100 關之後）';g.appendChild(h);
   const b=document.createElement('button');b.className='card abyss';b.style.gridColumn='1 / -1';
   if(done){b.innerHTML='<b>從第 '+P.abyss.cp+' 層出發</b><br><small>最深紀錄：'+(P.abyss.best>100?'第 '+P.abyss.best+' 層':'還沒有')+'・🦪 珍珠 '+P.pearls+'・計分類等級上限 Lv'+(2+kills())+'</small>';b.onclick=()=>chooseBp(P.abyss.cp);}
   else{b.disabled=true;b.innerHTML='🔒 打倒第 100 關的 🐉 海龍王後開放<br><small>測試版可用下方「測試：直接打完 100 關」</small>';}
   g.appendChild(b);}
  const w=$('hWork');w.disabled=!has('workshop');w.textContent=has('workshop')?'機台工坊':'機台工坊（⭐2 解鎖）';
  const on=FEAT.filter(f=>has(f.id));$('hFeat').textContent=on.length?on.map(f=>f.txt).join('、'):'還沒有。過關拿星星就會陸續解鎖。';
  ON_SAVED();
}
function renderPearlShop(L){
  const h=document.createElement('div');h.style.cssText='font-weight:800;margin:14px 0 6px';h.textContent='🦪 珍珠商店（擁有 '+P.pearls+' 顆）';L.appendChild(h);
  if(!(P.bossKills||{})[100]){const m=document.createElement('p');m.className='muted';m.textContent='打倒第 100 關的海龍王後開放。珍珠從無盡深淵和困難模式取得。';L.appendChild(m);return;}
  for(const it of PEARL_SHOP){const row=document.createElement('div');row.className='row';
    row.innerHTML='<span class="dot" style="background:#7b5cc4"></span><div class="info"><b>'+it.name+'</b><span class="muted">'+it.desc+'</span></div>';
    const b=document.createElement('button');if(it.own()){b.textContent='已擁有';b.disabled=true;}else{b.textContent='🦪 '+it.price;b.disabled=P.pearls<it.price;b.onclick=()=>{P.pearls-=it.price;it.buy();persist();renderShop();};}
    row.appendChild(b);L.appendChild(row);}
}
function renderShop(){
  $('sCoins').textContent='🪙 '+P.coins;$('sCap').textContent='洞口上限 '+holeCap()+'・零件上限 '+partCap();
  const L=$('sList');L.innerHTML='';
  for(const t of HT_ORDER){const d=HT[t],fid=SHOP_FEAT[t],open=has(fid),lv=P.lv[t]||1,s=holeStats(t),own=P.owned[t]||0;
    const row=document.createElement('div');row.className='row';const f=FEAT.find(x=>x.id===fid);
    row.innerHTML='<span class="dot" style="background:'+d.ring+'"></span><div class="info"><b>'+d.name+(d.maxLv>1&&own?' Lv'+lv:'')+'</b><span class="muted">'+(open||own?d.desc(s)+(own?'・擁有 '+own+' 個':''):'⭐ '+f.s+' 解鎖')+'</span></div>';
    if(open){const buy=document.createElement('button');buy.textContent='買 🪙'+d.price;buy.disabled=P.coins<d.price;
      buy.onclick=()=>{P.coins-=d.price;P.owned[t]=own+1;persist();renderShop();};row.appendChild(buy);}
    if(own&&d.maxLv>1&&has('upgrade')){const up=document.createElement('button');up.className='sec';
      if(lv>=lvCap(d)){up.textContent=d.grow?'打倒下一隻 Boss 解開':'已滿級';up.disabled=true;}
      else{const c=upCost('hole',t,lv);up.textContent='升級 🪙'+c;up.disabled=P.coins<c;
        up.onclick=()=>{P.coins-=c;P.lv[t]=lv+1;persist();renderShop();};}
      row.appendChild(up);}
    L.appendChild(row);}
  for(const t of PT_ORDER){const d=PT[t],f=FEAT.find(x=>x.id===SHOP_FEAT[t]),open=has(f.id),own=P.owned[t]||0;
    const row=document.createElement('div');row.className='row';
    const lv=P.lv[t]||1;
    row.innerHTML='<span class="dot" style="background:'+d.col+';border-radius:'+(t==='flip'||t==='spinner'?'6px':'50%')+'"></span><div class="info"><b>'+d.name+(own?' Lv'+lv:'')+'</b><span class="muted">'+(open||own?d.desc(partStats(t))+(own?'・擁有 '+own+' 個':''):'零件・⭐ '+f.s+' 解鎖')+'</span></div>';
    if(open){const buy=document.createElement('button');buy.textContent='買 🪙'+d.price;buy.disabled=P.coins<d.price;
      buy.onclick=()=>{P.coins-=d.price;P.owned[t]=own+1;persist();renderShop();};row.appendChild(buy);}
    if(own&&has('pupgrade')){const up=document.createElement('button');up.className='sec';
      if(lv>=lvCap(d)){up.textContent=d.grow?'打倒下一隻 Boss 解開':'已滿級';up.disabled=true;}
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
  tb.innerHTML=(BD?'<b>👑 BOSS 戰：'+BD.emo+' '+BD.name+'（HP '+BD.hp+'）</b><br>招式：'+BD.moves.map(m=>MOVES[m]).join('、')+'<br>🏃 約每 '+Math.round(BD.diveEvery)+' 秒隨機衝進彈珠台 '+BD.stay.toFixed(1)+' 秒'+(BD.roam?'，會到處亂跑':'')+'：'+BD.harass.map(h=>HARASS[h]).join('、')+'<br>它衝下來時，彈珠撞到它 -2<br>泡泡直擊 3、炸彈 8；打掉 Boss 正下方的泡泡每顆 1；彈珠落洞砲擊＝洞口分數 ÷50<br>':'<b>'+T.icon+' 本關特性：'+T.name+'</b><br>'+T.desc+'<br>')+'<b>📐 藍圖條件：</b>'+(conds.length?conds.map(c=>checkCond({pegs:[],parts:[],holes:[]},c).txt.replace(/（.*）$/,'')).join('、'):'無');L.appendChild(tb);
  if(conds.length&&!has('pegs')){const h=document.createElement('p');h.className='muted';h.style.margin='-4px 0 8px';h.textContent='提示：不符合的藍圖可以按「🪄 自動修正」，系統會幫你增減、搬動釘子。';L.appendChild(h);}
  if(curBp>=bpSlots())curBp=0;
  for(let k=0;k<bpSlots();k++){const bp=P.bps[k],b=document.createElement('button');b.className='card';
    const kinds=HT_ALL.filter(t=>bp.holes.some(h=>h.t===t)).map(t=>HT[t].name+'×'+bp.holes.filter(h=>h.t===t).length).join('、');
    b.innerHTML='<b>藍圖 '+(k+1)+(k===curBp?'　（上次用）':'')+'</b><br><span class="muted">洞 '+bp.holes.length+' 個：'+kinds+''+(bp.parts&&bp.parts.length?'<br>零件：'+PT_ALL.filter(t=>bp.parts.some(q=>q.t===t)).map(t=>PT[t].name+'×'+bp.parts.filter(q=>q.t===t).length).join('、'):'')+'<br>釘子 '+bp.pegs.length+' 根・上次分數 '+(bp.last||'—')+'</span>';
    const okAll=conds.every(c=>checkCond(bp,c).ok);
    if(conds.length)b.innerHTML+='<div style="margin-top:6px;font-size:13px;font-weight:700;line-height:1.4">'+condsHtml(bp,conds)+'</div>';
    if(okAll)b.onclick=()=>{curBp=k;startStage(n);};else{b.style.opacity='.75';b.style.borderColor='#e5a08f';b.onclick=null;b.setAttribute('aria-disabled','true');}
    L.appendChild(b);
    if(!okAll){const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;margin:-4px 0 10px';
      const af=document.createElement('button');af.style.cssText='flex:1';af.textContent='🪄 自動修正藍圖 '+(k+1);af.onclick=()=>fixBp(k,n);row.appendChild(af);
      const fx=document.createElement('button');fx.className='sec';fx.style.cssText='flex:1';fx.textContent=has('workshop')?'到工坊手動改':'工坊還沒解鎖';fx.disabled=!has('workshop');
      fx.onclick=()=>{openWorkshop(k,n);E.back=n;};row.appendChild(fx);L.appendChild(row);}}
  showPanel('pick');
}
function startStage(n){if(TUT)tutFinish();hideOver();hidePanels();stage=n;newGame();}
// 結果視窗
const ov=$('over');
function showOver(t,p,btns,stars,unl){$('ovT').textContent=t;$('ovP').innerHTML=p;$('ovS').textContent=stars||'';$('ovU').innerHTML=unl||'';
  const B=$('ovBtns');B.innerHTML='';for(const [l,fn,cls] of btns){const b=document.createElement('button');b.textContent=l;if(cls)b.className=cls;b.onclick=fn;B.appendChild(b);}
  ov.style.display='flex';}
function hideOver(){ov.style.display='none';}
