# 電腦版背景：夜市。左邊獎品攤、右邊彈珠糖果攤、紅燈籠和燈泡串；中間留空給標題和角色
# 用法：python market.py <輸出.png> <專案資料夾> [寬度] [取樣數]。成品 2400×900，畫面 100px = 牆面 1 單位
import sys,os,random;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *
import bmesh
OUT,ROOT=sys.argv[1:3];RW=int(sys.argv[3]) if len(sys.argv)>3 else 2400;SPP=int(sys.argv[4]) if len(sys.argv)>4 else 160;A=ROOT+'/assets/sliced/';rnd=random.Random(5)
s=reset(RW,round(RW*900/2400),SPP,False);s.cycles.max_bounces=6;s.cycles.transparent_max_bounces=24;s.cycles.sample_clamp_indirect=4;s.view_settings.exposure=.35
cd_=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd_);bpy.context.collection.objects.link(cam);s.camera=cam;cam.location=(0,-20,2.6);cam.rotation_euler=(math.pi/2,0,0);cd_.lens=30;cd_.sensor_width=36;cd_.shift_y=-.0625
studio([(0,'#0a0503'),(.5,'#2a1a12'),(1,'#5a4634')],d=(0,-.3,1),power=.55)
def box(x,y,z,w,d,h,m,bv=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=3;o.data.materials.append(m);return o
def cyl(x,y,z,r,h,m,r2=None,bv=.0):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z+h/2));o=bpy.context.object;bpy.ops.object.shade_auto_smooth();
    if bv:b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=3
    o.data.materials.append(m);return o
def lathe(x,y,z,prof,m,n=56): # 旋轉體：[(半徑, 高度)…]
    me=bpy.data.meshes.new('l');V=[];F=[]
    for r,h in prof:V+=[(r*math.cos(a),r*math.sin(a),h) for a in (2*math.pi*i/n for i in range(n))]
    for j in range(len(prof)-1):F+=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for i in range(n)]
    me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));o=bpy.data.objects.new('l',me);o.location=(x,y,z);bpy.context.collection.objects.link(o);me.materials.append(m);return o
def vary(m,amt=.35): # 每塊木板顏色深淺不同
    n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];src=P.inputs['Base Color'].links[0].from_socket;i=n.new('ShaderNodeObjectInfo');r=n.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=1-amt;r.inputs['To Max'].default_value=1+amt*.6;h=n.new('ShaderNodeHueSaturation');l.new(i.outputs['Random'],r.inputs['Value']);l.new(r.outputs['Result'],h.inputs['Value']);l.new(src,h.inputs['Color']);l.new(h.outputs['Color'],P.inputs['Base Color']);return m
brass=mat('brass','#e0b25a',.26,1,bump=.1,bscale=6);redw=wood('redw','#b4261a','#6e110b',.5,.35,.6,bump=.15);dark=wood('dark','#6b3d1e','#331808',.6,.5,.2);honey=vary(wood('honey','#b87a40','#7c4a20',.6,.42,.3),.25);floorw=vary(wood('floor','#a8703c','#6d411d',.45,.5,.2,axis=1),.32)
teal=wood('teal','#1f7a78','#0d4a4c',.5,.4,.4);cream=mat('cream','#f2e2bf',.75,bump=.15,bscale=60);clothR=mat('clothR','#c3261b',.8,bump=.15,bscale=60);clothT=mat('clothT','#12716f',.8,bump=.15,bscale=60)
# ---- 牆：綠色放射紋木板 ----
def wall():
    m=wood('wall','#ffffff','#b9b9b9',.35,.55,.15,axis=2,bump=.2);n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];src=P.inputs['Base Color'].links[0].from_socket
    t=n.new('ShaderNodeNewGeometry');x=n.new('ShaderNodeSeparateXYZ');l.new(t.outputs['Position'],x.inputs[0])
    def mth(op,a,b=None):
        k=n.new('ShaderNodeMath');k.operation=op
        for i,v in enumerate((a,b)):
            if v is None:continue
            if isinstance(v,(int,float)):k.inputs[i].default_value=v
            else:l.new(v,k.inputs[i])
        return k.outputs[0]
    dz=mth('SUBTRACT',x.outputs['Z'],.35);ang=mth('ARCTAN2',x.outputs['X'],dz);w=mth('MULTIPLY',mth('SINE',mth('MULTIPLY',ang,18)),9);w=mth('ADD',w,.5);rad=mth('DIVIDE',mth('SQRT',mth('ADD',mth('MULTIPLY',x.outputs['X'],x.outputs['X']),mth('MULTIPLY',dz,dz))),9)
    def mix(f,a,b,bl='MIX'):
        k=n.new('ShaderNodeMix');k.data_type='RGBA';k.blend_type=bl;k.clamp_factor=True
        for nm,v in(('Factor',f),('A',a),('B',b)):
            q=[i for i in k.inputs if i.name==nm and (i.type=='RGBA' if nm!='Factor' else i.type=='VALUE')][0]
            if isinstance(v,(int,float)):q.default_value=v
            elif isinstance(v,str):q.default_value=lin(v)
            else:l.new(v,q)
        return [o for o in k.outputs if o.type=='RGBA'][0]
    c=mix(w,mix(rad,'#3f8a5a','#124a37'),mix(rad,'#8fae6c','#2a6a4b'));l.new(mix(1.0,c,src,'MULTIPLY'),P.inputs['Base Color']);return m
