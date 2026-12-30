from kit import *
import random
w=sys.argv[1:];on=lambda n:not w or n in w
def mats():
    return dict(steel=mat('steel',(.40,.425,.405),.42,bump=('noise',16,.10),var=.03),mg=mat('mg',(.018,.085,.056),.62,bump=('noise',1.2,.10),var=.07,spec=.22) if on('strip') and 'strip' in w else mat('mg',(.030,.125,.085),.33,bump=('noise',1.2,.10),var=.07,coat=.35),edge=mat('ed',(.02,.085,.058),.5),al=mat('al',(.62,.63,.64),.36,1,bump=('noise',40,.05)),dk=mat('dk',(.012,.012,.014),.5),st=mat('st',(.72,.73,.74),.18,1))
if on('strip'):
    s=reset(40);m=mats();L=240
    # 机の天板（奥の縁 y=22）と緑のマット、その奥に窓の下枠と外の雪
    box(L,3.2,60,m['steel'],(0,-8,-1.6),r=.5); box(L-50,.28,60,m['mg'],(0,-14.5,.14),r=.12)
    box(L,2.6,3.4,m['al'],(0,24.2,.6),r=.25); box(L,1.0,2.4,m['al'],(0,26.6,2.2),r=.2)
    sn=mat('sn',(.88,.91,.96),.75,bump=('noise',1.6,.5)); bpy.ops.mesh.primitive_grid_add(x_subdivisions=700,y_subdivisions=26,size=1,location=(0,31,2.4)); o=bpy.context.object;o.scale=(L,8,1);bpy.ops.object.transform_apply(scale=True)
    from mathutils import noise
    for v in o.data.vertices:
        t=1-min(1,abs(v.co.y)/4)**2.2; v.co.z=(3.1+2.2*noise.noise(Vector((v.co.x*.045,0,3)))+.35*noise.noise(Vector((v.co.x*.3,v.co.y*.3,1))))*t
    for p in o.data.polygons:p.use_smooth=True
    o.data.materials.append(sn)
    shoot('strip',0,5.7,200,15.4,scale=11,center=(0,0,0))
if on('top'):
    s=reset(48,top=True);m=mats(); import glob
    Wd,Hd=84,52.5
    box(130,4,3,m['steel'],(0,0,-1.6),r=.4) if False else None
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));bpy.context.object.data.materials.append(m['steel'])
    def slab(x,y,w_,h_,t,mt,z=0,rot=0,r=.05): return box(w_,t,h_,mt,(x,y,z+t/2),r=r,rot=(0,0,rot))
    slab(0,-1.5,75,48.5,.25,m['mg'],r=.12)
    def photo(x,y,w_,h_,img,rot):
        mt=mat('ph',(1,1,1),.3,coat=.6);n=mt.node_tree;t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);n.links.new(t.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color'])
        slab(x,y,w_+.9,h_+.9,.02,mat('fr',(.86,.86,.84),.4,coat=.5),z=.25,rot=rot); bpy.ops.mesh.primitive_plane_add(size=1,location=(x,y,.285),rotation=(0,0,rot));o=bpy.context.object;o.scale=(w_,h_,1);o.data.materials.append(mt)
    photo(-30.5,12.5,11.8,7.9,'ph_a.png',math.radians(4)); photo(-29.2,3.2,11.8,7.9,'ph_b.png',math.radians(-6)); 
    # 湯のみではなく、縁の欠けたマグカップ（コーヒー）
    mg=mat('mug',(.74,.75,.74),.22,coat=.6); X,Y=31.5,14.5
    cyl(4.3,8.5,mg,(X,Y,4.5),axis='Z',bev=.25); cyl(3.85,.4,mat('cof',(.028,.012,.006),.08,coat=1),(X,Y,8.72),axis='Z',bev=0)
    bpy.ops.mesh.primitive_torus_add(major_radius=4.07,minor_radius=.26,major_segments=120,minor_segments=24,location=(X,Y,8.8));o=bpy.context.object;o.data.materials.append(mg);[setattr(p,'use_smooth',True) for p in o.data.polygons]
    bpy.ops.mesh.primitive_torus_add(major_radius=2.3,minor_radius=.5,major_segments=80,minor_segments=20,location=(X+4.6,Y-2.6,4.6),rotation=(math.radians(90),0,math.radians(-30)));o=bpy.context.object;o.data.materials.append(mg);[setattr(p,'use_smooth',True) for p in o.data.polygons]
    # 朱肉と判子
    X,Y=31,-4.5; bl=mat('bl',(.02,.02,.022),.2,coat=1); cyl(3.0,1.1,bl,(X,Y,.8),axis='Z',bev=.25); cyl(2.45,.2,mat('ink',(.52,.018,.012),.75,bump=('noise',9,.5)),(X,Y,1.36),axis='Z',bev=.08); cyl(3.05,1.0,bl,(X+3.4,Y-6.0,.75),axis='Z',bev=.3)
    o=cyl(.75,6.2,mat('hk',(.03,.018,.012),.16,coat=1),(X-2.3,Y-6.4,1.0),bev=.18); o.rotation_euler=(math.radians(90),0,math.radians(24))
    # ボールペン
    q=link(bpy.data.objects.new('q',None));q.location=(-31.5,-9.5,.75);q.rotation_euler=(0,0,math.radians(74)); cyl(.42,10.5,mat('pen',(.015,.03,.10),.25,coat=.6),(1.2,0,0),axis='X',par=q,bev=.05); cyl(.44,.35,m['st'],(-4.2,0,0),axis='X',par=q,bev=.05); c=cyl(.4,1.9,m['st'],(-5.3,0,0),axis='X',par=q,bev=.02,r2=.12); c.rotation_euler=(0,math.radians(-90),0); cyl(.18,1.0,m['st'],(6.9,0,0),axis='X',par=q,bev=.05); box(3.6,.12,.3,m['st'],(4.6,0,.52),r=.05,par=q)
    # 圧雪車の鍵と赤い札
    X,Y=-33,-19.5; tg=mat('tag',(.55,.05,.03),.35,coat=.4); slab(X+4.4,Y,5.6,2.3,.3,tg,z=.25,rot=.35,r=.25); text('圧雪 2',1.15,mat('t',(.9,.9,.88),.5),(X+4.5,Y,.58)).rotation_euler=(0,0,.35)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.15,minor_radius=.1,location=(X+.6,Y-1.6,.4));bpy.context.object.data.materials.append(m['st']); cyl(1.15,.25,m['st'],(X-1.4,Y-2.4,.45),axis='Z',bev=.05); slab(X-4.6,Y-3.3,5.2,.75,.22,m['st'],z=.3,rot=.28,r=.05)
    shoot('top',0,0,Wd,Hd,pitch=math.pi/2,scale=1920/Wd)
