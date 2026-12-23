const assert=require('node:assert');const {load}=require('./lib/load');const {ev}=load();
const t=(name,f)=>{try{f();console.log('ok  ',name);}catch(e){console.log('FAIL',name,e.message);process.exitCode=1;}};
const eq=(s,v)=>assert.equal(ev(s),v,s+' = '+ev(s)+'，應該是 '+v);
t('三顆星的分數線：前 5 章比較高、第 55 關起照舊、不會越後面越低、困難 1.5 倍',()=>{const e=load().ev,L=n=>e('starLines('+n+')');assert.deepEqual(L(3),[2500,5600,7900]);assert.deepEqual(L(15),[3550,8000,11750]);assert.deepEqual(L(35),[4750,9500,14600]);assert.deepEqual(L(61),[9150,14650,22900]);
  let p=[0,0,0];for(let n=1;n<=100;n++){const q=L(n);assert.ok(q.every((v,i)=>v>=p[i]&&v%50===0)&&q[0]<q[1]&&q[1]<q[2],n+' '+q);p=q;eq('stageDef('+n+').target',q[0]);}assert.equal(L(105)[0],e('targetOf0(105)'));
  e('HARD=true');assert.deepEqual(L(3),[3750,8400,11850]);assert.equal(L(105)[0],e('targetOf0(105)'));e('HARD=false;DAILY=dailyOf();stage=DAILY.ref;newGame()');assert.equal(e('S.target'),Math.round(e('targetOf0(DAILY.ref)')/50)*50,'每日挑戰不變');});
t('泡泡數',()=>{eq('stageDef(1).shots',25);eq('stageDef(21).shots',24);eq('stageDef(41).shots',23);eq('stageDef(61).shots',22);});
t('Boss 血量',()=>{eq('bossDef(10).hp',60);eq('bossDef(50).hp',150);eq('bossDef(100).hp',315);eq('bossDef(110).hp',350);eq('bossDef(10).bref',7900);eq('bossDef(100).bref',35000);});
t('星數',()=>{eq('starsFor(1549,[1550,2480,3875])',0);eq('starsFor(1550,[1550,2480,3875])',1);eq('starsFor(2480,[1550,2480,3875])',2);eq('starsFor(3875,[1550,2480,3875])',3);});
t('引導線：四段變短，第 66 關起沒有；困難、深淵沒有，每日用短線',()=>{const e=load().ev,g=n=>e('guideOf('+n+')');
  assert.deepEqual([1,15,16,35,36,65,66,100,101,250].map(g),['full','full','wall','wall','short','short','none','none','none','none']);
  e('HARD=true');assert.equal(g(1),'none');e('HARD=false;DAILY=dailyOf()');assert.equal(g(30),'short');assert.equal(g(100),'short');e('DAILY=null');
  const ban=(n,o='')=>JSON.parse(e(`${o};stage=${n};newGame();JSON.stringify(S.banner||null)`)),has=b=>{for(let x=b;x;x=x.next)if(/引導線/.test(x.txt))return true;return false;};
  for(const n of [16,36,66]){assert.ok(has(ban(n,'P.stars={}')),n+' 要提示');assert.ok(!has(ban(n,'P.stars={'+n+':1}')),n+' 過關後不再提示');}
  for(const n of [1,15,17,35,37,65,67])assert.ok(!has(ban(n,'P.stars={}')),n+' 不提示');
  assert.ok(has(ban(1,'HARD=true;P.hstars={}')));e('HARD=false');
  const b=ban(16,'P.stars={}');assert.ok(b.next,'先說關卡特性，再說引導線');e('for(let i=0;i<160;i++)tick(1/60)');assert.ok(/引導線/.test(e('S.banner.txt')));});
