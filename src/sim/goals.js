// 特別關的進度：S.goal={id, n 做到幾個, need 三顆星各要幾個, …}，一般關是 null
function newGoal(id){const g={id,n:0,need:goalNeed(stage).slice()};
  if(id==='lantern'){g.hits=lanternHits(stage);g.need=g.need.map(k=>Math.ceil(PEGS.length*k));PEGS.forEach(p=>p.lit=0);}
  if(id==='bingo'){g.on=HOLES.map(()=>0);g.lines=[];HOLES.forEach((h,i)=>h.label=String(i+1));}
  if(id==='candy')g.at=0; // 這一串接下來要第幾顆
  if(id==='fish'){g.t=0;g.fish=[{y:400,w:.5,p:0},{y:470,w:.7,p:2},{y:540,w:.4,p:4}].map(f=>Object.assign(f,{cd:0,x:180,dir:1}));}
  if(id==='key'){S.goal=g;for(let i=0;i<g.need[2];i++)hideKey();}
  return g;}
const goalStars=()=>S.goal.need.filter(v=>S.goal.n>=v).length;
const goalWord=g=>GOALS[g.id].unit;
// 提早做滿三顆星，剩下的泡泡照平均每發的分數折算
const leftPts=n=>Math.round(EXP((n-1)/10+1)/stageDef(n).shots/10)*10;
function goalUp(x,y,txt){S.goal.n++;emit('goal',x,y,S.goal.id);if(txt)S.fx.push({x,y:y-26,t:0,txt,col:'#ffe27a'});}
// 鑰匙靠近洞口會被輕輕吸過去
function keyPull(m,h){for(const o of HOLES){const x=o.x-m.x,y=o.y-m.y,d=Math.hypot(x,y);if(d<115&&d>1){m.vx+=x/d*KEY_PULL*h;m.vy+=y/d*KEY_PULL*h;}}}
const KEY_PULL=900;
// 鑰匙藏在泡泡裡（第 2 排以下）；漏掉的回到最下面幾排，比較好拿
function hideKey(low){const L=[...S.grid].filter(([k,v])=>COLORS.includes(v)&&+k.split(',')[0]>=1),q=L.length?low?L.sort((a,b)=>b[0].split(',')[0]-a[0].split(',')[0]).slice(0,Math.ceil(L.length*.35)):L:[...S.grid].filter(([,v])=>v!=='key');
  if(q.length)S.grid.set(q[Math.random()*q.length|0][0],'key');else S.spawnQ.push({key:1,t:.5,x:180,y:DEAD-10});}
function goalPeg(p){const g=S.goal;if(g.id!=='lantern'||p.lit>=g.hits)return;p.lit++;if(p.lit===g.hits)goalUp(p.x,p.y);}
function goalHole(ho,m){const g=S.goal;
  if(g.id==='bingo'){const i=HOLES.indexOf(ho);if(g.on[i])return;g.on[i]=ho.on=1;emit('cell',ho.x,ho.y);
    BINGO.forEach((w,k)=>{if(!g.lines.includes(k)&&w.every(z=>g.on[z])){g.lines.push(k);goalUp(HOLES[w[1]].x,HOLES[w[1]].y,'連線！');}});}
  else if(g.id==='candy'){if(!m.gold&&m.c!==CANDY[g.at])return;g.at++;emit('cell',ho.x,ho.y);if(g.at===3){g.at=0;goalUp(ho.x,ho.y-30,'完成一串！');}}
  else if(g.id==='key'&&m.key)goalUp(ho.x,ho.y-30,'拿到鑰匙！');}
function goalLost(m){if(m.key){S.goal.miss=(S.goal.miss||0)+1;hideKey(true);S.fx.push({x:180,y:DEAD-30,t:0,txt:'鑰匙回到泡泡裡了',col:'#ffd0c0'});}}
function goalStep(dt){const g=S.goal;
  if(g.fish){g.t+=dt;for(const f of g.fish){const a=g.t*f.w+f.p;f.x=180+140*Math.sin(a);f.dir=Math.cos(a)<0?-1:1;if(f.cd>0){f.cd-=dt;continue;}
      if(S.marbles.some(m=>!(m.hold>0)&&Math.hypot(m.x-f.x,m.y-f.y)<22)){f.cd=2;f.gx=f.x;goalUp(f.x,f.y);}}}
  if(S.state==='play'&&g.n>=g.need[2]){const k=leftPts(stage),sb=S.shots*k;S.score+=sb;end('第 '+stage+' 關過關！',S.shots?'剩 '+S.shots+' 發 ×'+k+' = +'+sb:'',true);}}
