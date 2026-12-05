import sys,os
from PIL import Image,ImageDraw,ImageFont
NAMES={'carpet':'マジックカーペット','rope':'ロープトウ','tbar':'Tバーリフト','pair':'ペアリフト','triple':'トリプルリフト','fquad':'固定クワッド','quad':'高速クワッド','six':'6人乗りフード付き','gondola':'ゴンドラ','funitel':'フニテル','gondola10':'10人乗りゴンドラ','ropeway':'ロープウェイ'}
F=lambda n:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc',n,index=0)
rows={}
for ln in open('out/index.txt',encoding='utf-8'):
    ty,mk,shot,m,model,ok=ln.rstrip('\n').split('\t'); rows.setdefault(ty,{}).setdefault(int(mk),(m,model))
os.makedirs('sheets',exist_ok=True)
TW=560
for ty,mks in rows.items():
    ims=[]
    for mk in sorted(mks):
        a=f'out/{ty}_{mk}_car.png'; b=f'out/{ty}_{mk}_stn.png'
        if not(os.path.exists(a) and os.path.exists(b)): continue
        A=Image.open(a); B=Image.open(b); th=int(A.height*TW/A.width)
        ims.append((mks[mk],A.resize((TW,th)),B.resize((TW,th))))
    if not ims: continue
    th=ims[0][1].height; lab=46; head=70; pad=12
    W=TW*2+pad*3; H=head+len(ims)*(lab+th+pad)+pad
    S=Image.new('RGB',(W,H),(246,247,249)); d=ImageDraw.Draw(S)
    d.text((pad,18),f'{NAMES.get(ty,ty)}　左：搬器　右：山麓の駅（原動所）',font=F(28),fill=(20,28,36))
    y=head
    for (m,model),A,B in ims:
        d.text((pad,y+10),f'{m}　{model}',font=F(22),fill=(30,40,50)); y+=lab
        S.paste(A,(pad,y)); S.paste(B,(pad*2+TW,y)); y+=th+pad
    S.save(f'sheets/{list(NAMES).index(ty)+1:02d}_{ty}.png',optimize=True)
    print(ty,len(ims),S.size)
