import numpy as np
from PIL import Image,ImageFilter
rng=np.random.default_rng(11);H,W=520,900
def nz(c):
    m=rng.normal(size=(c,int(c*W/H)+1));return np.asarray(Image.fromarray(m.astype(np.float32)).resize((W,H),Image.BICUBIC))
h=nz(4)*1+nz(8)*.35+nz(16)*.1;gy,gx=np.gradient(h);g=np.hypot(gx,gy)+1e-4
def ln(k,w):
    f=h*k;d=np.abs(f-np.round(f))/(g*k);return np.clip(w-d+.5,0,1)
a=np.maximum(ln(9,.42)*.42,ln(1.8,.8)*.62)
im=np.zeros((H,W,4),np.uint8);im[...,:3]=[150,98,48];im[...,3]=(a*255).astype(np.uint8);Image.fromarray(im).save('/home/claude/gelande-shihainin/src/assets/desk/contour.webp',quality=55,method=6,alpha_quality=50)
