# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths are from the original job: adapt them.
# Pin a logo patch from the 2k keyframe onto a MOVING product (camera orbit / push-in), tracked per frame.
# Used on chewdy B1 (embossed wordmark on a rubber toy, the video model garbled it).
# Tracking: ECC homography between the keyframe and each frame, only on the product's colour mask (hands, paws and
# background excluded), initialised from the previous frame, then lightly smoothed over time. Frames are never warped:
# only the small logo patch is warped onto them, with a feathered mask and a per-frame light gain.
# Usage: python3 pin_track.py video.mp4 keyframe.png out.mp4 logo_box hsv_lo hsv_hi [t0 t1]
#   logo_box = x0,y0,x1,y1 as fractions of the frame (where the logo is in the keyframe)
#   hsv_lo / hsv_hi = h,s,v bounds of the product colour (OpenCV ranges), e.g. 80,60,60 and 100,255,255 for teal
import cv2, numpy as np, sys
video, keyimg, out, box, lo, hi = sys.argv[1:7]
t0 = float(sys.argv[7]) if len(sys.argv) > 7 else 0.0; t1 = float(sys.argv[8]) if len(sys.argv) > 8 else 1e9
lo = np.array(list(map(int, lo.split(',')))); hi = np.array(list(map(int, hi.split(','))))
cap = cv2.VideoCapture(video); fps = cap.get(5); W, H = int(cap.get(3)), int(cap.get(4))
frames = []
while True:
    ok, f = cap.read()
    if not ok: break
    frames.append(f)
f0, f1 = int(t0 * fps), min(len(frames), int(t1 * fps) + 1)
key = cv2.resize(cv2.imread(keyimg), (W, H), interpolation=cv2.INTER_AREA)
key_hi = cv2.imread(keyimg); sx, sy = key_hi.shape[1] / W, key_hi.shape[0] / H
x0, y0, x1, y1 = [float(v) for v in box.split(',')]
bx0, by0, bx1, by1 = int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)

def prodmask(img):
    m = cv2.inRange(cv2.cvtColor(img, cv2.COLOR_BGR2HSV), lo, hi)
    return cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))

kmask = prodmask(key)
# the region used for tracking: product pixels around the logo box (wide margin)
mx, my = int((bx1 - bx0) * 0.8), int((by1 - by0) * 2.0)
reg = np.zeros_like(kmask); reg[max(0, by0 - my):by1 + my, max(0, bx0 - mx):bx1 + mx] = 255
tmask = cv2.bitwise_and(kmask, reg)
gk = cv2.GaussianBlur(cv2.cvtColor(key, cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32)
crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 80, 1e-5)
Hs, Wm = [], np.eye(3, dtype=np.float32)
for i in range(f0, f1):
    g = cv2.GaussianBlur(cv2.cvtColor(frames[i], cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32)
    try:
        _, Wm = cv2.findTransformECC(gk, g, Wm, cv2.MOTION_HOMOGRAPHY, crit, tmask, 5)
    except cv2.error:
        pass                                   # keep the previous estimate
    Hs.append(Wm.copy())
Hs = np.array(Hs)
# smooth the corner trajectories of the logo box (removes ECC jitter, keeps real motion)
corners = np.float32([[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]]).reshape(-1, 1, 2)
traj = np.array([cv2.perspectiveTransform(corners, h).reshape(-1) for h in Hs])
k = 5; pad = np.pad(traj, ((k, k), (0, 0)), mode='edge')
traj_s = np.array([pad[j:j + 2 * k + 1].mean(0) for j in range(len(traj))])
# logo patch from the full-res keyframe, feathered mask limited to the product colour
pw, ph = int((bx1 - bx0) * sx), int((by1 - by0) * sy)
patch = key_hi[int(by0 * sy):int(by0 * sy) + ph, int(bx0 * sx):int(bx0 * sx) + pw]
pmask = cv2.resize(prodmask(cv2.resize(patch, (bx1 - bx0, by1 - by0))), (pw, ph), interpolation=cv2.INTER_NEAREST)
pmask = cv2.erode(pmask, np.ones((9, 9), np.uint8))
feather = np.zeros((ph, pw), np.float32); e = max(6, ph // 6)
feather[e:-e, e:-e] = 1; feather = cv2.GaussianBlur(feather, (0, 0), e / 2)
alpha_p = (pmask.astype(np.float32) / 255) * feather
src = np.float32([[0, 0], [pw, 0], [pw, ph], [0, ph]])
vw = cv2.VideoWriter(out, cv2.VideoWriter_fourcc(*'mp4v'), fps, (W, H))
for i, f in enumerate(frames):
    if f0 <= i < f1:
        dst = traj_s[i - f0].reshape(4, 2).astype(np.float32)
        M = cv2.getPerspectiveTransform(src, dst)
        wp = cv2.warpPerspective(patch, M, (W, H), flags=cv2.INTER_AREA)
        wa = cv2.warpPerspective(alpha_p, M, (W, H), flags=cv2.INTER_LINEAR)
        # per-frame light gain: match the patch to the frame's own product colour under it
        m = (wa > 0.5)
        if m.sum() > 50:
            gain = (f[m].reshape(-1, 3).mean(0) + 1) / (wp[m].reshape(-1, 3).mean(0) + 1)
            wp = np.clip(wp.astype(np.float32) * gain, 0, 255)
        f = (f.astype(np.float32) * (1 - wa[..., None]) + wp * wa[..., None]).astype(np.uint8)
    vw.write(f)
vw.release()
print('pinned frames', f0, f1, 'of', len(frames))
