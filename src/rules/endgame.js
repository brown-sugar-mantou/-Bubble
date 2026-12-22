// 困難模式、每日挑戰、珍珠商店
// ===== 困難模式（打倒海龍王後開放）：目標 ×1.5、多 1 條藍圖條件、Boss HP ×1.5 且 4 招全開、沒有教學關 =====
let HARD=false,hubHard=false,DAILY=null;
// ===== 每日挑戰（第 30 關後開放）：日期決定規則，所有人同一套規則；目標依自己的進度 =====
const DAILY_RULES={
  holes3:{icon:'🕳',name:'只准 3 個洞',desc:'藍圖最多只能放 3 個洞'},
  noEff:{icon:'🚫',name:'沒有功能洞',desc:'藍圖不能放加泡泡洞、加倍洞'},
  heavy:{icon:'🪨',name:'重力全開',desc:'整場重力加強'},
  stoneRain:{icon:'🗿',name:'石頭雨',desc:'石頭泡泡變得很多'},
  double:{icon:'✌️',name:'彈珠加倍',desc:'泡泡只有 15 發，但每消 3 顆給 2 顆彈珠'},
  goldRush:{icon:'✨',name:'黃金時間',desc:'所有彈珠都是金色（×2），但泡泡只有 16 發'},
};
const DR_KEYS=Object.keys(DAILY_RULES);
function dayKey(off){const d=new Date(Date.now()+((P.dayOff||0)+(off||0))*864e5);return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();}
function dailyOf(){const k=dayKey(),h=hashN(k);const ms=Math.max(30,Math.min(100,maxStage()));const ref=isBoss(ms)?ms-1:ms;
  return {key:k,rule:DR_KEYS[h%DR_KEYS.length],trait:TRAIT_LATE[(h>>>8)%TRAIT_LATE.length],ref,label:(Math.floor(k/100)%100)+'/'+(k%100)};}
const PEARL_SHOP=[
  {id:'dragon',name:'終極洞「龍宮寶箱」',desc:'進洞 +1000 分，下一顆彈珠變金色（×2）。每個藍圖最多放 1 個',price:6,own:()=>P.owned.dragon>0,buy:()=>{P.owned.dragon=1;}},
  {id:'vortex',name:'傳說零件「漩渦」',desc:'半徑 110 內的彈珠會被推向最近的洞，不會擋路。每個藍圖最多放 1 個',price:8,own:()=>P.owned.vortex>0,buy:()=>{P.owned.vortex=1;}},
  {id:'bp4',name:'藍圖第 4 格',desc:'多一台專用機台，給困難模式或深淵用',price:10,own:()=>!!P.pb.bp4,buy:()=>{P.pb.bp4=1;while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[P.bps.length-1]));}},
  {id:'goldRing',name:'外觀：金色洞框',desc:'所有洞口多一圈金色外框（純外觀，不影響數值）',price:3,own:()=>!!P.pb.goldRing,buy:()=>{P.pb.goldRing=1;}},
];
