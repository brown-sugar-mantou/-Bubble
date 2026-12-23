// 泡泡區：開局、射擊、消除、下降、結束判定
// ===== 遊戲狀態 =====
let S,pendingSpawn=0,stage=1,mode='menu',curBp=0;
const MIX=0.55;
function newGame(){
  const d=stageDef(stage),tr=traitOf(stage),bs=isBoss(stage),gl=goalOf(stage);applyLayout(gl==='bingo'?bingoBp():P.bps[curBp],tr);GUST=0;
  S={grid:new Map(),shift:0,score:0,pegPts:0,time:0,dbl:0,shots:d.shots+(bs?5:0),target:bs||gl?Infinity:d.target,missMax:d.miss,press:0,missStreak:0,carry:0,
     cur:null,queue:[],bombNext:false,shot:null,marbles:[],pops:[],fx:[],proj:[],spawnQ:[],fired:0,state:'play',made:0,landed:0,lost:0,top:bs?TOP+78:TOP,boss:null};
  if(bs){const b=bossDef(stage);S.boss=Object.assign(b,{max:b.hp,x:180,y:TOP+38,dir:1,t:b.every,guardT:0,gustT:0,flash:0,last:'',phase:'top',diveT:b.diveEvery*0.7,act:null,tx:0,ty:0,downT:0,roamT:0,hole:null});}
  S.lines=starLines(stage);S.shape=shapeOf(stage);if(S.shape)fillShape(S.shape);else for(let r=0;r<(bs?4:d.rows);r++)fillRow(r,COLORS);
  S.badges=SIM?SIM.badges:badgesOn();S.bonusCoins=0;S.sparked=false;
  S.pet=SIM?SIM.pet:petNow();S.charge=0;S.petUses=0;S.goldLeft=0;
  S.combo=0;S.dye=[];placeSpecials();if(gl){S.goal=newGoal(gl);S.banner={t:0,txt:GOALS[gl].name,sub:GOALS[gl].desc};}
  S.cur=pick();S.queue=[pick(),pick(),pick()];mode='play';S.trait=tr;
  if(tr!=='none')S.banner={t:0,txt:TRAITS[tr].icon+' '+TRAITS[tr].name,sub:TRAITS[tr].desc};
  if(DAILY){const R=DAILY_RULES[DAILY.rule];S.target=Math.round(targetOf0(DAILY.ref)/50)*50;S.lines=STAR_MUL.map(k=>S.target*k);if(DAILY.rule==='double')S.shots=15;if(DAILY.rule==='goldRush')S.shots=16;
    S.banner={t:0,txt:R.name,sub:R.desc};}
  if(hasBadge('ammo'))S.shots+=2;
  {const g=GIM_CH[chapterOf(stage)];if(g&&stage%10===1&&!HARD&&!DAILY&&!bs)S.banner={t:0,txt:GIM_INFO[g][0],sub:GIM_INFO[g][1]};}
  if(stage===11&&!HARD&&!DAILY)S.banner={t:0,txt:'🪨 新機關：石頭泡泡',sub:'打不破！消掉它上面的泡泡，讓它掉下去'};
  if(bs)S.banner={t:0,txt:S.boss.name,sub:'射穿泡泡打它；彈珠落洞會發射砲彈！'};
  {const g=DAILY?null:HARD?(stage===1&&!(P.hstars||{})[1]?GUIDE_INFO.hard:null):P.stars[stage]?null:GUIDE_INFO[stage]; // 還沒過關才提示；接在關卡特性後面
    if(g){const b={t:0,txt:g[0],sub:g[1]};if(S.banner)S.banner.next=b;else S.banner=b;}}
}
function idleBoard(){S={grid:new Map(),shift:0,score:0,pegPts:0,time:0,shots:0,target:1,missMax:5,press:0,missStreak:0,carry:0,cur:'red',queue:[],bombNext:false,shot:null,marbles:[],pops:[],fx:[],proj:[],spawnQ:[],top:TOP,state:'idle'};GUST=0;}
function gimmicksOf(n){if(S&&S.boss)return [];let list;
  if(DAILY){const h=hashN(DAILY.key*13);list=[GIM_ALL[h%7],GIM_ALL[(h>>>4)%7]];}
  else{const c=chapterOf(n);if(c>=10){const h=hashN(n*17);list=[GIM_ALL[h%7],GIM_ALL[(h>>>5)%7]];}else list=GIM_CH[c]?[GIM_CH[c]]:[];}
  list=[...new Set(list)];return goalOf(n)?list.filter(g=>g!=='crab'):list;}
