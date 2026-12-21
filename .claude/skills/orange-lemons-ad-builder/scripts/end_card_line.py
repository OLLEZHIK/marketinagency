# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths are from the original job: adapt them.
# End card from a product-line still: headline phase, then logo + CTA phase, eased push-in. Squishi version; set the base image and wordmark paths.
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
W,H=1080,1920; FX='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
RASP=(196,28,84); S=2
base=cv2.resize(cv2.imread('../kf/kLine.png'),(W*S,H*S),interpolation=cv2.INTER_AREA)  # 2x canvas from the 2k still
wm=Image.open('wordmark.png').convert('RGBA')
def text_layer(kind,cw,ch,oy):
    """kind A: headline; B: CTA. oy: canvas y offset (0 for 9:16, crop y for square)."""
    img=Image.new('RGBA',(cw*S,ch*S),(0,0,0,0)); d=ImageDraw.Draw(img)
    def center(t,size,y,fill):
        f=ImageFont.truetype(FX,size*S); b=d.textbbox((0,0),t,font=f); w=b[2]-b[0]
        d.text(((cw*S-w)//2,y*S-b[1]),t,font=f,fill=fill); return b[3]-b[1]
    sq=(cw==ch)
    if kind=='A':
        center("3 juicy flavors",96 if not sq else 88,(560 if not sq else 120),RASP+(255,))
    else:
        ww=(560 if not sq else 400)*S; w2=wm.resize((ww,int(wm.height*ww/wm.width)),Image.LANCZOS)
        wy=(420 if not sq else 40)*S; img.alpha_composite(w2,((cw*S-ww)//2,wy))
        center("Pick your flavor",(60 if not sq else 52),(wy//S+w2.height//S+36),(60,30,60,255))
        f=ImageFont.truetype(FX,(48 if not sq else 44)*S); t="Shop now  →"; b=d.textbbox((0,0),t,font=f); tw,th=b[2]-b[0],b[3]-b[1]
        bw,bh=tw+120*S,th+70*S; bx=(cw*S-bw)//2; by=(1420 if not sq else 905)*S
        d.rounded_rectangle((bx,by,bx+bw,by+bh),radius=bh//2,fill=RASP+(255,))
        d.text((bx+(bw-tw)//2,by+(bh-th)//2-b[1]),t,font=f,fill=(255,255,255,255))
    return np.array(img.resize((cw,ch),Image.LANCZOS)).astype(np.float32)
def render(out,cw,ch,oy,z0=1.0,src_y=1110,dst_y=None,fps=30,dur=5.2,tA=2.2,fade=0.25):
    n=int(round(dur*fps)); A=text_layer('A',cw,ch,oy); B=text_layer('B',cw,ch,oy)
    bh_,bw_=base.shape[:2]; cx,cy=W*S/2,src_y*S; dy=dst_y if dst_y is not None else ch/2
    vw=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'mp4v'),fps,(cw,ch))
    for i in range(n):
        t=i/(n-1); e=t*t*(3-2*t); z=z0*(1+0.04*e); s=z/S
        M=np.float32([[s,0,cw/2-s*cx],[0,s,dy-s*cy]])
        fr=cv2.warpAffine(base,M,(cw,ch),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        ts=i/fps; wa=np.clip((tA+fade/2-ts)/fade,0,1); wb=1-wa
        for L,wgt in ((A,wa),(B,wb)):
            if wgt>0:
                a=L[...,3:]/255*wgt; fr=fr*(1-a)+cv2.cvtColor(L[...,:3].astype(np.uint8),cv2.COLOR_RGB2BGR).astype(np.float32)*a
        vw.write(np.clip(fr,0,255).astype(np.uint8))
    vw.release()
render('end9_raw.mp4',1080,1920,0,z0=1.0,dst_y=1060)
render('end1_raw.mp4',1080,1080,560,z0=0.78,dst_y=600)
