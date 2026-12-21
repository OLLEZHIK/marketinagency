# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths are from the original job: adapt them.
# Pin static label / lid text from the 2k keyframe onto UNTOUCHED video frames (no stabilisation). Used on squishi H, S1, S3. Label mask = cream-coloured blob; adjust the HSV thresholds per brand.
# Usage: python3 pin_label.py video.mp4 keyframe.png out.mp4 x0,y0,x1,y1(object box) [lid box]
import cv2, numpy as np, sys, json
# Pin static text regions (label, lid emboss) from the 2k keyframe onto untouched video frames.
# args: video keyframe out objbox(x0,y0,x1,y1 in video px) [lid hintbox or -]
video,keyimg,out,objbox=sys.argv[1:5]; lidbox=sys.argv[5] if len(sys.argv)>5 else '-'
cap=cv2.VideoCapture(video); fps=cap.get(5); W=int(cap.get(3)); H=int(cap.get(4)); frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(f)
key=cv2.resize(cv2.imread(keyimg),(W,H),interpolation=cv2.INTER_AREA)
hsv=cv2.cvtColor(key,cv2.COLOR_BGR2HSV)
def blob(m,close=41,erode=7):
    n,l,st,_=cv2.connectedComponentsWithStats(m); j=1+np.argmax(st[1:,4])
    b=cv2.morphologyEx((l==j).astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((close,close),np.uint8))
    c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE); f=np.zeros_like(b); cv2.drawContours(f,c,-1,255,-1)
    return cv2.erode(f,np.ones((erode,erode),np.uint8))
ox0,oy0,ox1,oy1=map(int,objbox.split(','))
lab=((hsv[...,0]>=15)&(hsv[...,0]<=35)&(hsv[...,1]>40)&(hsv[...,1]<140)&(hsv[...,2]>200)).astype(np.uint8)
box=np.zeros_like(lab); box[oy0:oy1,ox0:ox1]=1; mask=blob(lab*box)
if lidbox!='-':
    lx0,ly0,lx1,ly1=map(int,lidbox.split(','))
    lid=((hsv[...,0]>=5)&(hsv[...,0]<=22)&(hsv[...,1]>110)&(hsv[...,2]>170)).astype(np.uint8)
    lb=np.zeros_like(lid); lb[ly0:ly1,lx0:lx1]=1; mask=np.maximum(mask,blob(lid*lb,close=31,erode=15))
# one keyframe->video homography: SIFT on the jar (masked regions excluded), median of several frames
sift=cv2.SIFT_create(4000); gk=cv2.cvtColor(key,cv2.COLOR_BGR2GRAY)
om=np.zeros_like(gk); om[oy0:oy1,ox0:ox1]=255; om[mask>0]=0
kp1,d1=sift.detectAndCompute(gk,om); Hs=[]
for f in frames[::8]:
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); fm=np.zeros_like(g); fm[oy0:oy1,ox0:ox1]=255
    kp2,d2=sift.detectAndCompute(g,fm)
    ms=[a for a,b in cv2.BFMatcher().knnMatch(d1,d2,k=2) if a.distance<0.75*b.distance]
    if len(ms)<12: continue
    Hm,_=cv2.findHomography(np.float32([kp1[x.queryIdx].pt for x in ms]),np.float32([kp2[x.trainIdx].pt for x in ms]),cv2.RANSAC,2.0)
    Hs.append(Hm/Hm[2,2])
Hm=np.median(np.array(Hs),0); print('homographies',len(Hs),'spread',np.array(Hs).std(0)[:2,2].round(2))
kw=cv2.warpPerspective(key,Hm,(W,H),flags=cv2.INTER_CUBIC).astype(np.float32)
mw=cv2.warpPerspective(mask,Hm,(W,H),flags=cv2.INTER_LINEAR)
feather=cv2.GaussianBlur((mw>127).astype(np.float32),(0,0),2.5)[...,None]
sel=feather[...,0]>0.97
g=np.median(np.array([f[sel].mean(0)/(kw[sel].mean(0)+1e-3) for f in frames]),0)
lbl=cv2.GaussianBlur(np.clip(kw*g,0,255),(0,0),0.6)
grain=np.random.default_rng(1).normal(0,1.0,(H,W,3)).astype(np.float32)
vw=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'mp4v'),fps,(W,H))
for f in frames:
    vw.write(np.clip(f.astype(np.float32)*(1-feather)+(lbl+grain)*feather,0,255).astype(np.uint8))
vw.release(); cv2.imwrite(out.replace('.mp4','_mask.png'),(feather[...,0]*255).astype(np.uint8)); print('gain',g.round(3),'frames',len(frames))
