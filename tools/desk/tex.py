import numpy as np
from PIL import Image,ImageFilter
rng=np.random.default_rng(4);O='/home/claude/work/desk/out/'
def fr(n,oct_,s=1):
    a=np.zeros((n,n))
    for o in oct_:
        m=rng.normal(size=(o,o));f=np.fft.fft2(np.kron(m,np.ones((n//o,n//o))));k=np.fft.fftfreq(n)[:,None]**2+np.fft.fftfreq(n)[None]**2;a+=np.real(np.fft.ifft2(f*np.exp(-k*(n/o)**2*9)))
    return a/np.abs(a).max()
def alpha(dark,name,q=70):
    d=np.clip(dark,-1,1);im=np.zeros(d.shape+(4,),np.uint8);im[...,:3]=np.where(d[...,None]>0,[40,46,44],[255,255,255]);im[...,3]=(np.abs(d)*255).astype(np.uint8);Image.fromarray(im).save(O+name+'.png')
n=256
fib=np.zeros((n,n))
for _ in range(240):
    x,y,a,l=rng.integers(0,n),rng.integers(0,n),rng.uniform(0,np.pi),rng.integers(5,20)
    for t in np.linspace(0,l,l*2): fib[int(y+np.sin(a)*t)%n,int(x+np.cos(a)*t)%n]+=1
fib=np.asarray(Image.fromarray((np.clip(fib,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)))/255
alpha(fr(n,[4,8,16])*.022+rng.normal(size=(n,n))*.007+fib*.05,'paper')
# 感熱紙：横の筋とかすかな汚れ
r=np.repeat(rng.normal(size=(n,1)),n,1)*.018;alpha(r+rng.normal(size=(n,n))*.016+(rng.random((n,n))>.9992)*.5+fr(n,[2,4])*.02,'fax')
# ホワイトボード：消し跡
g=fr(512,[8,16]);w=Image.fromarray(((g+1)*127).astype(np.uint8)).resize((1400,200)).resize((512,512));w=np.asarray(w.rotate(18).crop((90,90,422,422)).resize((512,512)))/127-1;alpha(np.clip(w,0,1)*.05,'wbg')
