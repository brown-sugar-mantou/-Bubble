// 零件、洞口、星星解鎖、上限和升級價
// ===== 零件 =====
const PT={
  bumper:{name:'彈簧墊',r:13,price:120,col:'#ef8a9a',maxLv:5,stat:lv=>({kick:420+50*(lv-1)}),desc:s=>'大力彈開彈珠・力道 '+s.kick},
  flip:{name:'導流板',r:26,len:52,price:150,col:'#b07a4a',maxLv:3,stat:lv=>({slide:0.5+0.2*(lv-1)}),desc:s=>'把彈珠導向一邊，可以旋轉'},
  magnet:{name:'磁鐵',r:11,price:220,col:'#c94b4b',maxLv:5,stat:lv=>({rad:55+10*(lv-1),pull:700+150*(lv-1)}),desc:s=>'把半徑 '+s.rad+' 內的彈珠吸過來'},
  gem:{name:'計分寶石',r:11,price:260,col:'#4fb8c4',maxLv:5,grow:1,stat:lv=>({pts:50+25*(lv-1)}),desc:s=>'彈珠穿過 +'+s.pts+' 分'},
  spinner:{name:'旋轉風車',r:24,len:46,price:300,col:'#e0a03c',maxLv:3,stat:lv=>({w:2.4+0.8*(lv-1)}),desc:s=>'把彈珠甩出去（轉速 '+s.w.toFixed(1)+'）'},
};
PT.vortex={name:'漩渦',r:13,price:0,col:'#7b5cc4',maxLv:1,stat:lv=>({rad:110,pull:900}),desc:s=>'把半徑 '+s.rad+' 內的彈珠推向最近的洞'};
const PT_ORDER=['bumper','flip','magnet','gem','spinner'],PT_ALL=PT_ORDER.concat(['vortex']);
function partStats(t){const d=PT[t];return d.stat(Math.min(P.lv[t]||1,lvCap(d)));}
// 等級上限：計分類（100/300 分洞、寶石）= 2 + 打倒的 Boss 數；其他道具固定上限
const kills=()=>Object.keys(P.bossKills||{}).length;
const lvCap=d=>d.grow?2+kills():d.maxLv;
// 升級價格（kind: 'hole'|'part'；lv=目前等級）
// 彈珠台風格：只換外觀，不影響玩法
const SKINS={retro:{name:'傳統彈珠台',price:0},sea:{name:'海洋沙灘',price:1500}};
function upCost(kind,t,lv){const d=kind==='hole'?HT[t]:PT[t];if(d.grow)return Math.round((t==='p300'?420:t==='p100'?225:180)*Math.exp(0.316*(lv-1))/5)*5;return Math.round((kind==='hole'?80:100)*Math.pow(1.7,lv-1));}

