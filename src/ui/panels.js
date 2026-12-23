// 商店、選藍圖、彈出視窗
function fixBp(k,n){const conds=stageConds(n),nb=autoFix(P.bps[k],conds),ok=conds.every(c=>checkCond(nb,c).ok);
  if(!ok){showOver('沒辦法自動修正','請到工坊手動調整。',[['知道了',hideOver]]);return;}
  nb.last=0;P.bps[k]=nb;persist();chooseBp(DAILY?0:n,HARD,!!DAILY);}
function condsHtml(bp,conds){return conds.map(c=>{const r=checkCond(bp,c);return '<span class="'+(r.ok?'good':'bad')+'">'+(r.ok?'✅':'❌')+' '+r.txt+'</span>';}).join('<br>');}
// ===== 介面面板 =====
let curPanel=null;
const PANELS=['home','hub','shop','pets','badges','pick','set','ed'];
// 選機台和設定是疊在地圖上的小視窗，地圖留在後面
function showPanel(id){if(skin!==P.skin)setSkin(P.skin);if(id==='set')sndBtns($('setSnd'));const pop=id==='pick'||id==='set',fresh=$('hub').style.display!=='block';curPanel=id;document.body.classList.toggle('atHome',id==='home');for(const p of PANELS)$(p).style.display=p===id||(p==='hub'&&pop)?'block':'none';
  $('nav').style.display=id==='hub'||id==='shop'||id==='pets'||id==='badges'||pop?'flex':'none';
  if(id!=='ed'){mode='menu';E=null;idleBoard();applyLayout(P.bps[0]);}
  if(id==='hub'){HARD=false;DAILY=null;}
  if(id==='hub'||pop){renderHub();if(id==='hub'||fresh)mapScroll(id==='pick'&&!DAILY&&pickN<=MAX_STAGE?pickN:curStage(hubHard));}
  if(id==='badges'){renderBadges();renderNav();}
  if(id==='pets'){renderPets();renderNav();}
  if(id==='shop'){shopTab='part';renderShop();renderNav();$('sBody').scrollTop=0;}}
function hidePanels(){curPanel=null;document.body.classList.remove('atHome');for(const p of PANELS)$(p).style.display='none';$('nav').style.display='none';}
function renderPearlShop(L){
  const h=document.createElement('div');h.className='sec2';h.textContent='珍珠商店　🦪 '+P.pearls;L.appendChild(h);
  if(!(P.bossKills||{})[100]){const m=document.createElement('p');m.className='muted';m.textContent='打倒第 100 關的海龍王後開放';L.appendChild(m);return;}
  for(const it of PEARL_SHOP){const row=document.createElement('div');row.className='row';
    row.innerHTML='<span class="slot"><img class="pic" alt="" src="'+artUrl({dragon:'hole_dragon',vortex:'part_vortex',goldRing:'hole_goldframe'}[it.id]||'icon_pearl')+'"></span><div class="info"><b>'+it.name+'</b><span class="muted">'+it.desc+'</span></div>';
    const b=document.createElement('button');if(it.own()){b.textContent='已擁有';b.disabled=true;}else{b.textContent='🦪 '+it.price;b.disabled=P.pearls<it.price;b.onclick=()=>{P.pearls-=it.price;it.buy();persist();renderShop();};}
    row.appendChild(b);L.appendChild(row);}
}
let shopTab='part';
for(const [id,k] of [['tabPart','part'],['tabSkin','skin']])$(id).onclick=()=>{shopTab=k;renderShop();$('sList').scrollTop=0;};
// 風格：每張卡片直接畫出自己的機台換上後的樣子，看過再買
function renderSkins(L){const box=document.createElement('div');box.className='skins';L.appendChild(box);
  for(const s in SKINS){const d=SKINS[s],own=!!P.skins[s],on=P.skin===s,card=document.createElement('div');card.className='skin'+(on?' on':'');card.dataset.skin=s;
    card.appendChild(skinThumb(s,P.bps[0]));card.insertAdjacentHTML('beforeend','<b>'+d.name+'</b>');
    // 第一次看到這個風格時圖還在下載，好了再補畫
    skinReady(s).then(()=>{const c=card.querySelector('canvas');if(card.isConnected&&c)c.replaceWith(skinThumb(s,P.bps[0]));});
    const b=document.createElement('button');b.textContent=on?'使用中':own?'使用':'買 🪙 '+d.price.toLocaleString();b.disabled=on||(!own&&P.coins<d.price);
    b.onclick=()=>{if(!own){P.coins-=d.price;P.skins[s]=1;}P.skin=s;setSkin(s);persist();renderShop();renderNav();};card.appendChild(b);box.appendChild(card);}
  const m=document.createElement('p');m.className='muted';m.textContent='只換外觀，玩法和分數不變';L.appendChild(m);}
