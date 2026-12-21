# Reference script: turn a flat black-on-white logo (generated from the product references) into a recoloured PNG with alpha.
# Usage: python3 key_logo.py logo.png out.png B,G,R   (e.g. 224,232,240 for cream)
import cv2, numpy as np, sys
src,out,col=sys.argv[1],sys.argv[2],[int(v) for v in sys.argv[3].split(',')]
g=cv2.cvtColor(cv2.imread(src),cv2.COLOR_BGR2GRAY); ys,xs=np.where(g<128)
c=g[ys.min()-6:ys.max()+6, xs.min()-6:xs.max()+6].astype(np.float32)
a=np.clip((235-c)/180,0,1)
cv2.imwrite(out,np.dstack([np.full(a.shape,col[0]),np.full(a.shape,col[1]),np.full(a.shape,col[2]),a*255]).astype(np.uint8))
