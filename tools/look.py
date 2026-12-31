# Photographs the look (commission 6) for Andrew to review on his phone: each biome by day and night, towns of each
# climate, a ruin, a dungeon, the sky, the sea and another world. JPEGs go to docs/look/<set>/ (default: after).
# Usage: python3 tools/look.py [set] [quality]     e.g. python3 tools/look.py before high
#        python3 tools/look.py folk:<peoples>:<lands>:<palettes>:<views> [quality] [out.jpg]
#   any people in any land and palette, as one grid (a row for each people, land and palette, a column for each view).
#   peoples: burghers, afronauts, or a*b (the shapes of a, the surfaces and clothes of b); several joined by commas;
#   lands: hot, temperate, wet, cold, ashen, steppe, and with a ! after it the impossible town (cold!); palettes: earth, chalk, sunset, neon; views: FOLK_VIEWS below.
#   e.g. python3 tools/look.py folk:burghers,afronauts:cold,hot:earth:far,hall,street,person high     (CELL=360x480, SEED=11, FELINE=1)
# Set CHROME=/opt/pw-browsers/chromium in a cloud session. Software rendering: slow, but the pictures are the same.
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SET = sys.argv[1] if len(sys.argv) > 1 else 'after'
QUAL = sys.argv[2] if len(sys.argv) > 2 else 'high'
OUT = os.path.join(ROOT, 'docs/look', SET)
W, H = 360, 640
# (name, seed, world settings, javascript run with g, S, wait in scope; returns false to skip the shot)
DAY, NIGHT = 'S.time = 13 * 60 - 360;', 'S.time = 23 * 60 - 360;'
def region(biome, when):
    return """const p = Rules.places(S).find((p) => p.group === 'Regions' && p.label.includes(%r));
      if (!p) return false; Rules.jumpTo(S, p.id); %s g.refresh(); g.buildStatic(); g.refresh();
      // stand somewhere dry near by, and look the way the land is open and dry: a long clear sight, little water before you
      const T = g.V.terrain, wat = g.V.base && g.V.base.waterAt, wet = (x, z) => wat && wat(x, z) > T.height(x, z) - 0.2, x0 = g.P.x, z0 = g.P.z;
      let best = null;
      for (let q = 0; q < 17; q++) { const qa = q * 2.4, qr = q ? 14 + q * 7 : 0, px = x0 + Math.cos(qa) * qr, pz = z0 + Math.sin(qa) * qr; if (wet(px, pz)) continue; const h0 = T.height(px, pz);
        for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, sx = -Math.sin(a), sz = -Math.cos(a); let v = -qr * 0.1, open = true;
          for (const d of [6, 12, 20, 32, 48, 70, 100, 150, 220]) { const h = T.height(px + sx * d, pz + sz * d); if (d < 110 && wet(px + sx * d, pz + sz * d)) v -= 14; if (h > h0 + 1.2 + d * 0.03) { if (open && d < 60) v -= 40; open = false; } if (h < h0 - 2 - d * 0.12) v -= 4; if (open) v += 8; }
          if (!best || v > best.v) best = { v, px, pz, a }; } }
      if (best) { g.P.x = best.px; g.P.z = best.pz; g.P.y = T.height(best.px, best.pz) + 1.75; best = best.a; } else best = 0;
      g.P.yaw = best; g.P.pitch = -0.03;""" % (biome, when)
def town(n, when):
    return """const t = Rules.places(S).filter((p) => p.group === 'Towns')[%d]; if (!t) return false;
      Rules.jumpTo(S, t.id); %s g.refresh(); g.buildStatic(); g.refresh(); g.P.pitch = 0.02;""" % (n, when)
def place(group, when):
    return """const p = Rules.places(S).find((p) => p.group === %r); if (!p) return false;
      Rules.jumpTo(S, p.id); %s g.refresh(); g.buildStatic(); g.refresh(); g.P.pitch = -0.04;""" % (group, when)
REALM = """const id = 'realm:' + S.doors[0].realm + ':' + S.doors[0].back.area.split(':r')[1];
  if (!Rules.jumpTo(S, id)) return false; %s g.refresh(); g.buildStatic(); g.refresh(); g.P.pitch = -0.03;"""
RUIN = """Rules.travelTo(S, 'overworld', 18, 18); g.refresh(); let f = null;
  for (const k in S.sites) if (S.sites[k].kind === 'ruin') { f = { x: k %% 36, y: Math.floor(k / 36) }; break; }
  if (!f) return false; S.player.x = f.x; S.player.y = Math.min(35, f.y + 1); %s g.refresh();
  const cx = (f.x + 0.5) * 28 - 504, cz = (f.y + 0.5) * 28 - 504; g.P.x = cx + 8; g.P.z = cz + 20;
  g.P.yaw = Math.atan2(-(cx - g.P.x), -(cz - g.P.z)); g.P.pitch = -0.1;"""
PERSON = """let a = null, best = 1e9; const w = new THREE.Vector3();
  g.scene.traverse((o) => { if (o.userData.actor && o.userData.actor.kind === 'person') { o.getWorldPosition(w);
    const d = Math.hypot(w.x - g.P.x, w.z - g.P.z); if (d < best) { best = d; a = o; } } });
  if (!a) return false; a.getWorldPosition(w); const f = a.getWorldDirection(new THREE.Vector3());
  g.P.x = w.x + f.x * %s; g.P.z = w.z + f.z * %s; g.P.yaw = Math.atan2(-(w.x - g.P.x), -(w.z - g.P.z)); g.P.pitch = %s;
  if (g.P.fixY !== undefined) g.P.fixY = w.y + 1.75; await wait(1500);"""
THING = """const L = Rules.thingsLeft(S, S.area).filter((t) => %s || !Rules.thingKind(t.k).fixed);
  const T = L.slice().sort((a, b) => L.filter((u) => Math.abs(u.x - b.x) + Math.abs(u.y - b.y) <= 1).length - L.filter((u) => Math.abs(u.x - a.x) + Math.abs(u.y - a.y) <= 1).length)[0]; if (!T) return false;
  const ts = Rules.isLevel(S) ? 4 : 28, hw = 18 * ts, mx = (T.x + 0.5) * ts - hw, mz = (T.y + 0.5) * ts - hw, qx = mx + T.px * ts, qz = mz + T.pz * ts;
  S.player.x = T.x; S.player.y = T.y; g.refresh(); const d = %s, l = Math.hypot(qx - mx, qz - mz) || 1;
  g.P.x = qx - ((qx - mx) / l) * d + 0.01; g.P.z = qz - ((qz - mz) / l) * d; g.P.yaw = Math.atan2(-(qx - g.P.x), -(qz - g.P.z)); g.P.pitch = %s; await wait(800);"""
# Stand in a room so that the picture shows it: of every free spot and way of looking, the one with the most furniture
# in view, none of it in the traveller's face, and the longest clear look across. room: which room (-1: any).
ROOMCAM = """const L = Rules.houseOf(S, S.area), ts = 5 * 28 / 36 / 3, h = 18 * ts, cell = (x, z) => { const i = Math.floor((x + h) / ts), j = Math.floor((z + h) / ts); return i < 0 || j < 0 || i > 35 || j > 35 ? -1 : L.cells[j * 36 + i]; };
  const F = L.things.map((t) => ({ x: (t.x + 0.5 + (t.px || 0)) * ts - h, z: (t.y + 0.5 + (t.pz || 0)) * ts - h, big: !!Rules.thingKind(t.k).fixed, r: L.cells[t.y * 36 + t.x] })), room = ROOM, want = room < 0 ? null : Math.min(room, L.rooms.length - 1);
  let best = null;
  for (let k = 0; k < 1296; k++) { const r = L.cells[k]; if (r < 0 || (want !== null && r !== want)) continue; const x = (k %% 36 + 0.5) * ts - h, z = (Math.floor(k / 36) + 0.5) * ts - h;
    if ([[0.75, 0], [-0.75, 0], [0, 0.75], [0, -0.75]].some(([a, b]) => cell(x + a, z + b) !== r) || F.some((f) => f.big && Math.hypot(f.x - x, f.z - z) < 1.1)) continue;
    for (let i = 0; i < 24; i++) { const yaw = (i / 24) * Math.PI * 2, dx = -Math.sin(yaw), dz = -Math.cos(yaw); let far = 0.5; while (far < 9 && cell(x + dx * far, z + dz * far) === r) far += 0.25;
      let v = Math.min(far, 6) * 0.5; if (far < 2.5) v -= 6;
      for (const f of F) { if (f.r !== r) continue; const a = f.x - x, b = f.z - z, d = a * dx + b * dz, s = Math.abs(a * dz - b * dx); if (d < 0.3) continue; if (f.big && d < 1.9 && s < 0.8) v -= 4; else if (s < d * 0.42 + 0.2) v += f.big ? 1.2 : 0.35; }
      if (!best || v > best.v) best = { v, x, z, yaw }; } }
  if (!best) return false; g.P.x = best.x; g.P.z = best.z; g.P.yaw = best.yaw; g.P.pitch = -0.2; await wait(600);"""
