"""Fit the generated four-view head atlas to the existing body sprites.
No private input photographs are required or bundled. Original body proportions
and actual cleaned cutout alpha are kept below the collar. Requires Pillow/numpy/scipy.
"""
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
from pathlib import Path
root=Path(__file__).resolve().parents[1]
raw=Image.open(root/'art-source/amin-side-atlas-v37.png').convert('RGBA')
specs=[
 ('front-left',(0,0,580,724),.183,80,305,47,2,83,104),
 ('left',(580,0,1090,724),.174,51,276,48,2,81,104),
 ('right',(1090,0,1590,724),.174,38,234.5,48,2,82,104),
 ('front-right',(1590,0,2172,724),.184,68.5,289.5,51,2,83,104)]
S=3
for v,box,scale,oxc,nxc,ytop,otop,f0,f1 in specs:
 old=Image.open(root/f'amin-v23/{v}.webp').convert('RGBA');w,h=old.size
 n=raw.crop(box);a=np.array(n)
 lab,ct=ndi.label(a[:,:,3]>25);size=np.bincount(lab.ravel());size[0]=0;core=lab==size.argmax()
 near=ndi.binary_dilation(core,iterations=1);a[~near,3]=0
 interior=ndi.binary_erosion(ndi.binary_fill_holes(a[:,:,3]>140),iterations=3);a[interior,3]=255
 n=Image.fromarray(a)
 dx=(oxc-scale*nxc)*S;dy=(otop-scale*ytop)*S;f=scale*S
 transformed=n.transform((w*S,h*S),Image.Transform.AFFINE,(1/f,0,-dx/f,0,1/f,-dy/f),resample=Image.Resampling.BICUBIC,fillcolor=(0,0,0,0))
 base=old.resize((w*S,h*S),Image.Resampling.LANCZOS)
 # A soft colour seam confined to the torso interior. Below the collar,
 # the old silhouette is authoritative: no duplicate or ghost shoulders.
 a=np.asarray(transformed).astype(float)/255;b=np.asarray(base).astype(float)/255
 y=np.arange(h*S)/S
 smooth=lambda x: np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
 weight=smooth((f1-y)/(f1-f0))[:,None,None]
 aFade=smooth((f0+5-y)/8)[:,None]
 # Below the chin use old shirt contour and old edge colours.
 edge=np.clip(ndi.distance_transform_edt(b[:,:,3]>.8)/5,0,1)[:,:,None]
 rgbWeight=weight*a[:,:,3:4]*(aFade[:,:,None]+(1-aFade[:,:,None])*edge)
 # Full generated colour above seam; blend within opaque torso.
 rgbWeight=np.where((y<f0-3)[:,None,None],1,rgbWeight)
 rgb=a[:,:,:3]*rgbWeight+b[:,:,:3]*(1-rgbWeight)
 alpha=a[:,:,3]*aFade+b[:,:,3]*(1-aFade)
 out=np.dstack((rgb,alpha));out=Image.fromarray(np.clip(np.round(out*255),0,255).astype(np.uint8))
 out.save(root/f'amin-v37/{v}.webp',lossless=True,method=6)
