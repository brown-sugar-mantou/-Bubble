// 藍圖：自動修正和擺放檢查
// ===== 自動修正：照關卡條件，幫玩家把藍圖改到符合（不用試跑，直接存）=====
function autoFix(bp0,conds){
  const bp=clone(bp0),has_=t=>conds.some(c=>c.t===t),num=t=>(conds.find(c=>c.t===t)||{}).n;
  const inLane=p=>p.x>LANE[0]-PEG_R&&p.x<LANE[1]+PEG_R;
  const spots=()=>{const o=[];for(let y=ZONE.top+PEG_R+4;y<=ZONE.bottom-30;y+=12)for(let x=PEG_R+10;x<=W-PEG_R-10;x+=12){if(has_('lane')&&x>LANE[0]-PEG_R&&x<LANE[1]+PEG_R)continue;if(!validAt('peg',-1,x,y,PEG_R,bp))o.push({x,y});}return o;};
  // 分數：越符合「上半部、左半邊」條件的位置越優先
  const want=q=>(has_('upper')&&q.y<UPPER_Y?2:0)+(has_('left')&&q.x<180?2:0)-Math.abs(q.y-460)/400;
  const isVal=h=>h.t==='p300'?3:h.t==='dragon'?3:h.t==='bomb'?2:h.t==='p100'?1:0;
  for(let pass=0;pass<4;pass++){
    if(has_('noEff'))bp.holes=bp.holes.filter(h=>h.t!=='ammo'&&h.t!=='time');
    if(has_('maxHoles')){bp.holes.sort((a,b)=>isVal(b)-isVal(a));bp.holes=bp.holes.slice(0,num('maxHoles'));}
    if(!bp.holes.length)bp.holes.push({t:'p100',x:180,y:604});
    if(has_('noBumper'))bp.parts=bp.parts.filter(q=>q.t!=='bumper');
    if(has_('maxParts')){const pri=t=>t==='bumper'?0:1;bp.parts.sort((a,b)=>pri(b.t)-pri(a.t));bp.parts=bp.parts.slice(0,num('maxParts'));}
    if(has_('lane'))bp.pegs=bp.pegs.filter(p=>!inLane(p)); // 先拿掉，下面補回別處
    const keep=q=>(has_('upper')&&q.y<UPPER_Y?1:0)+(has_('left')&&q.x<180?1:0);
    if(has_('maxPegs')&&bp.pegs.length>num('maxPegs')){bp.pegs.sort((a,b)=>keep(b)-keep(a));bp.pegs=bp.pegs.slice(0,num('maxPegs'));}
    const cap=Math.min(PEG_CAP,has_('maxPegs')?num('maxPegs'):PEG_CAP);
    const need=()=>Math.max(has_('minPegs')?num('minPegs')-bp.pegs.length:0,has_('lane')?(bp0.pegs.length-bp.pegs.length):0);
    // 上半部、左半邊不夠：先把不算數的釘子搬過去
    for(const [t,f] of [['upper',p=>p.y<UPPER_Y],['left',p=>p.x<180]]){if(!has_(t))continue;
      let guard=60;while(bp.pegs.filter(f).length<num(t)&&guard--){const sp=spots().filter(f).sort((a,b)=>want(b)-want(a));if(!sp.length)break;
        const mv=bp.pegs.map((p,i)=>[p,i]).filter(([p])=>!f(p)).sort((a,b)=>keep(a[0])-keep(b[0]))[0];
        if(mv&&(bp.pegs.length>=cap||(has_('minPegs')&&bp.pegs.length>=num('minPegs')&&!has_('lane')))){bp.pegs[mv[1]]={x:sp[0].x,y:sp[0].y};}
        else if(bp.pegs.length<cap)bp.pegs.push({x:sp[0].x,y:sp[0].y});else break;}}
    let guard=60;while(need()>0&&bp.pegs.length<cap&&guard--){const sp=spots().sort((a,b)=>want(b)-want(a));if(!sp.length)break;bp.pegs.push({x:sp[0].x,y:sp[0].y});}
    if(conds.every(c=>checkCond(bp,c).ok))break;}
  return bp;}
const NAMEK={hole:'洞口',peg:'釘子',part:'零件'};
const objR=(k,o)=>k==='hole'?HR:k==='peg'?PEG_R:PT[o.t].r;
// 規則檢查：範圍、重疊、擋住砲台
function validAt(kind,idx,x,y,r,bp){const OL=k=>{const b=bp||E.bp;return k==='hole'?b.holes:k==='peg'?b.pegs:b.parts;};
  if(x<r+6||x>W-r-6)return '太靠牆了';
  if(y<ZONE.top+r||y>(kind==='hole'?ZONE.bottom-r+8:ZONE.bottom-30))return '超出彈珠台範圍';
  if(Math.hypot(x-CANNON.x,y-(CANNON.y+6))<30+r+8)return '會擋住砲台';
  for(const K of ['hole','part','peg']){const L=OL(K);for(let k=0;k<L.length;k++){if(K===kind&&k===idx)continue;const o=L[k];
    const gap=K==='hole'||kind==='hole'?(K===kind?12:10):K==='peg'&&kind==='peg'?8:4;
    if(Math.hypot(x-o.x,y-o.y)<r+objR(K,o)+gap)return '離'+NAMEK[K]+'太近';}}
  return null;
}