HOUSE = """const p = Rules.places(S).filter((p) => p.group === 'Houses')[%d]; if (!p) return false;
  Rules.jumpTo(S, p.id); %s g.refresh(); g.buildStatic(); g.refresh(); """ + ROOMCAM.replace('ROOM', '-1')
DOOR = """const bs = Rules.buildingsOf(S, S.area); const b = bs.find((x) => x.kind === 'house') || bs[0]; if (!b) return false;
  const ts = 5 * 28 / 36, h = 18 * ts, dx = b.door.ox - b.door.x, dy = b.door.oy - b.door.y;
  const qx = (b.door.x + 0.5) * ts - h, qz = (b.door.y + 0.5) * ts - h;
  S.player.x = b.door.ox; S.player.y = b.door.oy; g.refresh();
  g.P.x = qx + dx * 7 + dy * 2.5; g.P.z = qz + dy * 7 + dx * 2.5; g.P.yaw = Math.atan2(-(qx - g.P.x), -(qz - g.P.z)); g.P.pitch = -0.05; await wait(800);"""
OUTDOOR = """const L2 = Rules.houseOf(S, S.area), e = L2.exit, ts2 = 5 * 28 / 36 / 3, h2 = 18 * ts2, ex = e % 36, ey = Math.floor(e / 36);
  const dx = ex - L2.entry.x, dy = ey - L2.entry.y; g.P.x = (L2.entry.x + 0.5 - dx * 3.2) * ts2 - h2; g.P.z = (L2.entry.y + 0.5 - dy * 3.2) * ts2 - h2;
  g.P.yaw = Math.atan2(-dx, -dy); g.P.pitch = -0.02; await wait(600);"""
# commission 8: inside a building of a kind (or an empty house), found in any town of the world and walked into
KIND = """let ok = false; for (const t of Rules.places(S).filter((p) => p.group === 'Towns')) { Rules.jumpTo(S, t.id);
    const b = Rules.buildingsOf(S, S.area).find((x) => %s); if (!b) continue;
    S.player.x = b.door.ox; S.player.y = b.door.oy; %s Rules.move(S, b.door.x - b.door.ox, b.door.y - b.door.oy); ok = S.area === b.id; break; }
  if (!ok) return false; g.refresh(); g.buildStatic(); g.refresh();
  """ + ROOMCAM.replace('ROOM', '%d')
EMPTY = "Rules.houseLayout(S, S.area, x).empty"
# an open field underfoot and toward the horizon, and a road looked along
FIELD = " g.P.pitch = %s; await wait(400);"
ROAD = """Rules.travelTo(S, 'overworld', 18, 18); %s g.refresh(); let best = null;
  for (const id of Object.keys(S.areas)) { const rec = S.areas[id]; if (rec.kind !== 'region' || rec.realm) continue; const m = Rules.mapOf(S, id);
    const ks = Object.keys(m.road || {}).map(Number); if (ks.length < 12) continue;
    for (const k of ks) { const x = k %% 36, y = Math.floor(k / 36); if (x < 6 || y < 6 || x > 29 || y > 29) continue;
      for (const [dx, dy] of [[1, 0], [0, 1]]) if (m.road[k + dx + dy * 36] !== undefined && m.road[k + 2 * dx + 2 * dy * 36] !== undefined && m.road[k - dx - dy * 36] !== undefined) { best = { id, x, y, dx, dy }; break; }
      if (best) break; } if (best) break; }
  if (!best) return false; Rules.travelTo(S, best.id, best.x, best.y); g.refresh(); g.buildStatic(); g.refresh();
  const cx = (best.x + 0.5) * 28 - 504, cz = (best.y + 0.5) * 28 - 504; g.P.x = cx - best.dx * 10 + best.dy * 0.5; g.P.z = cz - best.dy * 10 + best.dx * 0.5;
  g.P.yaw = Math.atan2(-best.dx, -best.dy); g.P.pitch = -0.18; await wait(800);"""
ROADTOWN = """const t = S.town, d = Rules.townDoor(S); Rules.travelTo(S, Rules.townArea(S), d.x, d.y); %s g.refresh();
  let best = null; for (const k of Object.keys(S.road).map(Number)) { const x = k %% 36, y = Math.floor(k / 36), c = Math.max(Math.abs(x - t.x), Math.abs(y - t.y));
    if (c >= 4 && c <= 6 && (!best || c > best.c)) best = { x, y, c }; }
  if (!best) return false; Rules.travelTo(S, Rules.townArea(S), best.x, best.y); g.refresh(); g.buildStatic(); g.refresh();
  const a = g.V.townAt; if (!a) return false; const px = (best.x + 0.5) * 28 - 504, pz = (best.y + 0.5) * 28 - 504;
  g.P.x = px; g.P.z = pz; g.P.yaw = Math.atan2(-(a.x - px), -(a.z - pz)); g.P.pitch = -0.1; await wait(600);"""
# a road over a river, from the bank (any of a few worlds)
BRIDGE = """let f = null; for (const id of Object.keys(S.areas)) { const rec = S.areas[id]; if (rec.kind !== 'region' || rec.realm) continue; Rules.ensureRegion(S, rec.cx, rec.cy); const m = Rules.mapOf(S, id);
    for (const k of Object.keys(m.road || {}).map(Number)) if (m.terrain[k] === 4) { const x = k %% 36, y = Math.floor(k / 36); if (x > 3 && y > 3 && x < 32 && y < 32) { f = { id, x, y }; break; } } if (f) break; }
  if (!f) return false; Rules.travelTo(S, f.id, f.x, f.y); %s g.refresh(); g.buildStatic(); g.refresh();
  const cx = (f.x + 0.5) * 28 - 504, cz = (f.y + 0.5) * 28 - 504; g.P.x = cx + 16; g.P.z = cz + 20; g.P.yaw = Math.atan2(-(cx - g.P.x), -(cz - g.P.z)); g.P.pitch = -0.12; await wait(600);"""
HAMLET = """const t = (S.towns || []).find((t) => t.hamlet && !t.realm); if (!t) return false; const d = Rules.townDoor(S, t);
  Rules.travelTo(S, t.area, d.x, d.y + 2); %s g.refresh(); g.buildStatic(); g.refresh(); const a = g.V.townAt; if (!a) return false;
  g.P.x = a.x + 6; g.P.z = a.z + 95; g.P.yaw = 0.05; g.P.pitch = -0.02; await wait(600);"""
# on a shore, looking out over the most water that can be seen, with some of the bank in view
SHORE = """{ const T = g.V.terrain, wat = g.V.base.waterAt, wet = (x, z) => wat(x, z) > T.height(x, z), x0 = g.P.x, z0 = g.P.z; let best = null;
    for (let i = -24; i <= 24; i++) for (let j = -24; j <= 24; j++) { const x = x0 + i * 14, z = z0 + j * 14; if (wet(x, z) || Math.hypot(i, j) > 24) continue;
      for (let q = 0; q < 16; q++) { const a = (q / 16) * Math.PI * 2, sx = -Math.sin(a), sz = -Math.cos(a); if (!wet(x + sx * 11, z + sz * 11)) continue;
        let v = -Math.hypot(i, j) * 0.1; for (let d = 11; d < 200; d += 8) for (const e of [-0.35, 0, 0.35]) if (wet(x + (sx + sz * e) * d, z + (sz - sx * e) * d)) v += 1;
        if (T.height(x, z) - wat(x + sx * 11, z + sz * 11) > 4) v -= 20; if (!best || v > best.v) best = { v, x, z, a }; } }
    if (!best) return false; g.P.x = best.x; g.P.z = best.z; g.P.y = T.height(best.x, best.z) + 1.75; g.P.yaw = best.a + 0.25; await wait(900); }"""