t('關卡形狀：20 種都放得下、都連到最上排、有空間給射偏的泡泡',()=>{const e=load().ev;e('stage=1;newGame()');const ids=e('SHAPE_ORDER');assert.equal(ids.length,20);
  for(const id of ids)for(const f of [false,true]){const cs=e(`S.shift=0;S.grid=new Map();shapeCells('${id}',${f}).map(([r,c,g])=>{S.grid.set(key(r,c),COLORS['abc'.indexOf(g)]);return [r,c,g];})`);
    assert.ok(cs.every(([r,c,g])=>r<7&&c>=0&&c<(r%2?10:11)&&'abc'.includes(g)),id);assert.equal(e('floating().length'),0,id+' 有懸空');assert.ok(cs.length>=36&&cs.length<=60,id+cs.length);assert.ok(cs.filter(c=>c[0]>=3).length>=5,id+' 放不下 5 隻螃蟹');}
  let prev=null;const used=new Set();for(let n=1;n<=100;n++){const s=e('shapeOf('+n+')');if(n%10===0){assert.equal(s,null);continue;}assert.ok(s&&s!==prev,n+' 跟上一關一樣');prev=s;if(n<=22)used.add(s);assert.equal(e('shapeOf('+n+')'),s);}
  assert.equal(used.size,20,'前 22 關要看到全部 20 種');assert.ok(ids.includes(e('shapeOf(237)')));e('HARD=true');assert.notEqual(e('shapeOf(5)'),e('HARD=false;shapeOf(5)'));e('DAILY=dailyOf()');assert.ok(ids.includes(e('shapeOf(30)')));e('DAILY=null');
  for(const n of [5,33,35,85,99,151]){e('stage='+n+';newGame()');assert.equal(e('floating().length'),0);if(n<40&&n>30)assert.equal(e('[...S.grid.values()].filter(v=>v==="crab").length'),5);}
  e('S.grid=new Map();S.shift=1;S.state="play";check()');assert.ok(e('S.grid.size')>=36,'清光換下一個形狀');assert.equal(e('floating().length'),0);});
t('引導線跟真的飛行路線一樣（含反彈），停在碰到的泡泡前',()=>{const e=load().ev;for(const st of [3,12,20,25])for(let i=0;i<60;i++){e(`stage=${st};newGame();aim={x:10+${i}*5.8,y:${100+i%7*70}}`);const p=e('traceAim(true)');e('fire()');let g=0,q=null;while(e('!!S.shot')&&g++<200){q=e('[S.shot.x,S.shot.y]');e('stepShot(1/60)');}
    const l=p.at(-1);assert.ok(l&&Math.hypot(l[0]-q[0],l[1]-q[1])<20,st+' '+i);}
  e('aim={x:5,y:400}');assert.ok(e('traceAim(false).length<traceAim(true).length'),'撞牆就停');});
t('連點先記住、換了顏色就作廢',()=>{const e=load().ev;e('stage=3;newGame();aim={x:180,y:200};shootOrQueue()');assert.equal(e('S.fired'),1);e('aim={x:60,y:200};shootOrQueue();flushAim()');assert.equal(e('S.fired'),1);
  e('while(S.shot)stepShot(1/60);S.nextAim.c=S.cur;flushAim()');assert.equal(e('S.fired'),2);e('S.nextAim={x:9,y:9,c:"沒有"};S.shot=null;flushAim()');assert.equal(e('S.fired'),2);assert.equal(e('S.nextAim'),null);});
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
t('以前調過彈珠速度：回到統一速度，其他不變',()=>{const e=boot({spd:'orig',coins:7,tut:1});assert.deepEqual([e('P.spd'),e('P.coins'),e('SPD().g')],[undefined,7,.72]);});
t('好的存檔不會被改到',()=>{const e=load().ev;e('P.coins=9;P.stars={1:3,2:1};P.bonusStars=60;P.lv.p100=3;P.tut=1;P.daily.best={20260101:500};P.pb={bp4:1};P.owned.flip=1;P.bps[0].parts=[{t:"flip",x:100,y:500,a:.5}];normalize();persist()');
  const raw=e('localStorage.getItem("bubblePin.v1")'),a=JSON.parse(boot(raw)('JSON.stringify(P)'));const b=JSON.parse(raw);for(const k in b)assert.deepEqual(a[k],b[k],k);});
t('寵物：打倒前 4 章 Boss 各解鎖一隻，沒解鎖的不能帶',()=>{const e=load().ev;assert.equal(e('petNow()'),null);e('P.bossKills={20:1}');assert.equal(e('petNow()'),'shiba');
  e('P.bossKills={10:1,20:1};P.pet="hamster"');assert.equal(e('petNow()'),'cat');e('P.pet="shiba"');assert.equal(e('petNow()'),'shiba');
  const b=boot({pet:'__proto__',petUsed:7});assert.equal(b('P.pet'),undefined);assert.equal(b('P.petUsed'),1);assert.equal(boot({pet:'rabbit'})('P.pet'),'rabbit');});
