// 音效和音樂：全部用程式合成（敲擊共鳴），開頭算好存成短聲音，之後只負責播放
const AUDIO=(()=>{
  const SR=32000,TAU=Math.PI*2;let ctx=null,sfx=null,mus=null,BUF=null,voices=0,off=0,timer=0,beat=0,nextT=0;const last={};
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(12345); // 雜音固定，每次聽起來一樣
  const mk=(sec,f)=>{const n=Math.floor(sec*SR),a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=f(i/SR,i);let p=0;for(const v of a)p=Math.max(p,Math.abs(v));const fade=Math.min(n,160);for(let i=0;i<n;i++)a[i]*=.9/(p||1)*(i>n-fade?(n-i)/fade:1);return a;};
  // 共鳴：[頻率, 音量, 衰減秒數]…，click＝開頭敲下去的雜音
  const modal=(sec,M,click=0,ct=.002)=>mk(sec,t=>{let v=click*(rnd()*2-1)*Math.exp(-t/ct);for(const [f,a,d] of M)v+=a*Math.sin(TAU*f*t)*Math.exp(-t/d);return v*Math.min(1,t/.0006);});
  const sweep=(sec,f0,f1,d,noise=0)=>{let ph=0;return mk(sec,t=>{ph+=TAU*(f0*Math.pow(f1/f0,Math.min(1,t/d)))/SR;return (Math.sin(ph)+noise*(rnd()*2-1))*Math.min(1,t/.004)*Math.exp(-t/(sec*.32));});};
  const hiss=(sec,lp,d,at=.002)=>{let y=0;return mk(sec,t=>{y+=(rnd()*2-1-y)*lp;return y*Math.min(1,t/at)*Math.exp(-t/d);});};
  // 撥弦：短雜音在延遲線裡繞圈
  const pluck=(sec,f,lp,dk)=>{const n=SR/f,L=Math.floor(n),b=new Float32Array(L+1);let y=0;for(let i=0;i<=L;i++){y+=(rnd()*2-1-y)*lp;b[i]=y;}let k=0;const fr=n-L;return mk(sec,()=>{const a=b[k%(L+1)],c=b[(k+1)%(L+1)],o=a*fr+c*(1-fr);b[k%(L+1)]=(a+c)*.5*dk+(a-c)*.12*dk;k++;return o;});};
  const bright=(sec,d,at)=>{let p=0;return mk(sec,t=>{const w=rnd()*2-1,o=w-p;p=w;return o*Math.min(1,t/at)*Math.exp(-t/d);});};
  const mix=(...L)=>{const n=Math.max(...L.map(([a,,o=0])=>a.length+Math.floor(o*SR))),r=new Float32Array(n);for(const [a,g,o=0] of L){const k=Math.floor(o*SR);for(let i=0;i<a.length;i++)r[i+k]+=a[i]*g;}let p=0;for(const v of r)p=Math.max(p,Math.abs(v));return r.map(v=>v*.9/p);};
  const N={C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.26,F5:698.46,G5:783.99,A5:880,B5:987.77,C6:1046.5,D6:1174.66,E6:1318.51,F6:1396.91,C3:130.81,D3:146.83,E3:164.81,F3:174.61,G3:196,A2:110};
  const PENTA=[0,2,4,7,9,12,14,16,19,21,24].map(s=>Math.pow(2,s/12));
  function build(){return {
    peg:modal(.16,[[2150,1,.03],[3490,.55,.045],[5260,.3,.022],[7400,.12,.015]],.5,.0012),        // 鋼珠碰銅釘
    wood:modal(.16,[[330,1,.035],[790,.5,.02],[1370,.25,.012]],.35,.003),                          // 木頭
    thud:modal(.22,[[120,1,.06],[205,.4,.035]],.12,.004),
    bell:modal(1,[[N.C5,1,.32],[N.C5*2.01,.35,.2],[N.C5*2.76,.3,.12],[N.C5*5.4,.12,.05]],.12,.002),  // 老彈珠台的鐘琴
    box:modal(1.1,[[N.C5,1,.34],[N.C5*2,.22,.22],[N.C5*3.01,.12,.1],[N.C5*6.2,.06,.03]],.03,.001),  // 音樂盒
    bass:modal(.6,[[N.C3,1,.2],[N.C3*2,.4,.12],[N.C3*3,.14,.06]],.03,.003),
    pop:mix([sweep(.11,420,1250,.055),1],[hiss(.05,.7,.008),.28]),
    shoot:mix([hiss(.2,.35,.05,.012),.7],[sweep(.16,210,620,.09),.75],[modal(.12,[[180,1,.03]],.2),.5]),
    stick:mix([sweep(.1,260,150,.06),1],[hiss(.04,.25,.01),.3]),
    boom:mix([hiss(.7,.09,.17,.003),1],[sweep(.5,130,36,.25),.9]),
    glass:modal(.4,[[2637,1,.09],[3951,.6,.07],[5588,.4,.05],[7040,.2,.03]],.35,.004),
    coin:mix([modal(.5,[[1976,1,.05],[3950,.3,.03]],.1),.8],[modal(.6,[[2637,1,.16],[5280,.3,.08]],.1),1,.07]),
    whistle:sweep(.5,1100,260,.42),
    puff:hiss(.3,.18,.08,.03),
    // 配樂的樂器
    uke:pluck(.7,N.C4,.55,.982),dbass:mix([pluck(.9,N.C3/2,.25,.99),1],[modal(.7,[[N.C3/2,1,.28],[N.C3,.35,.14]]),.8]),
    mar:modal(.6,[[N.C5,1,.14],[N.C5*3.93,.22,.035],[N.C5*9.2,.06,.012]],.06,.002),vib:mk(1.3,t=>(Math.sin(TAU*N.C5*t)*Math.exp(-t/.5)+.16*Math.sin(TAU*N.C5*4*t)*Math.exp(-t/.12))*(1+.14*Math.sin(TAU*5.2*t))*Math.min(1,t/.002)),
    ep:mk(1.8,t=>Math.sin(TAU*N.C4*t+1.1*Math.exp(-t/.25)*Math.sin(TAU*N.C4*t)+.35*Math.exp(-t/.03)*Math.sin(TAU*N.C4*7*t))*Math.exp(-t/.65)*Math.min(1,t/.004)),
    kick:sweep(.22,130,46,.07),snap:mix([hiss(.12,.6,.025),1],[hiss(.12,.6,.018),.7,.012]),shk:bright(.07,.016,.006),hat:bright(.16,.035,.001)};}
  function start(c,out){ctx=c;const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=6;comp.attack.value=.003;comp.release.value=.16;comp.connect(out);
    sfx=c.createGain();sfx.gain.value=1.5;mus=c.createGain();sfx.connect(comp);mus.connect(comp);BUF={};const B=build();for(const k in B){const b=c.createBuffer(1,B[k].length,SR);b.getChannelData(0).set(B[k]);BUF[k]=b;}}
  const on=()=>P.snd!==0,bgm=()=>P.bgm!==0;
  // 播一個聲音：g 音量、r 音高倍率、d 幾秒後、x 盤面左右位置
  function v(n,g=.5,r=1,d=0,x=null,to=sfx){if(!ctx||(to===sfx&&voices>=26))return;const s=ctx.createBufferSource(),a=ctx.createGain();s.buffer=BUF[n];s.playbackRate.value=r;a.gain.value=g;s.connect(a);
    if(x!=null&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=Math.max(-.6,Math.min(.6,(x-180)/260));a.connect(p);p.connect(to);}else a.connect(to);
    if(to===sfx){voices++;s.onended=()=>{voices--;};}s.start(ctx.currentTime+d+off);}
  const gap=(k,sec)=>{const t=ctx.currentTime;if(t-(last[k]??-9)<sec)return false;last[k]=t;return true;};
  const jit=(a=.05)=>1+(Math.random()*2-1)*a,arp=(n,L,g,st,r=1)=>L.forEach((f,i)=>v(n,g,r*f/N.C5,i*st));
  let run=0;const climb=()=>{const t=ctx.currentTime;run=t-(last.run??-9)<1.6?Math.min(PENTA.length-1,run+1):0;last.run=t;return PENTA[run];}; // 接連進洞，音越來越高
  const S_={
    shoot:()=>v('shoot',.42,jit(.04)),swap:()=>{v('wood',.3,1.5);v('wood',.26,1.9,.05);},
    stick:x=>v('stick',.4,jit(),0,x),
    pop:(x,y,combo,n)=>{const b=PENTA[Math.min(PENTA.length-1,Math.max(0,combo-1))],k=Math.min(6,n);for(let i=0;i<k;i++)v('pop',.4,b*.82*(1+i*.045),i*.035,x);if(combo>1)v('box',.26,b,.03,x);},
    ice:x=>v('glass',.24,jit(),0,x),marble:x=>{if(gap('marble',.05))v('peg',.16,.62,0,x);},
    peg:(x,y,sp)=>{if(sp>60&&gap('peg',.028))v('peg',Math.min(.2,.035+sp/3400),jit(.09),0,x);},
    wood:x=>{if(gap('wood',.05))v('wood',.26,jit(.08),0,x);},
    bumper:x=>{if(gap('bumper',.05)){v('thud',.42,1.2,0,x);v('bell',.2,1.5*jit(.01),0,x);}},
    gem:x=>v('glass',.26,1.12,0,x),
    hole:(x,y,ho,gold)=>{v('wood',.34,.62,0,x);const r=climb(),big=ho.pts>=300;v('bell',.36,r,.03,x);if(big){v('bell',.28,r*1.26,.1,x);v('bell',.28,r*1.5,.17,x);}if(gold)v('coin',.24,1,.06,x);if(ho.eff==='ammo')arp('pop',[N.C5,N.E5],.3,.07);},
    lost:x=>{v('thud',.3,.8,0,x);v('puff',.12,.8,.02,x);},
    boom:(x,y,i)=>v('boom',.5,1.1-i*.1,i*.08,x),bomb:x=>v('boom',.62,jit(.06),0,x),cannon:x=>{if(gap('cannon',.06)){v('boom',.36,1.5,0,x);v('thud',.4,.9,0,x);}},
    bossHit:x=>{if(gap('bh',.06)){v('thud',.5,1.1,0,x);v('wood',.3,.8,0,x);}},guard:x=>v('glass',.3,.7,0,x),
    bossWarn:()=>{v('bell',.26,.75);v('bell',.26,.75,.18);},bossDive:x=>v('whistle',.26,1,0,x),
    bossDown:x=>{v('boom',.6,.8,0,x);arp('bell',[N.C5,N.E5,N.G5,N.C6,N.E6],.22,.08);},
    crab:()=>arp('box',[N.G5,N.C6,N.E6],.18,.07),
    petReady:()=>arp('box',[N.E5,N.A5],.2,.1),ult:()=>{v('puff',.5,1);arp('box',[N.C5,N.D5,N.E5,N.G5,N.A5,N.C6,N.D6,N.E6],.13,.04);},
    row:()=>v('wood',.3,.7),clear:()=>arp('bell',[N.C5,N.G5,N.C6],.34,.07),
    win:()=>{arp('bell',[N.C5,N.E5,N.G5],.36,.11);v('bell',.42,2,.36);v('bell',.3,1.5,.36);v('coin',.3,1,.5);},
    lose:()=>arp('box',[N.G4,N.E4,N.C4],.2,.2),star:i=>v('bell',.42,PENTA[[0,2,5][i]]*1.5,0),
    click:()=>v('wood',.24,1.25),buy:()=>v('coin',.42)};
  // 音樂：三拍子，A 段 16 小節＋B 段 16 小節
  const CH='C C F C Am Dm G G C C F C F G C C F F C C Dm G C C F F Em Am Dm G C C'.split(' ');
  const TRI={C:['C3','E4','G4'],F:['F3','F4','A4'],G:['G3','D4','B4'],Am:['A2','E4','C5'],Dm:['D3','F4','A4'],Em:['E3','E4','G4']};
  const ME=('E5 G5 C6|A5 - G5|F5 A5 C6|G5 - -|C6 B5 A5|F5 A5 D6|B5 - A5|G5 - -|E5 G5 C6|A5 - G5|F5 A5 C6|G5 - E5|A5 C6 A5|G5 B5 D6|C6 - -|. . .|'+
    'A5 - A5|C6 A5 F5|G5 - G5|C6 G5 E5|F5 E5 D5|G5 - F5|E5 G5 C6|E6 - -|C6 - A5|A5 C6 F6|E6 - B5|C6 B5 A5|A5 D6 F6|D6 B5 G5|C6 - -|. . .').replace(/\|/g,' ').split(' ');
  const pc=n=>{const m=/^([A-G])(#?)(\d)$/.exec(n);return 440*Math.pow(2,({C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[m[1]]+(m[2]?1:0)+(m[3]-4)*12)/12);};
  const T=x=>x.trim().split('|').flatMap(b=>b.trim().split(/\s+/));
  // 一首歌＝每半拍要彈什麼：play(半拍編號, 幾秒後)
  const SONG2={
   A:{bpm:116,sw:.1,n:256,ch:'C Am F G C Am Dm G F G Em Am Dm G C C'.split(' '),V:{C:['C3','G2','G4 C4 E4'],Am:['A2','E2','A4 C4 E4'],F:['F2','C3','A4 C4 F4'],G:['G2','D3','G4 B4 D4'],Dm:['D3','A2','A4 D4 F4'],Em:['E2','B2','G4 B4 E4']},
    m:T('E5 . G5 . A5 G5 . E5|C5 . E5 . A5 . . .|A5 . C6 . A5 G5 . F5|G5 . D5 . G5 . . .|E5 . G5 . C6 B5 . G5|A5 . E5 . A5 . . G5|F5 . A5 . D6 C6 . A5|B5 . G5 . D5 . . .|C6 . . A5 . . F5 .|B5 . . G5 . . D5 .|G5 . . B5 . . E5 .|A5 . . E5 . . C5 .|D5 F5 A5 . F5 A5 D6 .|D6 B5 G5 . B5 . G5 .|C6 . G5 . E5 . G5 .|C6 . . . . . . .'),
    play(i,d,V){const q=i%8,b=(i>>3)%16,two=i>=128,[r1,r2,c]=V,m=this.m[i%128];if(m!=='.'){v('mar',.62,pc(m)/N.C5,d,null,mus);if(two)v('box',.16,pc(m)*2/N.C5,d,null,mus);}
     if(q===0)v('dbass',.6,pc(r1)/65.41,d,null,mus);if(q===4)v('dbass',.5,pc(r2)/65.41,d,null,mus);if(q===7&&b%2)v('dbass',.32,pc(r2)/65.41,d,null,mus);
     if([2,3,5,6].includes(q))c.split(' ').forEach((n,k)=>v('uke',q%2?.13:.2,pc(n)/N.C4,d+k*.012,null,mus));
     if(q===0||q===4)v('kick',.4,1,d,null,mus);if(q===2||q===6)v('snap',.15,1,d,null,mus);v('shk',q%2?.05:.09,1,d,null,mus);}},
   B:{bpm:80,sw:.14,n:128,ch:'F Em Dm C F Em Dm C F G Em Am Dm G C C'.split(' '),V:{F:['F2','A3 C4 E4'],Em:['E2','G3 B3 D4'],Dm:['D3','F3 A3 C4'],C:['C3','G3 B3 E4'],G:['G2','F3 B3 D4'],Am:['A2','G3 C4 E4']},
    m:T('. . A5 . G5 . E5 .|G5 . . . D5 . . .|. . F5 . E5 . C5 .|E5 . . . . . . .|. . A5 . C6 . B5 .|G5 . . . B5 . . .|A5 . F5 . D5 . F5 .|E5 . . . . . G5 .|A5 . . C6 . . E6 .|D6 . . B5 . . G5 .|B5 . . G5 . . E5 .|C6 . . . A5 . . .|F5 . A5 . C6 . A5 .|B5 . . D6 . . . .|C6 . . G5 . . E5 .|. . . . . . . .'),
    play(i,d,[r1,c]){const q=i%8,m=this.m[i%128];if(m!=='.')v('vib',.34,pc(m)/N.C5,d,null,mus);if(q===0||q===3)c.split(' ').forEach((n,k)=>v('ep',q?.15:.24,pc(n)/N.C4,d+k*.018,null,mus));
     if(q===0)v('dbass',.6,pc(r1)/65.41,d,null,mus);if(q===5)v('dbass',.36,pc(r1)/65.41,d,null,mus);if(q===0||q===5)v('kick',.42,.9,d,null,mus);if(q===2||q===6)v('snap',.18,.85,d,null,mus);v('shk',q%2?.04:.08,.9,d,null,mus);}},
   C:{bpm:138,sw:.33,n:256,ch:'C A7 Dm G C A7 Dm G F Fm C A7 D7 G C G'.split(' '),V:{C:['C3 E3 G3 A3','E4 G4 A4'],A7:['A2 C#3 E3 G3','C#4 G4 B4'],Dm:['D3 F3 A3 F3','F4 A4 C5'],G:['G2 B2 D3 F3','F4 A4 B4'],F:['F2 A2 C3 D3','A4 C5 E4'],Fm:['F2 G#2 C3 D3','G#4 C5 D4'],D7:['D3 F#3 A3 C3','F#4 C5 E4']},
    m:T('G5 . E5 G5 . A5 . G5|E5 . C#5 . E5 . G5 .|F5 . A5 . . D5 F5 .|B5 . A5 G5 . F5 D5 .|E5 G5 . C6 . A5 G5 .|G5 . E5 . C#5 . A5 .|D5 F5 A5 C6 . A5 F5 .|G5 . . . . . G5 G#5|A5 . C6 . A5 . F5 .|G#5 . C6 . D6 . C6 G#5|G5 . E5 . G5 C6 . G5|E5 . G5 . C#5 . E5 .|F#5 . A5 . C6 . A5 F#5|F5 . D5 . B4 . D5 .|C5 . E5 G5 . C6 . .|. . . . . . . .'),
    play(i,d,[w,c]){const q=i%8,m=this.m[i%128];if(m!=='.')v(i>=128?'mar':'vib',i>=128?.6:.4,pc(m)/N.C5,d,null,mus);if(q%2===0)v('dbass',.56,pc(w.split(' ')[q/2])/65.41,d,null,mus);
     if(q===3||q===6)c.split(' ').forEach(n=>v('ep',.12,pc(n)/N.C4,d,null,mus));if(q%2===0||q===3||q===7)v('hat',q===2||q===6?.14:.08,1,d,null,mus);if(q===2||q===6)v('snap',.12,1.1,d,null,mus);}}};
  const songNote=(G,i,d)=>G.play(i,d+(i%2?G.sw*30/G.bpm:0),G.V[G.ch[(i>>3)%16]]);
  const BT=60/126;
  function note(b,d){const i=b%96,bar=i/3|0,q=i%3,C=TRI[CH[bar]],m=N[ME[i]];if(m)v('box',.5,m/N.C5,d,null,mus);
    if(!q)v('bass',.55,N[C[0]]/N.C3,d,null,mus);else for(const c of [C[1],C[2]])v('box',.15,N[c]/N.C5,d,null,mus);}
  function sched(){if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime;if(nextT<t)nextT=t+.08;while(nextT<t+.45){note(beat++,nextT-t);nextT+=BT;}
    mus.gain.setTargetAtTime(mode==='play'&&!S.paused?.2:.3,t,.4);}
  function music(){const want=ctx&&bgm()&&!document.hidden;if(want&&!timer){nextT=0;timer=setInterval(sched,120);}else if(!want&&timer){clearInterval(timer);timer=0;}if(ctx&&!bgm())mus.gain.setTargetAtTime(0,ctx.currentTime,.05);}
  // 手機要先點一下才准出聲；切到背景就停，回來再接
  function wake(){if(document.hidden||(!on()&&!bgm()))return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!ctx){try{const c=new A();start(c,c.destination);}catch(e){ctx=null;return;}}if(ctx.state!=='running')ctx.resume().catch(()=>{});music();}
  return {wake,play(n,...a){if(on()&&ctx&&ctx.state==='running'&&S_[n])S_[n](...a);},
    set(k,val){P[k]=val?1:0;persist();if(val)wake();music();},hide(){music();if(document.hidden){if(ctx)ctx.suspend().catch(()=>{});}else if(ctx)wake();},
    get state(){return {ctx:ctx&&ctx.state,voices,music:!!timer,beat};},names:Object.keys(S_),
    // 檢查用：把一段聲音算成波形
    async offline(sec,list,song){const o=new OfflineAudioContext(2,sec*44100,44100),keep=[ctx,sfx,mus,BUF,voices];try{start(o,o.destination);voices=-999;mus.gain.value=.3;for(const [t,n,...a] of list){off=t;for(const k in last)delete last[k];S_[n](...a);}off=0;if(SONG2[song]){const G=SONG2[song];for(let i=0;i*30/G.bpm<sec-2;i++)songNote(G,i,i*30/G.bpm);}else if(song)for(let b=0;b*BT<sec-1;b++)note(b,b*BT);}finally{[ctx,sfx,mus,BUF,voices]=keep;}return o.startRendering();}};
})();
for(const e of ['pointerdown','pointerup','touchend','keydown'])addEventListener(e,()=>AUDIO.wake(),{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>AUDIO.hide());
// 按鈕聲：錢變少就是買東西
{let c0=0;addEventListener('click',()=>{c0=P.coins+(P.pearls||0)*1e6;},true);addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(b)AUDIO.play(P.coins+(P.pearls||0)*1e6<c0?'buy':'click');});}
// 設定和暫停視窗共用的開關
function sndBtns(box){box.innerHTML='';for(const [k,t] of [['snd','音效'],['bgm','音樂']]){const b=document.createElement('button');b.className='ghost';b.dataset.k=k;const f=()=>{b.textContent=t+'：'+(P[k]!==0?'開':'關');b.setAttribute('aria-pressed',P[k]!==0);};f();b.onclick=()=>{AUDIO.set(k,P[k]===0);f();};box.appendChild(b);}}
