# The naming test (commission 14): can somebody who has never seen the game tell whose town it is? Photographs houses,
# streets, people and skylines of every people in every palette, shuffles them, and lays them out in numbered sheets with
# nothing written on them but the number. Show the sheets to a fresh pair of eyes, with the list of peoples in words, and
# compare with the key.
# Usage: python3 tools/naming.py <outdir> [quality] [seed]   writes near-1.jpg..., skyline-1.jpg... and key.json
# Set CHROME=/opt/pw-browsers/chromium in a cloud session.
import json, os, random, subprocess, sys
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, QUAL, SEED = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'medium', int(sys.argv[3]) if len(sys.argv) > 3 else 5
WHO, PALS, LANDS = ['burghers', 'afronauts', 'daykeepers', 'domes', 'curves', 'finders'], ['earth', 'chalk', 'sunset', 'neon'], ['temperate', 'hot', 'steppe', 'wet']
W, H = 480, 400
os.makedirs(OUT, exist_ok=True)
rnd = random.Random(SEED)
def grid(land, pal, views, seed):
    f = os.path.join(OUT, '_grid.jpg')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/look.py'), 'folk:%s:%s:%s:%s' % (','.join(WHO), land, pal, ','.join(views)), QUAL, f],
                   check=True, env=dict(os.environ, LABELS='0', CELL='%dx%d' % (W, H), SEED=str(seed)))
    im = Image.open(f).convert('RGB'); os.remove(f)
    return [(who, pal, land, v, im.crop((j * W, i * H, (j + 1) * W, (i + 1) * H))) for i, who in enumerate(WHO) for j, v in enumerate(views)]
near, far = [], []
for n, pal in enumerate(PALS):
    for it in grid(LANDS[n], pal, ['house', 'street', 'person', 'far'], SEED + n):
        if max(b for _, b in it[4].getextrema()) == 0: continue  # that view was not to be had there
        (far if it[3] == 'far' else near).append(it)
key = {}
for name, items in (('near', near), ('skyline', far)):
    rnd.shuffle(items)
    for s in range(0, len(items), 9):
        part = items[s:s + 9]; sheet = Image.new('RGB', (W * 3, H * ((len(part) + 2) // 3)))
        for i, (who, pal, land, view, im) in enumerate(part):
            no = '%s%d' % (name[0].upper(), s + i + 1); key[no] = dict(who=who, palette=pal, land=land, view=view)
            sheet.paste(im, (i % 3 * W, i // 3 * H))
            ImageDraw.Draw(sheet).text((i % 3 * W + 8, i // 3 * H + 6), no, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0), font_size=28)
        sheet.save(os.path.join(OUT, '%s-%d.jpg' % (name, s // 9 + 1)), quality=90)
json.dump(key, open(os.path.join(OUT, 'key.json'), 'w'), indent=1)
print('%d near, %d skylines, key in %s' % (len(near), len(far), os.path.join(OUT, 'key.json')))
