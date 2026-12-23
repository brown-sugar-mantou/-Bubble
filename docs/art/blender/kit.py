# Blender 共用：材質、圓角板、算圖設定（bpy 模組，不用開視窗）
import bpy,math,os
from mathutils import Vector
def reset(w,h,spp=96,alpha=True):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.samples=spp;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=8;c.adaptive_threshold=.02
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=alpha;s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=.2;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'
    s.world=bpy.data.worlds.new('w');return s
def lin(h):
    h=h.lstrip('#');return tuple(((v/12.92) if v<=.04045 else ((v+.055)/1.055)**2.4) for v in (int(h[i:i+2],16)/255 for i in (0,2,4)))+(1,)
def mat(name,col,rough=.35,metal=0,coat=0,emit=0,ecol=None,bump=0,bscale=40,trans=0,sss=0,alpha=1):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=lin(col);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.06;I['Transmission Weight'].default_value=trans;I['Subsurface Weight'].default_value=sss;I['Alpha'].default_value=alpha
    if emit:I['Emission Color'].default_value=lin(ecol or col);I['Emission Strength'].default_value=emit
    if bump:
        t=n.new('ShaderNodeTexCoord');z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=bscale;z.inputs['Detail'].default_value=6;u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;l.new(t.outputs['Object'],z.inputs['Vector']);l.new(z.outputs['Fac'],u.inputs['Height']);l.new(u.outputs['Normal'],I['Normal'])
        r=n.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=max(0,rough-.1);r.inputs['To Max'].default_value=rough+.14;l.new(z.outputs['Fac'],r.inputs['Value']);l.new(r.outputs['Result'],I['Roughness'])
    return m
# 木紋：沿 x 拉長的雜訊；a 淺 b 深
def wood(name,a,b,scale=1.0,rough=.4,coat=.35,axis=0,bump=.25):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];t=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');s=[1.1*scale,14*scale,14*scale]
    if axis:s[0],s[axis]=s[axis],s[0]
    mp.inputs['Scale'].default_value=s;l.new(t.outputs['Object'],mp.inputs['Vector']);z=n.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=1.6;z.inputs['Detail'].default_value=9;z.inputs['Roughness'].default_value=.62;z.inputs['Distortion'].default_value=.7;l.new(mp.outputs['Vector'],z.inputs['Vector'])
    r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[0].color=lin(b);r.color_ramp.elements[1].position=.68;r.color_ramp.elements[1].color=lin(a);l.new(z.outputs['Fac'],r.inputs['Fac']);l.new(r.outputs['Color'],P.inputs['Base Color'])
    u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;l.new(z.outputs['Fac'],u.inputs['Height']);l.new(u.outputs['Normal'],P.inputs['Normal']);P.inputs['Roughness'].default_value=rough;P.inputs['Coat Weight'].default_value=coat;P.inputs['Coat Roughness'].default_value=.12;return m
def rrpts(w,h,r,seg=14):
    r=min(r,w/2-1e-4,h/2-1e-4);P=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(seg+1):a=math.radians(a0+90*i/seg);P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return P
def star(r,k=.5,n=5,rd=.12):
    P=[]
    for i in range(n*2):a=math.pi/2+i*math.pi/n;q=r if i%2==0 else r*k;P.append((q*math.cos(a),q*math.sin(a)))
    if not rd:return P
    Q=[] # 尖角磨圓
    for i in range(len(P)):
        a,b,c=(Vector(P[(i+j)%len(P)]) for j in(-1,0,1));p,q=b.lerp(a,rd*2),b.lerp(c,rd*2)
        for t in range(7):t/=6;Q.append(tuple(p.lerp(b,t).lerp(b.lerp(q,t),t)))
    return Q
# 厚板：外形（可挖洞），z 底面高度，d 厚度，bv 倒角
def slab(shapes,z,d,bv,m,at=(0,0),seg=5):
    c=bpy.data.curves.new('s','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(1e-5,d/2-bv);c.bevel_depth=bv;c.bevel_resolution=seg;c.offset=-bv
    for P in shapes: # 去掉重複點、統一逆時針，倒角才不會裂開或翻面
        P=[p for i,p in enumerate(P) if math.dist(p,P[i-1])>4e-3]
        if sum(P[i-1][0]*p[1]-p[0]*P[i-1][1] for i,p in enumerate(P))<0:P=P[::-1]
        s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,(x,y) in enumerate(P):s.points[i].co=(x,y,0,1)
    o=bpy.data.objects.new('s',c);bpy.context.collection.objects.link(o);o.location=(at[0],at[1],z+d/2);c.materials.append(m);return o
def ball(x,y,z,r,m,sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=48,ring_count=24);o=bpy.context.object;o.scale.z=sz;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def area(loc,to,size,power,col='#ffffff',sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=power;d.size=size;d.color=lin(col)[:3]
    if sy:d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
# 攝影棚環境：依方向 d 由暗到亮，金屬才有東西可以反射
def studio(stops,d=(-.35,.55,.75),power=1):
    w=bpy.context.scene.world;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links;b=n['Background'];b.inputs['Strength'].default_value=power
    t=n.new('ShaderNodeTexCoord');v=n.new('ShaderNodeVectorMath');v.operation='DOT_PRODUCT';v.inputs[1].default_value=Vector(d).normalized();m=n.new('ShaderNodeMapRange');m.inputs['From Min'].default_value=-1;r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements
    while len(e)<len(stops):e.new(.5)
    for i,(p,c) in enumerate(stops):e[i].position=p;e[i].color=lin(c)
    l.new(t.outputs['Generated'],v.inputs[0]);l.new(v.outputs['Value'],m.inputs['Value']);l.new(m.outputs['Result'],r.inputs['Fac']);l.new(r.outputs['Color'],b.inputs['Color'])
def render(path):bpy.context.scene.render.filepath=os.path.abspath(path);bpy.ops.render.render(write_still=True)
