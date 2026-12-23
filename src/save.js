// 進度存檔（只存在這台裝置的瀏覽器）
// ===== 進度存檔 =====
function defaultPegs(){const out=[];for(let r=0;r<5;r++){const n=r%2?6:7;for(let c=0;c<n;c++){if(r===4&&c===3)continue;out.push({x:r%2?55+c*50:30+c*50,y:378+r*41});}}return out;}
function defaultBp(){return {holes:[{t:'p100',x:110,y:604},{t:'p100',x:250,y:604}],pegs:defaultPegs(),parts:[],last:0};}
function defaultProg(){return {v:2,t:0,tut:0,coins:0,bonusStars:0,stars:{},owned:{p100:2,p300:0,ammo:0,time:0,bomb:0,bumper:0,flip:0,magnet:0,gem:0,spinner:0},lv:{p100:1,p300:1,ammo:1,time:1,bomb:1},bps:[defaultBp()],skin:'retro',skins:{retro:1},snd:1,bgm:1,song:'A',kit:'classic',badges:{own:{},on:[]}};}
const SAVE_KEY='bubblePin.v1';
let ON_SAVED=null; // 存檔後通知畫面（main.js 設定）
let P=defaultProg(),localOK=false;
// 舊版遊戲的存檔不搬移，直接清掉
const OLD_SAVE_KEYS=['bubble_incremental_save_v3','bubble_incremental_save_v2','bubble_incremental_phase1_save_v1'];
function clearOldSaves(){for(const k of OLD_SAVE_KEYS)try{localStorage.removeItem(k);}catch(e){}}
// 讀存檔時逐項檢查：缺的、壞的用預設值補，好的照留（壞掉的存檔不能讓遊戲打不開）
function repair(o){const d=defaultProg(),isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v),own=(m,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(m,k);if(!isO(o))return d;
  const num=(v,def,lo=0,hi=1e12)=>{if(v===null||v===''||typeof v==='boolean'||typeof v==='object')return def;v=Math.floor(Number(v));return Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):def;};
  // 編號→數字的表（星數、Boss、每日最高分）：編號要是正整數，數字夾在範圍內
  const nums=(m,hi)=>{const r={};if(isO(m))for(const k in m)if(/^[1-9]\d*$/.test(k)){const v=num(m[k],0,0,hi);if(v>0)r[k]=v;}return r;};
  const named=(m,def,keys,lo)=>{const r=Object.assign({},def);if(isO(m))for(const k of keys)if(k in m)r[k]=num(m[k],def[k]||lo,lo,999);return r;};
  const at=(x,T)=>isO(x)&&Number.isFinite(x.x)&&Number.isFinite(x.y)&&x.x>0&&x.x<W&&x.y>0&&x.y<H&&(!T||own(T,x.t));
  const out=Object.assign({},d,o);
  for(const k of ['coins','bonusStars','pearls','t'])out[k]=num(o[k],0,0,1e15);out.dayOff=num(o.dayOff,0,0,9999);out.v=num(o.v,1,1,9);
  out.stars=nums(o.stars,3);out.hstars=nums(o.hstars,3);out.bossKills=nums(o.bossKills,1);
  out.owned=named(o.owned,d.owned,HT_ALL.concat(PT_ALL),0);out.lv=named(o.lv,d.lv,HT_ALL.concat(PT_ALL),1);
  out.tut=o.tut==null?null:num(o.tut,0,0,1);delete out.spd; // 以前可以調彈珠速度，現在統一
  if(!['cat','shiba','rabbit','hamster'].includes(o.pet))delete out.pet;out.petUsed=num(o.petUsed,0,0,1);out.snd=num(o.snd,1,0,1);out.bgm=num(o.bgm,1,0,1);if(!['A','B','C','D','E','F'].includes(o.song))out.song='A';if(!['classic','wood','bell','water'].includes(o.kit))out.kit='classic';
  {const b=isO(o.badges)?o.badges:{},w=isO(b.own)?b.own:{};out.badges={own:{},on:[]};for(const k in BADGES)if(own(w,k)&&w[k])out.badges.own[k]=1;
    out.badges.on=[...new Set(Array.isArray(b.on)?b.on:[])].filter(k=>own(BADGES,k)&&out.badges.own[k]).slice(0,BADGE_AT.length);}
  out.pb={};if(isO(o.pb))for(const k in o.pb)if(o.pb[k])out.pb[k]=1;
  out.skins={retro:1};if(isO(o.skins))for(const k in SKINS)if(o.skins[k])out.skins[k]=1;out.skin=own(SKINS,o.skin)&&out.skins[o.skin]?o.skin:'retro';
  const ab=isO(o.abyss)?o.abyss:{},dy=isO(o.daily)?o.daily:{};out.abyss={best:num(ab.best,100,100),cp:num(ab.cp,101,101)};
  out.daily={last:num(dy.last,0),done:num(dy.done,0),streak:num(dy.streak,0),best:nums(dy.best,1e12)};if(dy.clears)out.daily.clears=num(dy.clears,0);
  out.bps=(Array.isArray(o.bps)?o.bps:[]).filter(isO).map(b=>{const L=(v,T)=>(Array.isArray(v)?v:[]).filter(x=>at(x,T));
    return Object.assign({},b,{holes:L(b.holes,HT),pegs:L(b.pegs),parts:L(b.parts,PT).map(q=>Object.assign({},q,{a:Number.isFinite(q.a)?q.a:0})),last:num(b.last,0)});}).filter(b=>b.holes.length);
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
  if((P.v||1)<2){const f=y=>Math.round(PIN_TOP+(y-334)*(ZONE.bottom-PIN_TOP)/(650-334));
    P.bps.forEach(b=>{for(const L of [b.pegs,b.parts||[],b.holes])L.forEach(o=>{o.y=f(o.y);});});P.v=2;}
  P.owned=Object.assign({bumper:0,flip:0,magnet:0,gem:0,spinner:0},P.owned);P.bps.forEach(b=>{if(!b.parts)b.parts=[];tidyPegs(b);});while(P.bps.length<bpSlots())P.bps.push(clone(P.bps[0]));}
normalize();