t('寵物：充能、每關最多 2 次、四種大招',()=>{const e=load().ev;e('SHAPE_ON=false');const go=(p,n=5)=>e(`P.bossKills={10:1,20:1,30:1,40:1};P.pet='${p}';stage=${n};newGame();`),cast=()=>e('S.charge=100;petUlt()');
  go('cat');assert.equal(e('petUlt()'),false,'沒滿不能放');e('petCharge(10)');const c1=e('S.charge');assert.ok(c1>0);e('S.combo=5;petCharge(10)');assert.ok(e('S.charge')-c1>c1,'連擊充得更快');e('S.combo=5');
  const mr=e('maxRow()'),n=e('S.grid.size'),low=e('[...S.grid.keys()].filter(k=>+k.split(",")[0]===maxRow()).length');assert.equal(cast(),true);assert.equal(e('maxRow()'),mr-1);assert.equal(e('S.grid.size'),n-low);assert.equal(e('S.charge'),0,'大招不能幫自己充能');assert.equal(e('S.combo'),5);assert.ok(e('S.spawnQ.length')>=3);
  assert.equal(cast(),true);assert.equal(cast(),false,'第 3 次');e('petCharge(99)');assert.equal(e('S.petUses'),2);
  go('shiba');const n2=e('S.grid.size');cast();assert.ok(e('S.grid.size')<n2-6);
  go('rabbit',75);e('S.cur="rainbow";S.queue=["red","blue","blue"]');cast();assert.equal(e('S.cur'),'red');assert.ok(e('(()=>{const ks=[...S.grid.keys()].filter(k=>COLORS.includes(colorOf(S.grid.get(k)))).sort((a,b)=>b.split(",")[0]-a.split(",")[0]).slice(0,12);return ks.filter(k=>S.grid.get(k)==="red").length;})()')>=8);
  go('hamster');cast();e('S.marbles=[];for(let i=0;i<5;i++)spawnMarble(100,400)');assert.ok(e('S.marbles.every(m=>m.gold)'));assert.equal(e('S.goldLeft'),0);
  e('S.state="end"');assert.equal(cast(),false);for(const p of ['cat','shiba','rabbit','hamster'])for(const st of [5,20,35,65,95]){go(p,st);for(let i=0;i<2;i++){assert.equal(cast(),true);assert.ok(e('S.grid.size')>0,p+st);if(e('S.state')!=='play')break;}}
  e('S.grid=new Map();S.grid.set(key(0,0),"red");S.state="play";S.petUses=0;S.pet="cat";S.boss=null');assert.equal(cast(),true);assert.ok(e('S.grid.size')>10,'清光要補泡泡');});
t('徽章：格子、存檔檢查',()=>{const e=load().ev;e('P.badges={own:{ammo:1,gold:1},on:["ammo","gold"]};P.bonusStars=39');assert.equal(e('badgesOn().length'),0);e('P.bonusStars=40');assert.equal(e('badgesOn().join()'),'ammo');e('P.bonusStars=140');assert.equal(e('badgeSlots()'),3);
  const b=x=>JSON.parse(boot({badges:x})('JSON.stringify(P.badges)')),N={own:{},on:[]};for(const x of [null,5,[],{on:'ammo'},{on:['ammo']},{own:{__proto__x:1,toString:1},on:['toString']}])assert.deepEqual(b(x),N);assert.deepEqual(b({own:{ammo:1,gold:0},on:['ammo','ammo','gold',null]}),{own:{ammo:1},on:['ammo']});});