function placeSpecials(){const G=gimmicksOf(stage);S.crabNeed=0;S.rescued=0;S.growT=0;
  const cells=[...S.grid.keys()].filter(k=>+k.split(',')[0]>=2&&COLORS.includes(S.grid.get(k)));
  const take=n=>{const out=[];while(out.length<n&&cells.length)out.push(cells.splice(Math.random()*cells.length|0,1)[0]);return out;};
  if(G.includes('crab')){const low=cells.filter(k=>+k.split(',')[0]>=(S.shape?2:3));for(let i=0;i<5&&low.length;i++){const k=low.splice(Math.random()*low.length|0,1)[0];cells.splice(cells.indexOf(k),1);S.grid.set(k,'crab');}S.crabNeed=5;}
  if(G.includes('cd'))take(3).forEach(k=>S.grid.set(k,S.grid.get(k)+'|cd6'));
  if(G.includes('grow'))take(3).forEach(k=>S.grid.set(k,S.grid.get(k)+'|grow'));}
function fillRow(r,pool){let col=pool[Math.random()*pool.length|0];const live=r>0&&S.state!=='idle',sr=live?stoneRate(stage):0;
  const G=live?gimmicksOf(stage).filter(m=>GIM_RATE[m]):[],k=G.length>1?0.7:1;
  for(let c=0;c<cols(r);c++){if(Math.random()<MIX)col=pool[Math.random()*pool.length|0];let v=Math.random()<sr?'stone':col;
    if(v!=='stone')for(const m of G)if(Math.random()<GIM_RATE[m]*k){v=col+'|'+m;break;}
    S.grid.set(key(r,c),v);}}
// 照形狀擺：顏色組隨機對應、左右隨機翻面，再混進一些雜色和本關的石頭、機關
function fillShape(id){const m=[...COLORS].sort(()=>Math.random()-.5),sr=stoneRate(stage),G=gimmicksOf(stage).filter(g=>GIM_RATE[g]),k=G.length>1?0.7:1,z=shapeNoise(id,stage);
  for(const [r,c,g] of shapeCells(id,Math.random()<.5)){let v=Math.random()<z?COLORS[Math.random()*3|0]:m['abc'.indexOf(g)];
    if(r>0){if(Math.random()<sr)v='stone';else for(const q of G)if(Math.random()<GIM_RATE[q]*k){v+='|'+q;break;}}
    S.grid.set(key(r,c),v);}}
function present(){const s=new Set();for(const v of S.grid.values())if(COLORS.includes(colorOf(v)))s.add(colorOf(v));return [...s];}
function pick(){const pool=present();if(Math.random()<0.05)return 'rainbow';const p=pool.length?pool:COLORS;return p[Math.random()*p.length|0];}
function exposedColors(){const s=new Set();for(const [k,v] of S.grid){if(!matchable(v))continue;const [r,c]=k.split(',').map(Number);
  if(nbrs(r,c).some(([a,b])=>a>=r&&!S.grid.has(key(a,b)))||r===maxRow())s.add(colorOf(v));}return [...s];}
function maxRow(){let m=-1;for(const k of S.grid.keys())m=Math.max(m,+k.split(',')[0]);return m;}
function sanitize(){const pr=present();if(!pr.length)return;
  const fix=c=>(c==='rainbow'||pr.includes(c))?c:pr[Math.random()*pr.length|0];
  S.cur=fix(S.cur);S.queue=S.queue.map(fix);
  if(S.missStreak>=3){const ex=exposedColors();if(ex.length&&S.cur!=='rainbow'&&!ex.includes(S.cur)){S.cur=ex[Math.random()*ex.length|0];S.fx.push({x:CANNON.x,y:CANNON.y-70,t:0,txt:'保底！',col:'#d6f5ff'});}}}
