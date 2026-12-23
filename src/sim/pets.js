// 寵物：打倒前 4 章 Boss 各解鎖一隻；消泡泡充能，滿了放大招（每關最多 PET_MAX 次）
// rate＝充能倍率：平衡測試（tests/balance_pets.js）調這個，不動目標分數
const PETS={
  cat:{name:'水手小貓',ult:'彩虹肉球斬',rate:.42,desc:'切掉最下面一整排'},
  shiba:{name:'元氣赤柴',ult:'星芒爆破',rate:.38,desc:'隨機引爆 3 顆炸彈'},
  rabbit:{name:'小畫家兔',ult:'魔法同色染',rate:.35,desc:'最下面 12 顆染成同色'},
  hamster:{name:'探險倉鼠',ult:'黃金雨',rate:1,desc:'5 顆金彈珠，分數 ×2'}};
const PET_ORDER=Object.keys(PETS),PET_MAX=2,PET_FULL=100;
const petStage=id=>(PET_ORDER.indexOf(id)+1)*10;
const petOpen=id=>!!(P.bossKills||{})[petStage(id)];
// 現在帶的寵物；沒選過就帶第一隻已解鎖的
const petNow=()=>P.pet&&petOpen(P.pet)?P.pet:PET_ORDER.find(petOpen)||null;
const petReady=()=>!!S.pet&&S.state==='play'&&S.petUses<PET_MAX&&S.charge>=PET_FULL;
function petCharge(n){if(!S.pet||S.petUses>=PET_MAX)return;const was=S.charge;S.charge=Math.min(PET_FULL,S.charge+n*(2+Math.max(0,S.combo-1))*PETS[S.pet].rate*(hasBadge('cheer')?1.45:1));if(was<PET_FULL&&S.charge>=PET_FULL)emit('petReady');}
function petUlt(){
  if(!petReady()||S.paused)return false;
  S.charge=0;S.petUses++;S.petCast=1;S.banner=null;emit('ult');
  const rowOf=k=>+k.split(',')[0];
  const blast=ks=>{const crabs=ks.filter(k=>S.grid.get(k)==='crab').length;ks.forEach(k=>popAt(k));if(ks.length)popOut(ks,{ult:true,crabs});};
  if(S.pet==='cat'){
    // 最底排常常只剩一兩顆，所以切「最低、而且至少有 6 顆」的那一排
    const n={};for(const k of S.grid.keys())n[rowOf(k)]=(n[rowOf(k)]||0)+1;
    const rows=Object.keys(n).map(Number).sort((a,b)=>b-a),r=rows.find(r=>n[r]>=6);
    const cut=r!=null?r:rows.reduce((a,b)=>n[b]>n[a]?b:a,rows[0]);
    S.fx.push({x:180,y:cellXY(cut,0).y,t:0,slash:1});blast([...S.grid.keys()].filter(k=>rowOf(k)===cut));
  }else if(S.pet==='shiba'){
    const hit=new Set(),pool=[...S.grid.keys()];
    for(let i=0;i<3&&pool.length;i++){const k=pool.splice(Math.random()*pool.length|0,1)[0],[r,c]=k.split(',').map(Number),p=xyk(k);S.fx.push({x:p.x,y:p.y,t:-i*.08,boom:1});emit('boom',p.x,p.y,i);
      hit.add(k);for(const [a,b] of nbrs(r,c)){hit.add(key(a,b));for(const [e,f] of nbrs(a,b))hit.add(key(e,f));}}
    blast([...hit].filter(k=>S.grid.has(k)));
  }else if(S.pet==='rabbit'){
    const pr=present(),col=[S.cur,...S.queue].find(c=>pr.includes(c))||pr[0];
    if(col){if(S.cur!==col&&!S.bombNext)S.cur=col;
      [...S.grid.keys()].filter(k=>COLORS.includes(colorOf(S.grid.get(k)))).sort((a,b)=>rowOf(b)-rowOf(a)).slice(0,12)
        .forEach(k=>{S.grid.set(k,col);const p=xyk(k);S.fx.push({x:p.x,y:p.y,t:0,dye:1});});}
  }else S.goldLeft=(S.goldLeft||0)+5;
  refill();check();sanitize();return true;
}