SHOTS = [
    ('salt-day', 11, {}, region('Salt', DAY)),
    ('salt-night', 11, {}, region('Salt', NIGHT)),
    ('moor-day', 11, {}, region('Moor', DAY)),
    ('moor-night', 11, {}, region('Moor', NIGHT)),
    ('taiga-day', 11, {}, region('Taiga', DAY)),
    ('taiga-night', 11, {}, region('Taiga', NIGHT)),
    ('wild-day', 11, {}, region('(0, 1)', DAY)),
    ('wild-dusk', 11, {}, region('(0, 1)', 'S.time = 19.3 * 60 - 360;')),
    ('town-1', 11, {}, town(0, DAY)),
    ('town-2', 222, {}, town(1, DAY)),
    ('town-3', 3333, {}, town(2, 'S.time = 18.6 * 60 - 360;')),
    ('town-night', 11, {}, town(0, NIGHT)),
    ('ruin', 11, {}, RUIN % DAY),
    ('street', 11, {}, town(0, 'S.time = 16 * 60 - 360;') + "g.P.z -= 46; g.P.x += 3; g.P.yaw = -0.5; g.P.pitch = 0.05;"),
    ('creature', 11, {}, "Rules.travelTo(S, 'overworld', 18, 18); " + DAY + " g.refresh(); const c = S.creatures.find((c) => !c.bound); if (!c) return false; c.cool = 999; S.player.x = c.x; S.player.y = Math.min(35, c.y + 1); g.refresh(); let a = null; g.scene.traverse((o) => { if (!a && o.userData.actor && o.userData.actor.kind !== 'person') a = o; }); if (!a) return false; const w = new THREE.Vector3(); a.parent.getWorldPosition(w); { const f = a.getWorldDirection(new THREE.Vector3()), T = g.V.terrain; let bs = null; for (const t of [0.7, -0.7, 0.2, 1.2, -1.2, 1.9, -1.9, 2.6]) { const dx = f.x * Math.cos(t) - f.z * Math.sin(t), dz = f.x * Math.sin(t) + f.z * Math.cos(t), up = Math.abs(T.height(w.x + dx * 4.2, w.z + dz * 4.2) - w.y); if (!bs || up < bs.up - 0.25) bs = { up, dx, dz }; } g.P.x = w.x + bs.dx * 4.2; g.P.z = w.z + bs.dz * 4.2; g.P.y = T.height(g.P.x, g.P.z) + 1.75; } g.P.yaw = Math.atan2(-(w.x - g.P.x), -(w.z - g.P.z)); g.P.pitch = -0.2; await wait(2500);"),
    # a townsperson up close, as Andrew saw one on his phone (C7.1), and from a few steps
    ('person-close', 11, {}, town(0, 'S.time = 16 * 60 - 360;') + PERSON % (0.75, 0.75, 0.0)),
    ('person-near', 11, {}, town(0, 'S.time = 16 * 60 - 360;') + PERSON % (3.0, 3.0, -0.1)),
    # things (C7.3): a dungeon's level with its furniture and small things, close to, and old things round a ruin
    ('things-level', 31, {}, place('Below', '') + THING % ('true', 2.2, -0.3)),
    ('things-ruin', 11, {}, RUIN % DAY + THING % ('false', -3, -0.45)),
    # inside buildings (C7.4): the elder's hall, a house, the inn; and a house's open door from the street
    ('house-hall', 11, {}, HOUSE % (0, DAY)),
    ('house-home', 11, {}, HOUSE % (2, DAY)),
    ('house-inn', 222, {}, HOUSE % (1, 'S.time = 21 * 60 - 360;')),
    ('house-door', 11, {}, town(0, DAY) + DOOR),
    ('house-out', 11, {}, HOUSE % (2, DAY) + OUTDOOR),
    # commission 8: surfaces, roads, rooms by use, a temple, a hamlet
    ('field-near', 7, {}, region('Elder Downs', DAY) + FIELD % '-0.55'),
    ('field-far', 7, {}, region('Elder Downs', DAY) + FIELD % '-0.12'),
    ('field-knolls', 3333, {}, region('Knolls', DAY) + FIELD % '-0.3'),
    ('field-moor', 3333, {}, region('High Moor (3, 1)', DAY) + FIELD % '-0.3'),
    ('road', 11, {}, ROAD % DAY),
    ('road-2', 3333, {}, ROAD % DAY),
    ('road-old', 12, {}, ROAD % DAY),
    ('road-old-2', 14, {}, ROAD % DAY),
    ('road-town', 11, {}, ROADTOWN % DAY),
    ('bridge', 222, {}, BRIDGE % DAY),
    ('dwelling-1', 11, {}, KIND % ("x.kind === 'house' && !" + EMPTY.replace('x).', 'x).'), DAY, 0)),
    ('dwelling-2', 11, {}, KIND % ("x.kind === 'house' && !" + EMPTY, DAY, 1)),
    ('dwelling-3', 222, {}, KIND % ("x.kind === 'house' && !" + EMPTY, DAY, 2)),
    ('empty-house', 11, {}, KIND % (EMPTY, DAY, 0)),
    ('temple', 11, {}, KIND % ("x.kind === 'temple'", DAY, 0)),
    ('shop', 222, {}, KIND % ("x.kind === 'shop'", DAY, 0)),
    ('smithy', 11, {}, KIND % ("x.kind === 'smith'", DAY, 0)),
    ('hamlet', 11, {}, HAMLET % DAY),
    ('fields', 8, {}, "const d = Rules.townDoor(S); Rules.travelTo(S, Rules.townArea(S), d.x, d.y + 2); " + DAY + " g.refresh(); g.buildStatic(); g.refresh(); let L = null; g.scene.traverse((o) => { if (!L && o.userData.fields) L = o.userData.fields; }); if (!L || !L.length) return false; const f = L.find((f) => f.crop[0] && f.crop[0] !== 'hay') || L[0], x = (f.x0 + f.x1) / 2, z = (f.z0 + f.z1) / 2, [a, b] = { e: [1, 0], w: [-1, 0], s: [0, 1], n: [0, -1] }[f.gate], o = (a ? f.x1 - f.x0 : f.z1 - f.z0) / 2 + 3.5; g.P.x = x + a * o; g.P.z = z + b * o; g.P.yaw = Math.atan2(a, b) - 0.35; g.P.pitch = -0.08; await wait(1200);"),
    ('rare-sepia', 9, {}, region('Home', DAY)),
    ('rare-reds', 251, {}, region('Home', 'S.time = 17.8 * 60 - 360;')),
    ('storm', 222, {}, region('(1, 1)', DAY + 'S.weather.storm = Rules.stormOfNow ? true : true;')),
    ('dungeon', 31, {}, place('Below', '')),
    ('sky', 32, {'sky': 1, 'trouble': 'tyrant'}, place('Above', DAY)),
    ('sea', 34, {'sea': 1, 'size': '5x5'}, "if (!Rules.jumpTo(S, 'region:' + S.seaPlaces[0].area)) return false; " + DAY + " g.refresh(); g.buildStatic(); g.refresh(); g.P.pitch = -0.1;" + SHORE),
    ('under-sea', 34, {'sea': 1, 'size': '5x5'}, place('Water', DAY)),
    ('other-world', 35, {'doors': 1}, REALM % DAY),
    ('other-world-2', 36, {'doors': 1}, REALM % 'S.time = 17.5 * 60 - 360;'),
    ('other-world-3', 37, {'doors': 1}, REALM % 'S.time = 10 * 60 - 360;'),
]
# commission 9: Super Feline Mode (python3 tools/look.py feline): the same places with the mode on
FORM = """Rules.travelTo(S, 'overworld', 18, 18); """ + DAY + """ g.refresh(); const c = S.creatures.find((c) => !c.bound); if (!c) return false;
  const sp = S.species[c.sp]; sp.form = %r; sp.rare = %s; c.cool = 999; S.player.x = c.x; S.player.y = Math.min(35, c.y + 1); g.refresh();
  let a = null; g.scene.traverse((o) => { if (!a && o.userData.actor && o.userData.actor.kind !== 'person') a = o; }); if (!a) return false;
  const w = new THREE.Vector3(); a.parent.getWorldPosition(w); g.P.x = w.x + %s; g.P.z = w.z + %s; g.P.yaw = Math.atan2(-(w.x - g.P.x), -(w.z - g.P.z)); g.P.pitch = %s; await wait(2500);"""
CAMP = """Rules.travelTo(S, 'overworld', 18, 18); %s S.camp = { area: S.area, i: S.player.y * 36 + S.player.x }; g.refresh();
  const bx = (S.player.x + 0.5) * 28 - 504 + 5, bz = (S.player.y + 0.5) * 28 - 504 + 3; g.P.x = bx + 2; g.P.z = bz + 9;
  g.P.yaw = Math.atan2(-(bx - 1.5 - g.P.x), -(bz + 1 - g.P.z)); g.P.pitch = -0.32; await wait(800);"""
BEACON = """const b = Rules.findSite(S, 'beacon'); if (!b) return false; Rules.travelTo(S, b.area, b.x, Math.min(35, b.y + 3)); %s g.refresh(); g.buildStatic(); g.refresh();
  const cx = (b.x + 0.5) * 28 - 504, cz = (b.y + 0.5) * 28 - 504; g.P.x = cx + 10; g.P.z = cz + 60; g.P.yaw = Math.atan2(-(cx - g.P.x), -(cz - g.P.z)); g.P.pitch = 0.22; await wait(800);"""