t('徽章：六種效果',()=>{const e=load().ev,go=(L,n=5)=>e(`P.bonusStars=200;P.bossKills={10:1};P.badges={own:{},on:${JSON.stringify(L)}};stage=${n};newGame();S.combo=0;`),pop=(c,o='{}')=>e(`S.combo=${c};{const ks=[...S.grid.keys()].filter(k=>+k.split(',')[0]===maxRow()).slice(0,3);ks.forEach(k=>popAt(k));popOut(ks,${o});}`);
  for(const n of [5,20]){go([],n);const a=e('S.shots');go(['ammo'],n);assert.equal(e('S.shots'),a+2);}
  go(['gold']);pop(2);assert.equal(e('S.bonusCoins'),0);pop(3);assert.equal(e('S.bonusCoins'),5);go([]);pop(4);assert.equal(e('S.bonusCoins'),0);
  go(['spark']);pop(5);assert.equal(e('S.bombNext'),true);e('S.bombNext=false');pop(5);assert.equal(e('S.bombNext'),false,'每關一次');
  go([]);pop(1);const c=e('S.charge');go(['cheer']);pop(1);assert.ok(Math.abs(e('S.charge')/c-1.45)<1e-9);
  const slide=L=>{go(L);e('{const ks=[...S.grid.keys()].filter(k=>k[0]==="0");ks.forEach(k=>popAt(k));popOut(ks);}');return e('S.spawnQ.length');};assert.equal(slide(['slide']),slide([])+1);
  const wall=(L,w)=>{go(L);e(`S.grid=new Map([["0,0","red"],["0,1","red"],["0,9","blue"],["1,8","blue"]]);S.goldLeft=0;land({x:cellXY(0,2).x,y:cellXY(0,2).y,color:"red",wall:${w}})`);return e('S.spawnQ.map(q=>!!q.gold).join()');};assert.equal(wall(['wall'],1),'true');assert.equal(wall(['wall'],0),'false');assert.equal(wall([],1),'false');
  e('S.marbles=[];S.goldLeft=2;spawnMarble(100,400,true)');assert.equal(e('S.marbles[0].gold&&S.goldLeft'),2,'不會吃掉倉鼠的金彈珠');
  go(['wall']);e('S.grid=new Map([["0,5","red"]]);aim={x:-400,y:500};S.combo=0;fire();for(let i=0;i<25&&S.shot;i++){stepShot(1/60);if(S.shot&&S.shot.wall)S.sawWall=1;}');assert.equal(e('S.sawWall'),1);});
t('安全區：舊藍圖太近的釘子會移開，符合的不動，自動修正的結果都符合',()=>{const e=load().ev,clean=b=>e(`${b}.pegs.every((p,i)=>!validAt('peg',i,p.x,p.y,PEG_R,${b}))`);
  e('var B=defaultBp()');assert.equal(clean('B'),true,'一開始送的機台');const b0=e('JSON.stringify(B)');e('tidyPegs(B)');assert.equal(e('JSON.stringify(B)'),b0);
  e('B.pegs.push({x:44,y:378},{x:14,y:470},{x:180,y:440})');assert.equal(clean('B'),false);const n=e('B.pegs.length');e('tidyPegs(B)');assert.equal(clean('B'),true);assert.equal(e('B.pegs.length'),n,'有空位就不拿掉');assert.equal(e('defaultPegs().every(p=>B.pegs.some(q=>q.x===p.x&&q.y===p.y))'),true);
  const old=load(undefined,{'bubblePin.v1':JSON.stringify({v:2,tut:1,coins:9,bps:[{holes:[{t:'p100',x:180,y:604}],pegs:[{x:100,y:400},{x:112,y:408},{x:18,y:500}],parts:[]}]})}).ev;assert.equal(old('P.bps[0].pegs.every((p,i)=>!validAt("peg",i,p.x,p.y,PEG_R,P.bps[0]))&&P.bps[0].pegs.length'),3);assert.equal(old('P.coins'),9);
  for(const n of [33,52,64,82,88,92,94,98]){e(`B=autoFix(Object.assign(defaultBp(),{parts:[{t:'flip',x:260,y:520,a:.5}]}),stageConds(${n}));tidyPegs(B)`);assert.equal(e(`stageConds(${n}).every(c=>checkCond(B,c).ok)`),true,'第 '+n+' 關');assert.equal(clean('B'),true,'第 '+n+' 關');}});
t('卡住保險：夾在兩根釘子中間的彈珠 1.5 秒後會掉下去',()=>{const e=load().ev;e('stage=5;P.bps[0]={holes:[{t:"p100",x:60,y:604}],parts:[],pegs:[{x:168,y:450},{x:192,y:450}]};newGame();S.marbles=[{x:180,y:430,vx:0,vy:0,age:0,hold:0}]');
  const run=t=>e(`for(let i=0;i<${t}*60;i++)stepMarbles(S.marbles,1/60,scoreHole,lostMarble,null)`);run(1);assert.ok(e('S.marbles[0].y')<450,'先被夾住');run(4);assert.equal(e('S.marbles.length'),0);});
