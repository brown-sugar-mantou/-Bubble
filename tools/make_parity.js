// 用原型跑固定種子的模擬，產生 tests/fixtures/parity.json
// 先在 repo 根目錄開 python3 -m http.server 8771
const {chromium}=require('playwright');const {build,mulberry32}=require('../tests/lib/builds');
const CASES=[[1],[11],[31],[61],[91],[10],[100],[105,10],[41,null,true]];
(async()=>{const b=await chromium.launch(),pg=await b.newPage(),out=[];
  for(const [n,c0,hard] of CASES)for(const seed of [1,2,3]){const c=c0||Math.ceil(n/10);
    await pg.goto('http://localhost:8771/tools/prototype/index.html');await pg.evaluate(()=>{localStorage.clear();});await pg.reload();
    const result=await pg.evaluate(({n,b,hard,seed,src})=>{window.__proto._skipTut();
      const old=Math.random;Math.random=eval('('+src+')')(seed);const r=window.__proto.simRun(n,b,hard?{hard:true}:{});Math.random=old;
      const o={};for(const k of ['score','win','made','landed','lost','fired','maxY','hp'])o[k]=r[k];return o;},{n,b:build(c),hard:!!hard,seed,src:mulberry32.toString()});
    out.push({n,hard:!!hard,seed,c,result});}
  await b.close();console.log('[\n'+out.map(x=>JSON.stringify(x)).join(',\n')+'\n]');})();