SUN = region('(0, 1)', 'S.time = 17.2 * 60 - 360;') + """ await wait(500); let s = null; g.scene.traverse((o) => { if (!s && o.userData.cat && o.visible && o.parent && o.position.length() > 200) s = o; }); if (!s) return false;
  const d = s.position.clone().sub(new THREE.Vector3(g.P.x, s.position.y - 1, g.P.z)); d.y = s.position.y - (g.P.y || 0); d.normalize(); g.P.yaw = Math.atan2(-d.x, -d.z); g.P.pitch = Math.asin(Math.max(-0.2, Math.min(0.6, d.y))) - 0.05; await wait(600);"""
FELINE_SHOTS = [
    ('feline-person-close', 11, {}, town(0, 'S.time = 16 * 60 - 360;') + PERSON % (0.75, 0.75, 0.0)),
    ('feline-person-near', 11, {}, town(0, 'S.time = 16 * 60 - 360;') + PERSON % (3.0, 3.0, -0.1)),
    ('feline-street', 11, {}, town(0, 'S.time = 16 * 60 - 360;') + "g.P.z -= 46; g.P.x += 3; g.P.yaw = -0.5; g.P.pitch = 0.05; await wait(1500);"),
    ('feline-town', 222, {}, town(1, DAY)),
    ('feline-dog', 11, {}, FORM % ('hound', 'null', 2.4, 4.6, -0.25)),
    ('feline-vacuum', 11, {}, FORM % ('brute', 'null', 3.5, 7.5, -0.12)),
    ('feline-spray-bottle', 11, {}, FORM % ('wight', 'null', 2.8, 6.0, -0.05)),
    ('feline-cucumber', 11, {}, FORM % ('serpent', 'null', 5.5, 1.5, -0.3)),
    ('feline-dust-bunny', 11, {}, FORM % ('hound', "'docile'", 1.4, 3.0, -0.35)),
    ('feline-camp', 11, {}, CAMP % NIGHT),
    ('feline-camp-day', 11, {}, CAMP % DAY),
    ('feline-beacon', 11, {}, BEACON % DAY),
    ('feline-ruin', 11, {}, RUIN % DAY),
    ('feline-sun', 11, {}, SUN),
    ('feline-house', 11, {}, HOUSE % (2, DAY)),
    ('feline-kibble-river', 222, {}, BRIDGE % DAY),
    ('feline-kibble-sea', 34, {'sea': 1, 'size': '5x5'}, "if (!Rules.jumpTo(S, 'region:' + S.seaPlaces[0].area)) return false; " + DAY + " g.refresh(); g.buildStatic(); g.refresh(); g.P.pitch = -0.16;" + SHORE),
    ('feline-dwelling', 11, {}, KIND % ("x.kind === 'house' && !" + EMPTY, DAY, 1)),
    ('feline-inn', 222, {}, HOUSE % (1, 'S.time = 21 * 60 - 360;')),
]
if SET == 'feline': SHOTS = FELINE_SHOTS
# commission 11 (python3 tools/look.py c11 medium): the script, and the towns with people at home. Pictures with /*ui*/ keep
# the panels and windows; CARD turns Super Feline Mode on for one picture.
STAND = """const at = (k) => [k % 36, Math.floor(k / 36)], go = (m, back, side, yaw0, pitch) => { [S.player.x, S.player.y] = at(m.k); g.refresh(); g.buildStatic(); g.refresh();
    const ts = 28, cx = (S.player.x + 0.5) * ts - 504, cz = (S.player.y + 0.5) * ts - 504; g.P.x = cx + side; g.P.z = cz + back; g.P.yaw = yaw0; g.P.pitch = pitch; };
  const read = (n) => { const ms = Rules.marksIn(S, 'overworld').filter((m) => m.kind !== 'slab'), d = (m) => Math.hypot(at(m.k)[0] - S.start.x, at(m.k)[1] - S.start.y);
    ms.sort((a, b) => d(a) - d(b)).slice(0, n).forEach((m) => { [S.player.x, S.player.y] = at(m.k); Rules.readMarks(S); }); }; """
FACE = """const face = (x, z, d, a, pitch) => { g.P.x = x + Math.sin(a) * d; g.P.z = z + Math.cos(a) * d; g.P.yaw = a; g.P.pitch = pitch; }; """
LINTEL = """Rules.jumpTo(S, 'town:town'); S.time = 10 * 60 - 360; g.refresh(); const m = Rules.marksIn(S, 'town').find((m) => m.kind === 'lintel'); if (!m) return false;
  [S.player.x, S.player.y] = at(m.k); g.refresh(); g.buildStatic(); g.refresh(); await wait(400); const x0 = g.P.x, z0 = g.P.z, a = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[m.side]; """
SUPPER = """let best = null; for (const b of Rules.buildingsOf(S, 'town')) for (let t = 18.4; t < 20.2; t += 0.2) { S.time = t * 60 - 360;
    const e = Rules.peopleIn(S, b.id).filter((e) => e.w.pose === 'eat'); if (!best || e.length > best.n) best = { n: e.length, b, t }; }
  if (!best || best.n < 2) return false; const b = best.b; Rules.jumpTo(S, 'town:town'); S.time = best.t * 60 - 360; S.player.x = b.door.ox; S.player.y = b.door.oy; g.refresh();
  Rules.enterArea(S, b.id, { kind: 'house', indoor: true, town: 'town', b, name: 'a house' }); { const e = Rules.peopleIn(S, b.id).find((e) => e.w.pose === 'eat'); S.player.x = e.w.x; S.player.y = e.w.y; } g.refresh(); await wait(600);
  const ts = 5 * 28 / 36 / 3, h = 18 * ts, P = Rules.peopleIn(S, b.id).filter((e) => e.w.pose === 'eat').map((e) => [(e.w.x + 0.5) * ts - h, (e.w.y + 0.5) * ts - h]);
  const L = Rules.houseOf(S, S.area), cell = (x, z) => { const i = Math.floor((x + h) / ts), j = Math.floor((z + h) / ts); return i < 0 || j < 0 || i > 35 || j > 35 ? -1 : L.cells[j * 36 + i]; };
  const mx = P.reduce((q, p) => q + p[0], 0) / P.length, mz = P.reduce((q, p) => q + p[1], 0) / P.length, big = L.things.filter((t) => Rules.thingKind(t.k).fixed).map((t) => [(t.x + 0.5) * ts - h, (t.y + 0.5) * ts - h]);
  let c = null; for (let i = 0; i < 48; i++) for (const d of [1.7, 2, 2.4, 2.8, 3.4]) { const a = (i / 48) * Math.PI * 2, x = mx + Math.sin(a) * d, z = mz + Math.cos(a) * d, r = cell(x, z); if (r < 0) continue;
    let clear = true; for (let q = 0; q < d; q += 0.3) if (cell(mx + Math.sin(a) * q, mz + Math.cos(a) * q) !== r) clear = false;
    const v = (clear ? 20 : 0) + d - big.filter((f) => Math.hypot(f[0] - x, f[1] - z) < 1).length * 3 - P.filter((p) => Math.hypot(p[0] - x, p[1] - z) < 1).length * 4; if (!c || v > c.v) c = { v, x, z, a }; }
  g.P.x = c.x; g.P.z = c.z; g.P.yaw = c.a; g.P.pitch = -0.28; await wait(1200); """
