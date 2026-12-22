const assert=require('node:assert');const {load}=require('./lib/load');const {ev}=load();
const t=(name,f)=>{try{f();console.log('ok  ',name);}catch(e){console.log('FAIL',name,e.message);process.exitCode=1;}};
const eq=(s,v)=>assert.equal(ev(s),v,s+' = '+ev(s)+'，應該是 '+v);
t('目標分數',()=>{eq('stageDef(1).target',900);eq('stageDef(21).target',1850);eq('stageDef(41).target',3900);eq('stageDef(61).target',8250);});
t('泡泡數',()=>{eq('stageDef(1).shots',25);eq('stageDef(21).shots',24);eq('stageDef(41).shots',23);eq('stageDef(61).shots',22);});
t('Boss 血量',()=>{eq('bossDef(10).hp',60);eq('bossDef(50).hp',150);eq('bossDef(100).hp',315);eq('bossDef(110).hp',350);eq('bossDef(10).bref',6000);eq('bossDef(100).bref',33000);});
t('星數',()=>{eq('starsFor(1549,1550)',0);eq('starsFor(2480,1550)',2);eq('starsFor(3875,1550)',3);});
t('升級價',()=>{eq('upCost("hole","p100",1)',225);eq('upCost("hole","p300",1)',420);});
t('條件與特性',()=>{eq('JSON.stringify(stageConds(31))','[{"t":"minPegs","n":28},{"t":"lane"}]');eq('traitOf(12)','windL');});
t('新存檔',()=>{eq('holeCap()',2);eq('P.bps[0].holes.length',2);eq('P.tut',0);eq('SAVE_KEY','bubblePin.v1');});
t('存檔寫入新 key',()=>{ev('persist()');assert.ok(ev('localStorage.getItem("bubblePin.v1")').includes('"coins"'));});
const boot=o=>load(undefined,{'bubblePin.v1':typeof o==='string'?o:JSON.stringify(o)}).ev;
const good={holes:[{t:'p300',x:110,y:604}],pegs:[{x:50,y:400}],parts:[]};
t('壞掉的存檔：內層也要修好，好的部分留著',()=>{
  const cases=[{bps:[{holes:good.holes,pegs:[null,{x:50,y:400}],parts:[null]}]},{bps:[{holes:[{t:'constructor',x:1,y:1}],pegs:[]}]},{bps:[{holes:[{t:'p100'}],pegs:[]}]},{bps:[null,5,good]},
    {daily:{best:null,streak:'x'},abyss:{best:null,cp:'a'},pb:[],hstars:null},{stars:{1:99,2:'3',3:null,x:2,4:-1}},{lv:{p100:'9',p300:null}},{bossKills:[]},{owned:{p100:null,bumper:-3,gem:'2'}},{spd:'constructor'},null,[],5,'{壞'];
  for(const c of cases){const e=boot(typeof c==='object'&&c&&!Array.isArray(c)?Object.assign({coins:5,tut:1},c):c===5?'5':c);
    e('for(const h of P.bps)applyLayout(h);stage=1;curBp=0;newGame();HOLES.concat(PEGS,PARTS).forEach(o=>{if(!(o.x>0&&o.y>0))throw new Error("座標壞掉");});dailyOf();SPD().g.toFixed(1);if(!Number.isFinite(totalStars())||typeof totalStars()!=="number")throw new Error("星數");Object.values(P.stars).forEach(s=>"☆".repeat(3-s));P.daily.best[1];chStars(10,true);partStats("gem");holeStats("p100");');
    if(typeof c==='object'&&c&&!Array.isArray(c))assert.equal(e('P.coins'),5,JSON.stringify(c));}
  assert.equal(boot({bps:[null,5,good]})('P.bps[0].holes[0].t'),'p300');assert.equal(boot({coins:'500'})('P.coins'),500);assert.equal(boot({stars:{1:'3',2:1}})('totalStars()'),4);
  assert.equal(boot({stars:{1:2}})('P.tut'),1,'有進度但沒有新手關記錄：不用重玩');assert.equal(boot({coins:3})('P.tut'),0);});
t('好的存檔不會被改到',()=>{const e=load().ev;e('P.coins=9;P.stars={1:3,2:1};P.bonusStars=60;P.lv.p100=3;P.tut=1;P.daily.best={20260101:500};P.pb={bp4:1};P.owned.flip=1;P.spd="slower";P.bps[0].parts=[{t:"flip",x:100,y:500,a:.5}];normalize();persist()');
  const raw=e('localStorage.getItem("bubblePin.v1")'),a=JSON.parse(boot(raw)('JSON.stringify(P)'));const b=JSON.parse(raw);for(const k in b)assert.deepEqual(a[k],b[k],k);});