function swap(){if(S.state!=='play'||S.bombNext||!S.queue.length)return;S.nextAim=null;const t=S.cur;S.cur=S.queue[0];S.queue[0]=t;emit('swap');}
const key=(r,c)=>r+','+c;
const odd=r=>((r+S.shift)&1)===1;
const cols=r=>odd(r)?10:11;
function cellXY(r,c){return {x:R+c*D+(odd(r)?R:0)+2,y:S.top+R+r*ROWH};}
function nbrs(r,c){const o=odd(r);const d=o?[[0,-1],[0,1],[-1,0],[-1,1],[1,0],[1,1]]:[[0,-1],[0,1],[-1,-1],[-1,0],[1,-1],[1,0]];
  return d.map(([dr,dc])=>[r+dr,c+dc]).filter(([a,b])=>a>=0&&b>=0&&b<cols(a));}
// ===== 射擊 =====
let aim=null,downAt=null;
let FIRE_GATE=null,AFTER_FIRE=null; // 新手關用：能不能射、射完要做什麼
const clampA=a=>Math.max(-Math.PI+0.18,Math.min(-0.18,a));
function fire(){
  if(S.state!=='play'||S.shot||S.shots<=0||!aim)return;
  if(!SIM&&FIRE_GATE&&!FIRE_GATE())return;
  const a=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x)),sp=880;
  S.shot={x:CANNON.x,y:CANNON.y-30,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,color:S.bombNext?'bomb':S.cur};
  if(S.bombNext)S.bombNext=false;else{S.cur=S.queue.shift();S.queue.push(pick());}
  S.shots--;S.fired++;emit('shoot');
  if(!SIM&&AFTER_FIRE)AFTER_FIRE();
}
// 瞄準：手指離開過砲台又拖回來（或拖到砲台下面）＝取消；點砲台或旁邊那顆＝交換
let aimOut=false;
const inCannon=q=>Math.hypot(q.x-CANNON.x,q.y-CANNON.y)<40||q.y>CANNON.y+16,inSwap=q=>Math.hypot(q.x-CANNON.x,q.y-CANNON.y)<40||Math.hypot(q.x-CANNON.x-50,q.y-CANNON.y-20)<17;
const aimCancel=()=>!!(aim&&downAt&&aimOut&&inCannon(aim));
// 上一發還在飛時先記住這一發，落定後馬上射（換了顏色就作廢，免得射出不想要的）
function shootOrQueue(){if(S.shot&&S.state==='play'&&S.shots>0&&!FIRE_GATE&&aim)S.nextAim={x:aim.x,y:aim.y,c:S.bombNext?'bomb':S.cur};else fire();}
function flushAim(){const q=S.nextAim;if(!q||S.shot||S.paused)return;S.nextAim=null;if(S.state!=='play'||q.c!==(S.bombNext?'bomb':S.cur))return;const keep=aim;aim=q;fire();aim=keep;}
// 引導線：照真正的飛行方式走一遍。bounce＝要不要算反彈。回傳路徑點，停在碰到的泡泡前（不顯示落點，會太簡單）
function traceAim(bounce){const a=clampA(Math.atan2(aim.y-CANNON.y,aim.x-CANNON.x)),st=880/240,cells=[...S.grid.keys()].map(xyk),pts=[],s={x:CANNON.x,y:CANNON.y-30,vx:Math.cos(a)*st,vy:Math.sin(a)*st};
  for(let i=1;i<900;i++){s.x+=s.vx;s.y+=s.vy;const l=s.x<R+2,r=s.x>W-R-2;if(l||r){if(!bounce)return pts;s.x=l?R+2:W-R-2;s.vx=-s.vx;}
    if(s.y<=S.top+R||cells.some(p=>(p.x-s.x)**2+(p.y-s.y)**2<(D*0.86)**2))return pts;
    if(i%5===0)pts.push([s.x,s.y]);}
  return pts;}
