// 機台工坊
// ===== 工坊 =====
let E=null;
function openWorkshop(i,cst){
  i=Math.min(i||0,bpSlots()-1);if(cst==null)cst=E?E.cst:0;const tr=cst?traitOf(cst):'none';
  E={i,cst,back:E?E.back:null,bp:clone(P.bps[i]),trait:tr,tool:'move',drag:null,balls:[],spawnLeft:0,spawnT:0,hit:0,miss:0,trialOK:false,dirty:false,msg:'拖曳換位置',bad:false};
  mode='edit';idleBoard();applyLayout(E.bp,E.trait);showPanel('ed');renderEd();
}
const objList=k=>k==='hole'?E.bp.holes:k==='peg'?E.bp.pegs:E.bp.parts;
function usedOf(t){return (HT[t]?E.bp.holes:E.bp.parts).filter(h=>h.t===t).length;}
function invBtn(t,d,dis,fn){const b=document.createElement('button');b.className='ghost';
  b.innerHTML='<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:'+d+';border:2px solid #5a3f2a;margin-right:3px"></span>'+(HT[t]||PT[t]).name+' '+usedOf(t)+'/'+(P.owned[t]||0);
  b.disabled=dis;b.onclick=fn;return b;}
function renderEd(){
  const tabs=$('edTabs');tabs.innerHTML='';
  for(let k=0;k<Math.max(3,bpSlots());k++){const b=document.createElement('button');b.textContent='藍圖 '+(k+1);b.className=k===E.i?'':'ghost';b.style.cssText='padding:4px 8px;min-height:34px;font-size:12px';
    if(k>=bpSlots()){b.disabled=true;b.textContent='🔒 '+(k+1);}else b.onclick=()=>{if(k===E.i)return;ifSaved('切換藍圖',()=>openWorkshop(k));};tabs.appendChild(b);}
  $('edCount').textContent='洞 '+E.bp.holes.length+'/'+holeCap()+'・零件 '+E.bp.parts.length+'/'+partCap()+'・釘 '+E.bp.pegs.length+'/'+PEG_CAP+(has('pegs')?'':'（⭐'+FEAT.find(f=>f.id==='pegs').s+' 可增減釘子）');
  // 從每日挑戰過來時，只對照每日那一關
  const sel=$('edTrait'),DY=!!(DAILY&&E.back);sel.innerHTML='';const top=Math.max(E.cst,Math.min(MAX_STAGE,maxStage()+1));
  for(let k=0;k<=top;k++){if(DY&&k&&k!==E.back.n)continue;const o=document.createElement('option');o.value=k;o.textContent=k?(DY?'每日挑戰 ':'第 '+k+' 關 ')+(traitOf(k)==='none'?'':TRAITS[traitOf(k)].icon):'自由試跑';sel.appendChild(o);}
  sel.value=E.cst;
  const conds=E.cst?stageConds(E.cst):[];
  $('edCond').innerHTML=E.cst?(TRAITS[E.trait].icon+' '+TRAITS[E.trait].name+(conds.length?'・':'')+conds.map(c=>{const r=checkCond(E.bp,c);return '<span style="color:'+(r.ok?'#2f5a22':'#9b2f1c')+'">'+(r.ok?'✅':'❌')+r.txt+'</span>';}).join('・')):'';
  const inv=$('edInv'),sl=inv.scrollLeft;inv.innerHTML='';
  for(const t of HT_ALL)if(P.owned[t])inv.appendChild(invBtn(t,HT[t].ring,usedOf(t)>=P.owned[t]||E.bp.holes.length>=holeCap(),()=>addObj('hole',t)));
  for(const t of PT_ALL)if(P.owned[t])inv.appendChild(invBtn(t,PT[t].col,usedOf(t)>=P.owned[t]||E.bp.parts.length>=partCap(),()=>addObj('part',t)));
  inv.scrollLeft=sl;
  const md=$('edModes');md.innerHTML='';
  const tools=[['move','移動'],['peg','加釘子'],['del','移除']];if(P.owned.flip)tools.splice(1,0,['rot','旋轉導流板']);
  const tips={move:'拖曳換位置',rot:'點導流板，每點一下轉 15°',peg:'點空地加一根釘子',del:'點物件把它移除'};
  for(const [id,l] of tools){const b=document.createElement('button');b.textContent=l;b.className=E.tool===id?'on':'ghost';
    if(id==='peg'&&!has('pegs'))b.disabled=true;b.onclick=()=>{E.tool=id;msg(tips[id]);renderEd();};md.appendChild(b);}
  const m=$('edMsg');m.textContent=E.msg;m.className=E.bad?'bad':E.good?'good':'';
  const tr=$('edTrial');tr.disabled=E.spawnLeft>0||E.balls.length>0;tr.textContent=tr.disabled?'試跑中…':'試跑 20 顆';
  const sv=$('edSave');sv.disabled=!E.dirty||!E.trialOK;sv.textContent=E.dirty&&!E.trialOK?'存檔（先試跑）':'存檔';
}
function msg(t,bad,good){E.msg=t;E.bad=!!bad;E.good=!!good;const m=$('edMsg');m.textContent=t;m.className=bad?'bad':good?'good':'';}
function changed(){E.dirty=true;E.trialOK=false;applyLayout(E.bp,E.trait);renderEd();}
function addObj(kind,t){
  const r=kind==='hole'?HR:PT[t].r;
  for(let y=ZONE.bottom-r;y>=ZONE.top+r;y-=6)for(let x=r+10;x<=W-r-10;x+=6){
    const xx=(y/6|0)%2?W-x:x;if(!validAt(kind,-1,xx,y,r)){objList(kind).push(kind==='hole'?{t,x:xx,y}:{t,x:xx,y,a:t==='flip'?0.52:0});changed();msg('');return;}}
  // 沒有現成的空位：從中間往外找，讓釘子讓開
  const L=objList(kind);L.push(kind==='hole'?{t,x:180,y:520}:{t,x:180,y:520,a:t==='flip'?0.52:0});
  for(const [x,y] of [[180,520],[90,520],[270,520],[180,420],[90,420],[270,420],[60,600],[300,600]])if(settle(kind,L.length-1,x,y,E.bp)){changed();msg('');return;}
  L.pop();msg('沒有空位',true);
}
function hitTest(q){
  let i=E.bp.parts.findIndex(o=>Math.hypot(q.x-o.x,q.y-o.y)<PT[o.t].r+6);if(i>=0)return ['part',i];
  i=E.bp.holes.findIndex(h=>Math.hypot(q.x-h.x,q.y-h.y)<HR+8);if(i>=0)return ['hole',i];
  i=E.bp.pegs.findIndex(p=>Math.hypot(q.x-p.x,q.y-p.y)<14);if(i>=0)return ['peg',i];
  return null;
}
function edDown(q){
  if(q.y<ZONE.top-10)return;
  const hit=hitTest(q);
  if(E.tool==='del'){if(!hit)return;const [k,i]=hit;
    if(k==='hole'&&E.bp.holes.length<=1)return msg('至少要留 1 個洞口',true);
    if(k==='peg'&&!has('pegs'))return msg('⭐'+FEAT.find(f=>f.id==='pegs').s+' 可增減釘子',true);
    objList(k).splice(i,1);changed();msg('');return;}
  if(E.tool==='rot'){if(!hit||hit[0]!=='part'||E.bp.parts[hit[1]].t!=='flip')return msg('點導流板才能旋轉',true);
    const o=E.bp.parts[hit[1]],st=Math.PI/12,lim=Math.PI*5/12;o.a=Math.round((o.a||0)/st)*st+st;if(o.a>lim+0.01)o.a=-lim;
    changed();msg('導流板角度 '+Math.round(o.a*180/Math.PI)+'°');return;}
  if(E.tool==='peg'&&!hit){
    if(E.bp.pegs.length>=PEG_CAP)return msg('釘子最多 '+PEG_CAP+' 根',true);
    const x=Math.round(q.x),y=Math.round(q.y),s=nearSpot('peg',-1,x,y,PEG_R,E.bp,18);if(!s)return msg('這裡不能放：'+validAt('peg',-1,x,y,PEG_R),true);
    E.bp.pegs.push(s);changed();msg('');return;}
  if(hit){const o=objList(hit[0])[hit[1]];E.drag={kind:hit[0],idx:hit[1],ox:o.x,oy:o.y};}
}
function edMove(q){if(!E.drag)return;const o=objList(E.drag.kind)[E.drag.idx];o.x=Math.round(q.x);o.y=Math.round(q.y);
  const k=E.drag.kind,r=objR(k,o),free=k!=='peg';E.drag.why=nearSpot(k,E.drag.idx,o.x,o.y,r,E.bp,SNAP,free)?null:validAt(k,E.drag.idx,o.x,o.y,r,free?Object.assign({},E.bp,{pegs:[]}):E.bp);applyLayout(E.bp,E.trait);}
