# 音樂和音效：真樂器錄音（FluidR3_GM，MIT）＋ CC0 音效包（npm @fastmotion/sfx，SFX Kit by Wyzowl）
# 需要 fluidsynth、ffmpeg、numpy。用法：python3 tools/build_audio.py <FluidR3_GM.sf2> <@fastmotion/sfx 的 package 資料夾> <輸出資料夾> [song A|B|C | sfx]
import sys,struct,subprocess,random,json,os,re
import numpy as np
SF,KIT,OUT=sys.argv[1:4];WHAT=sys.argv[4:] or ['sfx'];SR=44100;os.makedirs(OUT,exist_ok=True);TMP=OUT+'/_t'
PC=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def p(n):
    m=re.match(r'([A-G])(#?)(\d)',n);return PC[m[1]]+bool(m[2])+12*(int(m[3])+1)
def vl(n):
    b=[n&127];n>>=7
    while n:b.insert(0,n&127|128);n>>=7
    return bytes(b)
def midi(path,ev,prog,cc,bpm):
    # ev: (拍, 頻道, 音, 力度, 長度拍)；prog: 頻道→音色；cc: 頻道→(音量,左右,殘響)
    L=[]
    for ch,pr in prog.items():L.append((0,0,bytes([0xC0|ch,pr])))
    for ch,(vol,pan,rev) in cc.items():
        for c,v in((7,vol),(10,pan),(91,rev)):L.append((0,1,bytes([0xB0|ch,c,v])))
    for t,ch,n,v,d in ev:
        a=max(0,int(t*480));L.append((a,3,bytes([0x90|ch,n,max(1,min(127,int(v)))])));L.append((max(a+1,int((t+d)*480)),2,bytes([0x80|ch,n,0])))
    L.sort(key=lambda x:(x[0],x[1]));b=b'\0\xff\x51\x03'+int(6e7/bpm).to_bytes(3,'big');q=0
    for t,_,m in L:b+=vl(t-q)+m;q=t
    b+=b'\0\xff\x2f\0';open(path,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(b))+b)
def synth(ev,prog,cc,bpm,rev=.55,gain=.6):
    midi(TMP+'.mid',ev,prog,cc,bpm)
    subprocess.run(['fluidsynth','-ni','-q','-g',str(gain),'-r',str(SR),'-o','synth.reverb.room-size=%s'%rev,'-o','synth.reverb.level=.5','-o','synth.reverb.damp=.35','-o','synth.reverb.width=.8','-o','synth.chorus.active=0','-T','raw','-O','s16','-F',TMP+'.raw',SF,TMP+'.mid'],check=True,stdout=subprocess.DEVNULL)
    return np.fromfile(TMP+'.raw','<i2').reshape(-1,2)/32768
def save(path,x,args,sr=SR):
    y=(np.clip(x,-1,1)*32767).astype('<i2');ch=1 if y.ndim==1 else 2
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(sr),'-ac',str(ch),'-i','-',*args,path],input=y.tobytes(),check=True)
bars=lambda s:[b.split() for b in s.split('|')]
R=random.Random(3);H=lambda a=.012:R.gauss(0,a)
def mel(ev,ch,M,b0,vel,sw,legato=.95,up=0):
    flat=[x for b in M for x in b]
    for i,n in enumerate(flat):
        if n in '.-':continue
        k=1
        while i+k<len(flat) and flat[i+k]=='-':k+=1
        d=k/2;nx=next((j for j in range(i+1,len(flat)) if flat[j] not in '-'),len(flat));acc=8 if i%8==0 else 4 if i%4==0 else -4 if i%2 else 0
        phr=6*np.sin(np.pi*((i%32)/32));ev.append((b0*4+i/2+(sw if i%2 else 0)+H(),ch,p(n)+up,vel+acc+phr+R.gauss(0,3),d*legato))
