// 魔法徽章：用金幣買，最多裝 3 顆（星星開格子）。效果寫在 bubbles.js、marbles.js、pets.js，用 hasBadge() 判斷
const BADGES={
  gold:{name:'連擊淘金',desc:'連擊 3 次起，消除 +5 金幣',price:1500},
  wall:{name:'神射手反彈',desc:'反彈後消除，彈珠變金色',price:2000},
  slide:{name:'雪崩',desc:'一次掉 6 顆，多 1 顆彈珠',price:3000},
  spark:{name:'煙火',desc:'連擊到 5 送炸彈，每關一次',price:3500},
  cheer:{name:'夥伴應援',desc:'寵物充能快 45%',price:4500},
  ammo:{name:'滿載彈藥',desc:'每關多 2 發泡泡',price:6000}};
const BADGE_ORDER=Object.keys(BADGES),BADGE_AT=[40,90,140];
const badgeSlots=()=>BADGE_AT.filter(s=>totalStars()>=s).length;
const badgesOn=()=>P.badges.on.slice(0,badgeSlots());
const hasBadge=id=>!!S.badges&&S.badges.includes(id);
