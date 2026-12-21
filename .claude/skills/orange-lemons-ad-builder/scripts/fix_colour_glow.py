# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""Remove the red glow the model added on the car headliner in H1 (top-left only, never the face)."""
import cv2, numpy as np
cap = cv2.VideoCapture('../vid/H1.mp4'); fps = cap.get(cv2.CAP_PROP_FPS)
w, h = int(cap.get(3)), int(cap.get(4))
vw = cv2.VideoWriter('h1_fixed.mp4', cv2.VideoWriter_fourcc(*'mp4v'), fps, (w, h))
reg = np.zeros((h, w), np.float32); reg[:430, :270] = 1; reg[:480, :150] = 1; reg = cv2.GaussianBlur(reg, (0, 0), 25)
while True:
    ok, f = cap.read()
    if not ok: break
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    hue, sat = hsv[..., 0], hsv[..., 1]
    red = (((hue < 8) | (hue > 170)) & (sat > 60)).astype(np.float32)
    m = cv2.GaussianBlur(red, (0, 0), 6) * reg
    grey = cv2.cvtColor(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
    tone = np.array([1.0, 1.0, 1.04], np.float32)   # headliner is warm grey
    g = np.clip(grey.astype(np.float32) * tone * 0.92, 0, 255)
    out = f.astype(np.float32) * (1 - m[..., None]) + g * m[..., None]
    vw.write(out.astype(np.uint8))
vw.release()