WM=wall()
for i in range(-13,14):box(i*1.15,.1,-.1,1.13,.2,8.5,WM,.025)
for i in range(-14,15):box(i*.98,-7,-.2,.965,15,.2,floorw,.018)
box(0,-.12,0,32,.22,.42,redw,.05);box(0,-.2,.42,32,.3,.07,brass,.02);box(0,-.26,0,32,.14,.08,brass,.02)
# ---- 娃娃（遊戲角色圖）----
def doll(img,x,y,z,h,flip=False,glow=.16):
    im=bpy.data.images.load(A+img+'.webp');m=mat('d_'+img,'#ffffff',.75);n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=im;l.new(t.outputs['Color'],P.inputs['Base Color']);l.new(t.outputs['Alpha'],P.inputs['Alpha']);l.new(t.outputs['Color'],P.inputs['Emission Color']);P.inputs['Emission Strength'].default_value=glow;P.inputs['Specular IOR Level'].default_value=.1
    # 腳底對齊桌面：找圖片最下面有顏色的一列
    W_,H_=im.size;px=im.pixels[:];low=next(r for r in range(H_) if any(px[(r*W_+c)*4+3]>.3 for c in range(0,W_,3)))/H_
    bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,z+h/2-low*h),rotation=(math.pi/2,0,0));o=bpy.context.object;o.scale=((-1 if flip else 1)*h,h,1);o.data.materials.append(m);return o
# ---- 遮雨棚：條紋布，前緣波浪垂邊 ----
def awning(cx,y0,z0,y1,z1,w,n,ma,mb):
    sw=w/n
    for i in range(n):
        x=cx-w/2+sw*(i+.5);me=bpy.data.meshes.new('a');V=[];F=[];K=14;Q=8
        for j in range(K+1):
            t=j/K
            for q in range(Q+1):u=q/Q-.5;V.append((u*sw,y0+(y1-y0)*t,z0+(z1-z0)*t-.13*math.sin(math.pi*t)+.05*math.cos(u*math.pi)*t))
        base=len(V);J=7
        for j in range(J+1):
            t=j/J
            for q in range(Q+1):u=q/Q-.5;d=.2+.24*math.sqrt(max(0,1-(2*u)**2));V.append((u*sw,y1-.03*math.sin(t*3),z1+.05*math.cos(u*math.pi)-d*t))
        for g,k in((0,K),(base,J)):
            for j in range(k):
                for q in range(Q):a=g+j*(Q+1)+q;F.append((a,a+1,a+Q+2,a+Q+1))
        me.from_pydata(V,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));o=bpy.data.objects.new('a',me);bpy.context.collection.objects.link(o);o.location.x=x;me.materials.append(ma if i%2==0 else mb);k=o.modifiers.new('s','SOLIDIFY');k.thickness=.03
    box(cx,y1-.0,z1+.03,w+.08,.07,.07,brass,.02)
