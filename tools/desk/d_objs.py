from kit import *
from b_inst import screws,common
w=sys.argv[1:]
on=lambda n:not w or n in w
if on('cal'):
    s=reset(48);k=common();W,H=8.4,10.6;e=empty(at=(0,0,H/2*math.cos(A)+.3)); red=mat('red',(.42,.035,.03),.42); pp=mat('pp',(.84,.84,.81),.7,bump=('noise',5,.05))
    box(W+.7,H+.5,.6,k['bk'],(0,1.2,-.1),r=.25,par=e)
    for i in range(7): box(W-.03*(i%2),H-1.0,.09,pp,(.02*(i%3-1),.75-i*.1,-.45),r=.02,par=e)
    box(W,1.15,1.0,red,(0,.35,H/2-.5),r=.16,par=e)
    for x in(-2.6,2.6): cyl(.2,.1,k['st'],(x,-.18,H/2-.5),par=e,bev=.03)
    box(W+1.2,.7,5,k['bk'],(0,2,-H/2-.1),r=.2,par=e); catcher(); shoot('cal',0,H/2+.2,W+3,H+2.4)
if on('card'):
    s=reset(48);k=common();W,H=9.6,7.0;e=empty(at=(0,0,H/2*math.cos(A)+.7)); pp=mat('pp',(.84,.85,.83),.65,bump=('noise',5,.05))
    box(W,H,.05,pp,(0,0,0),r=.02,par=e); box(W*.62,.95,2.2,mat('wd',(.34,.19,.085),.5,var=.25),(0,.0,-H/2+.1),r=.16,par=e); catcher(); shoot('card',0,H/2+.35,W+2,H+2.2)
if on('start'):
    s=reset(48);k=common();W,H=21.5,8.6;e=empty(at=(0,0,H/2)); box(W,H,.6,k['st'],(0,0,0),r=.4,par=e); box(W-.9,H-.9,.6,k['dk'],(0,-.08,0),r=.25,par=e); box(W-1.3,H-1.3,1.5,mat('o',(.92,.23,.02),.3,coat=.5,emit=.35),(0,-.5,0),r=.45,par=e); shoot('start',0,H/2*math.cos(A)+.0,W+.8,H+.8)
if on('lcd'):
    s=reset(48);k=common();W,H=15,5.2;e=empty(at=(0,0,H/2)); box(W,H,1.4,k['bk'],(0,.4,0),r=.45,par=e); box(W-.95,H-.95,.4,mat('lcd',(.42,.48,.40),.22,coat=.6),(0,-.14,0),r=.08,par=e); shoot('lcd',0,H/2*math.cos(A),W+.4,H+.4)
if on('wb'):
    s=reset(40);W,H=30,22;al=mat('al',(.70,.71,.72),.33,1,bump=('noise',40,.05));gc=mat('gc',(.17,.18,.19),.5)
    for z in(-1,1): box(W-1.6,1.1,1.5,al,(0,0,z*(H/2-.55)),r=.22)
    for x in(-1,1): box(1.1,H-1.6,1.5,al,(x*(W/2-.55),0,0),r=.22)
    for x in(-1,1):
        for z in(-1,1): box(1.9,1.9,1.7,gc,(x*(W/2-.95),0,z*(H/2-.95)),r=.4)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,.75,0),rotation=(math.radians(90),0,0));o=bpy.context.object;o.scale=(W-1,H-1,1);o.data.materials.append(mat('wh',(.83,.84,.84),.35))
    shoot('wb',0,0,W+.2,H+.2,pitch=0)
if on('mag'):
    for n,c in(('r',(.55,.03,.025)),('b',(.02,.10,.40)),('k',(.03,.03,.032)),('g',(.02,.28,.09))):
        s=reset(40); cyl(1.1,.8,mat('m',c,.35,coat=.4),(0,-.4,0),bev=.22); bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,0),rotation=(math.radians(90),0,0)); bpy.context.object.is_shadow_catcher=True; shoot('mag_'+n,.1,-.15,3.4,3.4,pitch=0)
if on('ring'):
    s=reset(48);k=common(); st=mat('s2',(.72,.73,.75),.2,1); box(2.0,17.5,.5,st,(-1.2,.1,0),r=.24)
    for z in(-4,4):
        box(1.2,1.7,.5,k['st'],(-1.2,-.3,z),r=.2)
        bpy.ops.mesh.primitive_torus_add(major_radius=1.25,minor_radius=.21,major_segments=80,minor_segments=20,location=(.05,-.2,z)); o=bpy.context.object; o.data.materials.append(k['st']); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    for z in(-7.9,7.9): cyl(.3,.15,k['st'],(-1.2,-.18,z),bev=.05)
    box(3.2,1.2,.5,k['bk'],(-1.0,-.35,0),r=.3)
    bpy.ops.mesh.primitive_plane_add(size=90,location=(0,.35,0),rotation=(math.radians(90),0,0)); bpy.context.object.is_shadow_catcher=True
    shoot('ring',-.4,0,4.6,18.6,pitch=0)
if on('radio'):
    s=reset(64);k=common(); bk=mat('b2',(.022,.023,.025),.42,bump=('noise',18,.3)); rb=mat('rb',(.012,.012,.013),.7,bump=('voro',9,.4)); W,H=6.4,13.0
    box(W,H,3.6,bk,(0,1.8,0),r=.75,seg=8); box(W+.35,5.2,3.0,rb,(0,1.8,-2.0),r=.7,seg=8)
    cyl(.72,9.5,rb,(-2.1,1.8,H/2+4.6),axis='Z',bev=.4,r2=.5); cyl(.95,1.0,rb,(-2.1,1.8,H/2+.3),axis='Z',bev=.1); cyl(.85,1.3,rb,(1.0,1.8,H/2+.55),axis='Z',bev=.15); cyl(.65,1.0,rb,(2.6,1.8,H/2+.45),axis='Z',bev=.12)
    box(4.9,2.5,.3,k['dk'],(0,-.05,3.9),r=.25); box(4.4,2.0,.2,mat('lc',(.50,.40,.14),.3,emit=.6,coat=.5),(0,-.18,3.9),r=.1)
    for r in range(9):
        for c in range(9):
            x=(c-4)*.52;z=(r-4)*.46-.55
            if (x/2.3)**2+(z+.55)**2/4.4<=1: cyl(.15,.12,k['dk'],(x,.0,z),bev=0,v=20)
    for i in range(3): box(1.25,.75,.4,mat('kk',(.10,.10,.105),.5),((i-1)*1.6,-.1,2.05),r=.18)
    for r in range(3):
        for c in range(3): box(1.25,.6,.4,mat('kk',(.10,.10,.105),.5),((c-1)*1.6,-.1,-3.7-r*.85),r=.18)
    box(.5,3.2,1.6,mat('ptt',(.35,.05,.02),.5),(-W/2-.12,1.9,2.4),r=.2)
    shoot('radio',-.1,4.1,8.4,22.2,pitch=math.radians(6))
if on('hanko'):
    s=reset(48); m=mat('hk',(.025,.017,.012),.16,coat=1,var=.4); cyl(1.15,7.2,m,(0,0,3.6),axis='Z',bev=.25); cyl(1.17,.5,mat('rd',(.5,.02,.015),.5),(0,0,.25),axis='Z',bev=.05); cyl(.16,.15,mat('dot',(.7,.7,.68),.3,1),(0,-1.12,5.4),bev=.03); shoot('hanko',0,2.9,3.4,8.4,pitch=math.radians(38))