function edUp(){if(!E.drag)return;const d=E.drag,o=objList(d.kind)[d.idx];E.drag=null;
  if(o.x===d.ox&&o.y===d.oy)return;
  const why=validAt(d.kind,d.idx,o.x,o.y,objR(d.kind,o)),x=o.x,y=o.y;if(!settle(d.kind,d.idx,x,y,E.bp)){o.x=d.ox;o.y=d.oy;applyLayout(E.bp,E.trait);msg('放不下：'+why,true);return;}
  changed();msg('');}
function startTrial(){applyLayout(E.bp,E.trait);E.balls=[];E.hit=0;E.miss=0;E.gem=0;E.spawnLeft=20;E.spawnT=0;msg('');renderEd();}
function stepEdit(dt){
  if(E.spawnLeft>0){E.spawnT-=dt;if(E.spawnT<=0){E.spawnT=0.15;E.spawnLeft--;E.balls.push({x:30+Math.random()*300,y:ZONE.top-20,vx:(Math.random()-.5)*60,vy:20});}}
  const had=E.balls.length;
  stepMarbles(E.balls,dt,()=>{E.hit++;},()=>{E.miss++;},q=>{if(q.t==='gem')E.gem=(E.gem||0)+1;});
  if(had&&!E.balls.length&&E.spawnLeft===0){E.trialOK=true;
    E.msg='20 顆進洞 '+E.hit+' 顆'+(E.gem?'・寶石 '+E.gem+' 次':'');E.bad=false;E.good=true;renderEd();}
}
// 還沒存檔就要離開：先問一次（網頁內的視窗；有些環境不支援瀏覽器自己的確認視窗）
function ifSaved(what,go){if(!E.dirty)return go();showOver('還沒存檔','改過的地方不會留下來。',[['繼續編輯',hideOver],['不存，'+what,()=>{hideOver();go();},'ghost']]);}
function saveBp(){E.bp.last=P.bps[E.i].last||0;P.bps[E.i]=clone(E.bp);E.dirty=false;persist();E.msg='已存檔';E.good=true;E.bad=false;renderEd();}
