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
t('自由擺放：泡泡區以外都能放，釘子會讓開',()=>{const e=load().ev,ok=(b,l)=>assert.equal(e(`(()=>{const b=${b};for(const [k,L] of [['hole',b.holes],['part',b.parts],['peg',b.pegs]])for(let i=0;i<L.length;i++){const w=validAt(k,i,L[i].x,L[i].y,objR(k,L[i]),b);if(w)return k+i+w;}return '';})()`),'',l);
  // 每種零件、洞口放到桌面各處（含最上面那段、砲台兩側），釘子數量不變、結果都合法
  e('var B0=defaultBp()');for(const [kind,ty] of [...e('PT_ALL').map(k=>['part',k]),['hole','p300']])for(const [x,y] of [[60,345],[180,350],[300,400],[120,440],[180,470],[250,520],[60,560],[310,470]]){
    e(`B1=clone(B0);B1.${kind}s.push({t:'${ty}',x:180,y:-99,a:0});R1=settle('${kind}',B1.${kind}s.length-1,${x},${y},B1)`);
    assert.equal(e('R1'),true,ty+x+','+y);assert.equal(e('B1.pegs.length'),e('B0.pegs.length'));ok('B1',ty+x+','+y);
    assert.ok(e(`Math.hypot(B1.${kind}s.at(-1).x-${x},B1.${kind}s.at(-1).y-${y})`)<30,'要放在手指放開的地方附近');}
  // 釘子：最上面、砲台旁邊都可以；疊到別的東西就靠到旁邊
  for(const [x,y] of [[180,336],[30,640],[330,640],[110,604]]){e(`B1=clone(B0);R1=settle('peg',0,${x},${y},B1)`);assert.equal(e('R1'),true,x+','+y);ok('B1','peg'+x+','+y);}
  // 泡泡區、砲台上不行，原本的藍圖不能被動到
  for(const [x,y] of [[180,250],[180,682]]){e(`B1=clone(B0);R1=settle('peg',0,${x},${y},B1)`);assert.equal(e('R1'),false);assert.equal(e('JSON.stringify(B1)===JSON.stringify(B0)'),true);}});
