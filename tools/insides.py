# The outside test (commission 17): does each great building keep inside the promise of its outside? Photographs every people's from the street and from within,
# shuffles them, and lays them out with nothing on them but a number (outsides) or a letter (two views of an inside). Show the sheets to somebody who has never
# seen the game: which letter goes with which number, and, from a list of the peoples in words, whose is each? Compare with key.json.
# Usage: python3 tools/insides.py <outdir> [quality] [rounds]       Set CHROME=/opt/pw-browsers/chromium_headless_shell in a cloud session.
import json, os, random, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT, QUAL, ROUNDS = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'high', int(sys.argv[3]) if len(sys.argv) > 3 else 3
# where one stands: floor; x; y; way (1: away from the door); up; hour
VIEWS = {'curves': ['@0;7;17.6;1;0.3;15', '@1;3.2;15.2;0.86;-0.12;16'], 'daykeepers': ['@0;10;18;1;0.08;11', '@0;4;12;0.8;0.1;11'], 'burghers': ['@0;7;15.4;1;0.16;11', '@1;7;14.6;1;0.2;11'],
         'domes': ['@0;10;18;1;0.3;13', '@1;10;16;1;0.0;13'], 'afronauts': ['@1;10;17;1;0.14;14', '@2;10;14.4;1;-0.25;20'], 'finders': ['@0;7;12;1;0.2;11', '@2;7;11.4;1;0.1;11']}
# (the third round stands elsewhere: further up, or to one side, so that it is not the second one over again)
OTHER = {'curves': ['@1;11;8;1.35;0.1;10', '@0;4;4;0.2;0.25;10'], 'daykeepers': ['@0;17;17;1.25;0.05;11', '@0;10;12;1;0.25;11'], 'burghers': ['@2;4;8;0.7;-0.15;10', '@3;7;14;1;0.1;10'],
         'domes': ['@0;5;8;0.6;0.25;10', '@2;10;5;0.1;0.0;10'], 'afronauts': ['@1;5;10;0.6;0.12;10', '@3;10;12;1;0.05;22'], 'finders': ['@1;2;11;0.8;0.1;15', '@3;7;9.4;1;0.1;15']}
SETS = [('temperate', 'earth', 11), ('hot', 'sunset', 5), ('steppe', 'chalk', 24)]
W, H = 460, 380
os.makedirs(OUT, exist_ok=True)
rnd, key = random.Random(17), {}
def shot(who, land, pal, seed, views):
    f = os.path.join(OUT, '_%s.jpg' % who)
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/look.py'), 'folk:%s:%s:%s:%s' % (who, land, pal, ','.join(['great'] + views[who])), QUAL, f], check=True, env=dict(os.environ, LABELS='0', CELL='%dx%d' % (W, H), SEED=str(seed)))
    im = Image.open(f).convert('RGB'); os.remove(f)
    return [im.crop((i * W, 0, (i + 1) * W, H)) for i in range(3)]
font = ImageFont.load_default(40)
def tag(im, t):
    d = ImageDraw.Draw(im); d.rectangle((0, 0, 48, 52), fill='white'); d.text((10, 2), t, fill='black', font=font); return im
for r in range(int(os.environ.get('FROM', 0)), ROUNDS):
    land, pal, seed = SETS[r % len(SETS)]
    got = {w: shot(w, land, pal, seed, OTHER if r % 3 == 2 else VIEWS) for w in VIEWS}
    a, b = list(VIEWS), list(VIEWS); rnd.shuffle(a); rnd.shuffle(b)
    out = Image.new('RGB', (W * 3, H * 2)); ins = Image.new('RGB', (W * 4, H * 3))
    for i, w in enumerate(a): out.paste(tag(got[w][0], str(i + 1)), (i % 3 * W, i // 3 * H))
    for i, w in enumerate(b): ins.paste(tag(got[w][1], 'ABCDEF'[i]), (i % 2 * 2 * W, i // 2 * H)); ins.paste(got[w][2], ((i % 2 * 2 + 1) * W, i // 2 * H))
    out.save(os.path.join(OUT, 'outsides-%d.jpg' % (r + 1)), quality=88); ins.save(os.path.join(OUT, 'insides-%d.jpg' % (r + 1)), quality=88)
    key[r + 1] = {'outsides': {str(i + 1): w for i, w in enumerate(a)}, 'insides': {'ABCDEF'[i]: w for i, w in enumerate(b)}}
    json.dump(key, open(os.path.join(OUT, 'key.json'), 'w'), indent=1); print('round', r + 1, flush=True)