MA=bars('E5 . G5 . A5 G5 . E5|C5 . E5 . A5 - - .|A5 . C6 . A5 G5 . F5|G5 . D5 . G5 - - .|E5 . G5 . C6 B5 . G5|A5 . E5 . A5 - . G5|F5 . A5 . D6 C6 . A5|B5 . G5 . D5 - - .|C6 - . A5 - . F5 .|B5 - . G5 - . D5 .|G5 - . B5 - . E5 .|A5 - . E5 - . C5 .|D5 F5 A5 . F5 A5 D6 .|D6 B5 G5 . B5 . G5 .|C6 . G5 . E5 . G5 .|C6 - - . . . . .')
MA2=bars('. . E5 G5 C6 . B5 G5|A5 - - . E5 . . .|. . F5 A5 C6 . A5 F5|G5 - - . B5 . D6 .|C6 . B5 . G5 . E5 .|A5 . G5 . E5 . C5 .|D5 . F5 . A5 . D6 .|B5 - - . G5 - - .|')[:8]+MA[8:]
MB=bars('. . A5 - G5 - E5 -|G5 - - - D5 - - .|. . F5 - E5 - C5 -|E5 - - - - - . .|. . A5 - C6 - B5 -|G5 - - - B5 - - .|A5 - F5 - D5 - F5 -|E5 - - - . . G5 -|A5 - - C6 - - E6 -|D6 - - B5 - - G5 -|B5 - - G5 - - E5 -|C6 - - - A5 - - .|F5 - A5 - C6 - A5 -|B5 - - D6 - - - .|C6 - - G5 - - E5 -|C5 - - - . . . .')
MC=bars('G5 - E5 G5 . A5 - G5|E5 - C#5 . E5 - G5 .|F5 - A5 . . D5 F5 -|B5 - A5 G5 . F5 D5 .|E5 G5 . C6 - A5 G5 .|G5 - E5 - C#5 . A5 -|D5 F5 A5 C6 . A5 F5 .|G5 - - . . . G5 G#5|A5 - C6 . A5 - F5 .|G#5 - C6 . D6 - C6 G#5|G5 - E5 . G5 C6 . G5|E5 - G5 . C#5 - E5 .|F#5 - A5 . C6 - A5 F#5|F5 - D5 . B4 - D5 .|C5 . E5 G5 . C6 - .|. . . . . . . .')
def song(k):
    ev=[]
    if k=='A': # 木琴、尼龍吉他、低音提琴、輕打擊
        bpm,N=112,32;sw=.05;ch='C Am F G C Am Dm G F G Em Am Dm G C C'.split()
        G={'C':'C3 G3 C4 E4 G4','Am':'A2 A3 C4 E4 A4','F':'F2 A3 C4 F4 A4','G':'G2 G3 B3 D4 G4','Dm':'D3 A3 D4 F4 A4','Em':'E2 G3 B3 E4 G4'};B={'C':'C2 G2','Am':'A1 E2','F':'F1 C2','G':'G1 D2','Dm':'D2 A1','Em':'E1 B1'}
        prog={0:12,1:24,2:32,3:9,4:48,9:0};cc={0:(104,58,46),1:(84,86,40),2:(100,64,18),3:(58,40,70),4:(44,64,80),9:(74,64,34)}
        for q in range(2):
            o=q*N
            mel(ev,0,MA,o,88,sw);mel(ev,0,MA2,o+16,86,sw);mel(ev,3,[b if i>=8 else ['.']*8 for i,b in enumerate(MA2)],o+16,58,sw,up=12)
            for b in range(N):
                c=ch[b%16];g=[p(x) for x in G[c].split()];t=(o+b)*4;r1,r2=B[c].split()
                for i,j in enumerate([0,2,3,4,1,3,4,2]): # 分散和弦
                    ev.append((t+i/2+(sw if i%2 else 0)+H(),1,g[j],(74 if i%4==0 else 58)+R.gauss(0,5),1.2))
                ev.append((t+H(),2,p(r1),88,1.3));ev.append((t+2+H(),2,p(r2),76,1.2))
                if b%2:ev.append((t+3.5+sw+H(),2,p(r2),62,.4))
                if b>=16 or b%16>=8:
                    for x in g[2:]:ev.append((t,4,x,50,3.9))
                for i in range(8):ev.append((t+i/2+(sw if i%2 else 0)+H(.006),9,82,(62 if i%2==0 else 42)+R.gauss(0,5),.2))
                if b>=4 or q:
                    for i,v in((0,62),(2,56)):ev.append((t+i+H(.006),9,36,v,.3))
                    for i in(1,3):ev.append((t+i+H(.006),9,37,46+R.gauss(0,4),.2))
                if b%8==7:
                    for i,n in((3,76),(3.25,76),(3.5,77)):ev.append((t+i,9,n,50,.2))
    if k=='B': # 平台鋼琴、鐵琴、低音提琴、鼓刷
        bpm,N=76,16;sw=.08;ch='F Em Dm C F Em Dm C F G Em Am Dm G C C'.split()
        G={'F':'F3 A3 C4 E4','Em':'E3 G3 B3 D4','Dm':'D3 F3 A3 C4','C':'C3 G3 B3 E4','G':'F3 G3 B3 D4','Am':'E3 G3 C4 A3'};B={'F':'F1 C2','Em':'E1 B1','Dm':'D2 A1','C':'C2 G1','G':'G1 D2','Am':'A1 E2'}
        prog={0:11,1:0,2:32,4:49,9:40};cc={0:(84,76,70),1:(92,56,52),2:(98,64,20),4:(46,64,90),9:(66,64,36)}
        for q in range(2):
            o=q*N;mel(ev,0,MB,o,66,sw,1.1)
            for b in range(N):
                c=ch[b];g=[p(x) for x in G[c].split()];t=(o+b)*4;r1,r2=B[c].split()
                for i,x in enumerate(g):ev.append((t+i*.025+H(),1,x,56+R.gauss(0,4),1.7))
                for i,x in((1.5,g[2]),(2,g[3]),(2.5,g[1]),(3,g[2]),(3.5,g[3])):ev.append((t+i+(sw if i%1 else 0)+H(.02),1,x,44+R.gauss(0,5),1.1))
                ev.append((t+H(),2,p(r1),80,1.8));ev.append((t+2.5+sw+H(),2,p(r2),66,1.2))
                for x in g[1:]:ev.append((t,4,x+(12 if b>=8 else 0),40,4))
                for i in(0,2.5):ev.append((t+i+H(),9,36,46,.3))
                for i in(1,3):ev.append((t+i+H(),9,38,44+R.gauss(0,4),.3))
                for i in range(8):ev.append((t+i/2+(sw if i%2 else 0)+H(.008),9,42,(40 if i%2==0 else 26)+R.gauss(0,4),.2))
    if k=='C': # 單簧管／鐵琴、鋼琴、走動低音、爵士鼓
        bpm,N=132,32;sw=.16;ch='C A7 Dm G C A7 Dm G F Fm C A7 D7 G C G'.split()
        G={'C':'E3 A3 D4 G4','A7':'G3 C#4 F#4','Dm':'F3 C4 E4','G':'F3 B3 E4','F':'E3 A3 D4','Fm':'D3 G#3 C4 F4','D7':'F#3 C4 E4'};B={'C':'C2 E2 G2 A2','A7':'A1 C#2 E2 G2','Dm':'D2 F2 A2 G#2','G':'G2 F2 D2 B1','F':'F1 A1 C2 D2','Fm':'F1 G#1 C2 D2','D7':'D2 F#2 A2 G#2'}
        prog={0:71,1:0,2:32,3:11,9:32};cc={0:(86,58,56),1:(82,82,42),2:(106,64,18),3:(88,46,60),9:(70,64,34)}
        for q in range(2):
            o=q*N;mel(ev,3,MC,o,80,sw,1.2);mel(ev,0,MC,o+16,74,sw,.9)
            for b in range(N):
                c=ch[b%16];g=[p(x) for x in G[c].split()];t=(o+b)*4
                for i,x in enumerate(B[c].split()):ev.append((t+i+H(.01),2,p(x),86+R.gauss(0,4),.92))
                for i,v,d in(((1.5,62,.35),(3,54,.5)) if b%2 else ((0,58,.5),(1.5,64,.35),(3.5,50,.3))):
                    for x in g:ev.append((t+i+(sw if i%1 else 0)+H(.008),1,x,v+R.gauss(0,4),d))
                for i,v in((0,58),(1,72),(1.5,44),(2,58),(3,72),(3.5,46)):ev.append((t+i+(sw if i%1 else 0)+H(.006),9,51,v+R.gauss(0,4),.3))
                for i in(1,3):ev.append((t+i,9,44,54,.2))
                if b%4==3:ev.append((t+3.5+sw,9,38,40,.2))
    x=synth(ev,prog,cc,bpm);L=N*4*60/bpm
    # 取第二輪：開頭已經帶著上一輪的尾音，循環聽不出接縫；前後各多留 .5 秒
    a=int((L-.5)*SR);y=x[a:a+int((L+1)*SR)];y=y*(.7/np.abs(y).max());return y,L