OPEN = "/*ui*/ g.refresh(); await wait(300); document.getElementById('btn-notes').click(); await wait(500); "
C11_SHOTS = [
    ('inscription', 15, {}, STAND + "const m = Rules.marksIn(S, 'overworld').find((m) => m.kind === 'picture' && m.lines[0].t.join() === 'person,fear,fire'); if (!m) return false; " + DAY + " const ry = ((m.k * 37) % 60) / 100 - 0.3; go(m, Math.cos(ry) * 3.6, Math.sin(ry) * 3.6, ry, -0.2); await wait(1200);"),
    ('notebook', 15, {}, STAND + 'read(18); ' + OPEN),
    ('sign', 15, {}, STAND + 'read(18); ' + OPEN + "const q = [...document.querySelectorAll('#modal button')].filter((b) => b.querySelector('svg')); if (q[4]) q[4].click(); await wait(400); "),
    ('supper', 2, {}, SUPPER),
    ('town-night', 222, {}, """Rules.jumpTo(S, 'town:town'); S.time = 22.2 * 60 - 360; g.refresh(); g.buildStatic(); g.refresh(); await wait(800); const w = Rules.peopleIn(S, 'town')[0]; if (!w) return false;
      S.player.x = w.w.x; S.player.y = w.w.y; g.refresh(); await wait(300); const x = g.P.x, z = g.P.z, T = Rules.mapOf(S, 'town').terrain; let c = null;
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; let free = 0; for (let d = 1; d < 9; d++) { const i2 = Math.floor((x + Math.sin(a) * d + 70) / (35 / 9)), j2 = Math.floor((z + Math.cos(a) * d + 70) / (35 / 9)); if (Rules.passable(S, i2, j2)) free++; else break; } if (!c || free > c.free) c = { free, a }; }
      const d = Math.min(3.5, c.free - 0.5); g.P.x = x + Math.sin(c.a) * d; g.P.z = z + Math.cos(c.a) * d; g.P.yaw = c.a; g.P.pitch = 0.04; await wait(500); """),
    ('over-the-door', 22, {}, STAND + LINTEL + FACE + 'face(x0, z0, 1.7, a, 0.12); await wait(1500); '),
]
if SET == 'c11': SHOTS = C11_SHOTS
# commission 12 (python3 tools/look.py c12 medium): meetings, with their panel and buttons. find: which creature (c, sp);
# then: what is done to the meeting (e) before the picture.
MEET = """/*ui*/ Rules.setGodMode(S, false); Rules.travelTo(S, 'overworld', 18, 18); g.refresh(); let c = null, where = null;
  for (const id in S.areas) { const m = id === S.area ? S : S.areas[id].map; if (!m) continue; for (const q of m.creatures.concat(S.areas[id].game || [])) { const sp = Rules.spOf(S, q); if (((c, sp) => %s)(q, sp)) { c = q; where = id; break; } } if (c) break; }
  if (!c) return false; if (S.areas[where].kind === 'region') Rules.travelTo(S, where, c.x, c.y); else { Rules.jumpTo(S, 'region:overworld'); }
  %s S.player.x = c.x; S.player.y = c.y; S.player.hp = S.player.hpMax; Rules.startMeeting(S, c, true); const e = S.combat; if (!e || !e.enc) return false; %s
  g.refresh(); g.buildStatic(); g.refresh(); await wait(1600); """
C12_SHOTS = [
    ('pack-parts', 5, {}, MEET % ("sp.form === 'hound' && Rules.livesWild(S, c) && c.n === 3", DAY, "e.m = 'hunting'; e.gap = 3; e.act = 'part';")),
    ('pack-behind', 5, {}, MEET % ("sp.form === 'hound' && Rules.livesWild(S, c) && c.n === 3", DAY, "e.m = 'hunting'; e.gap = 2; e.behind = 1; e.act = 'lure';")),
    ('great-beast', 5, {}, MEET % ("Rules.sortOf(S, c) === 'great' && sp.form !== 'serpent' && S.areas[id].kind === 'region'", DAY, "S.wild.know[Rules.spOf(S, c).name].want = 1; e.m = 'warning'; e.gap = 3; e.act = 'drum';")),
    ('leader', 10, {}, MEET % ("Rules.sortOf(S, c) === 'leader'", DAY, "const k = S.wild.know[Rules.spOf(S, c).name]; k.want = k.flaw = 1; e.m = 'warning'; e.gap = 2; e.act = 'level';")),
    ('brigand-kneels', 10, {}, MEET % ("Rules.sortOf(S, c) === 'post'", DAY, "e.m = 'beaten'; e.gap = 1; e.act = 'kneel'; c.hp = 2;")),
    ('below', 5, {}, """/*ui*/ const pl = Rules.places(S).find((p) => /^(deep|vault)/.test(p.id)); Rules.jumpTo(S, pl.id); Rules.setGodMode(S, false); const c = S.creatures.find((q) => Rules.sortOf(S, q)); if (!c) return false;
      S.player.x = c.x; S.player.y = c.y; S.player.fuel = 5; g.refresh(); g.buildStatic(); g.refresh(); await wait(600); Rules.startMeeting(S, c, true); const e = S.combat; e.m = 'hunting'; e.gap = 2; g.refresh(); await wait(1600); """),
]
if SET == 'c12': SHOTS = C12_SHOTS
# commission 13 (python3 tools/look.py c13 medium): a home at three ages, its light, the way it is left and inherited.
# HOME %% (region, parts, more javascript): makes one on open level ground; stand(x, z, tx, tz): a place to look from, as from the house
HOME = """const want = %r; if (want) { const p = Rules.places(S).find((p) => p.group === 'Regions' && p.label.includes(want)); if (!p) return false; Rules.jumpTo(S, p.id); }
  else Rules.travelTo(S, 'overworld', 18, 18);
  S.creatures.length = 0; let at = null;
  for (let q = 0; q < 1296 && !at; q++) { const x = (q * 7) %% 36, y = Math.floor(((q * 7) %% 1296) / 36); if (x < 6 || y < 6 || x > 29 || y > 29) continue; let ok = S.terrain[y * 36 + x] === 0; S.player.x = x; S.player.y = y;
    for (let i = -2; i < 3 && ok; i++) for (let j = -2; j < 3; j++) { const k = (y + j) * 36 + x + i; if (S.sites[k] || S.road[k] || S.terrain[k] === 4 || S.terrain[k] === 2) ok = false; } if (ok && Rules.canSettle(S)) at = [x, y]; }
  if (!at) return false; S.player.x = at[0]; S.player.y = at[1];
  const rich = () => { const p = S.player; p.fuel = 30; p.mats = { hide: 9, salvage: 9, herbs: 9, bone: 9 }; p.goods = { timber: 9, cloth: 1, tools: 9, salt: 9 }; p.water = 5; p.warmth = 90; p.stamina = 90; S.combat = S.moment = null; S.weather.storm = false; S.weather.changeAt = 1e9; };
  for (const id of %r) { rich(); S.player.items.push({ id: 9e5, base: 'th_statuette', known: true, thing: { k: 'statuette', old: 1, g: 2 }, got: [S.area, 1] }); Rules.homeUse(S, 'build', id); S.player.items = S.player.items.filter((i) => i.id !== 9e5); }
  const h = S.homes[0], cx = (at[0] + 0.5) * 28 - 504, cz = (at[1] + 0.5) * 28 - 504, hx = cx - 4, hz = cz - 5, ry = Math.atan2(10, 12);
  const spot = (x, z) => [hx + x * Math.cos(ry) + z * Math.sin(ry), hz - x * Math.sin(ry) + z * Math.cos(ry)];
  const stand = (x, z, tx, tz, pitch) => { const a = spot(x, z), b = spot(tx, tz); S.player.x = Math.floor((a[0] + 504) / 28); S.player.y = Math.floor((a[1] + 504) / 28); g.refresh(); g.P.x = a[0]; g.P.z = a[1]; g.P.y = g.V.terrain.height(a[0], a[1]) + 1.75; g.P.yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); g.P.pitch = pitch || 0; };
  const shelf = (l) => l.forEach((k, i) => h.shelf.push({ item: { id: 8e5 + i, base: 'th_' + k, known: true, thing: { k, g: 2 } }, day: 2 + i, from: S.area }));
  %s"""