def stall(cx,trim,ma,mb):
    W=4.3;yb,yf=-1.3,-4.2 # 後、前
    for sx in(-1,1):
        for y in(yb,yf+.35):box(cx+sx*(W/2-.12),y,0,.17,.17,4.15 if y==yb else 3.75,trim,.03)
    # 櫃台：直木板＋鑲邊
    n=9
    for i in range(n):box(cx-W/2+W/n*(i+.5),yf,.12,W/n-.02,.12,1.15,trim,.02)
    box(cx,yf-.02,0,W+.06,.2,.17,dark,.03);box(cx,yf-.05,.98,W+.02,.1,.05,brass,.015);box(cx,yf-.05,.26,W+.02,.1,.05,brass,.015)
    box(cx,yf+.3,1.27,W+.22,1.05,.11,honey,.035)
    # 背板和層架
    for i in range(7):box(cx-W/2+.3+(W-.6)/7*(i+.5),yb+.12,.2,(W-.6)/7-.015,.08,3.8,dark,.015)
    for z in(1.72,2.5):box(cx,yb-.28,z,W-.5,.75,.08,honey,.02);box(cx,yb-.66,z+.005,W-.5,.03,.1,brass,.01)
    awning(cx,yb-.1,4.55,yf-.55,3.72,W+.5,11,ma,mb)
    l=bpy.data.lights.new('p','POINT');l.energy=170;l.color=lin('#ffd29a')[:3];l.shadow_soft_size=.35;o=bpy.data.objects.new('p',l);bpy.context.collection.objects.link(o);o.location=(cx,yf+.75,3.35)
    l=bpy.data.lights.new('p','POINT');l.energy=60;l.color=lin('#ffc27a')[:3];l.shadow_soft_size=.3;o=bpy.data.objects.new('p',l);bpy.context.collection.objects.link(o);o.location=(cx,yb-1.1,2.6)
    return yf,yb
LX,RX=-4.15,4.15
yf,yb=stall(LX,redw,clothR,cream)
for img,x,h in(('pets/pet_shiba_idle',-1.3,1.42),('pets/pet_rabbit_idle',.02,1.42),('pets/pet_hamster_idle',1.32,1.42)):doll(img,LX+x,yf+.25,1.38,h)
for img,x in(('boss/boss_octopus',-1.35),('boss/boss_whale',0),('boss/boss_turtle',1.35)):doll(img,LX+x,yb-.35,2.58,.92,glow=.12)
# 圓招牌：星星／泡泡
gold=mat('goldp','#ffc93f',.2,.3,.8,emit=.12)
def sign(cx,z,y,face,fn):
    for r,d,m in((.5,.1,brass),(.42,.15,face)):o=cyl(cx,y-d/2,z,r,d,m,bv=.025);o.rotation_euler.x=math.pi/2;o.location=(cx,y-d/2,z)
    fn(cx,y-.17,z)
def st(cx,y,z):o=slab([star(.3,.52)],0,.09,.035,gold);o.rotation_euler.x=math.pi/2;o.location=(cx,y,z)
balls=[mat('bR','#d8301f',.08,0,1,sss=.1),mat('bB','#2277c8',.08,0,1,sss=.1),mat('bY','#f5b21a',.08,0,1,sss=.1),mat('bG','#2f9e58',.08,0,1,sss=.1),mat('bP','#8d55c4',.08,0,1,sss=.1)]
def bb(cx,y,z):
    for dx,dz,m in((0,.12,balls[0]),(-.14,-.11,balls[1]),(.14,-.11,balls[2])):ball(cx+dx,y-.03,z+dz,.135,m)
sign(LX,4.42,-4.05,mat('tf','#0c5560',.3,0,.8),st);yf,yb=stall(RX,teal,clothT,cream);sign(RX,4.42,-4.05,mat('rf','#a81f15',.3,0,.8),bb)
# ---- 玻璃罐裝彈珠 ----
glass=bpy.data.materials.new('glass');glass.use_nodes=True;n=glass.node_tree.nodes;l=glass.node_tree.links;n.clear();o=n.new('ShaderNodeOutputMaterial');mx=n.new('ShaderNodeMixShader');fr=n.new('ShaderNodeFresnel');fr.inputs['IOR'].default_value=1.35;tr=n.new('ShaderNodeBsdfTransparent');tr.inputs['Color'].default_value=(.93,.98,.97,1);gl=n.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.03;l.new(fr.outputs[0],mx.inputs[0]);l.new(tr.outputs[0],mx.inputs[1]);l.new(gl.outputs[0],mx.inputs[2]);l.new(mx.outputs[0],o.inputs['Surface'])
SPH={}
def orb(x,y,z,r,m):
    if m.name not in SPH:
        ball(0,0,-50,1,m);SPH[m.name]=bpy.context.object.data
    o=bpy.data.objects.new('o',SPH[m.name]);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.scale=(r,)*3
def fill(x,y,z,R_,H_,r,ms,dome=False): # 一層一層堆彈珠
    lay=0;zz=z+r
    while zz<z+H_-r*.4:
        k=R_-r*1.05
        if dome:k=math.sqrt(max(0,R_**2-(zz-z-R_)**2))-r*1.02
        rr=k;first=True
        while rr>=0:
            c=max(1,int(2*math.pi*rr/(2*r*1.03))) if rr>r*.6 else 1;off=rnd.random()*6
            for i in range(c):a=off+2*math.pi*i/c;orb(x+rr*math.cos(a),y+rr*math.sin(a),zz+rnd.uniform(-.12,.12)*r,r,rnd.choice(ms))
            rr-=2*r*.95
            if rr<r and rr>0:break
        zz+=r*1.55;lay+=1
