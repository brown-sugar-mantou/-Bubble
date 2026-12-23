// 音效和音樂：播放 assets/audio/ 裡的樂器錄音（清單在 audiodata.js）。可以換音樂、換音效套組，都是用到才下載
const SONGS={A:'夜市輕快',B:'放鬆慢調',C:'復古搖擺',D:'海邊度假',E:'午後鋼琴',F:'廟會熱鬧'},KITS={classic:'經典台',wood:'木琴',bell:'鈴鐺',water:'水泡'};
const AUDIO=(()=>{
  let ctx=null,sfx=null,mus=null,KIT=null,src=null,timer=0,voices=0,off=0;const last={},bytes={},songs={},busy={};
  const on=()=>P.snd!==0,bgm=()=>P.bgm!==0,MARK=.1; // 音效檔 .1 秒的地方有一個記號，用來對齊
  // 下載：失敗就忘掉，下次點畫面再試
  const get=u=>bytes[u]||(bytes[u]=fetch(u).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).catch(e=>{delete bytes[u];throw e;}));
  const dec=async(c,u)=>{const b=(await get(u)).slice(0);return new Promise((ok,no)=>c.decodeAudioData(b,ok,no));};
  async function openKit(c,k){const f=AUDIO_FILES.kit[k],b=await dec(c,f.url),d=b.getChannelData(0),n=Math.min(d.length,Math.floor(b.sampleRate*.21));let i=0;while(i<n&&Math.abs(d[i])<.3)i++;return {k,b,map:f.map,sh:i<n?i/b.sampleRate-MARK:0};}
  function wire(c,out){const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;comp.attack.value=.003;comp.release.value=.16;comp.connect(out);const s=c.createGain(),m=c.createGain();s.gain.value=1.4;m.gain.value=0;s.connect(comp);m.connect(comp);return [s,m];}
  // 播一個聲音：g 音量、r 音高倍率、d 幾秒後、x 盤面左右位置
  function v(n,g=.5,r=1,d=0,x=null){const m=KIT&&KIT.map[n];if(!m||voices>=26)return;const s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=KIT.b;s.playbackRate.value=r;a.gain.value=g;s.connect(a);
    if(x!=null&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,(x-180)/260));a.connect(p);p.connect(sfx);}else a.connect(sfx);
    voices++;s.onended=()=>{voices--;};s.start(ctx.currentTime+d+off,Math.max(0,m[0]+KIT.sh),m[1]);}
  const gap=(k,sec)=>{const t=ctx.currentTime+off;if(t-(last[k]??-9)<sec)return false;last[k]=t;return true;};
  const jit=(a=.05)=>1+(Math.random()*2-1)*a,pick=n=>n+(1+Math.floor(Math.random()*3)),note=(i,g,d=0,x=null)=>v('n'+Math.max(0,Math.min(10,i)),g,1,d,x);
  let run=0;const climb=()=>{const t=ctx.currentTime+off;run=t-(last.run??-9)<1.6?Math.min(10,run+1):0;last.run=t;return run;}; // 接連進洞，音越來越高
  const S_={
    shoot:()=>v('shoot',.4,jit(.04)),swap:()=>{v('woodhi',.22);v('woodhi',.2,1.2,.06);},stick:x=>v('stick',.34,jit(),0,x),
    pop:(x,y,combo,n)=>{const k=Math.min(6,n),b=Math.min(1.5,1+(combo-1)*.07);for(let i=0;i<k;i++)v('pop'+(i%3+1),.38,b*(1+i*.03),i*.04,x);if(combo>1)note(combo-1,.24,.03,x);},
    ice:x=>v('ice',.24,jit(),0,x),marble:x=>{if(gap('marble',.05))v('peg2',.13,.8,0,x);},
    peg:(x,y,sp)=>{if(sp>60&&gap('peg',.03))v(pick('peg'),Math.min(.2,.035+sp/3400),jit(.07),0,x);},
    wood:x=>{if(gap('wood',.05))v('wood',.24,jit(.08),0,x);},bumper:x=>{if(gap('bumper',.05))v('bump',.34,jit(.03),0,x);},gem:x=>{v('ice',.2,1.1,0,x);note(7,.2,.02,x);},
    hole:(x,y,ho,gold)=>{v('wood',.26,.8,0,x);const r=climb(),big=ho.pts>=300;note(r,.36,.03,x);if(big){note(r+2,.26,.1,x);note(r+3,.26,.17,x);}if(gold)v('coin',.26,1,.06,x);if(ho.eff==='ammo'){v('pop1',.3,1,.05,x);v('pop3',.3,1,.12,x);}},
    lost:x=>v('stick',.26,.7,0,x),
    boom:(x,y,i)=>v('boom',.46,1.1-i*.1,i*.08,x),bomb:x=>v('boom',.56,jit(.06),0,x),cannon:x=>{if(gap('cannon',.06))v('boom',.36,1.3,0,x);},
    bossHit:x=>{if(gap('bh',.06))v('thump',.46,jit(),0,x);},guard:x=>v('ice',.3,.75,0,x),bossWarn:()=>v('warn',.4),bossDive:x=>v('dive',.32,1,0,x),
    bossDown:x=>{v('boom',.56,.85,0,x);v('win',.36,1,.15);},crab:()=>v('crab',.28),petReady:()=>v('ready',.3),ult:()=>v('ult',.42),
    goal:(x,y,id)=>{const r=climb();if(id==='lantern')v('ice',.17,.9+r*.05,0,x);else if(id==='fish'){v('pop2',.3,1.25,0,x);note(r,.3,.04,x);}else{[3,5,8].forEach((n,i)=>note(n,.34,i*.08,x));v('coin',.24,1,.1,x);}},cell:x=>v('ready',.18,1.15,.05,x),keyOut:x=>{v('ice',.26,1.2,0,x);note(8,.26,.05,x);},
    row:()=>v('wood',.26,.75),clear:()=>[0,3,5].forEach((n,i)=>note(n,.34,i*.07)),
    win:()=>{v('win',.44);v('coin',.24,1,.5);},lose:()=>v('lose',.34),star:i=>note([3,5,8][i],.42),click:()=>v('click',.22),buy:()=>v('cash',.4)};
  // 音樂：前後各多留 .5 秒，中間一段無縫循環
  const GAIN=()=>mode==='play'&&!S.paused?.3:.45;
  function quiet(){if(!src)return;const {s,g}=src;src=null;g.gain.setTargetAtTime(0,ctx.currentTime,.08);s.stop(ctx.currentTime+.5);}
  function spin(c,b,k,out){const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;s.loopStart=.5;s.loopEnd=Math.min(b.duration,.5+AUDIO_FILES.song[k].len);s.connect(g);g.connect(out);s.start(0,.5);return {k,s,g};}
  function music(){if(!ctx)return;const k=P.song;if(!bgm()){quiet();clearInterval(timer);timer=0;return;}
    if(src&&src.k===k)return;quiet();const b=songs[k];
    if(b){src=spin(ctx,b,k,mus);mus.gain.setTargetAtTime(GAIN(),ctx.currentTime,.3);if(!timer)timer=setInterval(()=>{if(ctx.state==='running')mus.gain.setTargetAtTime(GAIN(),ctx.currentTime,.4);},400);return;}
    if(busy[k])return;busy[k]=1;dec(ctx,AUDIO_FILES.song[k].url).then(b=>{for(const o in songs)delete songs[o];songs[k]=b;delete busy[k];music();},()=>{delete busy[k];}); // 只留一首在記憶體
  }
  let kitJob='';
  async function kit(then){const k=P.kit;if(!ctx||!on())return;if(KIT&&KIT.k===k){if(then)then();return;}if(kitJob===k)return;kitJob=k;
    try{const o=await openKit(ctx,k);if(P.kit===k){KIT=o;if(then)then();}}catch(e){}if(kitJob===k)kitJob='';}
  // 手機要先點一下才准出聲；切到背景就停，回來再接
  function wake(){if(document.hidden||(!on()&&!bgm()))return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ctx){try{ctx=new A();[sfx,mus]=wire(ctx,ctx.destination);}catch(e){ctx=null;return;}}if(ctx.state!=='running')ctx.resume().catch(()=>{});kit();music();}
  if(on())setTimeout(()=>{if(on())get(AUDIO_FILES.kit[P.kit].url).catch(()=>{});},1500); // 音效先抓好，第一下就有聲音
  function demo(){const L=[[0,'shoot'],[.35,'pop',180,0,1,3],[.75,'peg',120,0,500],[.88,'peg',160,0,420],[1.03,'peg',210,0,460],[1.2,'bumper',240],[1.5,'hole',180,0,{pts:100}],[1.75,'hole',180,0,{pts:300}]];delete last.run;for(const k in last)delete last[k];for(const [t,n,...a] of L){off=t;S_[n](...a);}off=0;for(const k in last)delete last[k];}
  return {wake,play(n,...a){if(on()&&ctx&&ctx.state==='running'&&S_[n])S_[n](...a);},
    set(k,val){P[k]=val?1:0;persist();if(val)wake();music();},
    song(k){P.song=k;P.bgm=1;persist();wake();},kit(k){P.kit=k;P.snd=1;persist();wake();kitJob='';kit(demo);},
    hide(){if(!ctx)return;if(document.hidden)ctx.suspend().catch(()=>{});else wake();},
    get state(){return {ctx:ctx&&ctx.state,voices,music:!!src&&ctx.state==='running',song:src&&src.k,kit:KIT&&KIT.k};},names:Object.keys(S_),
    // 檢查用：把一段聲音算成波形
    async offline(sec,list,song,k='classic'){const o=new OfflineAudioContext(2,sec*44100,44100),K=await openKit(o,k),b=song&&await dec(o,AUDIO_FILES.song[song].url),keep=[ctx,sfx,mus,KIT,voices];try{ctx=o;KIT=K;[sfx,mus]=wire(o,o.destination);voices=-999;mus.gain.value=.45;for(const [t,n,...a] of list){off=t;S_[n](...a);}for(const q in last)delete last[q];off=0;if(b)spin(o,b,song,mus);}finally{[ctx,sfx,mus,KIT,voices]=keep;off=0;}return o.startRendering();}};
})();
for(const e of ['pointerdown','pointerup','touchend','keydown'])addEventListener(e,()=>AUDIO.wake(),{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>AUDIO.hide());
// 按鈕聲：錢變少就是買東西；換音效的按鈕自己會示範，不加按鈕聲
{let c0=0;addEventListener('click',()=>{c0=P.coins+(P.pearls||0)*1e6;},true);addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b&&!b.dataset.kit)AUDIO.play(P.coins+(P.pearls||0)*1e6<c0?'buy':'click');});}
// 設定視窗和暫停視窗共用：滑動開關＋一行選單（按一下換下一個並馬上播；關著時按選單會順便打開）
function sndBtns(box){const draw=()=>{box.innerHTML='';const add=(cls,html,data,fn)=>{const b=document.createElement('button');b.className='bare '+cls;b.innerHTML=html;Object.assign(b.dataset,data);b.onclick=()=>{const f=Object.keys(data)[0];fn();draw();const n=box.querySelector(f==='k'?'[data-k="'+data.k+'"]':'[data-'+f+']');if(n)n.focus({preventScroll:true});};box.appendChild(b);return b;};
    for(const [k,t,L,key,sub,cur,set] of [['bgm','音樂',SONGS,'song','曲目',P.song,AUDIO.song],['snd','音效',KITS,'kit','音色',P.kit,AUDIO.kit]]){const ids=Object.keys(L),live=P[k]!==0;
      const b=add('sw','<b>'+t+'</b><i>'+(live?'開':'關')+'</i>',{k},()=>AUDIO.set(k,!live));b.setAttribute('role','switch');b.setAttribute('aria-checked',live);b.setAttribute('aria-label',t);
      add('swPick'+(live?'':' off'),'<span>'+sub+'</span><b>'+L[cur]+'</b><em>▸</em>',{[key]:cur},()=>set(ids[(ids.indexOf(cur)+1)%ids.length]));}};draw();}