function stepShot(dt){
  const s=S.shot;if(!s)return;
  for(let i=0;i<4;i++){
    s.x+=s.vx*dt/4;s.y+=s.vy*dt/4;
    if(s.x<R+2){s.x=R+2;s.vx=-s.vx;s.wall=1;} if(s.x>W-R-2){s.x=W-R-2;s.vx=-s.vx;s.wall=1;}
    if(s.y<=S.top+R){if(S.boss&&S.boss.phase==='top'&&Math.abs(s.x-S.boss.x)<46)return bossHit(s);return land(s);}
    for(const [k,] of S.grid){const p=xyk(k);if((p.x-s.x)**2+(p.y-s.y)**2<(D*0.86)**2)return land(s);}
  }
}
function land(s){
  S.shot=null;
  let best=null,bd=1e9;const r0=Math.round((s.y-S.top-R)/ROWH);
  for(let r=Math.max(0,r0-1);r<=r0+1;r++)for(let c=0;c<cols(r);c++){
    if(S.grid.has(key(r,c)))continue;
    if(r>0&&!nbrs(r,c).some(([a,b])=>S.grid.has(key(a,b))))continue;
    const p=cellXY(r,c),d=(p.x-s.x)**2+(p.y-s.y)**2;if(d<bd){bd=d;best=[r,c];}
  }
  if(!best)return;
  // 沒有壓線：落點超過泡泡區底部時「溢出」——最底排連同這顆泡泡掉進彈珠台，每 5 顆變 1 顆彈珠（比配對的 3:1 差，不會被拿來刷）
  if(cellXY(best[0],best[1]).y+R>DEAD&&s.color!=='bomb'){const q=cellXY(best[0],best[1]);
    S.pops.push({x:q.x,y:q.y,vy:0,t:0,c:s.color==='rainbow'?'rainbow':s.color,fall:true});
    const mr=maxRow(),bottom=[...S.grid.keys()].filter(k=>+k.split(',')[0]===mr);
    const crabs=bottom.filter(k=>S.grid.get(k)==='crab').length;bottom.forEach(k=>popAt(k,true));
    const fl=floating();const crabs2=fl.filter(k=>S.grid.get(k)==='crab').length;fl.forEach(k=>popAt(k,true));
    if(crabs+crabs2){S.rescued=(S.rescued||0)+crabs+crabs2;}
    S.over=(S.over||0)+bottom.length+fl.length+1;const m=Math.floor(S.over/5);S.over%=5;const dy=takeDye();
    for(let i=0;i<m;i++)S.spawnQ.push({c:dy(i),t:0.2+i*SPD().gap,x:40+Math.random()*280,y:DEAD-10});
    S.fx.push({x:180,y:DEAD-20,t:0,txt:'溢出！'+(m?'（彈珠 ×'+m+'）':''),col:'#d6f5ff'});
    emit('stick',q.x,q.y);S.combo=0;S.missStreak++;check();sanitize();return;}
  const [r,c]=best;let removed=[],thawed=0;
  // 冰凍泡泡：在配對群裡只會先融冰
  const resolve=set=>{for(const k of set){const v=S.grid.get(k);if(modOf(v)==='ice'){S.grid.set(k,colorOf(v));thawed++;emit('ice',xyk(k).x,xyk(k).y);S.fx.push({x:xyk(k).x,y:xyk(k).y,t:0,txt:'融冰',col:'#d6f0ff'});}else{popAt(k);removed.push(k);}}};
  if(s.color==='bomb'){emit('bomb',s.x,s.y);
    const set=new Set([key(r,c)]);for(const [a,b] of nbrs(r,c)){set.add(key(a,b));for(const [e,f] of nbrs(a,b))set.add(key(e,f));}
    for(const k of set)if(S.grid.has(k))removed.push(k);
    removed.forEach(k=>popAt(k));
  }else if(s.color==='rainbow'){
    let bestSet=[],bestCol=null;
    for(const col of new Set(nbrs(r,c).map(([a,b])=>S.grid.get(key(a,b))).filter(matchable).map(colorOf))){
      S.grid.set(key(r,c),col);const f=flood(r,c,col);if(f.length>bestSet.length){bestSet=f;bestCol=col;}}
    S.grid.set(key(r,c),bestCol||pick());
    if(bestSet.length>=3)resolve(bestSet);
  }else{
    S.grid.set(key(r,c),s.color);
    const same=flood(r,c,s.color);
    if(same.length>=3)resolve(same);
  }
  // 消掉的泡泡旁邊：鎖鏈解開、霧現形
  for(const k of removed){const [a,b]=k.split(',').map(Number);for(const [e,f] of nbrs(a,b)){const kk=key(e,f),v=S.grid.get(kk);if(!v)continue;const m=modOf(v);
    if(m==='chain'||m==='fog'){S.grid.set(kk,colorOf(v));S.fx.push({x:xyk(kk).x,y:xyk(kk).y,t:0,txt:m==='chain'?'解鎖':'現形',col:'#fff7d6'});}}}
  const hit=removed.length>0||thawed>0;
  if(hit){S.combo=(S.combo||0)+1;}else S.combo=0;
  if(removed.length)popOut(removed,{gold:!!s.wall&&hasBadge('wall')});
  if(!hit)emit('stick',s.x,s.y);
  if(hit)S.missStreak=0;
  else S.missStreak++; // 失誤格已移除：射空只會中斷連擊
  tickGimmicks();
  refill();check();sanitize();
}
// 泡泡快沒了就補兩排
function refill(){if(S.grid.size<=12&&(maxRow()<0||cellXY(maxRow(),0).y+ROWH*2+R<DEAD)){addRow();addRow();}}
// 泡泡消掉之後：沒支撐的一起掉、算分、換彈珠。ult＝寵物大招（不充能、不重複給連擊獎勵），crabs＝被大招直接救到的螃蟹
function popOut(removed,{ult=false,crabs=0,gold=false}={}){
  const mult=1+0.1*Math.min(10,Math.max(0,S.combo-1));
  const fall=floating();crabs+=fall.filter(k=>S.grid.get(k)==='crab').length;fall.forEach(k=>popAt(k,true));
  if(crabs){emit('crab');S.rescued=(S.rescued||0)+crabs;S.score+=500*crabs;S.fx.push({x:180,y:260,t:0,txt:'🦀 救出 '+S.rescued+'／'+S.crabNeed+'！+'+500*crabs,col:'#ffe27a'});}
  const all=removed.concat(fall);
  S.score+=Math.round((removed.length*10+fall.length*20)*mult);
  if(S.boss&&S.boss.phase==='top'){const under=removed.filter(k=>+k.split(',')[0]===0&&Math.abs(xyk(k).x-S.boss.x)<60).length;if(under)bossDamage(under,S.boss.x,S.top+14,'震波');}
  const cx=all.reduce((a,k)=>a+xyk(k).x,0)/all.length,cy=all.reduce((a,k)=>a+xyk(k).y,0)/all.length;
  emit('pop',cx,cy,ult?1:S.combo,all.length);
  S.carry+=all.length;let m=Math.floor(S.carry/3)*(DAILY&&DAILY.rule==='double'?2:1);S.carry%=3;
  if(!ult&&S.combo>=5&&S.combo%5===0){m++;S.fx.push({x:cx,y:cy-30,t:0,txt:'🔥 連擊 '+S.combo+'！+1 彈珠',col:'#ffb347'});}
  if(fall.length>=6&&hasBadge('slide')){m++;S.fx.push({x:cx,y:cy+22,t:0,txt:'雪崩 +1 彈珠',col:'#d6f5ff'});}
  if(!ult&&S.combo>=3&&hasBadge('gold')){S.bonusCoins+=5;S.fx.push({x:cx,y:cy+44,t:0,txt:'+5 金幣',col:'#ffd36b'});}
  if(!ult&&S.combo===5&&!S.sparked&&hasBadge('spark')){S.sparked=true;S.bombNext=true;S.fx.push({x:180,y:DEAD+40,t:0,txt:'煙火！下一發炸彈',col:'#ffb347'});}
  const dy=takeDye();for(let i=0;i<m;i++)S.spawnQ.push({gold,c:dy(i),t:i*SPD().gap,x:cx+(Math.random()-.5)*30,y:cy});
  if(m)S.fx.push({x:cx,y:cy-10,t:0,txt:(gold?'金彈珠 ×':'彈珠 ×')+m,col:'#fff7d6'});
  if(!ult)petCharge(all.length);
}
// 每射一發：變色、倒數、增生
function tickGimmicks(){let boom=false;S.growT=(S.growT||0)+1;const grows=[];
  for(const [k,v] of [...S.grid]){const m=modOf(v),col=colorOf(v);
    if(m==='cham'){const pr=present(),i=pr.indexOf(col);if(pr.length>1)S.grid.set(k,pr[(i+1)%pr.length]+'|cham');}
    else if(m.startsWith('cd')){const n=+m.slice(2)-1;if(n<=0){boom=true;S.grid.set(k,col+'|cd6');}else S.grid.set(k,col+'|cd'+n);}
    else if(m==='grow'&&S.growT%4===0)grows.push(k);}
  for(const k of grows){const [a,b]=k.split(',').map(Number);const em=nbrs(a,b).filter(([e,f])=>!S.grid.has(key(e,f))&&e>a&&cellXY(e,f).y+R<=DEAD);
    if(em.length){const [e,f]=em[Math.random()*em.length|0];S.grid.set(key(e,f),colorOf(S.grid.get(k)));S.fx.push({x:xyk(key(e,f)).x,y:xyk(key(e,f)).y,t:0,txt:'長出泡泡',col:'#c8f0b0'});}}
  if(boom&&addRow())S.fx.push({x:180,y:TOP+30,t:0,txt:'⏳ 倒數爆發！下降一排',col:'#ffd0c0'});
}
function xyk(k){const [r,c]=k.split(',').map(Number);return cellXY(r,c);}
// 糖葫蘆關：記下消掉的顏色，每 3 顆泡泡染一顆彈珠（第一顆一定是配對的顏色）
function takeDye(){const L=S.dye||[];S.dye=[];return i=>L[Math.min(L.length-1,i*3)];}
function popAt(k,fall){const p=xyk(k),v=S.grid.get(k);if(v==='key'){S.grid.delete(k);S.spawnQ.push({key:1,t:0,x:p.x,y:p.y});emit('keyOut',p.x,p.y);return;}
  if(S.goal&&S.goal.id==='candy'&&COLORS.includes(colorOf(v)))S.dye.push(colorOf(v));if(!fall)emit('bub',p.x,p.y,S.grid.get(k));S.pops.push({x:p.x,y:p.y,vy:fall?0:-40,t:0,c:S.grid.get(k),fall});S.grid.delete(k);}