def fl(notes,prog=None,ch=0,sec=1.5,rev=30):
    # 錄一小段樂器：notes＝(秒, 音, 力度)；prog=None 用打擊組
    c=9 if prog is None else ch;ev=[(t*2,c,n if isinstance(n,int) else p(n),v,1.6 if prog is not None else .4) for t,n,v in notes]
    x=synth(ev,{c:prog or 0},{c:(110,64,rev)},120,.35).mean(1);i=np.argmax(np.abs(x)>.002*1);return x[max(0,i-20):i+int(sec*SR)]
def kit(n,sec=None):
    f=next(os.path.join(d,n+'.flac') for d,_,F in os.walk(KIT+'/sounds') if n+'.flac' in F)
    x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,'<f4').copy()
    i=np.argmax(np.abs(x)>.02*np.abs(x).max());x=x[max(0,i-30):];return x if sec is None else x[:int(sec*SR)]
def mix(*L):
    n=max(len(x)+int(o*SR) for x,g,o in L);r=np.zeros(n)
    for x,g,o in L:k=int(o*SR);r[k:k+len(x)]+=x*(g/np.abs(x).max())
    return r
if WHAT[0]=='song':
    for k in WHAT[1:]:y,L=song(k);save(OUT+'/song_%s.mp3'%k,y,['-b:a','128k']);print(k,'loop',round(L,4))