SMALL, GROWN = ['hearth', 'roof', 'bed'], ['hearth', 'roof', 'bed', 'store', 'well', 'garden', 'bench', 'tower', 'shrine']
DRAWN = "g.buildStatic(); g.refresh(); "
# goods(...bases): in the pack; live(n): so many people of the town at the vault gate live here
BEAST = """const goods = (...l) => (g.following.hold = null, l).forEach((b, i) => { S.player.items.push({ id: 7e5 + i, base: b, known: true }); if (b === 'mule') S.mule = { it: 7e5 + i, name: 'Bramble', drank: 1440, said: {} }; }), live = (n) => { h.folk = Rules.peopleOf(S, 'town').filter((q) => q.age === 'grown' && !q.keeper && q.job).slice(0, n).map((q, i) => ({ town: 'town', id: q.id, name: q.name, role: q.role, seed: q.seed, climate: 'temperate', call: ['beasts', 'water'][i % 2], day: 1 })); }; """
C13_SHOTS = [
    ('age-1-first-fire', 11, {}, HOME % ('', ['hearth'], "S.time = 1440 + 19 * 60 - 360; " + DRAWN + "stand(4, 11, 0, 0, -0.08);")),
    ('age-2-a-house', 11, {}, HOME % ('', SMALL, "S.time = 1440 + 15 * 60 - 360; h.parts.roof = { t: 0, mat: { walls: 'wood', cover: 'wood' } }; " + DRAWN + "stand(4, 17, 0, 0, 0.02);")),
    ('age-3-grown', 11, {}, HOME % ('', GROWN, "h.trips = 4; shelf(['skull', 'cup', 'shell', 'doll']); S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(1, 19, -0.6, 0, 0.06);")),
    ('grown-left', 11, {}, HOME % ('', GROWN, "h.trips = 4; S.time = 1440 + 11 * 60 - 360; " + DRAWN + "stand(-19, 10, -4, -2, 0.05);")),
    ('grown-right', 11, {}, HOME % ('', GROWN, "h.trips = 4; h.graves = [{ name: 'Aelin', day: 9, how: 'thirst' }, { name: '', day: 0, how: '' }]; S.time = 1440 + 13 * 60 - 360; " + DRAWN + "stand(7.2, 13.5, 5.6, 0, -0.06);")),
    ('shrine', 11, {}, HOME % ('', GROWN, "S.time = 1440 + 13 * 60 - 360; " + DRAWN + "stand(8.2, 8, 8.6, 0, -0.08);")),
    ('tower-at-dusk', 11, {}, HOME % ('', GROWN, "S.time = 1440 + 21 * 60 - 360; " + DRAWN + "stand(30, 74, -2, 0, 0.04);")),
    ('grown-cold', 11, {}, HOME % ('Taiga', GROWN, "h.trips = 4; S.time = 1440 + 13 * 60 - 360; " + DRAWN + "stand(5, 22, 0, 0, 0.05);")),
    ('grown-hot', 11, {}, HOME % ('Salt', GROWN, "h.trips = 4; S.time = 1440 + 13 * 60 - 360; " + DRAWN + "stand(5, 22, 0, 0, 0.05);")),
    ('left-behind', 11, {}, HOME % ('', GROWN, "S.homes.unshift({ id: 'x', area: S.area, i: 40, name: 'x', site: '', high: 0, parts: { hearth: {} }, laid: {}, shelf: [], been: {}, trips: 0, owner: 1 }); S.time = 1440 + 20.5 * 60 - 360; " + DRAWN + "stand(5, 22, 0, 0, 0.05);")),
    ('mule-cart', 11, {}, HOME % ('', ['hearth'], BEAST + "goods('mule', 'cart'); S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(-6, 40, -30, 60, 0); await wait(900); const F = g.following; F.hold = { x: g.P.x, z: g.P.z }; await wait(700); const m = F.mule.g.position, q = F.ride.g.position, mx = (m.x + q.x) / 2, mz = (m.z + q.z) / 2, a = Math.atan2(m.x - q.x, m.z - q.z);  g.P.x = mx + Math.sin(a + 1.15) * 5.6; g.P.z = mz + Math.cos(a + 1.15) * 5.6; g.P.yaw = Math.atan2(-(mx - g.P.x), -(mz - g.P.z)); g.P.pitch = -0.14;")),
    ('mule-packs', 11, {}, HOME % ('', ['hearth'], BEAST + "goods('mule'); S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(-6, 40, -30, 60, 0); await wait(900); const F = g.following; F.hold = { x: g.P.x, z: g.P.z }; await wait(700); const q = F.mule.g.position; const a = Math.atan2(g.P.x - q.x, g.P.z - q.z);  const mx = q.x, mz = q.z; g.P.x = mx + Math.sin(a + 1) * 3; g.P.z = mz + Math.cos(a + 1) * 3; g.P.yaw = Math.atan2(-(mx - g.P.x), -(mz - g.P.z)); g.P.pitch = -0.2;")),
    ('sledge', 11, {}, HOME % ('Taiga', ['hearth'], BEAST + "goods('mule', 'sledge'); S.time = 1440 + 13 * 60 - 360; " + DRAWN + "stand(-6, 40, -30, 60, 0); await wait(900); const F = g.following; F.hold = { x: g.P.x, z: g.P.z }; await wait(700); const q = F.ride.g.position; const a = Math.atan2(g.P.x - q.x, g.P.z - q.z);  const mx = q.x + Math.sin(a) * 1.2, mz = q.z + Math.cos(a) * 1.5; g.P.x = mx + Math.sin(a + 0.8) * 5.5; g.P.z = mz + Math.cos(a + 0.8) * 5.5; g.P.yaw = Math.atan2(-(mx - g.P.x), -(mz - g.P.z)); g.P.pitch = -0.2;")),
    ('sailcart', 11, {}, HOME % ('Salt', ['hearth'], BEAST + "goods('sailcart'); S.time = 1440 + 13 * 60 - 360; " + DRAWN + "stand(-6, 40, -30, 60, 0); await wait(900); const F = g.following; F.hold = { x: g.P.x, z: g.P.z }; await wait(700); const q = F.ride.g.position; const a = Math.atan2(g.P.x - q.x, g.P.z - q.z);  const mx = q.x, mz = q.z; g.P.x = mx + Math.sin(a + 0.8) * 6; g.P.z = mz + Math.cos(a + 0.8) * 6; g.P.yaw = Math.atan2(-(mx - g.P.x), -(mz - g.P.z)); g.P.pitch = 0.02;")),
    ('home-folk-day', 11, {}, HOME % ('', GROWN, BEAST + "live(2); S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(1, 14, 0.5, 0, -0.04);")),
    ('home-folk-evening', 11, {}, HOME % ('', GROWN, BEAST + "live(2); S.time = 1440 + 21 * 60 - 360; " + DRAWN + "stand(0.4, 7.5, 0, 0, -0.08);")),
    ('home-stable', 11, {}, HOME % ('', GROWN, BEAST + "h.parts.stable = { t: 0 }; S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(3, 12, 12, 1.6, -0.02);")),
    ('home-stable-far', 11, {}, HOME % ('', GROWN, BEAST + "h.parts.stable = { t: 0 }; S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(4, 26, 4, 0, 0.02);")),
    ('stones-of-the-lost', 11, {}, HOME % ('', ['hearth'], BEAST + "S.lost = [{ town: 'town', id: 'x', name: 'Aelin', area: S.area, i: S.player.y * 36 + S.player.x }]; S.time = 1440 + 15 * 60 - 360; " + DRAWN + "stand(9, 3, 7, 0.3, -0.1); const x = cx + 4, z = cz - 5; g.P.x = x + 1.6; g.P.z = z + 4; g.P.yaw = Math.atan2(-(x - g.P.x), -(z - g.P.z)); g.P.pitch = -0.3;")),
    ('window-add', 11, {}, HOME % ('', SMALL, "/*ui*/ S.player.mats = { salvage: 5, hide: 2 }; S.player.goods = { timber: 2 }; S.player.fuel = 3; " + DRAWN + "stand(4, 11, 0, 0, 0); g.refresh(); await wait(300); [...document.querySelectorAll('#actions button')].find((b) => /Home/.test(b.textContent)).click(); await wait(300); [...document.querySelectorAll('#modal-body li')].find((l) => /Add to it/.test(l.textContent)).querySelector('button').click(); await wait(300);")),
    ('window-home', 11, {}, HOME % ('', GROWN, "/*ui*/ rich(); " + DRAWN + "stand(4, 11, 0, 0, 0); g.refresh(); await wait(300); [...document.querySelectorAll('#actions button')].find((b) => /Home/.test(b.textContent)).click(); await wait(300);")),
]
if SET == 'c13': SHOTS = C13_SHOTS
# commission 14: towns of any people. at(x, y): the middle of a tile of the town; look(x, z, tx, tz, pitch): stand and look
IN_TOWN = """Rules.jumpTo(S, 'town:town'); S.time = %g * 60 - 360; g.refresh(); g.buildStatic(); g.refresh();
  const ts = 35 / 9, at = (x, y) => [(x + 0.5) * ts - 70, (y + 0.5) * ts - 70], map = Rules.mapOf(S, 'town'), free = (x, z) => { const i = Math.floor((x + 70) / ts), j = Math.floor((z + 70) / ts); return i >= 0 && j >= 0 && i < 36 && j < 36 && map.terrain[j * 36 + i] !== Rules.WALL; };
  const look = (x, z, tx, tz, pitch) => { g.P.x = x; g.P.z = z; g.P.yaw = Math.atan2(-(tx - x), -(tz - z)); g.P.pitch = pitch; };
  const doorOf = (kind) => { const b = Rules.buildingsOf(S, 'town').filter((b) => b.kind === kind); return b; };
  const front = (b, back, side, pitch) => { const [dx, dz] = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[b.door.side], [ax, az] = at(b.door.x, b.door.y);
    const cx = ((b.x0 + b.x1 + 1) / 2) * ts - 70, cz = ((b.y0 + b.y1 + 1) / 2) * ts - 70; let q = back; const p = (d) => [ax + dx * d - dz * side * d, az + dz * d + dx * side * d]; while (q > 4 && ![0.3, 0.5, 0.7, 0.85, 1].every((t) => free(...p(q * t)))) q -= 1; const [x, z] = p(q); look(x, z, cx, cz, pitch); return q; };
  %s await wait(900); await wait(900);"""
