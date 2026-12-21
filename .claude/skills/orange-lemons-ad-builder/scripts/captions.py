# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths are from the original job: adapt them.
# Caption PNG overlays (Inter ExtraBold, box per line, left/right aligned), one per scene and per format (9:16 and 1:1). Kirro style; change colours per brand.
from PIL import Image, ImageDraw, ImageFont
FX='/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; S=2
CREAM=(244,236,224,255); BOX=(22,22,24,225); RED=(214,52,38,255)
def caption(lines,y,canvas,name,size=72,left=50,right=None):
    W,H=canvas; img=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(img); f=ImageFont.truetype(FX,size*S); yy=y*S
    for t in lines:
        b=d.textbbox((0,0),t,font=f); w,h=b[2]-b[0],b[3]-b[1]
        x=(left+30)*S if right is None else W*S-(right+30)*S-w
        d.rounded_rectangle((x-30*S,yy-22*S,x+w+30*S,yy+h+26*S),radius=18*S,fill=BOX)
        d.rectangle((x-30*S,yy-22*S,x-22*S,yy+h+26*S),fill=RED)
        d.text((x,yy-b[1]),t,font=f,fill=CREAM); yy+=h+62*S
    img.resize(canvas,Image.LANCZOS).save(name)
caption(["No pressure.","Just weight."],330,(1080,1920),'cap_h_9.png')
caption(["Paper-thin.","Every time."],300,(1080,1920),'cap_s1_9.png')
caption(["Clean cuts.","No bruising."],300,(1080,1920),'cap_s3_9.png',right=50)
caption(["No pressure.","Just weight."],30,(1080,1080),'cap_h_1.png',size=64,left=30)
caption(["Paper-thin.","Every time."],30,(1080,1080),'cap_s1_1.png',size=64,left=30)
caption(["Clean cuts.","No bruising."],30,(1080,1080),'cap_s3_1.png',size=64,right=30)
