// 進度存檔（只存在這台裝置的瀏覽器）
// ===== 進度存檔 =====
function defaultPegs(){const out=[];for(let r=0;r<5;r++){const n=r%2?6:7;for(let c=0;c<n;c++){if(r===4&&c===3)continue;out.push({x:r%2?55+c*50:30+c*50,y:378+r*41});}}return out;}
function defaultBp(){return {holes:[{t:'p100',x:110,y:604},{t:'p100',x:250,y:604}],pegs:defaultPegs(),parts:[],last:0};}
function defaultProg(){return {v:2,t:0,tut:0,coins:0,bonusStars:0,stars:{},owned:{p100:2,p300:0,ammo:0,time:0,bomb:0,bumper:0,flip:0,magnet:0,gem:0,spinner:0},lv:{p100:1,p300:1,ammo:1,time:1,bomb:1},bps:[defaultBp()]};}
const SAVE_KEY='bubblePin.v1';
let ON_SAVED=null; // 存檔後通知畫面（main.js 設定）
let P=defaultProg(),localOK=false;
// 舊版遊戲的存檔不搬移，直接清掉
const OLD_SAVE_KEYS=['bubble_incremental_save_v3','bubble_incremental_save_v2','bubble_incremental_phase1_save_v1'];
function clearOldSaves(){for(const k of OLD_SAVE_KEYS)try{localStorage.removeItem(k);}catch(e){}}
// 存檔內容缺欄位或型別不對時，用預設值補，其他欄位照留
function repair(o){const d=defaultProg(),kind=v=>Array.isArray(v)?'array':v===null?'null':typeof v;if(kind(o)!=='object')return d;
  const out=Object.assign({},d,o);for(const k in d)if(kind(out[k])!==kind(d[k]))out[k]=d[k];
  out.owned=Object.assign({},d.owned,out.owned);
  out.bps=out.bps.filter(b=>b&&Array.isArray(b.holes)&&b.holes.length&&b.holes.every(h=>h&&HT[h.t])&&Array.isArray(b.pegs)&&(!b.parts||Array.isArray(b.parts)&&b.parts.every(q=>q&&PT[q.t])));
  if(!out.bps.length)out.bps=d.bps;return out;}
clearOldSaves();
try{const raw=localStorage.getItem(SAVE_KEY);localOK=true;if(raw)P=repair(JSON.parse(raw));}catch(e){}
function persist(){P.t=Date.now();
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(P));localOK=true;}catch(e){localOK=false;}
  if(ON_SAVED)ON_SAVED();}
function normalize(){
  if(P&&P.tut==null)P.tut=P.stars&&Object.keys(P.stars).length?1:0; // 舊存檔有進度就跳過新手關
  if(P&&P.owned&&(P.owned.p100||0)<2)P.owned.p100=2; // 開局就有 2 個 100 分洞
  P.abyss=Object.assign({best:100,cp:101},P.abyss||{});P.pearls=P.pearls||0;P.hstars=P.hstars||{};P.pb=P.pb||{};P.daily=Object.assign({last:0,done:0,streak:0,best:{}},P.daily||{});P.owned.dragon=P.owned.dragon||0;P.owned.vortex=P.owned.vortex||0;
  // v1→v2：彈珠台上緣從 334 移到 360，舊藍圖整體等比往下壓
  if((P.v||1)<2){const f=y=>Math.round(ZONE.top+(y-334)*(ZONE.bottom-ZONE.top)/(650-334));
    P.bps.forEach(b=>{for(const L of [b.pegs,b.parts||[],b.holes])L.forEach(o=>{o.y=f(o.y);});});P.v=2;}
  P.owned=Object.assign({bumper:0,flip:0,magnet:0,gem:0,spinner:0},P.owned);P.bps.forEach(b=>{if(!b.parts)b.parts=[];});while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[0]));}
normalize();
