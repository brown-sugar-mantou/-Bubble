// 歡迎頁、關卡地圖、設定
// 地圖座標（每章 10 關，由下往上；雙數章左右翻面）。要和 docs/art/ui3d/render_map.html 一致：影子、踏點、台座都畫在底圖上
const CH_H=600,MAP_TOP=130,MAP_BOT=110,MAP_H=CH_H*10+MAP_TOP+MAP_BOT;
const NODE_XY=[[181,40],[98,90],[62,155],[120,212],[204,236],[280,286],[294,358],[222,404],[130,420],[181,506]];
const CH_NAME=['貝殼灣','章魚礁','河豚潟湖','魷魚暗流','龍蝦岩岸','鯊魚海溝','海龜沙洲','鱷魚沼澤','鯨鳴外海','龍宮'];
const nodeXY=n=>{const c=chapterOf(n)-1,[x,y]=NODE_XY[(n-1)%10];return [c%2?W-x:x,MAP_H-MAP_BOT-c*CH_H-y];};
// 目前該打的關：第一個還沒過的
function curStage(h){const SB=h?P.hstars:P.stars;let n=1;while(n<MAX_STAGE&&SB[n]>0)n++;return n;}
function mapScroll(n){const s=$('hScroll');s.scrollTop=nodeXY(n)[1]-s.clientHeight*.52;mapTitle();}
function mapTitle(){const s=$('hScroll'),y=s.scrollTop+s.clientHeight*.55,c=Math.max(1,Math.min(10,Math.ceil((MAP_H-MAP_BOT-y)/CH_H))),t='第 '+c+' 章　'+CH_NAME[c-1];if($('hTitle').textContent!==t)$('hTitle').textContent=t;}
// 旁邊的入口：圖示＋一行字；還沒開放就灰掉
function sideBtn(id,o){const b=$(id);b.style.display=o.hide?'none':'block';b.disabled=!!o.lock;b.innerHTML='<span class="slot"><img alt="" src="'+artUrl(o.img)+'"></span><b>'+o.txt+'</b>'+(o.sub?'<small>'+o.sub+'</small>':'');b.onclick=o.go||null;}
function renderHub(){const h0=HARD;$('tSpd').textContent='彈珠速度：'+SPD().name;renderNav();
  const ts=totalStars();$('hStars').textContent='⭐ '+ts;$('hCoins').textContent='🪙 '+P.coins;$('hPearls').textContent='🦪 '+(P.pearls||0);
  const nx=FEAT.find(f=>f.s>ts);$('hNext').style.display=nx?'block':'none';
  if(nx){const prev=[...FEAT].reverse().find(f=>f.s<=ts),base=prev?prev.s:0;$('hNext').innerHTML='<i style="width:'+Math.round((ts-base)/(nx.s-base)*100)+'%"></i><span>⭐ '+nx.s+' 解鎖 '+nx.txt+'</span>';}
  const beat=!!(P.bossKills||{})[100];if(!beat)hubHard=false;const h=hubHard;
  const dOpen=maxStage()>=30,dd=dailyOf(),dDone=P.daily.done===dd.key,sk=P.daily.last===dd.key||P.daily.last===dayKey(-1)?P.daily.streak:0;
  sideBtn('hDaily',{img:'icon_calendar',txt:'每日挑戰',lock:!dOpen,sub:!dOpen?'第 30 關':dDone?'✅ 連續 '+sk+' 天':sk?'連續 '+sk+' 天':'',go:()=>chooseBp(0,false,true)});
  sideBtn('hAbyss',{img:'part_vortex',txt:'無盡深淵',lock:!beat,sub:beat?'第 '+P.abyss.cp+' 層':'第 100 關',go:()=>chooseBp(P.abyss.cp)});
  sideBtn('hHard',{img:h?'icon_map':'icon_flame',txt:h?'一般模式':'困難模式',hide:!beat,sub:h?'🌟 '+Object.values(P.hstars).reduce((a,b)=>a+b,0):'',go:()=>{hubHard=!hubHard;renderHub();mapScroll(curStage(hubHard));}});
  const g=$('hStages'),SB=h?P.hstars:P.stars,cur=curStage(h),on1=h?'🌟':'★';
  if(g.dataset.skin!==skin){g.dataset.skin=skin;let H='';for(let i=0;i<11;i++)H+='<img class="bg" alt="" draggable="false" loading="lazy" src="assets/sliced/'+(skin==='retro'?'retro/':'map/')+'map_'+String(i).padStart(2,'0')+'.webp" style="top:'+i*CH_H+'px;height:'+Math.min(CH_H+1,MAP_H-i*CH_H)+'px">';g.innerHTML=H+'<img id="hHere" alt="" src="'+artUrl('fairy_point')+'">';g.style.height=MAP_H+'px';}
  g.querySelectorAll('button').forEach(b=>b.remove());HARD=h;
  for(let n=1;n<=MAX_STAGE;n++){const bs=isBoss(n),st=SB[n]||0,open=stageOpen(n,h),b=document.createElement('button'),[x,y]=nodeXY(n);b.className='node'+(bs?' boss':'')+(n===cur&&open?' cur':open?'':' lock');b.style.left=x+'px';b.style.top=y+'px';b.dataset.n=n;
    const tr=!bs&&open&&traitOf(n)!=='none'?'<em>'+TRAITS[traitOf(n)].icon+'</em>':'',stars='<small class="st">'+(st?on1.repeat(st)+'☆'.repeat(3-st):'')+'</small>';
    if(open){b.innerHTML='<b>'+(bs?bossDef(n).emo:n)+'</b>'+tr+stars;b.onclick=()=>chooseBp(n,h);b.setAttribute('aria-label','第 '+n+' 關');}
    else{b.disabled=true;const gate=bs&&!gateOK(n,h);b.innerHTML='<b>'+(bs?bossDef(n).emo:'🔒')+'</b><small>'+(gate?'🔒 '+on1+chStars(n,h)+'/'+GATE:bs?'🔒 BOSS':'')+'</small>';}
    g.appendChild(b);}
  HARD=h0;const [hx,hy]=nodeXY(cur),fl=hx>240;$('hHere').style.cssText='left:'+(fl?hx-92:hx+26)+'px;top:'+(hy-62)+'px;transform:scaleX('+(fl?1:-1)+')';
  ON_SAVED();}
