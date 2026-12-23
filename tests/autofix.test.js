// 自動修正：8 張藍圖 × 第 11–160 關（一般、困難各一輪）都要能改到符合條件
// 題數 2176＝(150 關 − 14 個沒有機台條件的特別關) × 2 × 8
const {load}=require('./lib/load');const {mulberry32}=require('./lib/builds');const {par}=require('./lib/par');
function run(h){const {ev}=load();ev('var mulberry32='+mulberry32.toString()+';Math.random=mulberry32(7);');
  return JSON.parse(ev(`(()=>{let tot=0,ok=0;const bad=[],bps=[defaultBp(),P.bps[0]];
    for(let i=0;i<6;i++){const bp=defaultBp();bp.pegs=bp.pegs.filter(()=>Math.random()<.6+i*.06);
      bp.parts=[{t:'bumper',x:180,y:430,a:0},{t:'bumper',x:100,y:520,a:0},{t:'flip',x:260,y:520,a:.5},{t:'gem',x:300,y:420,a:0}];
      bp.holes.push({t:'ammo',x:180,y:604},{t:'time',x:300,y:560},{t:'p300',x:60,y:560});bps.push(bp);}
    for(let n=11;n<=160;n++){HARD=${h}&&n<=100;const c=stageConds(n);if(!c.length)continue;
      for(const bp of bps){tot++;const before=JSON.stringify(bp),nb=autoFix(bp,c);
        if(c.every(q=>checkCond(nb,q).ok)&&nb.pegs.length<=PEG_CAP&&nb.holes.length>0&&JSON.stringify(bp)===before)ok++;
        else bad.push(n+(HARD?'H':'')+'：'+c.map(q=>checkCond(nb,q)).filter(q=>!q.ok).map(q=>q.txt).join('／'));}}
    return JSON.stringify({tot,ok,bad:bad.slice(0,8)});})()`));}
(async()=>{const r=await par(__filename,[false,true],run),tot=r[0].tot+r[1].tot,ok=r[0].ok+r[1].ok;
  r.forEach(x=>x.bad.forEach(b=>console.log('FAIL',b)));console.log(ok+'/'+tot);if(ok!==tot||tot!==2176)process.exitCode=1;})();