HABIT = "const l = Rules.peopleIn(S, S.area).filter((e) => ['sweep', 'feast', 'groove'].includes(e.w.doing)); if (!l.length) return false; const near = (e) => l.filter((o) => Math.hypot(o.w.x - e.w.x, o.w.y - e.w.y) < 4).length, c = l.sort((a, b) => near(b) - near(a))[0].w, [x, z] = at(c.x, c.y); let k = Math.atan2(-x, -z) + 0.5; const clear = (k) => [0.3, 0.6, 0.85, 1, 1.25].every((t) => [-0.25, 0, 0.25].every((a) => free(x + Math.sin(k + a) * DIST * t, z + Math.cos(k + a) * DIST * t))); for (let i = 0; i < 16 && !clear(k); i++) k += 0.393; look(x + Math.sin(k) * DIST, z + Math.cos(k) * DIST, x, z, 0); await wait(1500);"
# a building of the town, from inside
HOUSEIN = "{ const b = Rules.buildingsOf(S, S.area).find((x) => %s); if (!b) return false; S.player.x = b.door.ox; S.player.y = b.door.oy; Rules.move(S, b.door.x - b.door.ox, b.door.y - b.door.oy); g.refresh(); g.buildStatic(); g.refresh(); " + ROOMCAM.replace('ROOM', '-1') + '}'
# in the great building: stand(floor, x, y of its plan (content/halls.js), which way: 0 toward the door, how far up)
GREATIN = """{ const E = Rules.buildingsOf(S, S.area).find((b) => b.great && ('WORK' ? b.great === 'WORK' : b.kind === 'elder')); if (!E) return false; S.player.x = E.door.ox; S.player.y = E.door.oy; g.refresh();
    Rules.move(S, E.door.x - E.door.ox, E.door.y - E.door.oy); g.refresh();
    const stand = (n, x, y, way, up) => { S.player.x = Math.floor(x + 0.5) + 6; S.player.y = Math.floor(y + 0.5) + 6; if (n) Rules.climb(S, n); g.refresh(); const T = 35 / 27;
      g.P.x = (x + 6.5 - 18) * T; g.P.z = (y + 6.5 - 18) * T; g.P.yaw = way + Math.PI; g.P.pitch = up; };
    %s; g.settle && g.settle(); }"""
FOLK_VIEWS = {
    'hall': (15, "front(doorOf('elder')[0], 34, 0.35, 0.2);"),
    'house': (14, "let best = null; for (const b of doorOf('house')) { const q = front(b, 20, 0.5, 0.16); if (!best || q > best.q) best = { q, b }; } front(best.b, 20, 0.5, 0.16);"),
    'street': (10.5, "look(at(18, 30)[0], at(18, 30)[1], 0, 0, 0.1);"),
    'plaza': (16, "look(at(15, 22)[0], at(15, 22)[1], at(21, 10)[0], at(21, 10)[1], 0.14);"),
    'both': (13, "look(at(18.3, 19.6)[0], at(18.3, 19.6)[1], at(20.1, 15.9)[0], at(20.1, 15.9)[1], 0.12);"),  # what a marriage of two peoples has made
    'night': (22.5, "look(at(18, 30)[0], at(18, 30)[1], 0, 0, 0.12);"),
    'market': (9.5, "look(at(20, 24)[0], at(20, 24)[1], at(14, 13)[0], at(14, 13)[1], 0.22);"),
    # what each people does together, at its hour
    'sweep': (7.2, HABIT.replace('DIST', '5')),
    'feast': (12.6, "for (let d = 0; d < 40 && !Rules.peopleIn(S, S.area).some((e) => e.w.doing === 'feast'); d++) S.time += 1440; g.refresh(); g.buildStatic(); g.refresh();" + HABIT.replace('DIST', '8')),
    'groove': (20.3, HABIT.replace('DIST', '9')),
    # what the land has done to the ground between the houses, and the side of a street
    'side': (11, "look(at(17, 33)[0], at(17, 33)[1], at(20.5, 27)[0], at(20.5, 27)[1], 0.0);"),
    'yard': (11, "look(at(19.5, 29)[0], at(19.5, 29)[1], at(26, 27)[0], at(26, 27)[1], 0.05);"),
    'skate': (11, "await wait(500); let q = null; g.scene.traverse((o) => { if (o.userData.skate === 1) q = o; }); if (q) { const now = performance.now(); performance.now = () => now; await wait(900); const w = q.getWorldPosition(new THREE.Vector3()); g.P.x = w.x - 2.4; g.P.z = w.z + 2.6; g.P.yaw = Math.atan2(-(w.x - g.P.x), -(w.z - g.P.z)); g.P.pitch = -0.12; await wait(600); }"),
    # inside: a house, the hall of the elder, the inn
    'room': (11, HOUSEIN % "x.kind === 'house' && Rules.houseLayout(S, S.area, x).grade > 0"),
    'elder': (11, HOUSEIN % "x.kind === 'elder'"),
    'inn': (11, HOUSEIN % "x.kind === 'inn'"),
    # the great building of commission 17: across the square, from the door, up to the vault, from the gallery, on the roof, the town from the roof
    'great': (15, "front(doorOf('elder')[0], 40, 0.45, 0.32);"),
    'side17': (17, "front(doorOf('elder')[0], 34, 0.95, 0.3);"),
    'nave': (15.5, GREATIN % "stand(0, 7, 19.6, Math.PI, 0.16)"),
    'dusk17': (18.4, GREATIN % "stand(0, 7, 15.4, Math.PI * 0.94, 0.12)"),
    'dark17': (21.5, GREATIN % "stand(0, 7, 17.4, Math.PI, 0.14)"),
    'chapel': (11, GREATIN % "stand(0, 9.3, 14.6, 0.75, 0.0)"),
    'back17': (17, GREATIN % "stand(0, 7, 5.5, 0, 0.3)"),
    'door17': (14, "front(doorOf('elder')[0], 9, 0.05, 0.1);"),
    'vault': (10, GREATIN % "stand(0, 7, 13, Math.PI, 0.85)"),
    'aisle': (9, GREATIN % "stand(0, 12.4, 14.6, Math.PI * 0.86, 0.12)"),
    'stair17': (13, GREATIN % "stand(0, 6.4, 13.2, -0.75, 0.2)"),
    'steps17': (13, GREATIN % "stand(0, 3, 17.2, -0.5, 0.3)"),
    'gallery17': (16, GREATIN % "stand(1, 3.2, 15.2, Math.PI * 0.86, -0.12)"),
    'loft17': (11, GREATIN % "stand(1, 7, 16.3, Math.PI, -0.35)"),
    'roof17': (18.6, GREATIN % "stand(3, 5.2, 17.2, Math.PI * 1.1, 0.12)"),
    'over17': (16, GREATIN % "stand(3, 7, 19.4, 0, -0.16)"),
    'overnorth': (16, GREATIN % "stand(3, 3, 1.3, Math.PI, -0.12)"),
    # someone at their fire in the wilds
    'road': (11, """{ let at = null; for (const p of Rules.places(S).filter((p) => p.group === 'Regions')) { Rules.jumpTo(S, p.id); const m = Rules.mapOf(S, S.area); const k = Object.keys(m.sites).find((k) => m.sites[k].kind === 'wayfarer'); if (k) { at = [k % 36, Math.floor(k / 36)]; break; } }
      if (!at) return false; S.player.x = at[0]; S.player.y = at[1]; g.refresh(); g.buildStatic(); g.refresh(); await wait(800); """ + PERSON % (1.5, 1.5, -0.03) + "}"),
    'well': (11, "look(at(19.4, 20.1)[0], at(19.4, 20.1)[1], at(18, 18)[0], at(18, 18)[1], 0.0);"),
    'case': (11, "look(at(15.55, 21.1)[0], at(15.55, 21.1)[1], at(15, 22)[0], at(15, 22)[1], 0.02);"),  # what an impossible town keeps under glass, one of them or ten
    'bell': (11, "const q = 7.2 * 0.86, a = Math.PI * 0.7, p = (k) => at(18 + Math.sin(a) * q * k, 18 + Math.cos(a) * q * k); look(p(0.75)[0], p(0.75)[1], p(1)[0], p(1)[1], -0.14);"),
    'gate': (16, "look(at(20, 45)[0], at(20, 45)[1], at(17, 34)[0], at(17, 34)[1], 0.14);"),
    'bank': (11, "look(at(25, 42)[0], at(25, 42)[1], at(21, 35)[0], at(21, 35)[1], 0.06);"),  # the wall from outside
    'wall': (10, "look(at(24, 27)[0], at(24, 27)[1], at(30, 36)[0], at(30, 36)[1], 0.14);"),
    'person': (11, "await wait(600); " + PERSON % (2.6, 2.6, -0.06)),
    'close': (11, "await wait(600); " + PERSON % (1.0, 1.0, 0.0)),
    # from the road, as far off as the town is wide twice over: outside, over the land
    'far': (16, "const d = Rules.townDoor(S); Rules.travelTo(S, Rules.townArea(S), d.x, d.y); g.refresh(); g.buildStatic(); g.refresh(); const a = g.V.townAt; if (!a) return false; let b = null; for (const R of [190, 160, 220, 130]) for (let i = 0; i < 48; i++) { const w = (i / 48) * 6.283, x = a.x + Math.sin(w) * R, z = a.z + Math.cos(w) * R, h = g.V.terrain.height(x, z) + 1.7; if (Math.abs(x) > 480 || Math.abs(z) > 480) continue; let hid = 0; for (let t = 0.03; t < 0.62; t += 0.03) hid = Math.max(hid, g.V.terrain.height(x + (a.x - x) * t, z + (a.z - z) * t) - h - (a.y + 1 - h) * t); const v = Math.min(h - a.y, 14) * 0.4 - hid * 60 - Math.abs(R - 190) * 0.05; if (!b || v > b.v) b = { v, x, z }; } if (!b) return false; g.P.x = b.x; g.P.z = b.z; S.player.x = Math.floor((b.x + 504) / 28); S.player.y = Math.floor((b.z + 504) / 28); g.refresh(); g.P.x = b.x; g.P.z = b.z; g.P.y = g.V.terrain.height(b.x, b.z) + 1.7; g.P.yaw = Math.atan2(-(a.x - b.x), -(a.z - b.z)); g.P.pitch = 0.05;"),
}
async def folk():
    import io, base64
    from PIL import ImageDraw
    who, lands, pals, views = [x.split(',') for x in SET.split(':')[1:5]]
    cw, ch = map(int, os.environ.get('CELL', '360x480').split('x')); seed = int(os.environ.get('SEED', 11))
    rows = [(a, l, p) for a in who for l in lands for p in pals]
    out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'build', 'folk.jpg'); os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    sheet = Image.new('RGB', (cw * len(views), ch * len(rows))); errs = []; jobs = asyncio.Semaphore(int(os.environ.get('JOBS', os.cpu_count() or 2)))
    async with async_playwright() as p:
        async def one(i, row):
            async with jobs:
                b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
                pg = await b.new_page(viewport={'width': cw, 'height': ch}); pg.on('pageerror', lambda e: errs.append(str(e)))
                pg.on('console', lambda m: errs.append(m.text[:1500]) if m.type == 'error' and 'ERR_' not in m.text else None)
                await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
                await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(600)
                await pg.evaluate("(q) => { const g = window.__g; g.autoQuality(false); g.setQuality(q); }", QUAL)
                for j, v in enumerate(views):
                    # (@floor;x;y;way;up;hour: anywhere in the great building, way in half turns: 0 toward the door, 1 away from it)
                    # (windmill@floor;...: the same in one of the other kinds of building, content/works; windmill!hour: that building from the street)
                    work = v.split('@')[0].split('!')[0] if '@' in v or '!' in v else ''
                    if '@' in v: q = [float(a) for a in v.split('@')[1].split(';')]; hour, js = q[5], GREATIN.replace('WORK', work) % ('stand(%d, %g, %g, Math.PI * %g, %g)' % tuple(q[:5]))
                    elif '!' in v: hour, js = float(v.split('!')[1] or 11), "front(Rules.buildingsOf(S, 'town').find((b) => b.great === '%s'), 19, 0.45, 0.16);" % work
                    else: hour, js = FOLK_VIEWS[v]
                    ok = await pg.evaluate("""async ([seed, set, js]) => { const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
                      g.newWorld(seed, set); document.querySelectorAll('#modal-close').forEach((b) => b.click()); const S = g.S; Rules.setTheme(S, FELINE ? 'feline' : null); g.refresh(); for (const c of document.querySelectorAll('#catsplash')) c.remove();
                      S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true); S.creatures.forEach((c) => (c.cool = 999));
                      const r = await (new Function('g', 'S', 'wait', 'return (async () => {' + js + '})()'))(g, S, wait); document.getElementById('modal').hidden = true;
                      for (const e of document.body.children) if (!e.querySelector('canvas') && e.tagName !== 'CANVAS') e.style.cssText = 'visibility:hidden;opacity:0'; return r !== false; }""".replace('FELINE', 'true' if os.environ.get('FELINE') else 'false'),
                      [seed, dict({'folk': row[0].split('=')[0], 'how': (row[0] + '=').split('=')[1], 'land': row[1].strip('!'), 'palette': row[2], 'work': work}, **dict({'odd': 1} if '!' in row[1] else {}, **({'cond': os.environ['COND']} if os.environ.get('COND') else {}))), IN_TOWN % (hour, js)])
                    if not ok: print('  skipped', row, v); continue
                    im = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB')
                    if os.environ.get('LABELS', '1') == '1' and not j: ImageDraw.Draw(im).text((6, 5), ' '.join(row), fill=(255, 255, 255), stroke_width=1, stroke_fill=(0, 0, 0))
                    sheet.paste(im, (j * cw, i * ch))
                await b.close()
        await asyncio.gather(*(one(i, r) for i, r in enumerate(rows)))
    sheet.save(out, quality=88); print('%d rows, %s: %s' % (len(rows), 'x'.join(map(str, sheet.size)), out))
    for e in list(dict.fromkeys(errs))[:4]: print('page error:', e)