function flood(r,c,col){const seen=new Set([key(r,c)]),st=[[r,c]];while(st.length){const [a,b]=st.pop();for(const [e,f] of nbrs(a,b)){const k=key(e,f);if(!seen.has(k)&&matchable(S.grid.get(k))&&colorOf(S.grid.get(k))===col){seen.add(k);st.push([e,f]);}}}return [...seen];}
function floating(){
  const seen=new Set(),st=[];for(let c=0;c<cols(0);c++)if(S.grid.has(key(0,c))){seen.add(key(0,c));st.push([0,c]);}
  while(st.length){const [a,b]=st.pop();for(const [e,f] of nbrs(a,b)){const k=key(e,f);if(!seen.has(k)&&S.grid.has(k)){seen.add(k);st.push([e,f]);}}}
  return [...S.grid.keys()].filter(k=>!seen.has(k));
}
// 泡泡區最低只到 DEAD（不畫線、不懲罰）；沒空間就不下降
const roomForRow=()=>maxRow()<0||cellXY(maxRow()+1,0).y+R<=DEAD;
function addRow(){
  if(!roomForRow()){S.fx.push({x:180,y:TOP+40,t:0,txt:'泡泡區滿了',col:'#d6f5ff'});return false;}
  const g=new Map();for(const [k,v] of S.grid){const [r,c]=k.split(',').map(Number);g.set(key(r+1,c),v);}
  S.shift^=1;S.grid=g;const pr=present();fillRow(0,pr.length>=2?pr:COLORS);emit('row');return true;
}
function check(){
  if(S.state!=="play")return;
  if(!S.grid.size){S.score+=500;S.fx.push({x:180,y:200,t:0,txt:'清光！+500',col:'#ffe27a'});emit('clear');
    if(S.shape){S.shift=0;fillShape(S.shape=SHAPE_ORDER[Math.random()*SHAPE_ORDER.length|0]);emit('row');}else{addRow();addRow();addRow();}}
}
function end(t,p,win){S.state='ending';S.endMsg=[t,p];S.win=!!win;}
// 分數不再一達標就結束：泡泡打完、彈珠全部落定才結算，分數決定星數
const crabOK=()=>true; // 寄居蟹改成加分（每隻 +500），不再是過關門檻
// Boss：提早打倒，剩下每發泡泡換「平均每發分數」，所以越快打倒分數越高
const bossLeft=B=>Math.round(B.bref/30/10)*10;
function bossStarLines(){const r=S.boss.bref;return [Math.round(r*1.05/50)*50,Math.round(r*1.4/50)*50];}
