# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""chewdy edit: per-scene segments -> 9:16 (captioned) and 1:1 (clean crop at y=370 + own captions); 4:5 is cut in finish.py.
usage: python3 assemble.py H1|H2|H3 [--body]"""
import subprocess, sys, os
HOOK = sys.argv[1]; V = '../vid/'
os.makedirs('seg', exist_ok=True); os.makedirs('../final', exist_ok=True)

def run(cmd): subprocess.run(cmd, check=True)

def segment(name, src, ss, dur, speed=1.0, cap=None):
    base = f'trim=start={ss}:duration={dur * speed},setpts=(PTS-STARTPTS)/{speed},scale=1080:1920:flags=lanczos,setsar=1,fps=30'
    for fmt, crop in (('9', ''), ('1', ',crop=1080:1080:0:370')):
        inputs = ['-i', src]; fc = f'[0:v]{base}{crop}[v0]'; last = 'v0'
        if cap:
            inputs += ['-i', f'{cap}_{fmt}.png']; fc += f';[v0][1:v]overlay=0:0[v1]'; last = 'v1'
        run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', fc, '-map', f'[{last}]', '-t', f'{dur}', '-an',
             '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', f'seg/{name}_{fmt}.mp4'])

hooks = {'H1': (V + 'H1_720.mp4', 0.0), 'H2': (V + 'H2.mp4', 0.0), 'H3': (V + 'H3.mp4', 0.3)}
src, ss = hooks[HOOK]
segment(HOOK, src, ss, 2.0, cap='cap_' + HOOK.lower())

if not os.path.exists('seg/C_9.mp4') or '--body' in sys.argv:
    segment('B1', V + 'B1_pinned.mp4', 0.5, 2.0, cap='cap_b1')
    segment('B2', V + 'B2_up.mp4', 0.8, 2.0, cap='cap_b2')
    segment('B3', V + 'B3_up.mp4', 0.6, 1.5, cap='cap_b3')
    segment('B4', V + 'B4.mp4', 1.4, 2.0, cap='cap_b4')
    segment('B5', V + 'B5_up.mp4', 0.5, 1.5, cap='cap_b5')
    for fmt, c in (('9', 'cta9_raw.mp4'), ('1', 'cta1_raw.mp4')):
        run(['ffmpeg', '-v', 'error', '-y', '-i', c, '-vf', 'fps=30,setsar=1', '-an', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', f'seg/C_{fmt}.mp4'])

for fmt in ('9', '1'):
    with open(f'seg/list_{fmt}.txt', 'w') as f:
        for n in [HOOK, 'B1', 'B2', 'B3', 'B4', 'B5', 'C']: f.write(f"file '{n}_{fmt}.mp4'\n")
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'seg/list_{fmt}.txt', '-c', 'copy', f'seg/pic_{HOOK}_{fmt}.mp4'])
