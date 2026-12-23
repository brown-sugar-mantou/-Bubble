// 徽章：第 2 個參數後面加 badges，看每顆徽章讓分數變多少（徽章是額外變強，不設上限）：node tests/balance_pets.js 5,8 60 badges
// 寵物平衡：同一批關卡和亂數，比較「沒帶寵物」和「帶每一隻、滿了就放」的過關率。第 5 章起平均不能高超過 5 個百分點
// node tests/balance_pets.js [章節=5,6,7,8,9,10] [每章局數=90] [試別的充能倍率 cat=0.4,shiba=0.5]
const {load}=require('./lib/load');const {build,mulberry32}=require('./lib/builds');const {par}=require('./lib/par');
const chs=(process.argv[2]||'5,6,7,8,9,10').split(',').map(Number),N=+(process.argv[3]||90),BD=process.argv[4]==='badges',PET=BD?[null,'cheer','slide','gold','spark','ammo','slide+spark+ammo']:[null,'cat','shiba','rabbit','hamster'];
const jobs=[];for(const c of chs)for(let i=0;i<N;i++)for(const pet of PET)jobs.push({c,n:10*(c-1)+1+i%10,seed:c*1000+i,pet});
let env=null;
function one({c,n,seed,pet}){if(!env){env=load();env.ev('Math.hypot=(a,b)=>Math.sqrt(a*a+b*b)');env.ev('var mulberry32='+mulberry32);for(const x of (BD?'':process.argv[4]||'').split(',').filter(Boolean)){const [k,v]=x.split('=');env.ev('PETS.'+k+'.rate='+v);}}
  env.ev('Math.random=mulberry32('+seed+')');const r=JSON.parse(env.ev('JSON.stringify(simRun('+n+','+JSON.stringify(build(c))+','+JSON.stringify(BD?{pet:'cat',badges:pet?pet.split('+'):[]}:{pet})+'))'));
  return {w:n%10?r.score>=r.target:r.win,boss:n%10===0,s:r.score,u:r.ults,c:r.coins};}
(async()=>{const out=await par(__filename,jobs,one),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;let base;
  for(const pet of PET){const L=out.filter((_,i)=>jobs[i].pet===pet),w=100*avg(L.map(r=>+r.w)),s=avg(L.map(r=>r.s)),b=100*avg(L.filter(r=>r.boss).map(r=>+r.w));if(!pet)base={w,s,b};
    const per=chs.map(c=>Math.round(100*avg(out.filter((_,i)=>jobs[i].pet===pet&&jobs[i].c===c).map(r=>+r.w)))).join(' ');
    const se=pet?100*Math.sqrt(2*.2/L.length):0,bad=!BD&&pet&&w-base.w>5+se;if(bad)process.exitCode=1;
    console.log((pet||'沒帶').padEnd(8),'過關 '+w.toFixed(1)+'%（'+(w-base.w>=0?'+':'')+(w-base.w).toFixed(1)+'）','Boss '+b.toFixed(0)+'%','分數 ×'+(s/base.s).toFixed(3),'大招 '+avg(L.map(r=>r.u)).toFixed(2)+' 次',BD?'金幣 +'+avg(L.map(r=>r.c)).toFixed(0)+'／分數換 '+(s/10).toFixed(0):'','各章 '+per,bad?'← 太強':'');}
  console.log('誤差約 ±'+(100*Math.sqrt(.4/out.length*PET.length)).toFixed(1));})();
