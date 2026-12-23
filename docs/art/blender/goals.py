# 特別關的小圖：燈籠（亮／暗）、金魚、鑰匙、糖葫蘆、賓果牌
# 用法：python goals.py <輸出資料夾> [取樣數]。背景透明，每張 256×256，光從左上來
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *
OUT=sys.argv[1];SPP=int(sys.argv[2]) if len(sys.argv)>2 else 128;ONLY=sys.argv[3:]
def cam(size,tilt=0,at=(0,0,0)):
    s=bpy.context.scene;c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));bpy.context.collection.objects.link(c);s.camera=c;c.data.type='ORTHO';c.data.ortho_scale=size
    t=math.radians(tilt);d=Vector((0,-math.sin(t),math.cos(t)));c.location=Vector(at)+d*30;c.rotation_euler=(t,0,0)
def setup():
    reset(256,256,SPP);studio([(0,'#2a1608'),(.5,'#6b4a30'),(.68,'#a88a66'),(.8,'#ffe9c8'),(.92,'#ffffff'),(1,'#f0dcb8')],d=(-.5,.7,.5),power=1.0);area((-9,12,16),(0,0,0),6,1500,'#fff4e0');area((12,-6,10),(0,0,0),9,350,'#d5e8ff')
def mesh(vs,fs,m,smooth=True,sub=0):
    d=bpy.data.meshes.new('m');d.from_pydata(vs,[],fs);d.update();o=bpy.data.objects.new('m',d);bpy.context.collection.objects.link(o);d.materials.append(m)
    if smooth:
        for p in d.polygons:p.use_smooth=True
    if sub:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=sub
    return o
def tube(P,r,m):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;s=c.splines.new('NURBS');s.points.add(len(P)-1);s.use_endpoint_u=True;s.order_u=min(4,len(P))
    for i,p in enumerate(P):s.points[i].co=(*p,1)
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def cyl(x,y,z,r,h,m,ax='Y',bv=.06):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),vertices=48,rotation=(math.pi/2,0,0) if ax=='Y' else (0,math.pi/2,0) if ax=='X' else (0,0,0));o=bpy.context.object;o.data.materials.append(m)
    b=o.modifiers.new('b','BEVEL');b.width=bv;b.segments=4;bpy.ops.object.shade_smooth();return o
# 燈籠：直的（y 朝上），一瓣一瓣鼓起來
def lantern(on):
    setup();cam(7.4,0,(0,-.35,0));N,M=14,28;vs=[];fs=[];seg=N*8
    for j in range(M+1):
        v=math.pi*(.13+.74*j/M);yy=2.35*math.cos(v)
        for i in range(seg):a=2*math.pi*i/seg;k=2.95*math.sin(v)**.8*(1+.06*abs(math.sin(a*N/2))-.03);vs.append((k*math.cos(a),yy,k*math.sin(a)))
    for j in range(M):
        for i in range(seg):fs.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    paper=mat('p','#ff5a2a',.5,0,.15,emit=.5,ecol='#ff6a20') if on else mat('p','#8a5648',.62,0,.1)
    if on: # 中間亮、邊緣深紅，看起來像裡面有火
        n=paper.node_tree.nodes;l=paper.node_tree.links;w=n.new('ShaderNodeLayerWeight');w.inputs['Blend'].default_value=.42;r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].color=lin('#ffc63a');e[1].color=lin('#c4160a');q=e.new(.42);q.color=lin('#ff6a14');l.new(w.outputs['Facing'],r.inputs['Fac']);l.new(r.outputs['Color'],n['Principled BSDF'].inputs['Emission Color']);l.new(r.outputs['Color'],n['Principled BSDF'].inputs['Base Color'])
    mesh(vs,fs,paper);gold=mat('g','#e6b44c' if on else '#8d7446',.25,1);dark=mat('d','#8d1d10' if on else '#4a3028',.4,0,.4)
    for s in (1,-1):cyl(0,s*2.2,0,1.35,.5,gold);cyl(0,s*2.45,0,1.0,.4,dark)
    tube([(0,2.6,0),(-.5,3.0,0),(0,3.35,0),(.5,3.0,0),(0,2.6,0)],.09,gold);red=mat('t','#e0321c' if on else '#6b4238',.6)
    for i in range(-3,4):tube([(i*.1,-2.6,.2),(i*.16,-3.2,.3),(i*.2,-3.85,.25)],.075,red)