def jar(x,y,z,R_,H_,ms,r,lid):
    e=R_*.22;lathe(x,y,z,[(0,.01),(R_-e,.01),(R_,e),(R_,H_-e*1.6),(R_*.8,H_),(R_*.8,H_+R_*.16)],glass);fill(x,y,z+.02,R_-.02,H_*rnd.uniform(.74,.86),r,ms);lathe(x,y,z+H_+R_*.12,[(0,0),(R_*.88,0),(R_*.9,R_*.05),(R_*.9,R_*.24),(R_*.8,R_*.32),(0,R_*.36)],lid);ball(x,y,z+H_+R_*.58,R_*.15,brass)
B=balls;redlid=mat('lid','#b3231a',.25,0,.8)
jar(RX-1.42,yf+.25,1.38,.42,.95,B,.093,redlid);jar(RX-.42,yf+.3,1.38,.36,.78,[B[1],B[1],B[3]],.082,brass);jar(RX+.45,yf+.3,1.38,.36,.78,[B[0],B[2]],.082,brass);jar(RX+1.42,yf+.25,1.38,.42,.95,B,.093,redlid)
for i,x in enumerate((-1.45,-.72,0,.72,1.45)):jar(RX+x,yb-.33,2.58,.27,.52,[B[i],B[i],B[(i+2)%5]],.066,brass)
for i,x in enumerate((-1.2,-.4,.4,1.2)):jar(RX+x,yb-.33,1.8,.24,.36,[B[(i+3)%5],B[i]],.064,redlid)
# ---- 扭蛋機（靠中間外側）、木桶、箱子 ----
def gum(x,y,k=1):
    lathe(x,y,0,[(0,0),(.5*k,0),(.5*k,.09*k),(.42*k,.16*k),(.2*k,.24*k),(.16*k,.4*k),(.16*k,.95*k),(.3*k,1.05*k),(.44*k,1.12*k),(.46*k,1.6*k),(.4*k,1.7*k),(.36*k,1.74*k)],redlid);lathe(x,y,1.12*k,[(.462*k,0),(.48*k,.03*k),(.462*k,.06*k)],brass)
    z=1.68*k;R_=.52*k;ball(x,y,z+R_,R_,glass);fill(x,y,z,R_-.015,R_*1.55,.085*k,B,True);lathe(x,y,z+R_*1.86,[(.2*k,0),(.3*k,.02*k),(.3*k,.08*k),(.14*k,.16*k),(0,.18*k)],redlid);ball(x,y,z+R_*1.86+.22*k,.07*k,brass)
    o=cyl(x,y-.46*k,1.36*k,.16*k,.07*k,brass,bv=.015);o.rotation_euler.x=math.pi/2;o.location=(x,y-.47*k,1.38*k);box(x,y-.52*k,1.34*k,.24*k,.05*k,.07*k,brass,.02)
gum(5.75,-5.6,.95)
def barrel(x,y,k=1):
    n=16
    lathe(x,y,0,[(0,0),(.42*k,0),(.5*k,.35*k),(.52*k,.55*k),(.5*k,.75*k),(.42*k,1.1*k),(.38*k,1.1*k),(.38*k,.98*k),(0,.98*k)],honey)
    for z,r in((.12,.462),(.36,.512),(.76,.51),(.98,.462)):lathe(x,y,z*k-.035*k,[(r*k,0),(r*k+.015,0),(r*k+.015,.07*k),(r*k,.07*k)],brass)
    fill(x,y,.9*k,.37*k,.34*k,.125*k,B)
barrel(-5.9,-5.7,.95)
for x,y,z,w in((7.75,-2.2,0,1.1),(7.6,-2.15,1.1,.8),(8.95,-2.4,0,1.0),(-7.8,-2.2,0,1.1),(-9.0,-2.4,0,1.0),(-7.95,-2.2,1.1,.8)):
    box(x,y,z,w,w,w,honey,.02)
    for dz in(.0,w-.13):box(x,y-w/2-.02,z+dz,w+.04,.05,.13,dark,.012)
    for dx in(-1,1):box(x+dx*(w/2-.06),y-w/2-.03,z+.02,.13,.05,w-.04,dark,.012)
