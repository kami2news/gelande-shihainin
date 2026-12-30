from kit import *
C={'blue':(.018,.085,.28),'green':(.022,.15,.10),'gray':(.16,.17,.175)}
for k,c in C.items():
    s=reset(64)
    W=4.0;H=24.0
    cl=mat('cl',c,.62,bump=('cloth',9.5,.55),var=.10,spec=.3)
    pp=mat('pp',(.86,.86,.82),.7,bump=('noise',6,.05),var=.02); mt=mat('mt',(.75,.76,.78),.28,1); dk=mat('dk',(.01,.01,.012),.9)
    box(W-.06,H,22,cl,(0,11,H/2),r=.28)
    # 背の両わきの溝
    for x in(-1,1): box(.10,H-.6,.2,mat('g',tuple(v*.35 for v in c),.8),(x*(W/2-.42),.02,H/2),r=.04)
    # 背見出し：透明ポケットと紙
    box(2.86,9.9,.06,mat('pk',tuple(min(1,v*1.6+.04) for v in c),.15,coat=1),(0,-.02,H-1.0-4.95),r=.05)
    box(2.6,9.6,.05,pp,(0,-.06,H-1.0-4.95),r=.02)
    # 指かけの穴：金具と奥の闇
    cyl(1.02,.16,mt,(0,-.05,H-13.0),bev=.07); cyl(.74,.2,dk,(0,-.10,H-13.0),bev=0)
    bpy.ops.mesh.primitive_torus_add(major_radius=.88,minor_radius=.13,major_segments=80,minor_segments=20,location=(0,-.12,H-13.0),rotation=(math.radians(90),0,0)); bpy.context.object.data.materials.append(mt)
    for p in bpy.context.object.data.polygons:p.use_smooth=True
    # 画面の上端 = 背の上端（z=H,y=0）＋奥の天面
    top=H*math.cos(A)+22*math.sin(A)*.0+1.2
    shoot('file_'+k,0,top-8.6,4.2,17.2)
