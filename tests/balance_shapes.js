// 同一批關卡輪流套用每種形狀，只比較形狀本身
// node tests/balance_shapes.js [每種局數=40] [統一雜色比例，例如 .1]
const T='./lib/';const {load}=require(T+'load'),{build,mulberry32}=require(T+'builds'),{par}=require(T+'par');
const N=+(process.argv[2]||40),jobs=[];const ids=require(T+'load').load().ev('[null].concat(SHAPE_ORDER)');for(const id of ids)for(let i=0;i<N;i++){const c=1+i%10;jobs.push({c,n:10*(c-1)+1+(i*7)%9,seed:i,id});}let env;
function one({c,n,seed,id}){if(!env){env=load();env.ev('var mulberry32='+mulberry32);env.ev('var FORCE=null');env.ev('shapeOf=function(){return FORCE}');}env.ev('FORCE='+JSON.stringify(id)+(process.argv[3]?';SHAPE_NOISE='+process.argv[3]:'')+';Math.random=mulberry32('+seed+')');
 const r=JSON.parse(env.ev('JSON.stringify(simRun('+n+','+JSON.stringify(build(c))+'))'));return r.score/r.target;}
(async()=>{const o=await par(__filename,jobs,one),avg=a=>a.reduce((x,y)=>x+y,0)/a.length,med=a=>{a=[...a].sort((x,y)=>x-y);return a[a.length>>1];};
 console.log(ids.map(id=>{const L=o.filter((_,i)=>jobs[i].id===id);return [id||'(滿排)',100*avg(L.map(x=>+(x>=1))),med(L)];}).sort((a,b)=>a[2]-b[2]).map(x=>x[0].padEnd(11)+' 過關 '+Math.round(x[1])+'% 中位 ×'+x[2].toFixed(2)).join('\n'));})();
