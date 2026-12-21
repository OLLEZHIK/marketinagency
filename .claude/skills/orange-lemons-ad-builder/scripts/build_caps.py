# Reference script from the Orange Lemons / Plimvy spec ads (Dec 2026). Paths and timings are from the original job: adapt them per ad.
"""chewdy captions: white rounded box, graphite text, tangerine accent bar. One PNG per scene per format."""
import os
from PIL import Image, ImageDraw, ImageFont
FX = os.path.join(os.environ.get('INTER_DIR', '/usr/share/fonts/opentype/inter'), 'Inter-ExtraBold.otf'); S = 2
INK = (40, 44, 48, 255); BOX = (255, 255, 255, 240); ACC = (28, 132, 136, 255)

def caption(lines, y, canvas, name, size=72, left=50, right=None):
    W, H = canvas
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FX, size * S); yy = y * S; boxes = []
    for t in lines:
        b = d.textbbox((0, 0), t, font=f); w, h = b[2] - b[0], b[3] - b[1]
        x = (left + 30) * S if right is None else W * S - (right + 30) * S - w
        box = (x - 30 * S, yy - 22 * S, x + w + 30 * S, yy + h + 26 * S)
        d.rounded_rectangle(box, radius=18 * S, fill=BOX)
        if right is None: d.rectangle((box[0], box[1] + 14 * S, box[0] + 8 * S, box[3] - 14 * S), fill=ACC)
        else: d.rectangle((box[2] - 8 * S, box[1] + 14 * S, box[2], box[3] - 14 * S), fill=ACC)
        d.text((x - b[0], yy - b[1]), t, font=f, fill=INK)
        boxes.append(tuple(v // S for v in box)); yy += h + 62 * S
    img.resize(canvas, Image.LANCZOS).save(name)
    print(name, boxes)

V, Q = (1080, 1920), (1080, 1080)
# 9:16 (4:5 is cut from it at y=285); 1:1 is the clean video cropped at y=370 with its own layer
caption(['Toy #14', 'this month?'], 1320, V, 'cap_h1_9.png', size=64, right=170)
caption(['Toy #14 this month?'], 950, Q, 'cap_h1_1.png', size=48, right=30)
caption(['A toy that lasts.'], 1420, V, 'cap_h2_9.png', size=64, left=20)
caption(['A toy that lasts.'], 940, Q, 'cap_h2_1.png', size=50, left=10)
caption(['Plush toys?', '30 seconds.'], 1300, V, 'cap_h3_9.png', size=64, left=20)
caption(['Plush toys? 30 seconds.'], 940, Q, 'cap_h3_1.png', size=48, left=10)
caption(['Built for', 'power chewers.'], 360, V, 'cap_b1_9.png', size=64, left=20)
caption(['Built for power chewers.'], 50, Q, 'cap_b1_1.png', size=48, left=10)
caption(['Fill it.'], 1400, V, 'cap_b2_9.png', size=72, left=20)
caption(['Fill it.'], 940, Q, 'cap_b2_1.png', size=60, left=10)
caption(['Freeze it.'], 360, V, 'cap_b3_9.png', size=72, left=20)
caption(['Freeze it.'], 50, Q, 'cap_b3_1.png', size=60, left=10)
caption(['Tug it.'], 360, V, 'cap_b4_9.png', size=72, left=20)
caption(['Tug it.'], 50, Q, 'cap_b4_1.png', size=60, left=10)
caption(['Rinse. Repeat.'], 1400, V, 'cap_b5_9.png', size=68, left=20)
caption(['Rinse. Repeat.'], 940, Q, 'cap_b5_1.png', size=56, left=10)
