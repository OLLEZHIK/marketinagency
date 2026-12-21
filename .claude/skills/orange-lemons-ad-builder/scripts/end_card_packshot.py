# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths are from the original job: adapt them.
# CTA end card from the approved 2k packshot: brand logo (keyed PNG, never retyped), tagline, button, eased 4% push-in with subpixel warpAffine. Kirro version; set the base image and logo paths.
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
W,H=1080,1920; S=2; FX='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; FM='/usr/share/fonts/opentype/inter/Inter-Medium.otf'
CREAM=(240,232,220); TOMATO=(214,52,38)
base=cv2.resize(cv2.imread('../brand/hero_v1.png'),(W*S,H*S),interpolation=cv2.INTER_AREA)
def spaced(d,t,f,y,cw,fill,track):
    ws=[d.textbbox((0,0),c,font=f)[2] for c in t]; tot=sum(ws)+track*(len(t)-1); x=(cw-tot)//2
    b=d.textbbox((0,0),t,font=f)
    for c,w in zip(t,ws): d.text((x,y-b[1]),c,font=f,fill=fill); x+=w+track
def layer(cw,ch,sq):
    img=Image.new('RGBA',(cw*S,ch*S),(0,0,0,0)); d=ImageDraw.Draw(img)
    # soft dark vignette behind top text for contrast
    lg=Image.open("logo_cream.png").convert("RGBA"); r,gg,b,al=lg.split(); lg=Image.merge("RGBA",(b,gg,r,al))
    lw=(520 if not sq else 380)*S; lg=lg.resize((lw,int(lg.height*lw/lg.width)),Image.LANCZOS)
    img.alpha_composite(lg,((cw*S-lw)//2,(345 if not sq else 40)*S))
    f2=ImageFont.truetype(FM,(46 if not sq else 34)*S); t="The only knife you'll reach for."
    b=d.textbbox((0,0),t,font=f2); d.text(((cw*S-(b[2]-b[0]))//2,(500 if not sq else 138)*S-b[1]),t,font=f2,fill=CREAM+(235,))
    f3=ImageFont.truetype(FX,(48 if not sq else 44)*S); t="Shop now  →"; b=d.textbbox((0,0),t,font=f3); tw,th=b[2]-b[0],b[3]-b[1]
    bw,bh=tw+120*S,th+70*S; bx=(cw*S-bw)//2; by=(1400 if not sq else 930)*S
    d.rounded_rectangle((bx,by,bx+bw,by+bh),radius=bh//2,fill=TOMATO+(255,)); d.text((bx+(bw-tw)//2,by+(bh-th)//2-b[1]),t,font=f3,fill=(255,255,255,255))
    return np.array(img.resize((cw,ch),Image.LANCZOS)).astype(np.float32)
def render(out,cw,ch,src_y,dst_y,z0,dur=3.3,fps=30,fadein=0.3):
    L=layer(cw,ch,cw==ch); n=int(round(dur*fps)); cx,cy=W*S/2,src_y*S
    vw=cv2.VideoWriter(out,cv2.VideoWriter_fourcc(*'mp4v'),fps,(cw,ch))
    for i in range(n):
        t=i/(n-1); e=t*t*(3-2*t); s=z0*(1+0.04*e)/S
        M=np.float32([[s,0,cw/2-s*cx],[0,s,dst_y-s*cy]])
        fr=cv2.warpAffine(base,M,(cw,ch),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        a=L[...,3:]/255*min(1,i/fps/fadein); fr=fr*(1-a)+cv2.cvtColor(L[...,:3].astype(np.uint8),cv2.COLOR_RGB2BGR).astype(np.float32)*a
        vw.write(np.clip(fr,0,255).astype(np.uint8))
    vw.release()
render('cta9_raw.mp4',1080,1920,960,1000,1.0)
render('cta1_raw.mp4',1080,1080,1110,640,1.0)
