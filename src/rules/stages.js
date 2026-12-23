// 關卡：特性、Boss、藍圖條件、目標分數、機關表
// ===== 關卡特性 =====
const TRAITS={
  none:{icon:'🏖',name:'無特性',desc:'標準規則'},
  windL:{icon:'🌬',name:'左風',desc:'彈珠會一直被吹向左邊'},
  windR:{icon:'🌬',name:'右風',desc:'彈珠會一直被吹向右邊'},
  bigHole:{icon:'🕳',name:'大洞日',desc:'所有洞口變大 1.3 倍'},
  smallHole:{icon:'🔹',name:'小洞日',desc:'所有洞口縮小到 0.8 倍'},
  flicker:{icon:'✨',name:'釘子閃爍',desc:'每 3 秒有一些釘子暫時消失'},
  highOnly:{icon:'💰',name:'高價洞',desc:'300 分洞得分 ×2，其他洞得分減半'},
  heavy:{icon:'🪨',name:'重力加強',desc:'彈珠掉得更快、彈得更兇'},
  springFest:{icon:'🌸',name:'彈簧祭',desc:'彈珠每碰一次彈簧墊 +30 分'},
};
const TRAIT_SEQ=['windL','bigHole','windR','flicker','highOnly','heavy','smallHole','springFest'];
// 前期只出溫和、偏有利的特性；第 10 關起才輪到難的
const TRAIT_EARLY=['bigHole','windL','springFest','windR','highOnly'];
const isAbyss=n=>n>100;
function traitOf(n){if(DAILY)return DAILY.rule==='heavy'?'heavy':DAILY.trait==='heavy'?'flicker':DAILY.trait;if(goalOf(n))return 'none';if(HARD&&n<=100&&!isBoss(n)){const t=traitOf0(n);return t!=='none'?t:TRAIT_LATE[hashN(n*11)%TRAIT_LATE.length];}return traitOf0(n);}
function traitOf0(n){if(n>100)return isBoss(n)?'none':TRAIT_LATE[hashN(n)%TRAIT_LATE.length];return n<=5||isBoss(n)||(n>10&&n%10===1)?'none':n<=30?TRAIT_EARLY[(n-6)%TRAIT_EARLY.length]:TRAIT_LATE[(n-31)%TRAIT_LATE.length];}
const TRAIT_LATE=['flicker','heavy','windR','smallHole','highOnly','windL','springFest','bigHole'];
let TR='none',FL={t:0},GUST=0;
// ===== 100 關＋Boss =====
const MAX_STAGE=100;
const isBoss=n=>n%10===0;
const chapterOf=n=>Math.ceil(n/10);
const BOSSES=[['寄居蟹','🦀','#e07a5f'],['章魚','🐙','#c77dba'],['河豚','🐡','#e8b84a'],['魷魚','🦑','#e89a9a'],['龍蝦','🦞','#d9553e'],
  ['鯊魚','🦈','#7a9bb5'],['海龜','🐢','#6fae6a'],['鱷魚','🐊','#5f8f4a'],['鯨魚','🐋','#4f7fb8'],['海龍王','🐉','#3f9f8f']];
const MOVES={spit:'吐泡泡（下降一排）',seal:'封住一個洞（6 秒）',gust:'吹風（5 秒）',guard:'無敵護盾（3 秒）'};
function bossDef(n){const c=chapterOf(n),[name0,emo,col]=BOSSES[c<=10?c-1:hashN(n*7)%10],name=(c>10?'深淵・':'')+name0;
  const k=c-1; // 0..9，每章線性加一級
  const hm=(HARD&&n<=100?1.5:1)*(c===5?0.85:1); // 第 5 章龍蝦多了吹風招，HP 打 85 折
  return {c,name:(HARD&&n<=100?'困難・':'')+name,emo,col,hp:Math.round(hm*(c<=10?62+28*(c-1):314*Math.pow(1.12,c-10))/5)*5, // 沒有秒數後泡泡會打滿，用模擬器量「打滿傷害」的 35 百分位，目標勝率約 65%
    bref:Math.round((c<=10?BREF[c-1]:BREF[9]*Math.pow(1.15,c-10))*(HARD&&n<=100?1.5:1)/50)*50,every:Math.max(4.5,7.5-c*0.3),moves:['spit','seal','gust','guard'].slice(0,HARD&&n<=100?4:Math.min(4,Math.ceil(c/2))),
    diveEvery:Math.max(4.5,14-0.9*k),        // 多久衝下來一次（14 → 5.9 秒）
    stay:Math.min(7.5,3+0.4*k),              // 在彈珠台待多久（3 → 6.6 秒）
    speed:Math.min(260,90+15*k),             // 衝刺速度
    patrol:Math.min(110,38+6*k),             // 上方巡邏速度
    roam:k>=2?Math.max(1.2,2.6-0.15*k):0, // 第 3 章起，待在彈珠台時還會換位置
    harass:['block','sit','eat','push'].filter((h,i)=>c>=[1,2,4,6][i])};}
