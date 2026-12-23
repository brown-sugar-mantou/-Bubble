// 寵物的畫面：寵物頁、關卡視窗的選擇列、局內的大招按鈕、解鎖卡
const petArt=(id,pose)=>'assets/sliced/pets/pet_'+id+'_'+(pose||'idle')+'.webp';
function setPet(id){P.pet=id;persist();}
function renderPets(){const L=$('petList');L.innerHTML='';const now=petNow();
  for(const id of PET_ORDER){const d=PETS[id],open=petOpen(id),c=document.createElement('div');c.className='pet'+(open?'':' lock')+(id===now?' on':'');c.dataset.pet=id;
    c.innerHTML='<img alt="" src="'+petArt(id,id===now?'cheer':'idle')+'"><b>'+d.name+'</b><i>'+d.ult+'</i><span>'+d.desc+'</span>';
    const b=document.createElement('button');b.textContent=!open?'🔒 打倒第 '+petStage(id)+' 關':id===now?'出場中':'帶牠出場';b.disabled=!open||id===now;b.onclick=()=>{setPet(id);renderPets();renderNav();};c.appendChild(b);L.appendChild(c);}}
// 關卡視窗：換一隻帶進去（還沒有寵物就不出現）
function petRow(){const own=PET_ORDER.filter(petOpen);if(!own.length)return null;const box=document.createElement('div');box.className='petRow';
  const fill=()=>{const now=petNow();box.innerHTML='<div></div><span><b>'+PETS[now].ult+'</b>'+PETS[now].desc+'</span>';
    for(const id of own){const b=document.createElement('button');b.className='bare'+(id===now?' on':'');b.setAttribute('aria-label',PETS[id].name);b.setAttribute('aria-pressed',id===now);b.innerHTML='<img alt="" src="'+petArt(id)+'">';b.onclick=()=>{setPet(id);fill();};box.firstChild.appendChild(b);}};
  fill();return box;}
// 局內：外圈是充能，滿了會跳；兩顆點是剩下的次數
let petT=0,petKey='';
function syncPetBtn(dt){const b=$('petBtn'),show=mode==='play'&&(S.state==='play'||S.state==='ending')&&S.pet&&!TUT;
  if(!show){if(petKey){petKey='';petT=0;b.style.display='none';$('petCut').className='';}return;}
  if(S.petCast){S.petCast=0;petT=1.1;const c=$('petCut');c.innerHTML='<img alt="" src="'+petArt(S.pet,'cast')+'"><b>'+PETS[S.pet].ult+'</b>';c.className='';void c.offsetWidth;c.className='go';}
  if(petT>0)petT-=dt;
  const rdy=petReady(),pose=petT>0?'cast':rdy?'cheer':'idle',left=PET_MAX-S.petUses,key=[S.pet,pose,Math.round(S.charge),left,rdy].join();if(key===petKey)return;petKey=key;
  b.style.display='block';b.className='bare'+(rdy?' rdy':'')+(left?'':' out');b.style.setProperty('--c',(left?S.charge:0)+'%');b.disabled=!rdy;
  const i=b.querySelector('img'),src=petArt(S.pet,pose);if(i.getAttribute('src')!==src)i.src=src;b.querySelector('small').textContent='●'.repeat(left)+'○'.repeat(PET_MAX-left);
  if(rdy&&!P.petUsed&&!S.petTip){S.petTip=1;S.banner={t:0,txt:'大招準備好了！',sub:'點左下角的'+PETS[S.pet].name};}}
$('petBtn').onclick=()=>{if(petUlt()&&!P.petUsed){P.petUsed=1;persist();}};
// 打倒前 4 章 Boss：結算時多一張新夥伴卡
function petCard(n){const id=PET_ORDER[n/10-1];if(!id)return '';const d=PETS[id],first=petNow()===id;
  return '<div class="unl newPet"><img alt="" src="'+petArt(id,'cheer')+'"><div><b>新夥伴：'+d.name+'</b>'+d.ult+'：'+d.desc+(first?'<br>消泡泡充能，滿了點左下角':'')+'</div>'+(first?'':'<button data-pet="'+id+'">帶牠出場</button>')+'</div>';}
$('ovU').addEventListener('click',e=>{const b=e.target.closest('button[data-pet]');if(!b)return;setPet(b.dataset.pet);b.textContent='出場中';b.disabled=true;});
for(const id of PET_ORDER)for(const p of ['idle','cast','cheer'])new Image().src=petArt(id,p);
