# Three more naming tests (promised in commission 16, held in 17): whose chair is this, what has befallen this town, in which mood is this animal?
# Cuts up, shuffles and numbers the pictures. Show the sheets to somebody who has never seen the game, with the answers to choose from in words, and compare with key.json.
# Usage: python3 tools/naming2.py <outdir>       Set CHROME=/opt/pw-browsers/chromium_headless_shell in a cloud session.
import json, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
rnd, key, font = random.Random(5), {}, ImageFont.load_default(26)
def sheet(name, cells, cols):
    rnd.shuffle(cells); w, h = cells[0][1].size; im = Image.new('RGB', (cols * w, -(-len(cells) // cols) * h)); d = ImageDraw.Draw(im)
    for i, (what, c) in enumerate(cells):
        x, y = i % cols * w, i // cols * h; im.paste(c, (x, y)); d.rectangle((x, y, x + 40, y + 32), fill='white'); d.text((x + 5, y), str(i + 1), fill='black', font=font)
    im.save(os.path.join(OUT, name + '.jpg'), quality=90); key[name] = {str(i + 1): c[0] for i, c in enumerate(cells)}
WHO = ['burghers', 'daykeepers', 'afronauts', 'domes', 'curves', 'finders']
im = Image.open(os.path.join(ROOT, 'docs/look/c16/whose-chair.jpg')).convert('RGB'); w, h = im.width // 6, im.height // 5
sheet('chairs', [(WHO[i], im.crop((i * w, j * h, i * w + w, j * h + h))) for i in range(6) for j in range(5)], 6)
im = Image.open(os.path.join(ROOT, 'docs/look/c16/conditions.jpg')).convert('RGB'); w, h = im.width / 5, im.height / 3
CON = ['castaways', 'exiles', 'gone rich', 'the last families', 'expecting somebody']
sheet('conditions', [(CON[i], im.crop((int(i * w) + 2, int(j * h) + 3, int(i * w + w) - 2, int(j * h + h) - 5)).resize((730, 540))) for i in range(5) for j in range(3)], 3)
MOODS = ['asleep', 'unaware', 'wary', 'curious', 'warning', 'angry', 'afraid']
BOX = {'hound': [[-0.8, 0, -0.8], [0.8, 1.15, 0.8]], 'fox': [[-0.5, 0, -0.5], [0.5, 0.65, 0.5]], 'boar': [[-0.7, 0, -0.7], [0.7, 0.95, 0.7]]}
f = os.path.join(OUT, '_film.jpg')
subprocess.run([sys.executable, os.path.join(ROOT, 'tools/film.py'), f] + [json.dumps({'who': [{'name': 'creature-' + a, 'x': 0, 'z': 0, 'ry': 1.1, 'mood': m}], 'times': [2, 2.12], 'view': {'from': BOX[a][0], 'to': BOX[a][1]}}) for a in BOX for m in MOODS],
               check=True, env=dict(os.environ, CELL='300x230'))
im = Image.open(f).convert('RGB'); os.remove(f)
sheet('moods', [(m, im.crop((0, i * 230, 600, i * 230 + 230))) for i, m in enumerate(MOODS * 3)], 3)
json.dump(key, open(os.path.join(OUT, 'key.json'), 'w'), indent=1)
