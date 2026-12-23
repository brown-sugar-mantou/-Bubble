// 徽章頁：上面 3 格是裝上的，下面買和裝
const badgeArt=id=>'assets/sliced/ui/badges/badge_'+id+'.webp';
function renderBadges(){const B=P.badges,n=badgeSlots(),on=badgesOn(),T=$('bSlots'),L=$('bList');
  $('bCoins').textContent='🪙 '+P.coins;$('bStars').textContent='⭐ '+totalStars();T.innerHTML=L.innerHTML='';
  const save=()=>{persist();renderBadges();},off=id=>{B.on=on.filter(x=>x!==id);save();};
  BADGE_AT.forEach((s,i)=>{const id=on[i],b=document.createElement('button');b.className='bare'+(id?'':' empty');b.disabled=!id;b.innerHTML=id?'<img alt="" src="'+badgeArt(id)+'"><b>'+BADGES[id].name+'</b>':'<i class="cup"></i><b>'+(i<n?'空格':'⭐ '+s+' 開放')+'</b>';
    if(id){b.setAttribute('aria-label','卸下'+BADGES[id].name);b.onclick=()=>off(id);}T.appendChild(b);});
  for(const id of BADGE_ORDER){const d=BADGES[id],own=B.own[id],is=on.includes(id),r=document.createElement('div');r.className='row'+(is?' on':'');r.dataset.badge=id;
    r.innerHTML='<img alt="" src="'+badgeArt(id)+'"><div><b>'+d.name+'</b><span>'+d.desc+'</span></div>';const b=document.createElement('button');
    if(!own){b.textContent=n?'🪙 '+d.price.toLocaleString():'🔒';b.disabled=!n||P.coins<d.price;b.onclick=()=>{P.coins-=d.price;B.own[id]=1;if(on.length<n)B.on=[...on,id];save();};} // 有空格就直接裝上
    else if(is){b.textContent='卸下';b.className='ghost';b.onclick=()=>off(id);}
    else{b.textContent=on.length<n?'裝上':'格子滿了';b.className='sec';b.disabled=on.length>=n;b.onclick=()=>{B.on=[...on,id];save();};}
    r.appendChild(b);L.appendChild(r);}}
