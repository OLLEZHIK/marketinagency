# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""chewdy CTA: line still + keyed engraving logo + headline + button, slow eased push-in (warpAffine)."""
import os, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
FX = os.path.join(os.environ.get('INTER_DIR', '/usr/share/fonts/opentype/inter'), 'Inter-ExtraBold.otf')
FM = os.path.join(os.environ.get('INTER_DIR', '/usr/share/fonts/opentype/inter'), 'Inter-Medium.otf')
S = 2
INK = (32, 48, 52)               # RGB, headline
BUTTON = (28, 132, 136)          # RGB, chewdy teal
src = cv2.imread('../brand/line.png')            # 1530x2720
base_scale = 1080 / 1530
# extend the still onto a smooth colour field with feathered edges, so zooming out shows no smeared borders
PAD = 900
h0, w0 = src.shape[:2]
field = cv2.copyMakeBorder(cv2.GaussianBlur(src, (0, 0), 30), PAD, PAD, PAD, PAD, cv2.BORDER_REPLICATE)
field = cv2.GaussianBlur(field, (0, 0), 60)
m = np.zeros((h0, w0), np.float32); F = 24
m[F:-F, F:-F] = 1; m = cv2.GaussianBlur(m, (0, 0), F / 2)[..., None]
canvas = field.astype(np.float32)
canvas[PAD:PAD + h0, PAD:PAD + w0] = src * m + canvas[PAD:PAD + h0, PAD:PAD + w0] * (1 - m)
base = cv2.resize(canvas.astype(np.uint8), None, fx=base_scale * S, fy=base_scale * S, interpolation=cv2.INTER_AREA)
logo = Image.open('../brand/logo_teal.png').convert('RGBA')
r, g, b, a = logo.split(); logo = Image.merge('RGBA', (b, g, r, a))   # file is BGRA

def text_c(d, t, f, y, cw, fill):
    bb = d.textbbox((0, 0), t, font=f)
    d.text(((cw - (bb[2] - bb[0])) // 2 - bb[0], y - bb[1]), t, font=f, fill=fill)
    return bb[3] - bb[1]

def layer(cw, ch, sq):
    img = Image.new('RGBA', (cw * S, ch * S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    lw = (420 if not sq else 300) * S
    lg = logo.resize((lw, int(logo.height * lw / logo.width)), Image.LANCZOS)
    ly = (330 if not sq else 30) * S
    img.alpha_composite(lg, ((cw * S - lw) // 2, ly))
    f1 = ImageFont.truetype(FX, (64 if not sq else 44) * S)
    text_c(d, 'Built for power chewers.', f1, ly + lg.height + (40 if not sq else 24) * S, cw * S, INK + (255,))
    f3 = ImageFont.truetype(FX, (50 if not sq else 42) * S); t = 'Shop now  \u2192'
    bb = d.textbbox((0, 0), t, font=f3); tw, th = bb[2] - bb[0], bb[3] - bb[1]
    bw, bh = tw + 120 * S, th + 70 * S; bx = (cw * S - bw) // 2; by = (1470 if not sq else 935) * S
    d.rounded_rectangle((bx, by, bx + bw, by + bh), radius=bh // 2, fill=BUTTON + (255,))
    d.text((bx + (bw - tw) // 2 - bb[0], by + (bh - th) // 2 - bb[1]), t, font=f3, fill=(255, 255, 255, 255))
    arr = np.array(img.resize((cw, ch), Image.LANCZOS)).astype(np.float32)
    arr[..., :3] = arr[..., 2::-1]       # RGB -> BGR
    return arr

def render(out, cw, ch, src_y, dst_y, z0, dur=3.0, fps=30, fadein=0.25):
    L = layer(cw, ch, cw == ch); n = int(round(dur * fps))
    cx, cy = base.shape[1] / 2, (src_y + PAD) * base_scale * S
    vw = cv2.VideoWriter(out, cv2.VideoWriter_fourcc(*'mp4v'), fps, (cw, ch))
    for i in range(n):
        t = i / (n - 1); e = t * t * (3 - 2 * t); s = z0 * (1 + 0.04 * e) / S
        M = np.float32([[s, 0, cw / 2 - s * cx], [0, s, dst_y - s * cy]])
        fr = cv2.warpAffine(base, M, (cw, ch), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        al = L[..., 3:] / 255 * min(1, i / fps / fadein)
        fr = fr * (1 - al) + L[..., :3] * al
        vw.write(np.clip(fr, 0, 255).astype(np.uint8))
        if i == n - 1: cv2.imwrite(out.replace('.mp4', '_end.png'), np.clip(fr, 0, 255).astype(np.uint8))
    vw.release()

render('cta9_raw.mp4', 1080, 1920, 1414, 1010, 0.85)
render('cta1_raw.mp4', 1080, 1080, 1414, 560, 0.55)