doll('boss/boss_lobster',9.0,-2.5,1.0,1.3);doll('boss/boss_shark',-9.0,-2.5,1.0,1.2)
# ---- 紅燈籠 ----
paper=mat('paper','#d8230f',.55,emit=.62,ecol='#ff2408');rib=mat('rib','#7c120a',.6)
def lantern(x,y,z,k=1):
    P=[(.17*k+.3*k*math.sin(math.pi*t),-.36*k+.72*k*t) for t in (i/22 for i in range(23))];lathe(x,y,z,P,paper)
    for i in range(1,8):
        t=i/8;lathe(x,y,z,[(.17*k+.3*k*math.sin(math.pi*t)+.004,-.36*k+.72*k*t-.008*k),(.17*k+.3*k*math.sin(math.pi*t)+.012*k,-.36*k+.72*k*t),(.17*k+.3*k*math.sin(math.pi*t)+.004,-.36*k+.72*k*t+.008*k)],rib)
    for dz in(-.42,.36):lathe(x,y,z+dz*k,[(0,0),(.19*k,0),(.19*k,.07*k),(0,.07*k)],brass)
    cyl(x,y,z+.42*k,.008,3,dark);cyl(x,y,z-.52*k,.03*k,.1*k,brass);cyl(x,y,z-.86*k,.05*k,.36*k,clothR,.022*k)
    l=bpy.data.lights.new('p','POINT');l.energy=34*k;l.color=lin('#ff7a3c')[:3];l.shadow_soft_size=.3;o=bpy.data.objects.new('p',l);bpy.context.collection.objects.link(o);o.location=(x,y-.75*k,z)
for x,y,z,k in((-6.75,-4.5,3.5,1),(6.75,-4.5,3.5,1),(-1.95,-3.2,3.95,.72),(1.95,-3.2,3.95,.72),(-8.6,-3.2,4.0,.85),(8.6,-3.2,4.0,.85),(-10.4,-2.6,3.6,.9),(10.4,-2.6,3.6,.9)):lantern(x,y,z,k)
# ---- 燈泡串 ----
bc=[mat('u%d'%i,c,.3,emit=e,ecol=c) for i,(c,e) in enumerate((('#ffb43a',1.5),('#ff5a2a',1.4),('#ffc65a',1.5),('#4fd08a',1.1)))]
def string(x0,x1,y,z,sag,n):
    P=[(x0+(x1-x0)*t,y,z-sag*4*t*(1-t)) for t in (i/40 for i in range(41))];c=bpy.data.curves.new('w','CURVE');c.dimensions='3D';c.bevel_depth=.012;q=c.splines.new('POLY');q.points.add(40)
    for i,p in enumerate(P):q.points[i].co=(*p,1)
    o=bpy.data.objects.new('w',c);bpy.context.collection.objects.link(o);c.materials.append(rib)
    for i in range(n):t=(i+.5)/n;x=x0+(x1-x0)*t;zz=z-sag*4*t*(1-t);cyl(x,y,zz-.09,.032,.08,brass);b=ball(x,y,zz-.17,.062,bc[i%4],1.25)
for a in((-13,-7,-2.2,5.35,.35,9),(-7,0,-2.2,5.35,.42,10),(0,7,-2.2,5.35,.42,10),(7,13,-2.2,5.35,.35,9)):string(*a)
# ---- 打光 ----
area((-5,-15,9),(-1,-2,1.5),6,1250,'#ffe6c4');area((9,-13,7),(1,-2,1),6,330,'#ffd9b0');area((0,-5,8.5),(0,-3,0),9,300,'#fff0d8')
for o in bpy.data.objects:
    if o.type=='LIGHT' and o.data.type=='AREA':o.visible_glossy=False
render(OUT)
# 後製：燈光暈開、四周壓暗
from PIL import Image,ImageFilter,ImageChops,ImageDraw
i=Image.open(OUT).convert('RGB');W,H=i.size;hot=i.point(lambda v:max(0,v-150)*2).filter(ImageFilter.GaussianBlur(W/170));wide=hot.filter(ImageFilter.GaussianBlur(W/50));i=ImageChops.screen(i,hot.point(lambda v:v*.38));i=ImageChops.screen(i,wide.point(lambda v:v*.4))
m=Image.new('L',(240,90),0);d=ImageDraw.Draw(m);d.ellipse((-20,-22,260,98),fill=255);m=m.filter(ImageFilter.GaussianBlur(16)).resize((W,H));Image.composite(i,i.point(lambda v:v*.5),m).save(OUT)