// ===== 洞口種類 =====
const HT={
  p100:{name:'100 分洞',ring:'#e9dcc0',price:60, maxLv:5,grow:1,stat:lv=>({pts:100+25*(lv-1)}),label:s=>String(s.pts),desc:s=>'進洞 +'+s.pts+' 分'},
  p300:{name:'300 分洞',ring:'#f2c14e',price:180,maxLv:5,grow:1,stat:lv=>({pts:300+75*(lv-1)}),label:s=>String(s.pts),desc:s=>'進洞 +'+s.pts+' 分'},
  ammo:{name:'加泡泡洞',ring:'#9cc5e8',price:150,maxLv:5,stat:lv=>({pts:60,n:2+lv}),label:s=>'+'+s.n+' 發',desc:s=>'進洞 +'+s.n+' 顆泡泡（每關最多 3 次）'},
  time:{name:'加倍洞',ring:'#7ec4bc',price:170,maxLv:5,stat:lv=>({pts:60,n:2+Math.ceil(lv/2)}),label:s=>'×2 '+s.n+' 顆',desc:s=>'進洞後，接下來 '+s.n+' 顆彈珠進洞分數 ×2（每關最多 3 次）'},
  bomb:{name:'炸彈洞',  ring:'#e07a5f',price:260,maxLv:1,stat:lv=>({pts:60}),label:s=>'炸彈',desc:s=>'進洞後下一發變炸彈'},
};
HT.dragon={name:'龍宮寶箱',ring:'#e8b830',price:0,maxLv:1,stat:lv=>({pts:1000}),label:s=>'寶箱 1000',desc:s=>'進洞 +1000 分，下一顆彈珠變金色（×2）'};
const HT_ORDER=['p100','p300','ammo','time','bomb'],HT_ALL=HT_ORDER.concat(['dragon']);
// ===== 星星解鎖 =====
const FEAT=[
  {s:0,  id:'workshop',txt:'機台工坊'},
  {s:0,  id:'upgrade', txt:'商店：洞口升級'},
  {s:6,  id:'cap3',    txt:'洞口上限 3 個',cap:3},
  {s:6,  id:'shop_p300',txt:'商店：300 分洞'},
  {s:10, id:'shop_bumper',txt:'商店：彈簧墊、零件上限 2 個',pcap:2},
  {s:14, id:'shop_ammo',txt:'商店：加泡泡洞'},
  {s:18, id:'pegs',    txt:'工坊：增減釘子'},
  {s:22, id:'shop_flip',txt:'商店：導流板（可旋轉）'},
  {s:26, id:'cap4',    txt:'洞口上限 4 個',cap:4},
  {s:30, id:'shop_time',txt:'商店：加倍洞'},
  {s:35, id:'bp2',     txt:'藍圖第 2 格'},
  {s:40, id:'badge1',  txt:'徽章第 1 格'},
  {s:42, id:'pupgrade',txt:'商店：零件升級'},
  {s:48, id:'pcap4',   txt:'零件上限 4 個',pcap:4},
  {s:55, id:'shop_bomb',txt:'商店：炸彈洞'},
  {s:62, id:'cap5',    txt:'洞口上限 5 個',cap:5},
  {s:70, id:'shop_magnet',txt:'商店：磁鐵'},
  {s:85, id:'bp3',     txt:'藍圖第 3 格'},
  {s:90, id:'badge2',  txt:'徽章第 2 格'},
  {s:95, id:'pcap6',   txt:'零件上限 6 個',pcap:6},
  {s:105,id:'shop_gem',txt:'商店：計分寶石'},
  {s:115,id:'cap6',    txt:'洞口上限 6 個',cap:6},
  {s:125,id:'shop_spinner',txt:'商店：旋轉風車'},
  {s:140,id:'badge3',  txt:'徽章第 3 格'},
  {s:145,id:'pcap7',   txt:'零件上限 7 個',pcap:7},
  {s:155,id:'pcap8',   txt:'零件上限 8 個',pcap:8},
];
const SHOP_FEAT={p100:'cap3',p300:'shop_p300',ammo:'shop_ammo',time:'shop_time',bomb:'shop_bomb',bumper:'shop_bumper',flip:'shop_flip',magnet:'shop_magnet',gem:'shop_gem',spinner:'shop_spinner'};
const totalStars=()=>Object.values(P.stars).reduce((a,b)=>a+b,0)+P.bonusStars;
const has=id=>{const f=FEAT.find(f=>f.id===id);return !f||totalStars()>=f.s;};
const nextFeat=ts=>FEAT.find(f=>f.s>ts);
const partCap=()=>FEAT.filter(f=>f.pcap&&has(f.id)).reduce((m,f)=>Math.max(m,f.pcap),0);
const holeCap=()=>FEAT.filter(f=>f.cap&&has(f.id)).reduce((m,f)=>Math.max(m,f.cap),2);
const bpSlots=()=>P.pb&&P.pb.bp4?4:has('bp3')?3:has('bp2')?2:1;
const chStars=(n,h)=>{let t=0;const SB=h?P.hstars:P.stars;for(let k=n-9;k<n;k++)t+=SB[k]||0;return t;};
const GATE=15;const gateOK=(n,h)=>n>100||!isBoss(n)||chStars(n,h)>=GATE; // Boss 關：同章前 9 關要有 15 顆星
const maxStage=()=>{let m=0;for(const k in P.stars)if(P.stars[k]>0)m=Math.max(m,+k);return m;};
function holeStats(t){const d=HT[t],lv=Math.min(P.lv[t]||1,lvCap(d)),s=d.stat(lv);s.label=d.label(s);s.ring=d.ring;s.t=t;return s;}
// 照順序解鎖：前一關拿到星星才開；Boss 關還要同章前 9 關湊滿 GATE 顆星
const stageOpen=(n,h)=>(n===1||((h?P.hstars:P.stars)[n-1]||0)>0)&&gateOK(n,h);