function renderShop(){
  $('tabPart').className=shopTab==='part'?'':'sec';$('tabSkin').className=shopTab==='skin'?'':'sec';
  $('sCoins').textContent='🪙 '+P.coins;$('sCap').textContent='每台：洞 '+holeCap()+'・零件 '+partCap();
  const L=$('sList');L.innerHTML='';
  if(shopTab==='skin'){renderSkins(L);return;}
  for(const t of HT_ORDER){const d=HT[t],fid=SHOP_FEAT[t],open=has(fid),lv=P.lv[t]||1,s=holeStats(t),own=P.owned[t]||0;
    const row=document.createElement('div');row.className='row';const f=FEAT.find(x=>x.id===fid);
    row.innerHTML='<span class="slot">'+artImg(t,'pic')+'</span><div class="info"><b>'+d.name+(d.maxLv>1&&own?' Lv'+lv:'')+'</b><span class="muted">'+(open||own?d.desc(s)+(own?'・有 '+own+' 個':''):'⭐ '+f.s+' 解鎖')+'</span></div>';
    if(open){const buy=document.createElement('button');buy.textContent='買 🪙 '+d.price;buy.disabled=P.coins<d.price;
      buy.onclick=()=>{P.coins-=d.price;P.owned[t]=own+1;persist();renderShop();};row.appendChild(buy);}
    if(own&&d.maxLv>1&&has('upgrade')){const up=document.createElement('button');up.className='sec';
      if(lv>=lvCap(d)){up.textContent=d.grow?'打倒 Boss 解鎖':'已滿級';up.disabled=true;}
      else{const c=upCost('hole',t,lv);up.textContent='升級 🪙 '+c;up.disabled=P.coins<c;
        up.onclick=()=>{P.coins-=c;P.lv[t]=lv+1;persist();renderShop();};}
      row.appendChild(up);}
    L.appendChild(row);}
  for(const t of PT_ORDER){const d=PT[t],f=FEAT.find(x=>x.id===SHOP_FEAT[t]),open=has(f.id),own=P.owned[t]||0;
    const row=document.createElement('div');row.className='row';
    const lv=P.lv[t]||1;
    row.innerHTML='<span class="slot">'+artImg(t,'pic')+'</span><div class="info"><b>'+d.name+(own?' Lv'+lv:'')+'</b><span class="muted">'+(open||own?d.desc(partStats(t))+(own?'・有 '+own+' 個':''):'⭐ '+f.s+' 解鎖')+'</span></div>';
    if(open){const buy=document.createElement('button');buy.textContent='買 🪙 '+d.price;buy.disabled=P.coins<d.price;
      buy.onclick=()=>{P.coins-=d.price;P.owned[t]=own+1;persist();renderShop();};row.appendChild(buy);}
    if(own&&has('pupgrade')){const up=document.createElement('button');up.className='sec';
      if(lv>=lvCap(d)){up.textContent=d.grow?'打倒 Boss 解鎖':'已滿級';up.disabled=true;}
      else{const c=upCost('part',t,lv);up.textContent='升級 🪙 '+c;up.disabled=P.coins<c;
        up.onclick=()=>{P.coins-=c;P.lv[t]=lv+1;persist();renderShop();};}
      row.appendChild(up);}
    L.appendChild(row);}
  renderPearlShop(L);
}
let pickN=1;
function chooseBp(n,h,d){
  HARD=!!h&&n<=100;DAILY=d?dailyOf():null;if(DAILY)n=DAILY.ref;pickN=n;hideOver();
  const tr=traitOf(n),T=TRAITS[tr],BD=isBoss(n)?bossDef(n):null,GL=goalOf(n),fixed=GL==='bingo',conds=stageConds(n),L=$('pList');L.innerHTML='';
  $('pTitle').textContent=DAILY?'每日挑戰：'+DAILY.label:HARD?'困難・第 '+n+' 關':n>100?'無盡深淵・第 '+n+' 層':'第 '+n+' 關';
  const add=(c,html)=>{const e=document.createElement('div');e.className=c;e.innerHTML=html;L.appendChild(e);return e;};
  // 三顆星的分數線；Boss 只有第一顆是「打倒」
  if(!DAILY){const tg=targetOf(n),st=n>100?0:(HARD?P.hstars:P.stars)[n]||0,on=HARD?'icon_star_gold':'icon_star_on',lab=BD?['打倒',BD.bref*1.05,BD.bref*1.4]:GL?goalLines(n):[tg,tg*STAR2,tg*STAR3];
    add('goal',lab.map((v,i)=>'<div><img alt="" src="'+artUrl(i<st?on:'icon_star_off')+'"><span>'+(typeof v==='string'?v:(i&&!BD?Math.round(v):Math.round(v/50)*50).toLocaleString())+'</span></div>').join(''));}
  if(DAILY){const R=DAILY_RULES[DAILY.rule],best=P.daily.best[DAILY.key];add('trait','<i class="tic">'+R.icon+'</i><div><b>'+R.name+'</b>'+R.desc+(best?'<br>今日最高 '+best.toLocaleString():'')+'</div>');}
  if(BD)add('trait','<i class="tic">'+BD.emo+'</i><div><b>'+BD.name+'　HP '+BD.hp+'</b>'+BD.moves.map(m=>MOVES[m].replace(/（.*）/,'')).join('、')+'<br>每 '+Math.round(BD.diveEvery)+' 秒衝下來：'+BD.harass.map(h=>HARASS[h].replace(/（.*）/,'')).join('、')+'</div>');
  else if(GL)add('trait','<i class="tic">'+GOALS[GL].icon+'</i><div><b>'+GOALS[GL].name+'</b>'+goalHow(n)+'</div>');
  else if(tr!=='none')add('trait','<i class="tic">'+T.icon+'</i><div><b>'+T.name+'</b>'+T.desc+'</div>');
  while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[P.bps.length-1]));
  const pass=k=>conds.every(c=>checkCond(P.bps[k],c).ok);
  if(curBp>=bpSlots())curBp=0;let sel=curBp;if(!pass(sel))for(let k=0;k<bpSlots();k++)if(pass(k)){sel=k;break;}
  const pr=petRow();if(pr)L.appendChild(pr);
  add('ttl',fixed?'這關的機台':'選機台');const row=add('bps',''),info=add('cond',''),act=add('act','');
  const pick=k=>{sel=k;[...row.children].forEach((b,i)=>{b.classList.toggle('on',i===k);b.setAttribute('aria-pressed',i===k);});info.innerHTML=condsHtml(P.bps[k],conds);act.innerHTML='';
    const mk=(t,c,fn)=>{const b=document.createElement('button');b.textContent=t;b.className=c;b.onclick=fn;act.appendChild(b);return b;};
    if(pass(k)){mk('開始','big',()=>{curBp=k;startStage(n);}).id='pGo';return;}
    mk('自動修正','',()=>{curBp=k;fixBp(k,n);});const w=mk(has('workshop')?'去工坊改':'工坊還沒解鎖','sec',()=>{openWorkshop(k,n);E.back={n,h:HARD,d:!!DAILY};renderEd();});w.disabled=!has('workshop');};
  if(fixed){row.classList.add('one');const b=document.createElement('button');b.className='card on';b.appendChild(bpThumb(bingoBp()));b.insertAdjacentHTML('beforeend','<b>賓果台</b><small></small>');row.appendChild(b);act.innerHTML='';const g=document.createElement('button');g.textContent='開始';g.className='big';g.id='pGo';g.onclick=()=>startStage(n);act.appendChild(g);showPanel('pick');$('pBox').scrollTop=0;return;}
  for(let k=0;k<bpSlots();k++){const bp=P.bps[k],b=document.createElement('button');b.className='card';b.appendChild(bpThumb(bp));b.insertAdjacentHTML('beforeend','<b>藍圖 '+(k+1)+'</b><small>'+(bp.last?bp.last.toLocaleString()+' 分':'')+(pass(k)?'':' ❌')+'</small>');b.onclick=()=>pick(k);row.appendChild(b);}
  pick(sel);showPanel('pick');$('pBox').scrollTop=0;
}
// 下一關、再試一次：現在的機台符合條件就直接開打，不符合才跳準備頁
function goStage(n,h,d){HARD=!!h&&n<=100;DAILY=d?dailyOf():null;const k=DAILY?DAILY.ref:n;if(curBp<bpSlots()&&P.bps[curBp]&&stageConds(k).every(c=>checkCond(P.bps[curBp],c).ok))startStage(k);else chooseBp(n,h,d);}
function startStage(n){if(TUT)tutFinish();hideOver();hidePanels();stage=n;newGame();}
// 結果視窗
const ov=$('over');
function showOver(t,p,btns,stars,unl){$('ovT').textContent=t;$('ovP').innerHTML=p;$('ovS').textContent=stars||'';$('ovU').innerHTML=unl||'';
  const B=$('ovBtns');B.innerHTML='';for(const [l,fn,cls] of btns){const b=document.createElement('button');b.textContent=l;if(cls)b.className=cls;b.onclick=fn;B.appendChild(b);}
  ov.style.display='flex';}
function hideOver(){ov.style.display='none';}
