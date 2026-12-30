import sys,os
import numpy as np
from PIL import Image
O='out/';D='/home/claude/gelande-shihainin/src/assets/desk/'
def feather(im,m=14,sides='lrtb'):
    a=np.asarray(im).astype(float).copy();h,w=a.shape[:2];x=np.arange(w);y=np.arange(h);r=np.ones((h,w))
    if 'l' in sides:r*=np.clip(x/m,0,1)[None]
    if 'r' in sides:r*=np.clip((w-1-x)/m,0,1)[None]
    if 't' in sides:r*=np.clip(y/m,0,1)[:,None]
    if 'b' in sides:r*=np.clip((h-1-y)/m,0,1)[:,None]
    # 物そのもの（不透明）は残し、影だけをぼかす
    al=a[...,3]/255;a[...,3]=np.where(al>.97,al,al*r)*255;return Image.fromarray(a.astype(np.uint8))
def sv(im,n,q=82):im.save(D+n+'.webp',quality=q,method=6,alpha_quality=88);print(n,im.size,os.path.getsize(D+n+'.webp')//1024,'KB')
g=lambda n:Image.open(O+n+'.png').convert('RGBA')
for n in('file_blue','file_green','file_gray','hanko','radio'):sv(g(n),n)
for n in('cal','card','wx','calc','count','ring','mag_r','mag_b','mag_k','mag_g','lcd','start'):sv(feather(g(n),12),n)
c=g('con_off');sv(feather(c,12),'con_off')
f=c.width/402.6
cr=lambda i,l,t,w,h:i.crop((round(l*f),round(t*f),round((l+w)*f),round((t+h)*f)))
sv(cr(g('con_on'),134,36,78,78),'con_on')
for k in(0,1,3):sv(cr(g('con_k%d'%k),235,59,52,52),'con_k%d'%k)
s=g('strip');sv(s,'strip',74)
w=g('wb');a=np.asarray(w).copy();b=66;a[b:-b,b:-b,3]=0;sv(Image.fromarray(a),'wb')
sv(Image.open(O+'top.png').convert('RGB').resize((1680,1050)),'top',70)
for n in('paper','fax','wbg'):sv(g(n),n,60)