const HARASS={block:'擋路（彈珠會被彈開）',sit:'坐在洞口上（洞暫時失效）',eat:'吃掉碰到的彈珠',push:'把附近的彈珠推開'};
// ===== 關卡釘子條件 =====
const LANE=[158,202],UPPER_Y=455;
const EXTRA=['lane','upper','maxPegs','left','maxParts','noBumper'];
// 條件曲線：第 1 章無條件；2–3 章只要求釘子數（預設藍圖就能過）；
// 4–6 章加一條溫和條件；7 章起兩條、數字更嚴
function stageConds(n){if(DAILY)return DAILY.rule==='holes3'?[{t:'maxHoles',n:3}]:DAILY.rule==='noEff'?[{t:'noEff'}]:[];const gl=goalOf(n);if(gl)return gl==='lantern'?[{t:'minPegs',n:LANTERN_MIN}]:[];const base=isBoss(n)?stageConds0(n).filter(c=>c.t==='minPegs'):stageConds0(n);if(!HARD||n>100)return base;
  const have=new Set(base.map(c=>c.t));let j=hashN(n*5)%EXTRA.length;for(let t=0;t<EXTRA.length&&have.has(EXTRA[j]);t++)j=(j+1)%EXTRA.length;
  const e=EXTRA[j],num={upper:18,left:20,maxPegs:have.has('upper')&&have.has('left')?26:22,maxParts:2};let out=base.concat([num[e]!=null?{t:e,n:num[e]}:{t:e}]);
  if(e==='maxPegs')out=out.filter(c=>c.t!=='minPegs');return out;}
function stageConds0(n){
  if(n<=10)return [];
  if(n<=30)return [{t:'minPegs',n:18+Math.floor((n-11)/2)}];
  const late=n>60,i=(n>100?hashN(n*3):n-31)%EXTRA.length,ex=late?[EXTRA[i],EXTRA[(i+2)%EXTRA.length]]:[EXTRA[i]];
  const num={upper:late?18:15,left:late?20:17,maxPegs:late?22:26,maxParts:late?2:3};
  const out=[];
  if(!ex.includes('maxPegs'))out.push({t:'minPegs',n:late?Math.min(34,30+Math.floor((n-61)/10)):28});
  for(const e of ex)out.push(num[e]!=null?{t:e,n:num[e]}:{t:e});
  return out;
}
// 回傳 {ok, txt}，txt 含目前數值
function checkCond(bp,c){
  const pg=bp.pegs,parts=bp.parts||[];
  switch(c.t){
    case 'minPegs':return {ok:pg.length>=c.n,txt:'釘子至少 '+c.n+' 根（'+pg.length+'）'};
    case 'maxPegs':return {ok:pg.length<=c.n,txt:'釘子最多 '+c.n+' 根（'+pg.length+'）'};
    case 'lane':{const k=pg.filter(p=>p.x>LANE[0]-PEG_R&&p.x<LANE[1]+PEG_R).length;return {ok:!k,txt:'中間通道不能有釘子'+(k?'（有 '+k+' 根）':'')};}
    case 'upper':{const k=pg.filter(p=>p.y<UPPER_Y).length;return {ok:k>=c.n,txt:'上半部至少 '+c.n+' 根（'+k+'）'};}
    case 'left':{const k=pg.filter(p=>p.x<180).length;return {ok:k>=c.n,txt:'左半邊至少 '+c.n+' 根（'+k+'）'};}
    case 'maxParts':return {ok:parts.length<=c.n,txt:'零件最多 '+c.n+' 個（'+parts.length+'）'};
    case 'maxHoles':return {ok:bp.holes.length<=c.n,txt:'洞最多 '+c.n+' 個（'+bp.holes.length+'）'};
    case 'noEff':{const k=bp.holes.filter(h=>h.t==='ammo'||h.t==='time').length;return {ok:!k,txt:'不能放加泡泡洞、加倍洞'+(k?'（有 '+k+' 個）':'')};}
    case 'noBumper':{const k=parts.filter(q=>q.t==='bumper').length;return {ok:!k,txt:'禁用彈簧墊'+(k?'（有 '+k+' 個）':'')};}
  }
  return {ok:true,txt:''};
}
// 關卡：秒數、泡泡數、分數目標、開局排數（miss 欄位已不使用）
// 100 關難度：1–30 前期緩升、31–60 中期、61–100 後期
// 目標分數 = 難度比例 × 預期分數（預期分數 = 模擬器量測「該章應有機台」的分數中位數，平滑後的表）
const EXPT=[4200,4800,5250,6000,8900,12400,16600,19300,21500,23000]; // 打滿泡泡的分數中位數（模擬器，該章應有機台，含撞釘加分）
const BREF=[7900,11100,12900,13500,17400,19400,23300,26700,30700,35000]; // Boss 關打滿的分數中位數，用來畫 Boss 星數線
const EXP=c=>{const i=Math.max(0,Math.min(9,Math.floor(c)-1)),f=Math.min(1,Math.max(0,c-Math.floor(c)));return i>=9?EXPT[9]*Math.pow(1.15,c-10):EXPT[i]+(EXPT[i+1]-EXPT[i])*f;};
function tRatio(n){const P=[[1,.45],[30,.5],[60,.55],[100,.6]];for(let i=1;i<P.length;i++)if(n<=P[i][0]){const [a,ra]=P[i-1],[b,rb]=P[i];return ra+(rb-ra)*(n-a)/(b-a);}return .6;}
// 三顆星的分數線＝基準分的幾倍：[關卡, 一星, 二星, 三星]，中間的關卡照比例連起來。前 5 章原本太簡單（高手拿到基準分的 3～6 倍），所以比較高
const STAR_X=[[1,1.3,3,4.6],[3,1.5,3.4,4.8],[15,1.5,3.4,5],[25,1.3,2.9,4.4],[35,1.3,2.6,4],[45,1.2,2.2,3.2],[55,1,1.6,2.5]],STAR_MUL=[1,1.6,2.5];
function starMul(n){const i=STAR_X.findIndex(x=>x[0]>=n);if(i<0)return STAR_MUL;const b=STAR_X[i],a=STAR_X[Math.max(0,i-1)],f=b===a?0:(n-a[0])/(b[0]-a[0]);return [1,2,3].map(k=>a[k]+(b[k]-a[k])*f);}
let LINES=null; // 一般模式第 1–100 關；後面的關不會比前面低
function lines0(n){if(n>100)return STAR_MUL.map(k=>Math.round(targetOf0(n)*k));
  if(!LINES){LINES=[[0,0,0]];for(let i=1;i<=100;i++)LINES.push(starMul(i).map((k,j)=>Math.max(LINES[i-1][j],Math.round(targetOf0(i)*k/50)*50)));}return LINES[n];}
