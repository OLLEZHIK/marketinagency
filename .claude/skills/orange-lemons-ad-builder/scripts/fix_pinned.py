# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths are from the original job: adapt them.
# Same idea as pin_label.py, first version (dewlin S2). One median homography, one light gain, fixed grain.
# Usage: python3 fix_pinned.py video.mp4 keyframe.png out.mp4 t0 t1 hintbox objbox
import cv2, numpy as np, sys
# Original frames untouched. One fixed keyframe->video homography (median over the shot), one fixed light gain.
video,keyimg,out,t0,t1,hint,objbox=sys.argv[1:8]; t0=float(t0); t1=float(t1)
cap=cv2.VideoCapture(video); fps=cap.get(5); W=int(cap.get(3)); H=int(cap.get(4))
cap.set(cv2.CAP_PROP_POS_FRAMES,int(round(t0*fps))); frames=[]
for i in range(int(round((t1-t0)*fps))):
    ok,f=cap.read()
    if not ok: break
    frames.append(f)
key=cv2.resize(cv2.imread(keyimg),(W,H),interpolation=cv2.INTER_AREA)
hx0,hy0,hx1,hy1=map(int,hint.split(',')); ox0,oy0,ox1,oy1=map(int,objbox.split(','))
hsv=cv2.cvtColor(key,cv2.COLOR_BGR2HSV)
m=((hsv[...,0]>=12)&(hsv[...,0]<=30)&(hsv[...,1]<70)&(hsv[...,2]>185)).astype(np.uint8)*255
hm=np.zeros_like(m); hm[hy0:hy1,hx0:hx1]=255; m&=hm
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((31,31),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(m); keep=np.zeros_like(m)
for j in range(1,n):
    if st[j,4]>400: keep[lab==j]=255
cnt=cv2.convexHull(cv2.findNonZero(keep)); mask=np.zeros((H,W),np.uint8); cv2.fillPoly(mask,[cnt],255)
mask=cv2.erode(mask,np.ones((7,7),np.uint8))
# keyframe -> video alignment from a few frames on the bottle, then ONE matrix for the whole shot
sift=cv2.SIFT_create(4000); gk=cv2.cvtColor(key,cv2.COLOR_BGR2GRAY)
om=np.zeros_like(gk); om[oy0:oy1,ox0:ox1]=255; om[mask>0]=0
kp1,d1=sift.detectAndCompute(gk,om); Hs=[]
for f in frames[::6]:
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); fm=np.zeros_like(g); fm[oy0:oy1,ox0:ox1]=255
    kp2,d2=sift.detectAndCompute(g,fm)
    ms=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<0.75*b.distance]
    Hm,_=cv2.findHomography(np.float32([kp1[x.queryIdx].pt for x in ms]),np.float32([kp2[x.trainIdx].pt for x in ms]),cv2.RANSAC,2.0)
    Hs.append(Hm/Hm[2,2])
Hm=np.median(np.array(Hs),0)
lblw=cv2.warpPerspective(key,Hm,(W,H),flags=cv2.INTER_CUBIC).astype(np.float32)
mw=cv2.warpPerspective(mask,Hm,(W,H),flags=cv2.INTER_LINEAR)
feather=cv2.GaussianBlur((mw>127).astype(np.float32),(0,0),2.5)[...,None]   # soft "pen" edge
# one light gain for the whole shot
sel=(feather[...,0]>0.95)&(cv2.cvtColor(lblw.astype(np.uint8),cv2.COLOR_BGR2GRAY)>180)
gains=[]
for f in frames:
    s=sel&(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY)>180); gains.append(f[s].mean(0)/(lblw[s].mean(0)+1e-3))
g=np.median(np.array(gains),0)
lbl=cv2.GaussianBlur(np.clip(lblw*g,0,255),(0,0),0.6)
rng=np.random.default_rng(1); grain=rng.normal(0,1.0,(H,W,3)).astype(np.float32)  # fixed grain: no shimmer on the label
outv=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'mp4v'),fps,(W,H))
for f in frames:
    comp=f.astype(np.float32)*(1-feather)+(lbl+grain)*feather
    outv.write(np.clip(comp,0,255).astype(np.uint8))
outv.release(); print('frames',len(frames),'gain',g.round(3)); print(np.array(Hs).std(0).round(3))