t('撞一下釘子 +2 分，試跑不算',()=>{const e=load().ev;e('stage=5;P.bps[0]={holes:[{t:"p100",x:60,y:604}],parts:[],pegs:[{x:180,y:450}]};newGame()');e('var hit=l=>{l.push({x:184,y:420,vx:0,vy:200,age:0,hold:0});for(let i=0;i<12;i++)stepMarbles(l,1/60,()=>{},()=>{},null)}');
  e('hit([])');assert.equal(e('S.score'),0);e('S.marbles=[];hit(S.marbles)');assert.equal(e('S.score'),2);assert.equal(e('S.pegPts'),2);});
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
// ===== 特別關（每章第 4、8 關）=====
t('特別關：20 關、五種玩法，Boss、每日、深淵沒有，沒有分數型特性',()=>{const e=load().ev;const L=e('Object.keys(GOAL_AT).map(Number)');assert.deepEqual(L,[...Array(10)].flatMap((_,c)=>[c*10+4,c*10+8]));
  for(const h of ['false','true']){e('HARD='+h);for(const n of L){assert.equal(e('traitOf('+n+')'),'none');const q=e('goalNeed('+n+')');assert.ok(q[0]<q[1]&&q[1]<q[2],n+'');e('stage='+n+';newGame()');assert.ok(e('S.target===Infinity&&!!S.goal&&!S.crabNeed'));assert.ok(e('S.goal.need[0]<S.goal.need[1]&&S.goal.need[1]<S.goal.need[2]'));}}
  e('HARD=false');for(const n of [1,5,10,40,101,104,108]){e('stage='+n+';newGame()');assert.ok(!e('S.goal'),n+'');}e('DAILY=dailyOf();stage=34;newGame()');assert.ok(!e('S.goal')&&e('S.target')<1e6);});
const goal=(n,h)=>{const e=load().ev;e(`HARD=${!!h};P.stars={};stage=${n};newGame();S.banner=null`);return e;};
t('點燈籠：撞到才亮、後面要撞兩下、全亮就提早過關並折算泡泡',()=>{const e=goal(4);assert.deepEqual(e('S.goal.need'),[24,29,32]);e('goalPeg(PEGS[0]);goalPeg(PEGS[0])');assert.equal(e('S.goal.n'),1);
  e('S.marbles=[{x:PEGS[5].x,y:PEGS[5].y-14,vx:0,vy:200,hold:0,age:1}];for(let i=0;i<9;i++)tick(1/60)');assert.ok(e('PEGS[5].lit')>0,'真的撞到也會亮');
  e('S.marbles=[];PEGS.forEach(goalPeg)');const s0=e('S.score');e('tick(1/60)');assert.equal(e('S.state'),'ending');assert.equal(e('S.win'),true);assert.equal(e('goalStars()'),3);assert.equal(e('S.score')-s0,25*e('leftPts(4)'));
  const f=goal(44);f('goalPeg(PEGS[0])');assert.equal(f('S.goal.n'),0);f('goalPeg(PEGS[0])');assert.equal(f('S.goal.n'),1);const h=goal(4,true);h('goalPeg(PEGS[0])');assert.equal(h('S.goal.n'),0,'困難多一下');
  assert.equal(e('checkCond({pegs:Array(27).fill({x:1,y:1}),parts:[],holes:[]},stageConds(4)[0]).ok'),false);});
t('賓果：固定 9 個洞、同一格不重算、一次可以連兩條',()=>{const e=goal(8);assert.equal(e('HOLES.length'),9);assert.equal(e('PEGS.length'),15);const hit=i=>e('scoreHole(HOLES['+i+'],{gold:false})');
  for(const i of [0,0,1])hit(i);assert.equal(e('S.goal.n'),0);hit(2);assert.equal(e('S.goal.n'),1);for(const i of [3,5,7,8])hit(i);assert.equal(e('S.goal.n'),2);hit(6);assert.equal(e('S.goal.n'),4);hit(4);assert.equal(e('S.goal.n'),8);
  e('var T9=bingoBp()');for(const [k,L] of [['hole','holes'],['peg','pegs']])for(let i=0;i<e('T9.'+L+'.length');i++)assert.equal(e(`validAt('${k}',${i},T9.${L}[${i}].x,T9.${L}[${i}].y,${k==='hole'?'HR':'PEG_R'},T9)`),null,k+i+' 擺放不合規則');});