# 金魚：從上面看，頭朝右
def fish():
    setup();cam(8.0,0,(-.75,0,0));B=mat('b','#ff6a1f',.28,0,.8,sss=.15);W=mat('w','#fff1e0',.3,0,.7);F=mat('f','#ff8a3a',.35,0,.5,alpha=.86);E=mat('e','#140c08',.1,0,1);vs=[];fs=[];M,S=26,32
    prof=lambda t:(math.sin(math.pi*min(1,t*1.02)**.62)**.85)*(1.8-.75*t)
    for j in range(M+1):
        t=j/M;x=2.9-5.2*t;r=max(.02,prof(t)) if t<1 else .1;r=max(r,.24*(t>.55))
        for i in range(S):a=2*math.pi*i/S;vs.append((x,r*math.cos(a),r*.85*math.sin(a)))
    for j in range(M):
        for i in range(S):fs.append((j*S+i,j*S+(i+1)%S,(j+1)*S+(i+1)%S,(j+1)*S+i))
    fs+=[tuple(range(S)),tuple(range(M*S,M*S+S))[::-1]];o=mesh(vs,fs,B);n=B.node_tree.nodes;l=B.node_tree.links # 背上白色斑塊
    t=n.new('ShaderNodeTexCoord');z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=.62;z.inputs['Detail'].default_value=1;r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.55;e[0].color=lin('#ff5a14');e[1].position=.585;e[1].color=lin('#fff4e4');l.new(t.outputs['Object'],z.inputs['Vector']);l.new(z.outputs['Fac'],r.inputs['Fac']);l.new(r.outputs['Color'],n['Principled BSDF'].inputs['Base Color'])
    def fin(P,z0):slab([P],z0,.12,.05,F)
    for s in (1,-1):
        ball(1.9,s*1.22,.45,.36,W);ball(2.03,s*1.38,.58,.21,E)
        fin([(1.1,s*.9),(.5,s*2.1),(-.35,s*2.45),(-.5,s*1.9),(-.1,s*.95)],-.2);fin([(-1.0,s*.6),(-1.5,s*1.25),(-1.95,s*1.2),(-1.7,s*.4)],-.2)
        fin([(-1.9,s*.05),(-2.6,s*.75),(-3.7,s*1.75),(-4.6,s*1.9),(-4.25,s*1.15),(-4.5,s*.55),(-3.5,s*.12)],.0)
    fin([(-1.9,.2),(-4.4,.42),(-4.75,0),(-4.4,-.42),(-1.9,-.2)],.12);slab([[(.9,.05),(-.4,.2),(-1.3,.06),(-1.3,-.06),(-.4,-.2),(.9,-.05)]],.92,.3,.05,F)
# 鑰匙：直的，柄在上
def key():
    setup();cam(8.2,0,(0,-.1,0));g=mat('g','#f2b632',.2,1,bump=.05,bscale=6);R=mat('r','#d3261a',.08,0,1)
    C=lambda r,cx,cy,k=48:[(cx+r*math.cos(2*math.pi*i/k),cy+r*math.sin(2*math.pi*i/k)) for i in range(k)]
    for x,y in((0,2.75),(-.95,1.55),(.95,1.55)):slab([C(1.02,x,y),C(.5,x,y)],-.3,.6,.18,g)
    slab([C(.62,0,1.9)],-.2,.75,.2,g);ball(0,1.9,.5,.42,R,.6);cyl(0,-1.2,0,.36,4.6,g,bv=.1);cyl(0,.75,0,.62,.32,g,bv=.1);cyl(0,-.1,0,.5,.2,g,bv=.06)
    slab([[(.1,-3.4),(1.55,-3.4),(1.55,-2.85),(1.05,-2.85),(1.05,-2.5),(1.55,-2.5),(1.55,-1.9),(.1,-1.9)]],-.24,.48,.1,g)
# 糖葫蘆：斜的一串
def candy():
    setup();cam(7.6,0,(0,0,0));st=wood('w','#e8c58c','#b98a4e',.6,.5,.1);C=[('#e3221b',2.32),('#ffb81e',0),('#2b86e8',-2.32)]
    s=tube([(-2.95,-2.95,0),(0,0,0),(2.95,2.95,0)],.2,st)
    for h,k in C:m=mat(h,h,.06,0,1,sss=.05);q=k/math.sqrt(2)*1.03;ball(q,q,0,1.36,m);ball(q-.05,q-.05,0,1.41,mat('gl'+h,'#ffffff',.02,0,1,trans=1,alpha=.18))
# 賓果牌：木牌上 3×3 個洞，斜的一條亮著
def bingo():
    setup();cam(8.0,0,(0,0,0));slab([rrpts(7.2,7.2,1.1)],-.6,.7,.22,wood('w','#c42a1b','#7a120b',.35,.32,.8));slab([rrpts(6.2,6.2,.7)],.05,.25,.08,mat('c','#fff2d2',.35,0,.5));ring=mat('g','#e6bd62',.2,1);off=mat('o','#3a2316',.5,0,.4);on=mat('n','#ffb02e',.3,0,.5,emit=.55,ecol='#ff7a10')
    for i in range(3):
        for j in range(3):
            x,y=(i-1)*1.9,(j-1)*1.9;q=i==j;bpy.ops.mesh.primitive_torus_add(location=(x,y,.35),major_radius=.68,minor_radius=.14,major_segments=48,minor_segments=16);o=bpy.context.object;o.data.materials.append(ring);bpy.ops.object.shade_smooth()
            slab([[(x+.62*math.cos(2*math.pi*k/40),y+.62*math.sin(2*math.pi*k/40)) for k in range(40)]],.25,.12 if not q else .2,.04,on if q else off)
    tube([(-2.5,-2.5,.62),(0,0,.62),(2.5,2.5,.62)],.17,mat('l','#ffd24a',.3,0,.3,emit=.6,ecol='#ffb020'))
J={'lantern_on':lambda:lantern(1),'lantern_off':lambda:lantern(0),'fish':fish,'key':key,'candy':candy,'bingo':bingo}
for n,f in J.items():
    if ONLY and n not in ONLY:continue
    f();render(OUT+'/'+n+'.png')
