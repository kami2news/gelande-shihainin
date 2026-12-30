from kit import *
def screws(p,W,H,y,m,dk,i=.55,r=.2):
    for x in(-1,1):
        for z in(-1,1):
            cyl(r,.12,m,(x*(W/2-i),y,z*(H/2-i)),par=p,bev=.03); a=math.radians(30+x*25+z*40)
            box(r*1.5,.05,.05,dk,(x*(W/2-i),y-.065,z*(H/2-i)),r=0,par=p,rot=(0,a,0))
which=sys.argv[1:] if __name__=='__main__' else ['none']
def common():
    return dict(st=mat('st',(.70,.71,.70),.25,1), dk=mat('dk',(.012,.012,.014),.5), bk=mat('bk',(.02,.021,.023),.45,bump=('noise',14,.25)))
# ---- 気象計：ベージュの鋼板の箱に大きい液晶 ----
if not which or 'wx' in which:
    s=reset(48);k=common();W,H=18.6,11.4;e=empty(at=(0,0,H/2*math.cos(A)+.2));body=mat('body',(.62,.60,.52),.42,bump=('noise',22,.18),var=.03)
    box(W,H,7,body,(0,3.5,0),r=.45,par=e); box(W-1.5,H-3.0,.5,k['bk'],(0,.02,.55),r=.25,par=e)
    lcd=mat('lcd',(.40,.46,.38),.22,spec=.6,coat=.6); box(W-2.7,H-4.2,.3,lcd,(0,-.13,.55),r=.06,par=e)
    screws(e,W,H,-.05,k['st'],k['dk'],.5,.2)
    # 下の小さなつまみと通電ランプ
    for x in(-6.6,-5.2): cyl(.42,.5,k['bk'],(x,-.2,-H/2+.98),par=e)
    cyl(.24,.3,mat('led',(.05,.9,.25),.3,emit=2.2),(W/2-1.7,-.15,-H/2+.98),par=e,bev=.1)
    catcher(); shoot('wx',0,H/2+.1,W+2.4,H+2.6,center=(0,0,.2))
# ---- 電卓 ----
if not which or 'calc' in which:
    s=reset(48);k=common();W,H=14.4,19;e=empty(at=(0,0,4.6));bd=mat('bd',(.055,.06,.066),.42,bump=('noise',30,.08));al=mat('al',(.62,.64,.66),.32,1)
    box(W,H,1.6,bd,(0,.8,0),r=.6,par=e); box(W-.9,5.0,.2,al,(0,-.02,H/2-3.0),r=.18,par=e); box(W-1.7,3.7,.3,k['dk'],(0,-.06,H/2-3.15),r=.12,par=e)
    lcd=mat('lcd',(.44,.49,.41),.2,coat=.6); box(W-2.2,3.2,.3,lcd,(0,-.1,H/2-3.15),r=.05,par=e)
    sol=mat('sol',(.05,.03,.035),.12,coat=1)
    ky=mat('ky',(.50,.51,.50),.5);kd=mat('kd',(.10,.105,.11),.5);kr=mat('kr',(.55,.10,.05),.5);wt=mat('wt',(.9,.9,.88),.6);tx=mat('tx',(.03,.03,.035),.6)
    rows=[['MC','MR','M−','M+','÷'],['7','8','9','%','×'],['4','5','6','√','−'],['1','2','3','C','+'],['0','00','.','AC','=']]
    for r,row in enumerate(rows):
        for c,t in enumerate(row):
            x=(c-2)*2.62;z=H/2-7.1-r*2.18; m=kr if t in('C','AC') else kd if r==0 or c>2 else ky; box(2.2,1.75 if r else 1.45,.8,m,(x,-.3,z),r=.28,par=e); text(t,.95 if len(t)<2 else .72,tx if m is ky else wt,(x,-.715,z),par=e)
    catcher(); shoot('calc',0,8.1,W+2.0,15.2,center=(0,0,.2))
# ---- 数取器：据え置き 5 桁 ----
if not which or 'count' in which:
    s=reset(64);k=common();W,H=11.6,9.4;e=empty(at=(0,0,H/2*math.cos(A)+.4));cr=mat('cr',(.80,.81,.82),.13,1);br=mat('br',(.60,.61,.62),.34,1,bump=('noise',60,.06))
    box(W,H-1.2,5.5,br,(0,2.75,0),r=1.1,seg=10,par=e); box(W-1.1,4.6,.35,cr,(0,-.05,.7),r=.7,seg=8,par=e); box(W-1.9,3.5,.5,k['dk'],(0,-.08,.7),r=.35,par=e)
    dr=mat('dr',(.035,.036,.038),.38)
    for i in range(5): box(1.66,2.9,.12,dr,((i-2)*1.84,-.32,.7),r=.12,par=e)
    box(W+1.4,.9,7,k['bk'],(0,2.9,-H/2+.45),r=.3,par=e)
    cyl(1.0,1.5,cr,(W/2+.55,2.2,.7),axis='X',par=e,bev=.2); box(.7,3.6,.5,cr,(W/2+1.05,2.0,2.4),r=.2,par=e,rot=(0,math.radians(16),0)); cyl(.62,.9,mat('kn',(.02,.02,.022),.25,coat=1),(W/2+1.55,2.0,4.2),axis='X',par=e,bev=.25)
    catcher(); shoot('count',.35,H/2+.35,W+4.6,H+3.0,center=(0,0,.2))
