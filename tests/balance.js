// 平衡報表：機器人用「該章應該有的機台」打，印出星數比例和 Boss 勝率
// 局數少時誤差大（12 局約 ±29%），超出 50% / 30–90% 再加上誤差才算不合格；要準就把局數調大
// node tests/balance.js [章節=1,2,…,10] [每章一般局數=27] [Boss 局數=12]
const {load}=require('./lib/load');const {build}=require('./lib/builds');const {par}=require('./lib/par');
const chs=(process.argv[2]||'1,2,3,4,5,6,7,8,9,10').split(',').map(Number),N=+(process.argv[3]||27),B=+(process.argv[4]||12);
const jobs=[];for(const c of chs){for(let i=0;i<N;i++)jobs.push({c,n:10*(c-1)+1+i%9});for(let i=0;i<B;i++)jobs.push({c,n:10*c,boss:true});}
let env=null;
function one({c,n,boss}){env=env||load();const r=JSON.parse(env.ev('JSON.stringify(simRun('+n+','+JSON.stringify(build(c))+'))'));
  return boss?(r.win?1+(r.score>=r.bl[0])+(r.score>=r.bl[1]):0):env.ev('starsFor('+r.score+','+JSON.stringify(r.lines)+')');}
(async()=>{const out=await par(__filename,jobs,one),pc=(a,k)=>Math.round(100*a.filter(x=>x>=k).length/a.length);
  for(const c of chs){const a=out.filter((_,i)=>jobs[i].c===c&&!jobs[i].boss),b=out.filter((_,i)=>jobs[i].c===c&&jobs[i].boss);
    const mg=n=>100/Math.sqrt(n),bad=pc(a,1)<50-mg(N)||pc(b,1)<30-mg(B)||pc(b,1)>90+mg(B);if(bad)process.exitCode=1;
    console.log('ch'+c+' ★'+pc(a,1)+'% ★★'+pc(a,2)+'% ★★★'+pc(a,3)+'% | Boss 勝'+pc(b,1)+'% ★★'+pc(b,2)+'% ★★★'+pc(b,3)+'%'+(bad?'  ← 超出範圍':''));}})();
