// 介面上的小圖示：文字照舊寫 🪙 ★ 🔒，顯示時換成美術圖（文字還在，只是看不到）
const ICONS={'🪙':'icon_coin','🦪':'icon_pearl','⭐':'icon_star_on','★':'icon_star_on','☆':'icon_star_off','🌟':'icon_star_gold','🔒':'icon_lock','✅':'icon_check','❌':'icon_cross','🔥':'icon_flame','🌬':'icon_wind','🕳':'hole_p100','🔹':'hole_p100','✨':'peg_shell','💰':'hole_p300','🪨':'bubble_stone','🗿':'bubble_stone','🌸':'part_bumper','🚫':'hole_ammo','✌️':'ball_soda','🏮':'goal_lantern_on','🎯':'goal_bingo','🍡':'goal_candy','🐟':'goal_fish','🗝':'goal_key'};
BOSSES.forEach((b,i)=>ICONS[b[1]]=BOSS_ART[i]);
const ICON_RE=new RegExp('('+Object.keys(ICONS).join('|')+')','u');
function iconify(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];for(let n;(n=w.nextNode());)if(ICON_RE.test(n.data)&&!n.parentElement.closest('.ic,select,style,script'))L.push(n);
  for(const n of L){const f=document.createDocumentFragment();for(const t of n.data.split(ICON_RE)){if(!t)continue;const k=ICONS[t];if(!k){f.append(t);continue;}
      const i=document.createElement('i');i.className='ic'+(k.startsWith('boss')?' icB':'');i.style.backgroundImage='url('+artUrl(k)+')';i.textContent=t;f.append(i);}
    n.replaceWith(f);}}
for(const id of ['hub','nav','shop','pets','badges','pick','ed','over','coach']){const el=$(id);iconify(el);new MutationObserver(()=>iconify(el)).observe(el,{childList:true,subtree:true,characterData:true});}
// 洞口、零件的小圖（商店、工坊用）
const artImg=(t,cls)=>'<img class="'+cls+'" alt="" src="'+artUrl((HT[t]?'hole_':'part_')+(HOLE_ART[t]||t))+'">';