t('糖葫蘆：照紅黃藍、金彈珠通用、彈珠顏色跟著消掉的泡泡',()=>{const e=goal(14),hit=(c,g)=>e(`scoreHole(HOLES[0],{gold:${!!g},c:'${c}'})`);hit('blue');hit('yellow');assert.equal(e('S.goal.at'),0);hit('red');hit('red');assert.equal(e('S.goal.at'),1);hit('blue',true);assert.equal(e('S.goal.at'),2);hit('blue');assert.deepEqual(e('[S.goal.at,S.goal.n]'),[0,1]);
  for(const c of ['red','yellow','blue']){e(`S.shift=0;S.grid=new Map();for(let i=0;i<11;i++)S.grid.set(key(0,i),i<3?'${c}':'red');S.carry=0;S.spawnQ=[];S.combo=1;{const ks=[0,1,2].map(i=>key(0,i));ks.forEach(k=>popAt(k));popOut(ks);}`);assert.equal(e('S.spawnQ[0].c'),c);}
  e('S.marbles=[];S.nextGold=false;Math.random=()=>.5;spawnMarble(100,300,false,{c:"blue"})');assert.equal(e('S.marbles[0].c'),'blue');});
t('撈金魚：碰到算一隻，2 秒內不重算，會一直游',()=>{const e=goal(24);assert.equal(e('S.goal.fish.length'),3);const x0=e('S.goal.fish.map(f=>f.x).join()');e('tick(1/60)');for(let i=0;i<60;i++)e('tick(1/60)');assert.notEqual(e('S.goal.fish.map(f=>f.x).join()'),x0);
  const put=()=>e('S.marbles=[{x:S.goal.fish[0].x,y:400,vx:0,vy:0,hold:0,age:1}];goalStep(1/60);S.marbles=[]');put();assert.equal(e('S.goal.n'),1);put();assert.equal(e('S.goal.n'),1);e('for(let i=0;i<130;i++)goalStep(1/60)');put();assert.equal(e('S.goal.n'),2);
  assert.ok(e('S.goal.fish.every(f=>f.x>=40&&f.x<=320)'));});
t('找鑰匙：掉下來變鑰匙彈珠，進洞才算，漏掉回到泡泡裡，數量不會變少',()=>{const e=goal(34),keys=()=>e('[...S.grid.values()].filter(v=>v==="key").length+S.marbles.filter(m=>m.key).length+S.spawnQ.filter(q=>q.key).length');assert.equal(keys(),3);
  e('popAt([...S.grid].find(x=>x[1]==="key")[0],true)');assert.equal(e('S.spawnQ.filter(q=>q.key).length'),1);assert.equal(keys(),3);e('tick(1/60)');assert.equal(e('S.marbles.filter(m=>m.key).length'),1);
  e('S.marbles=[];lostMarble({x:9,y:9,key:1})');assert.equal(keys(),3);assert.equal(e('S.goal.n'),0);e('{const k=[...S.grid].find(x=>x[1]==="key")[0];S.grid.set(k,"red");scoreHole(HOLES[0],{gold:false,key:1});}');assert.equal(e('S.goal.n'),1);assert.equal(keys(),2);
  e('S.grid=new Map();S.spawnQ=[];hideKey(true)');assert.equal(e('S.spawnQ.length'),1,'沒有泡泡可以藏就直接再掉一次');
  for(let i=0;i<6;i++){const r=JSON.parse(e('JSON.stringify(simRun(58,'+JSON.stringify(require('./lib/builds').build(6))+'))'));assert.ok(r.goal.n<=4&&(r.win===(r.goal.stars>0)));}});
t('特別關：泡泡打完還沒到一顆星就是沒過',()=>{const e=goal(24);e('S.shots=0;S.goal.n=3;tick(1/60)');assert.equal(e('S.win'),false);assert.equal(e('S.endMsg[1]'),'還差 4 隻');const f=goal(24);f('S.shots=0;S.goal.n=7;tick(1/60)');assert.equal(f('S.win'),true);assert.equal(f('goalStars()'),1);});
