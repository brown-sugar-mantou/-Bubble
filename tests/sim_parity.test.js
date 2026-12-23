// 固定種子跑模擬，逐局跟原型的結果比對，要一模一樣
const assert=require('node:assert');const {load}=require('./lib/load');const {build,mulberry32}=require('./lib/builds');const {par}=require('./lib/par');
const base=require('./fixtures/parity.json');
function one({n,hard,seed,c,result}){try{const {ev}=load();
  ev('var mulberry32='+mulberry32.toString()+';Math.random=mulberry32('+seed+');SHAPE_ON=false;');
  const r=JSON.parse(ev('JSON.stringify(simRun('+n+','+JSON.stringify(build(c))+','+(hard?'{hard:true}':'{}')+'))')),got={};
  for(const k of Object.keys(result))got[k]=r[k];assert.deepEqual(got,result);return '';
}catch(e){return 'FAIL 第 '+n+' 關 seed '+seed+' '+e.message;}}
(async()=>{const out=await par(__filename,base,one),bad=out.filter(x=>x!=='');bad.forEach(x=>console.log(x));
  const {ev}=load(),g=ev('S={boss:null};JSON.stringify(gimmicksOf(31))');if(g!=='["crab"]'){console.log('FAIL 機關表',g);process.exitCode=1;}
  const ok=out.filter(x=>x==='').length;console.log(ok+'/'+base.length+' 一致');if(ok!==base.length)process.exitCode=1;})();
