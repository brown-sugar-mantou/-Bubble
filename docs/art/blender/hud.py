# 計分牌：木框銅邊、三塊琺瑯小牌、玻璃分數管的凹槽；另外算星星獎章、小燈泡、分數管內容
# 用法：python hud.py <輸出資料夾> <retro|sea> [取樣數]。1 個遊戲像素 = .1 單位；圖是 4 倍大
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *
OUT,SK=sys.argv[1:3];SPP=int(sys.argv[3]) if len(sys.argv)>3 else 128;K=4;U=.1;W,H=352,79
X=lambda x:(x-W/2)*U;Y=lambda y:(H/2-y)*U;R=lambda w,h,r:rrpts(w*U,h*U,r*U)
def cam(x,y,w,h):
    s=bpy.context.scene;s.render.resolution_x=round(w*K);s.render.resolution_y=round(h*K);c=s.camera
    if not c:c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));bpy.context.collection.objects.link(c);s.camera=c;c.data.type='ORTHO'
    c.location=(X(x+w/2),Y(y+h/2),30);c.data.ortho_scale=max(w,h)*U
def setup():
    reset(100,100,SPP);studio([(0,'#120a06'),(.5,'#2e2018'),(.68,'#5c4634'),(.78,'#ffe9c8'),(.9,'#ffffff'),(1,'#e8d2ac')],d=(-.55,.78,.3),power=1.15)
    area((-10,16,20),(0,0,0),7,2300,'#fff6e8');area((18,-4,14),(0,0,0),10,500,'#d5e8ff')
setup()
brass=mat('brass','#e6bd62',.2,1,bump=.08,bscale=9);brassD=mat('brassD','#b98a45',.3,1,bump=.2,bscale=9);steel=mat('steel','#c9cdd2',.22,1);ink=mat('ink','#24140c',.5,0,.4)
enamel=mat('enamel','#fff2d2',.3,0,.5,bump=.03,bscale=3)
board=wood('board',*(('#c42a1b','#7a120b') if SK=='retro' else ('#8a552c','#43240f')),scale=.35,rough=.32,coat=.8,bump=.18);bed=mat('bed','#0f4a38' if SK=='retro' else '#0d4f5a',.5,0,.35,bump=.05,bscale=5)
def ring(x,y,w,h,r,t,z,d,b,m):slab([R(w,h,r),R(w-2*t,h-2*t,max(.6,r-t))],z,d*U,b*U,m,(X(x+w/2),Y(y+h/2)))
def plate(x,y,w,h,r,z,d,b,m):return slab([R(w,h,r)],z,d*U,b*U,m,(X(x+w/2),Y(y+h/2)))
# 底板挖掉中間、分數管溝槽另外挖
M=8.5;TX,TY,TW,TH=15,47.5,322,17
slab([R(W-1,H-1,8),R(W-2*M,H-2*M,5)],0,1.1,.26,board);ring(3.6,3.6,W-7.2,H-7.2,6,1.1,1.04,1.6,.5,brass);ring(M-1.6,M-1.6,W-2*M+3.2,H-2*M+3.2,6,2.4,.35,8.6,.9,brass)
o=slab([R(W-2*M+2,H-2*M+2,5),[(p[0]+X(TX+TW/2),p[1]+Y(TY+TH/2)) for p in R(TW,TH,TH/2)]],.1,.45,.02,bed)
plate(TX-2,TY-2,TW+4,TH+4,9,-.6,2,.1,ink);ring(TX-2.2,TY-2.2,TW+4.4,TH+4.4,11,2.4,.5,3.4,1.1,brass)
# 三塊小牌
LX=248 # 第一顆小燈泡
for x,w in((14,112),(131,60),(196,99)):
    ring(x-1.6,10.4,w+3.2,27.2,7.6,2.3,.5,3.6,1.1,brass);plate(x,12,w,24,6,.45,2,.5,enamel)
for i in range(3):
    ring(LX+i*16.5-7.2,24-7.2,14.4,14.4,7.2,1.7,.62,2.6,.8,brassD);plate(LX+i*16.5-6,18,12,12,6,.6,.6,.1,ink)
# 暫停鈕的座
ring(319-17.5,24-17.5,35,35,17.5,2,.5,2.6,.9,brassD);plate(319-16,24-16,32,32,16,.5,1,.2,ink)
# 四角銅片＋螺絲
def screw(x,y):
    ball(X(x),Y(y),1.12,.2,steel,.5);s=slab([rrpts(.3,.05,.01)],1.2,.03,.005,ink,(X(x),Y(y)));s.rotation_euler.z=.7+x
for sx,sy in((0,0),(1,0),(0,1),(1,1)):
    a=13;P=[(0,0),(a,0),(a,3.4),(8.2,5),(5,8.2),(3.4,a),(0,a)];P=[((p[0] if not sx else W-p[0]-0),(p[1] if not sy else H-p[1])) for p in P];P=[(min(W-1.2,max(1.2,x)),min(H-1.2,max(1.2,y))) for x,y in P]
    slab([[(X(x),Y(y)) for x,y in P]],1.06,.1,.035,brass);screw(5 if not sx else W-5,5 if not sy else H-5)
cam(0,0,W,H);render(f'{OUT}/plate_{SK}.png')
if SK=='retro':
    keep=[o for o in bpy.data.objects if o.type not in('LIGHT','CAMERA')]
    for o in keep:o.hide_render=True
    new=[]
    def only(*L):
        for o in new:o.hide_render=o not in L
    def add(o):new.append(o);return o
    # 分數管內容：亮面圓柱（整條，遊戲裡依分數裁切）
    for n,c,d in(('gold','#ffb52e','#c9700c'),('green','#6fc24a','#2f7d22'),('red','#ec5a3c','#9c1f12'),('blue','#7cc4ef','#2f77a8')):
        m=mat(n,c,.16,0,1,sss=.15);o=add(plate(TX+1,TY+1,TW-2,TH-2,7.5,.1,10,4.8,m));only(o);cam(TX,TY,TW,TH);render(f'{OUT}/fill_{n}.png')
    # 星星獎章
    for n,rim,face,st in(('on',brass,mat('sf','#7a1a10',.3,0,.8),mat('so','#ffc02e',.2,.25,1)),('off',brassD,mat('sf2','#2a2018',.5,0,.3),mat('so2','#6d5f4c',.55,.2,.2))):
        o=[add(plate(0,0,24,24,12,0,3,1,rim)),add(plate(2.2,2.2,19.6,19.6,9.8,.22,1,.3,face)),add(slab([star(.92,.52)],.3,.34,.13,st,(X(12),Y(12.3))))];only(*o);cam(-1,-1,26,26);render(f'{OUT}/medal_{n}.png')
    # 小燈泡
    for n,m in(('on',mat('lo','#ff3b1f',.1,0,1,emit=1.3,ecol='#ff2a10')),('off',mat('lf','#54201a',.12,0,1))):
        o=[add(ball(X(8),Y(8),.1,.47,m,.75))];only(*o);cam(0,0,16,16);render(f'{OUT}/lamp_{n}.png')
