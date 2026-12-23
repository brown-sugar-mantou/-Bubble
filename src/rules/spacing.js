// 擺放間距：每根釘子有一圈安全區，圈圈不能重疊，中間一定過得了一顆彈珠，才不會夾住
const GAP=20,WALL_GAP=22,SAFE_R=PEG_R+GAP/2; // 彈珠直徑 18；WALL_GAP=22 是從畫面邊算，扣掉 4 的牆厚剛好 18
const NAMEK={hole:'洞口',peg:'釘子',part:'零件'};
const objR=(k,o)=>k==='hole'?HR:k==='peg'?PEG_R:PT[o.t].r;
const gapOf=(a,b)=>a==='hole'||b==='hole'?(a===b?12:10):GAP; // 洞口會把彈珠收走，不會夾住
// 規則檢查：範圍、重疊、擋住砲台。沒問題回傳 null
function validAt(kind,idx,x,y,r,bp){const b=bp||E.bp,edge=r+(kind==='hole'?6:WALL_GAP);
  if(x<edge||x>W-edge)return '太靠牆了';
  if(y<ZONE.top+r||y>ZONE.bottom-r+8)return '超出彈珠台範圍';
  if(Math.hypot(x-CANNON.x,y-(CANNON.y+6))<30+r+8)return '會擋住砲台';
  for(const K of ['hole','part','peg']){const L=K==='hole'?b.holes:K==='peg'?b.pegs:b.parts,gap=gapOf(K,kind);for(let k=0;k<L.length;k++){if(K===kind&&k===idx)continue;const o=L[k];
    if(Math.hypot(x-o.x,y-o.y)<r+objR(K,o)+gap)return '離'+NAMEK[K]+'太近';}}
  return null;
}
// 離 (x,y) 最近、放得下的位置；free=true 表示先不管釘子（等一下讓釘子讓開）
function nearSpot(kind,idx,x,y,r,bp,max,free){const b=free?Object.assign({},bp,{pegs:[]}):bp;
  if(!validAt(kind,idx,x,y,r,b))return {x,y};
  for(let d=3;d<=max;d+=3)for(let k=0,n=Math.max(8,Math.round(d*1.6));k<n;k++){const a=k/n*Math.PI*2,p=Math.round(x+Math.cos(a)*d),q=Math.round(y+Math.sin(a)*d);if(!validAt(kind,idx,p,q,r,b))return {x:p,y:q};}
  return null;}
// 舊藍圖：太近的釘子移到最近的空位，真的沒位置才拿掉。符合的釘子不動
function tidyPegs(bp){const keep=[],mv=[],b={holes:bp.holes,parts:bp.parts||[],pegs:keep};
  for(const p of bp.pegs)(validAt('peg',-1,p.x,p.y,PEG_R,b)?mv:keep).push(p);
  for(const p of mv){const q=nearSpot('peg',-1,Math.round(p.x),Math.round(p.y),PEG_R,b,400);if(q)keep.push(q);}
  if(mv.length)bp.pegs=keep;}
