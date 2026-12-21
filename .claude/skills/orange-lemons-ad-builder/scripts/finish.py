# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""Mux music onto the picture cuts and export 9:16, 4:5, 1:1 and the site version.
usage: python3 finish.py H1|H2|H3"""
import subprocess, sys, json
HOOK = sys.argv[1]; OUT = '../final/CHEWDY_TOUGH_' + HOOK + '-B01-C01'
def run(c): subprocess.run(c, check=True)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'seg/pic_{HOOK}_9.mp4']))
# two-pass loudnorm to -14 LUFS / -1 dBTP, short fade at the end on a bar line
af = f'atrim=0:{dur},afade=t=out:st={dur - 0.3}:d=0.3'
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'seg/premix_{HOOK}.wav', '-af', af + ',loudnorm=I=-14:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'],
                      capture_output=True, text=True).stderr
j = json.loads(meas[meas.rindex('{'):meas.rindex('}') + 1])
ln = f"loudnorm=I=-14:TP=-2:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
run(['ffmpeg', '-v', 'error', '-y', '-i', f'seg/premix_{HOOK}.wav', '-af', af + ',' + ln + ',aresample=192000,alimiter=limit=0.79:level=false,aresample=48000', '-c:a', 'pcm_s16le', f'seg/mix_{HOOK}.wav'])
for fmt, vf, tag in (('9', '', '9x16'), ('9', 'crop=1080:1350:0:285', '4x5'), ('1', '', '1x1')):
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', f'seg/pic_{HOOK}_{fmt}.mp4', '-i', f'seg/mix_{HOOK}.wav']
    if vf: cmd += ['-vf', vf]
    cmd += ['-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
            '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{OUT}_{tag}.mp4']
    run(cmd)
if HOOK == 'H1':   # site version + poster
    run(['ffmpeg', '-v', 'error', '-y', '-i', f'{OUT}_9x16.mp4', '-vf', 'scale=720:1280', '-c:v', 'libx264', '-crf', '26', '-preset', 'veryfast',
         '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '../final/chewdy_hero_9x16.mp4'])
    run(['ffmpeg', '-v', 'error', '-y', '-ss', '2.6', '-i', f'{OUT}_9x16.mp4', '-frames:v', '1', '-vf', 'scale=720:1280', '-q:v', '3', '../final/chewdy_hero_9x16.jpg'])
print('done', dur)
