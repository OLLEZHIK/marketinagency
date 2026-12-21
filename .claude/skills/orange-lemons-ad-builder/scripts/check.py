# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""Check 2: start / middle / end frames of a draft, full frame plus a product crop.
usage: python3 check.py clip.mp4 out.jpg [crop x0 y0 x1 y1 as fractions]"""
import sys, subprocess, cv2, numpy as np
clip, out = sys.argv[1], sys.argv[2]
box = [float(v) for v in sys.argv[3:7]] if len(sys.argv) >= 7 else [0.15, 0.25, 0.85, 0.75]
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', clip]))
ts = [0.05, dur * 0.35, dur * 0.65, dur - 0.1]
frames = []
for t in ts:
    p = f'/tmp/_f{t:.2f}.png'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t}', '-i', clip, '-frames:v', '1', p], check=True)
    frames.append(cv2.imread(p))
h, w = frames[0].shape[:2]
x0, y0, x1, y1 = int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)
top = np.hstack([cv2.resize(f, (300, int(300 * h / w))) for f in frames])
cw = 300; ch = int(cw * (y1 - y0) / (x1 - x0))
bot = np.hstack([cv2.resize(f[y0:y1, x0:x1], (cw, ch), interpolation=cv2.INTER_CUBIC) for f in frames])
cv2.imwrite(out, np.vstack([top, bot]))
for t, f in zip(ts, frames):
    g = cv2.cvtColor(f[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY)
    print(f'{t:.2f}s sharp={cv2.Laplacian(g, cv2.CV_64F).var():.0f}')
print(f'{w}x{h} {dur:.2f}s')
