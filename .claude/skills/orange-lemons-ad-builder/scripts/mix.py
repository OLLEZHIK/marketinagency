# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""chewdy sound: VO cut at its silences (one phrase per scene) + SFX per scene + music with its drop on the hook cut,
ducked under the VO, lifted during the hook. Writes seg/premix_<HOOK>.wav (finish.py masters it).
Cuts: hook 0-2 | B1 2-4 | B2 4-6 | B3 6-7.5 | B4 7.5-9.5 | B5 9.5-11 | CTA 11-14.
usage: python3 mix.py H1|H2|H3"""
import subprocess, sys
HOOK = sys.argv[1]; A = '../audio/'; DUR = 14.0
MUSIC_SS = 16.02 - 2.0                   # music is 120 bpm already; its drop lands on the hook cut

# (file, src_start, src_end, place_at, speed)
vo = {
    'H1': [('vo_hooks.mp3', 0.00, 1.34, 0.05, 1.06), ('vo_hooks.mp3', 1.78, 2.41, 1.43, 1.0)],   # Toy number fourteen... this month?
    'H2': [('vo_hooks.mp3', 2.66, 3.53, 0.05, 1.10), ('vo_hooks.mp3', 3.79, 5.19, 0.95, 1.10)],  # Finally. A toy that lasts.
    'H3': [('vo_hooks.mp3', 5.45, 6.36, 0.05, 1.0), ('vo_hooks.mp3', 6.74, 7.81, 1.06, 1.0)],   # Plush toys? Thirty seconds.
}[HOOK]
b1_at = {'H1': 2.25, 'H2': 2.35, 'H3': 2.3}[HOOK]
vo += [('vo_body.mp3', 0.00, 1.76, b1_at, 1.08),   # Solid natural rubber.
       ('vo_body.mp3', 2.08, 3.34, 4.10, 1.0),     # Fill it with treats.
       ('vo_body.mp3', 3.57, 4.84, 6.05, 1.0),     # Freeze it for longer.
       ('vo_body.mp3', 5.22, 5.80, 7.55, 1.0),     # Tug it.
       ('vo_body.mp3', 6.18, 6.77, 8.25, 1.0),     # Toss it.
       ('vo_body.mp3', 7.05, 8.34, 9.55, 1.0),     # Rinse and repeat.
       ('vo_body.mp3', 8.59, 9.14, 11.15, 1.0),    # Chewdy.
       ('vo_body.mp3', 9.49, 11.10, 11.85, 1.0)]   # Built for power chewers.

# (file, place_at, gain_dB)
sfx = {'H1': [('h1.mp3', 0.0, -2)], 'H2': [('h2.mp3', 0.75, -3)], 'H3': [('h3.mp3', 0.0, -4)]}[HOOK]
sfx += [('b1.mp3', 2.0, 0), ('b2.mp3', 4.0, 0), ('b3.mp3', 6.0, -6), ('b4.mp3', 7.5, 4), ('b5.mp3', 9.5, -2), ('c.mp3', 11.0, 10)]

inputs, fc, vo_lbl, sfx_lbl = [], [], [], []
for i, (f, s, e, at, sp) in enumerate(vo):
    inputs += ['-i', A + f]
    tempo = f',atempo={sp}' if sp != 1.0 else ''
    fc.append(f'[{i}:a]atrim={s}:{e},asetpts=PTS-STARTPTS{tempo},afade=t=in:d=0.02,afade=t=out:st={max(0, (e - s) / sp - 0.04):.3f}:d=0.04,'
              f'aresample=48000,aformat=channel_layouts=stereo,adelay={int(at * 1000)}:all=1[v{i}]')
    vo_lbl.append(f'[v{i}]')
n = len(vo)
for j, (f, at, g) in enumerate(sfx):
    inputs += ['-i', A + 'sfx/' + f]
    fc.append(f'[{n + j}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g}dB,adelay={int(at * 1000)}:all=1[s{j}]')
    sfx_lbl.append(f'[s{j}]')
m = n + len(sfx)
inputs += ['-i', A + 'music.mp3']
fc.append(f'[{m}:a]atrim={MUSIC_SS:.3f}:{MUSIC_SS + DUR:.3f},asetpts=PTS-STARTPTS,aresample=48000,'
          f"aformat=channel_layouts=stereo,volume=-6dB,volume='if(lt(t,2),1.6,1)':eval=frame[mus]")
fc.append(''.join(vo_lbl) + f'amix=inputs={len(vo_lbl)}:normalize=0,volume=2dB,apad=whole_dur={DUR},asplit=2[vo][key]')  # pad: sidechaincompress ends with its key
fc.append('[mus][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=250[duck]')
fc.append(''.join(sfx_lbl) + f'amix=inputs={len(sfx_lbl)}:normalize=0[fx]')
fc.append(f'[duck][vo][fx]amix=inputs=3:normalize=0,atrim=0:{DUR},alimiter=limit=0.9[out]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[out]',
                '-c:a', 'pcm_s16le', f'seg/premix_{HOOK}.wav'], check=True)
print('premix', HOOK)
