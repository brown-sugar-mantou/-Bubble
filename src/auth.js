// Google 登入和雲端存檔（自己的網址才有；claude.ai 的遊戲連結擋外部連線，那裡用 cloud.js）
// 原則：不登入也能玩；兩邊都有新進度時一定先問，不直接蓋掉
const AUTH={on:false,user:null,fb:null,ready:false,busy:false,ask:null,err:'',timer:0};
const SYNC_KEY='jiaBubble.sync'; // 這台上次和哪個帳號、哪一版同步
const syncOf=()=>{try{const s=JSON.parse(localStorage.getItem(SYNC_KEY));return s&&s.uid?s:null;}catch(e){return null;}};
const setSync=t=>{try{localStorage.setItem(SYNC_KEY,JSON.stringify({uid:AUTH.user.uid,t}));}catch(e){}};
const fresh=p=>!p.tut&&!Object.keys(p.stars).length;
function authUI(){const on=AUTH.on,u=AUTH.user;$('hGoogle').style.display=on&&!u?'flex':'none';$('hGoogle').disabled=!AUTH.fb||AUTH.busy;$('hWho').textContent=on&&u?(u.name?u.name+'，':'')+'已登入':AUTH.err;$('home').classList.toggle('g',on);
  $('tOut').style.display=on?'block':'none';$('tOut').textContent=u?'登出 Google':'使用 Google 登入';$('tOut').disabled=!AUTH.fb||AUTH.busy;
  if(on&&localOK)$('hSave').textContent=AUTH.err||(u?AUTH.ready?'進度已存到 Google 帳號':'正在同步…':'進度只存在這台裝置');}
function useCloud(c){P=repair(JSON.parse(c.json));P.t=c.t;normalize();curBp=0;try{localStorage.setItem(SAVE_KEY,JSON.stringify(P));}catch(e){}
  setSync(c.t);if(TUT&&P.tut){tutStop();hideOver();showPanel('hub');}else if(curPanel&&curPanel!=='home'&&curPanel!=='ed')showPanel('hub');}
async function push(base){const u=AUTH.user,t=P.t||(P.t=Date.now()),c=await AUTH.fb.save(u.uid,JSON.stringify(P),t,base);if(AUTH.user!==u)return;if(c)return conflict(c);setSync(t);AUTH.ready=true;}
// 兩邊都有進度：等玩家回到選單再問
function conflict(c){AUTH.ready=false;AUTH.ask=c;askLater();}
function askLater(){if(!AUTH.ask)return;if(TUT&&!fresh(P)||!curPanel||curPanel==='ed'||ov.style.display==='flex'){setTimeout(askLater,800);return;}
  const c=AUTH.ask;AUTH.ask=null;const o=repair(JSON.parse(c.json)),line=p=>'⭐ '+Object.values(p.stars).reduce((a,b)=>a+b,0)+'・🪙 '+p.coins.toLocaleString()+'<br><span class="muted">'+(p.t?new Date(p.t).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'')+'</span>';
  showOver('要用哪一份進度？','<b>雲端</b>　'+line(o)+'<br><b>這台裝置</b>　'+line(P)+'<br><span class="muted">沒選到的那一份會被蓋掉</span>',[['用雲端的',()=>{hideOver();useCloud(c);AUTH.ready=true;authUI();}],['用這台的',()=>{hideOver();P.t=Date.now();persistLocal();sync(()=>push(c.t));},'ghost']]);}
const persistLocal=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(P));}catch(e){}};
// 換了帳號，而新帳號還沒有存檔：這台的進度可能是別人的，先問
function askNew(){if(!curPanel||curPanel==='ed'||ov.style.display==='flex'){setTimeout(askNew,800);return;}
  showOver('這個帳號還沒有進度','這台裝置有另一個帳號的進度。',[['從頭開始',()=>{hideOver();P=defaultProg();normalize();P.t=Date.now();persistLocal();showPanel('home');sync(()=>push(0));}],['把這台的存進來',()=>{hideOver();sync(()=>push(0));},'ghost']]);}
async function sync(fn){AUTH.busy=true;AUTH.err='';authUI();try{await fn();}catch(e){AUTH.err='暫時存不到雲端，先存在這台裝置';clearTimeout(AUTH.timer);AUTH.timer=setTimeout(resync,30000);}AUTH.busy=false;authUI();}
async function firstSync(){const u=AUTH.user,c=await AUTH.fb.load(u.uid);if(AUTH.user!==u)return;const s=syncOf(),mine=s&&s.uid===u.uid;
  if(!c){if(s&&!mine&&!fresh(P))return askNew();return push(0);}
  if(fresh(P)||(mine&&(P.t||0)===s.t)){if(!mine||c.t!==s.t)useCloud(c);AUTH.ready=true;return;}
  if(mine&&c.t===s.t)return push(c.t);
  conflict(c);}
function resync(){if(!AUTH.user)return;if(AUTH.ready)flush();else sync(firstSync);}
function flush(){clearTimeout(AUTH.timer);const s=syncOf();if(!AUTH.user||!AUTH.ready||AUTH.busy||!s||P.t===s.t)return;sync(()=>push(s.t)).then(()=>{const n=syncOf();if(AUTH.ready&&!AUTH.err&&n&&P.t!==n.t)later();});}
function later(){clearTimeout(AUTH.timer);AUTH.timer=setTimeout(flush,2500);}
async function login(){if(!AUTH.fb||AUTH.busy)return;AUTH.busy=true;AUTH.err='';authUI();
  try{await AUTH.fb.signIn();}catch(e){const c=String(e&&e.code);AUTH.err=/popup-closed|cancelled/.test(c)?'':/popup-blocked/.test(c)?'瀏覽器擋住了登入視窗，請允許後再試':/unauthorized-domain/.test(c)?'這個網址還沒開放登入':'登入失敗，請再試一次';}
  AUTH.busy=false;authUI();}
(async()=>{if(window.claude||!/^https?:$/.test(location.protocol))return;AUTH.on=true;authUI();
  const old=ON_SAVED;ON_SAVED=()=>{old();authUI();if(AUTH.ready)later();};
  $('hGoogle').onclick=login;$('tOut').onclick=()=>AUTH.user?sync(async()=>{const s=syncOf();if(AUTH.ready&&s&&P.t!==s.t)await push(s.t);await AUTH.fb.logOut();}):login();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});addEventListener('online',resync);
  try{const fb=await import('../vendor/firebase/bridge.js?v=6d657b81');AUTH.fb=fb;fb.watch(u=>{AUTH.user=u;AUTH.ready=false;AUTH.ask=null;clearTimeout(AUTH.timer);authUI();if(u)sync(firstSync);});}catch(e){AUTH.on=false;}authUI();})();