if WHAT[0]=='sfx':
    S={'peg1':fl([(0,80,70)],sec=.16),'peg2':fl([(0,75,60)],sec=.14),'peg3':mix((fl([(0,80,90)],sec=.16),1,0),(fl([(0,75,70)],sec=.12),.6,0)),
     'wood':fl([(0,77,90)],sec=.2),'woodhi':fl([(0,76,80)],sec=.16),
     'glock':fl([(0,'C6',92)],9,sec=1.1),'mar':fl([(0,'C5',92)],12,sec=.7),'vib':fl([(0,'C5',96)],11,sec=1.3),
     'pop1':kit('pop-medium-bubble'),'pop2':kit('pop-medium-in'),'pop3':kit('pop-small-bubble'),'shoot':mix((kit('pop-large-in'),.9,0),(kit('whoosh-fast-soft'),.55,0)),
     'stick':kit('impact-light-soft'),'swap':kit('click-latch-soft'),'ice':kit('foley-glass-touch',.4),'gem':kit('shimmer-short-soft'),
     'bump':mix((kit('impact-light-firm'),1,0),(fl([(0,'G5',84)],12,sec=.5),.7,.005)),'boom':mix((kit('impact-deep-hard'),1,0),(kit('boom-hit-medium'),.7,0)),'thump':kit('impact-heavy-hard'),'hit':kit('impact-medium-hard'),
     'dive':kit('faller-1s-soft'),'warn':fl([(i*.07,'C3',60+i*8) for i in range(8)],47,sec=1),'ult':mix((kit('whoosh-medium-medium'),.7,0),(kit('shimmer-medium-sparkle'),.8,.1)),
     'slide':kit('foley-wood-slide'),'coin':kit('money-coin-stack'),'cash':kit('money-register'),'click':kit('foley-wood-touch'),
     'win':mix((fl([(0,'C5',84),(.11,'E5',88),(.22,'G5',92),(.36,'C6',104),(.36,'E5',80),(.36,'G5',84)],12,sec=1.6),1,0),(fl([(.36,'C6',90),(.44,'E6',80),(.52,'G6',84)],9,sec=1.9),.5,.36),(kit('celebration-popper'),.35,.36)),
     'fan':mix((fl([(0,'C5',90),(.1,'E5',92),(.2,'G5',96),(.32,'C6',110),(.32,'E5',92),(.32,'G5',92)],61,sec=1.5),.8,0),(kit('celebration-confetti',1.6),.4,.3)),
     'lose':fl([(0,'G4',80),(.2,'E4',74),(.42,'C4',78)],12,sec=1.4),'ready':fl([(0,'E5',84),(.09,'A5',92)],11,sec=1.1),'crab':fl([(0,'G5',84),(.07,'C6',88),(.14,'E6',94)],12,sec=.9)}
    from numpy import concatenate as cat
    q=32000;P=[];m={};n=0
    for k,x in S.items():
        x=np.asarray(x,float);x=x/np.abs(x).max()*.9;f=min(len(x)//3,900);x[-f:]*=np.linspace(1,0,f)
        y=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-f','f32le','-ar',str(q),'-'],input=x.astype('<f4').tobytes(),capture_output=True,check=True).stdout,'<f4')
        e=np.nonzero(np.abs(y)>.004)[0][-1]+1;y=y[:e];m[k]=[n,len(y)];n+=len(y)+64;P+=[y,np.zeros(64)]
    save(OUT+'/sfx.wav',cat(P),['-c:a','pcm_s16le','-bitexact'],q);print(json.dumps(m,separators=(',',':')).replace('"',''));print(n/q,'s')
for e in('.mid','.raw'):
    if os.path.exists(TMP+e):os.remove(TMP+e)