// 底部選單：地圖和商店共用
function renderNav(){$('nWork').src=artUrl('part_bumper');$('nPetImg').src=petArt(petNow()||'cat');const at={shop:'hShop',pets:'nPets',badges:'nBadges'}[curPanel]||'nMap';for(const b of document.querySelectorAll('#nav button'))b.classList.toggle('on',b.id===at);
  const w=$('hWork');w.disabled=!has('workshop');w.querySelector('small').textContent=has('workshop')?'':'⭐ 2';}
function soon(t){showOver(t,'下一階段開放。',[['知道了',hideOver]]);}
$('hScroll').addEventListener('scroll',mapTitle,{passive:true});
// 電腦：滑鼠按住拖曳也能捲（手機本來就可以）；拖過就不算點到關卡
function dragScroll(el){let d=null,moved=false;
  el.addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0)d={y:e.clientY,s:el.scrollTop};});
  addEventListener('pointermove',e=>{if(!d)return;if(!(e.buttons&1)){d=null;return;}const v=e.clientY-d.y;if(Math.abs(v)>6)moved=true;if(moved)el.scrollTop=d.s-v/sc;});
  addEventListener('pointerup',()=>{d=null;});el.addEventListener('dragstart',e=>e.preventDefault());
  el.addEventListener('click',e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false;}},true);}
for(const id of ['hScroll','sList','pBox'])dragScroll($(id));
