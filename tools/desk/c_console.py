from kit import *
from b_inst import screws,common
W,H=35.0,18.0; CH=14.2   # 見える高さ
def build(ang,lit,pad=False):
    s=reset(44);k=common();e=empty(at=(0,0,5.2))
    body=mat('body',(.215,.30,.262),.40,bump=('voro',5.5,.35),var=.03,spec=.5)
    box(W,H,9,body,(0,4.5,0),r=.7,par=e)
    pl=mat('pl',(.60,.62,.60),.36,1,bump=('noise',50,.05))
    for x in(-1,1): cyl(.32,.2,k['st'],(x*(W/2-.9),-.05,H/2-.9),par=e,bev=.06); box(.44,.07,.05,k['dk'],(x*(W/2-.9),-.16,H/2-.9),r=0,par=e,rot=(0,.6*x,0))
    zc=H/2-6.6
    # 針の計器
    box(9.6,8.0,.7,k['bk'],(-11.6,-.1,zc),r=.55,par=e); box(8.5,5.5,.3,mat('fc',(.80,.80,.76),.6),(-11.6,-.36,zc+.75),r=.12,par=e)
    # 押しボタン
    x=-2.6; cyl(3.05,.5,k['st'],(x,-.1,zc+.35),par=e,bev=.16); cyl(2.6,.5,k['dk'],(x,-.2,zc+.35),par=e,bev=.05)
    g=mat('g',(.012,.17,.065) if not lit else (.01,.62,.17),.22,coat=.7,emit=.95 if lit else 0); cyl(2.35,1.5,g,(x,-.6,zc+.35),par=e,bev=.35)
    # 切替つまみ
    x=5.4; cyl(2.0,.3,pl,(x,-.05,zc-.55),par=e,bev=.08); kn=mat('kn',(.022,.022,.025),.38); cyl(1.62,.7,kn,(x,-.4,zc-.55),par=e,bev=.12)
    q=link(bpy.data.objects.new('q',None)); q.parent=e; q.location=(x,-.9,zc-.55); q.rotation_euler=(0,math.radians(ang),0); box(1.0,3.7,1.3,kn,(0,0,0),r=.32,par=q); box(.16,1.3,.1,mat('wh',(.9,.9,.88),.5,emit=.15),(0,-.66,1.05),r=.02,par=q)
    # 翌朝へ：角の押しボタン（白）
    x=13.0; box(5.4,5.4,.5,k['st'],(x,-.1,zc+.35),r=.35,par=e); box(4.7,4.7,.5,k['dk'],(x,-.2,zc+.35),r=.2,par=e); box(4.35,4.35,1.3,mat('w',(.74,.74,.70),.32,coat=.4),(x,-.55,zc+.35),r=.32,par=e)
    catcher(-6); return k,e
def snap(n): shoot(n,0,5.2*math.cos(A)+H/2+.5-CH/2-.0,W+1.6,CH,center=(0,0,0),spp=44)
if __name__=='__main__':
    ANG=[-58,-20,20,58]
    build(20,False);snap('con_off');build(20,True);snap('con_on')
    for i in(0,1,3): build(ANG[i],False);snap('con_k%d'%i)