async def main():
    if SET.startswith('folk:'): return await folk()
    os.makedirs(OUT, exist_ok=True)
    only = [a for a in sys.argv[3:]]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], **({'executable_path': os.environ['CHROME']} if os.environ.get('CHROME') else {}))
        pg = await b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=2 if SET in ('c11', 'c12', 'c13') else 1)
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        # an older version (PAGE=...), up to v0.25, wants three.min.js (r128), lying beside it
        old = os.path.join(os.path.dirname(os.environ.get('PAGE', '')), 'three.min.js')
        if os.path.exists(old): await pg.route('**/three.min.js', lambda r: r.fulfill(path=old))
        await pg.goto('file://' + os.environ.get('PAGE', os.path.join(ROOT, 'dist/index.html'))); await pg.wait_for_timeout(1500)
        await pg.evaluate("(q) => { const g = window.__g; g.setQuality(q); if (g.autoQuality) g.autoQuality(false); }", QUAL)
        total = 0
        for (name, seed, setting, js) in SHOTS:
            if only and name not in only: continue
            ok = await pg.evaluate("""async ([seed, set, js, feline]) => {
              const g = window.__g, wait = (ms) => new Promise((r) => setTimeout(r, ms));
              g.newWorld(seed, set); document.querySelectorAll('#modal-close').forEach((b) => b.click());
              const S = g.S;
              // a world that rolled Super Feline Mode by itself (seed 7) is photographed plain, without the splash
              if (!feline) { Rules.setTheme(S, null); g.refresh(); for (const c of document.querySelectorAll('#catsplash')) c.remove(); }
              S.weather.storm = false; S.weather.changeAt = 1e9; Rules.setGodMode(S, true);
              if (feline) { Rules.setTheme(S, 'feline'); g.refresh(); await wait(300); const c = document.getElementById('catsplash'); if (c) c.remove(); }
              S.creatures.forEach((c) => (c.cool = 999));
              const r = await (new Function('g', 'S', 'wait', 'return (async () => {' + js + '})()'))(g, S, wait);
              const ui = js.includes('/*ui*/');
              if (!ui) document.getElementById('modal').hidden = true;
              // the picture only: hide the panels and buttons
              for (const e of document.body.children) e.style.visibility = e.style.opacity = '';
              if (!ui) for (const e of document.body.children) if (!e.querySelector('canvas') && e.tagName !== 'CANVAS') { e.style.visibility = 'hidden'; e.style.opacity = 0; }
              return r !== false;
            }""", [seed, setting, js, SET == 'feline'])
            if not ok: print('  skipped', name); continue
            await pg.wait_for_timeout(1200)
            path = os.path.join(OUT, name + '.jpg')
            await pg.screenshot(path=path, type='jpeg', quality=90)
            # small enough for the repository: 288 x 512, quality 45 (a few hundred KB for the whole set)
            im = Image.open(path); im.load()
            if SET in ('c11', 'c12', 'c13'): im.save(path, quality=60, optimize=True)  # with writing in them, so kept at full size
            else: im.resize((288, 512), Image.LANCZOS).save(path, quality=45, optimize=True)
            total += os.path.getsize(path)
            lk = await pg.evaluate("() => window.__g.look ? window.__g.look() : null")
            print('  %-14s %3d KB  %s' % (name, os.path.getsize(path) // 1024, lk and ', '.join(lk['names']) + ' ' + lk['zenith'] + ' ' + lk['horizon'] or ''))
        print('%d KB in all, in %s' % (total // 1024, os.path.relpath(OUT, ROOT)))
        if errs: print('page errors:', errs[:3]); sys.exit(1)
        await b.close()
if __name__ == '__main__': asyncio.run(main())