const starLines=n=>HARD&&n<=100?lines0(n).map(v=>Math.round(v*1.5/50)*50):lines0(n);
const targetOf=n=>starLines(n)[0];
const targetOf0=n=>n<=5?1350+150*(n-1):Math.max(1350,Math.round(tRatio(n)*EXP((n-1)/10+1)/50)*50);
function stageDef(n){
  if(n<=30)return {time:60,shots:n>20?24:25,target:targetOf(n),miss:n<=20?5:4,rows:n<=20?5:6};
  // 第 31–40 關先只加條件和難特性，時間／泡泡到第 41 關才減，避免第 31 關一次跳太多
  if(n<=40)return {time:60,shots:24,target:targetOf(n),miss:4,rows:6};
  if(n<=60)return {time:55,shots:23,target:targetOf(n),miss:4,rows:6};
  return {time:50,shots:22,target:targetOf(n),miss:4,rows:6};
}
const starsFor=(score,lines)=>lines.filter(v=>score>=v).length;

// ===== 砲台引導線：越後面越短 =====
// full 完整含反彈、wall 畫到牆為止、short 砲口前一小段、none 沒有。換段放在每章中間，避開每章第 1 關的新機關
function guideOf(n){return DAILY?'short':HARD||n>65?'none':n>35?'short':n>15?'wall':'full';}
const GUIDE_INFO={16:['引導線變短了','只畫到牆壁，反彈要自己判斷'],36:['引導線更短了','只剩砲口前一小段'],66:['引導線拿掉了','看砲管的方向來瞄準'],hard:['困難模式沒有引導線','看砲管的方向來瞄準']};

// ===== 各章泡泡機關：泡泡值用「顏色|機關」表示，例如 'red|ice' =====
const colorOf=v=>{const i=v.indexOf('|');return i<0?v:v.slice(0,i);};
const modOf=v=>{const i=v.indexOf('|');return i<0?'':v.slice(i+1);};
const matchable=v=>!!v&&COLORS.includes(colorOf(v))&&modOf(v)!=='chain';
const GIM_CH={3:'ice',4:'crab',5:'chain',6:'cham',7:'fog',8:'grow',9:'cd'};
const GIM_RATE={ice:.14,chain:.10,cham:.10,fog:.18};
const GIM_ALL=['ice','crab','chain','cham','fog','grow','cd'];
const GIM_INFO={ice:['❄️ 新機關：冰凍泡泡','第一次消除只會融冰，再消一次才會破'],crab:['🦀 新機關：救援寄居蟹','讓被困的寄居蟹掉下來！每救 1 隻 +500 分'],
  chain:['⛓ 新機關：鎖鏈泡泡','不能配對；旁邊的泡泡被消掉就會解開'],cham:['🦎 新機關：變色泡泡','每射一發就換一次顏色'],
  fog:['🌫 新機關：霧泡泡','看不到顏色；旁邊的泡泡被消掉就會現形'],grow:['🌱 新機關：增生泡泡','每 4 發會在旁邊長出同色泡泡'],cd:['⏳ 新機關：倒數泡泡','每射一發倒數 1，歸零時整排下降，快消掉它！']};
const stoneRate=n=>DAILY&&DAILY.rule==='stoneRain'?0.25:chapterOf(n)<2?0:chapterOf(n)===2?(n%10===1?0.15:0.08):0.05;
