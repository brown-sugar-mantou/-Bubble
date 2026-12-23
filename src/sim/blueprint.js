// 藍圖：自動修正和擺放檢查
// ===== 自動修正：照關卡條件，幫玩家把藍圖改到符合（不用試跑，直接存）=====
function autoFix(bp0,conds){
  const bp=clone(bp0),has_=t=>conds.some(c=>c.t===t),num=t=>(conds.find(c=>c.t===t)||{}).n;
  const inLane=p=>p.x>LANE[0]-PEG_R&&p.x<LANE[1]+PEG_R;
  const spots=()=>{const o=[];for(let y=ZONE.top+PEG_R+4;y<=ZONE.bottom-30;y+=12)for(let x=PEG_R+WALL_GAP;x<=W-PEG_R-WALL_GAP;x+=12){if(has_('lane')&&x>LANE[0]-PEG_R&&x<LANE[1]+PEG_R)continue;if(!validAt('peg',-1,x,y,PEG_R,bp))o.push({x,y});}return o;};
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
    if(conds.every(c=>checkCond(bp,c).ok))return bp;}
  // 還是排不下：洞口和零件不動，釘子改成整齊的交錯排列（先試寬鬆的間距）
  const most=Math.min(PEG_CAP,has_('maxPegs')?num('maxPegs'):PEG_CAP,Math.max(bp0.pegs.length,num('minPegs')||0)),up=p=>p.y<UPPER_Y,lf=p=>p.x<180;
  for(const sp of [46,42,39,36.5])for(const oy of [0,8,16,24])for(const ox of [0,.5]){const t=Object.assign({},bp,{pegs:[]}),L=[];
    for(let r=0,y=ZONE.top+PEG_R+4+oy;y<=ZONE.bottom-20;y+=sp*.87,r++)for(let x=PEG_R+WALL_GAP+((r+ox*2)%2?sp/2:0);x<=W-PEG_R-WALL_GAP;x+=sp){const p={x:Math.round(x),y:Math.round(y)};if(!(has_('lane')&&inLane(p)))L.push(p);}
    const add=(f,k)=>{while(k>0){const i=L.findIndex(p=>f(p)&&!validAt('peg',-1,p.x,p.y,PEG_R,t));if(i<0)return;t.pegs.push(L.splice(i,1)[0]);k--;}};
    if(has_('left')){add(p=>lf(p)&&up(p),num('left'));add(lf,num('left')-t.pegs.length);}
    if(has_('upper'))add(up,num('upper')-t.pegs.filter(up).length);
    add(()=>true,most-t.pegs.length);if(conds.every(c=>checkCond(t,c).ok))return t;}
  return bp;}
const SNAP=40; // 放不下時最多靠過去多遠
// 自由擺放：放在手指放開的地方，稍微擠到就靠到旁邊；零件和洞口蓋到釘子時，釘子自己讓到最近的空位。放不下回傳 false，藍圖不變
function settle(kind,idx,x,y,bp){const L=kind==='hole'?bp.holes:kind==='peg'?bp.pegs:bp.parts,o=L[idx],r=objR(kind,o),s=nearSpot(kind,idx,x,y,r,bp,SNAP,kind!=='peg');if(!s)return false;
  const t=clone(bp),T=kind==='hole'?t.holes:kind==='peg'?t.pegs:t.parts;T[idx].x=s.x;T[idx].y=s.y;
  if(kind!=='peg'){const hit=t.pegs.map((p,i)=>i).filter(i=>Math.hypot(t.pegs[i].x-s.x,t.pegs[i].y-s.y)<r+PEG_R+gapOf(kind,'peg')),mv=hit.map(i=>t.pegs[i]);t.pegs=t.pegs.filter((p,i)=>!hit.includes(i));
    for(const p of mv){const q=nearSpot('peg',-1,p.x,p.y,PEG_R,t,400,false);if(!q)return false;t.pegs.push(Object.assign({},p,q));}}
  bp.holes=t.holes;bp.parts=t.parts;bp.pegs=t.pegs;return true;}
