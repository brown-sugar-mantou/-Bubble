// 特別關的平衡：機器人用「該章應該有的機台」打，印出三顆星的比例和做到幾個的分佈（困難模式用第 10 章的機台）
// node tests/balance_goals.js [關卡=全部] [每關局數=40]
const {load}=require('./lib/load');const {build,mulberry32}=require('./lib/builds');const {par}=require('./lib/par');
const ALL=[4,18,44,68,94,8,28,54,78,14,38,64,88,24,48,74,98,34,58,84],L=process.argv[2]&&process.argv[2]!=='all'?process.argv[2].split(',').map(Number):ALL,N=+(process.argv[3]||40);
const jobs=[];for(const n of L)for(const h of [0,1])for(let i=0;i<N;i++)jobs.push({n,h,seed:n*1000+i*2+h});let env=null;
function one({n,h,seed}){env=env||load();env.ev('var mulberry32='+mulberry32);env.ev('Math.random=mulberry32('+seed+')');const b=build(h?10:Math.ceil(n/10),null,h?{kills:10}:{});
  return JSON.parse(env.ev('JSON.stringify((()=>{HARD='+!!h+';const b=autoFix('+JSON.stringify(b)+',stageConds('+n+'));HARD=false;const r=simRun('+n+',Object.assign('+JSON.stringify(b)+',b),{goalInf:true,hard:'+!!h+'});return [r.goal.n,r.goal.need,r.made,r.landed,r.goal.id,r.fired,r.goal.miss||0];})())'));}
(async()=>{const out=await par(__filename,jobs,one),q=(a,p)=>a[Math.min(a.length-1,Math.floor(a.length*p))];
  for(const n of L){const row=[0,1].map(h=>{const r=out.filter((_,i)=>jobs[i].n===n&&jobs[i].h===h),a=r.map(x=>x[0]).sort((x,y)=>x-y),need=r[0][1],pc=v=>Math.round(100*a.filter(x=>x>=v).length/a.length);
      return (h?'困難 ':'')+need.join('/')+' → ★'+pc(need[0])+'% ★★'+pc(need[1])+'% ★★★'+pc(need[2])+'%（做到 '+[.1,.25,.5,.75,.9].map(p=>q(a,p)).join('/')+(r[0][4]==='key'?'，漏掉 '+(r.reduce((s,x)=>s+x[6],0)/r.length).toFixed(1)+' 次':'')+'）';});
    console.log('第'+n+'關 '+out[jobs.findIndex(j=>j.n===n)][4].padEnd(7)+row.join(' | '));}})();
