/* God mode: a testing tool, switched on from the Tinker panel. The traveller is unseen by creatures, never thirsts,
   freezes, tires or bleeds, walks through anything, flies, breathes water and opens any door. A list of places (and a
   tap on the world map) jumps straight to any of them. A world that has ever used god mode is marked (s.cheated), so a
   god-mode win is never mistaken for a real one.
   State: s.godMode (on now), s.cheated (ever on). Places: PLACES in hooks.js, filled by every piece that adds a kind
   of place, each { id, group, label, go(s) }. */
import { W, H, FLOOR, idx, say } from './core.js';
import {
  HOME,
  allTowns,
  TOWN_R,
  TOWN_SPAN,
  enterRealm,
  inOverworld,
  inTown,
  leaveArea,
  switchRegion,
  toOverworld,
  townArea,
  townBlockAt,
  townDoor,
  townId,
} from './areas.js';
import { PLACES, NOTES } from './hooks.js';
import { SOURCES } from './stats.js';
import { SYSTEMS } from './systems.js';
import { C, byId } from './core.js';
import { enterTown } from './quest.js';
import { standsAt } from './stands.js';
import { outOfWalls } from './houses.js';

const GOD_MODS = [
  { stat: 'quiet', op: 'add', value: 1 },
  { stat: 'nightSight', op: 'add', value: 1 },
  { stat: 'trapSafe', op: 'add', value: 1 },
  { stat: 'foulSafe', op: 'add', value: 1 },
  { stat: 'fly', op: 'add', value: 1 },
  { stat: 'breathe', op: 'add', value: 1 },
];
SOURCES.push({
  id: 'godmode',
  fn(s, out) {
    if (s.godMode) for (const m of GOD_MODS) out.push(m);
  },
});
// Runs last of all the systems: whatever time took, it is given back.
SYSTEMS.push({
  id: 'godmode',
  fn(s) {
    if (!s.godMode || !s.player) return;
    const p = s.player;
    if (p.water < 1) p.water = 1;
    p.warmth = 100;
    p.stamina = 100;
    if (p.hp !== undefined && p.hpMax) p.hp = p.hpMax;
    if (p.manaMax) p.mana = p.manaMax;
    s.cause = null;
  },
});
function setGodMode(s, on) {
  s.godMode = !!on;
  if (on) s.cheated = true;
  if (s.combat && on) s.combat = null; // unseen, the fight simply ends
  if (on) s.moment = null;
  else if (s.player) outOfWalls(s);
  say(
    s,
    on ? 'God mode: nothing can see you, hurt you or stop you.' : 'God mode is off. You are mortal again.',
    on ? 'good' : '',
  );
  return true;
}
// A free tile near the middle of a map (or near (x, y)), for landing somewhere sensible.
function freeNear(m, x, y) {
  for (let r = 0; r < W; r++)
    for (let dy = -r; dy <= r; dy++)
      for (let dx = -r; dx <= r; dx++) {
        const xx = x + dx,
          yy = y + dy;
        if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1) continue;
        const t = m.terrain[idx(xx, yy)];
        if (t !== 2 && t < 6 && !m.sites[idx(xx, yy)]) return { x: xx, y: yy };
      }
  return { x: x, y: y };
}
// Go to an outdoor region of the world the traveller is in (from anywhere), landing near (x, y) or its middle.
function jumpRegion(s, cx, cy, x, y, realm) {
  while (!inOverworld(s)) if (!leaveArea(s)) break;
  if ((s.realm || null) !== (realm || null)) enterRealm(s, realm || null, cx, cy, { x: 18, y: 18 });
  else switchRegion(s, cx, cy, { x: s.player.x, y: s.player.y });
  const p = freeNear(s, x === undefined ? 18 : x, y === undefined ? 18 : y);
  s.player.x = p.x;
  s.player.y = p.y;
  s.combat = null;
  s.moment = null;
  return true;
}
// The places the list offers: every region and town, and whatever the other pieces add.
function places(s) {
  const out = [],
    w = s.realm ? s.realms.home.world : s.world; // the home world's regions, wherever you are
  for (let cy = 0; cy < w.rows; cy++)
    for (let cx = 0; cx < w.cols; cx++) {
      const id = cx === w.home.cx && cy === w.home.cy ? HOME : 'r' + cx + '_' + cy,
        b = byId(C.biomes, w.sketch[cy * w.cols + cx].biome);
      out.push({
        id: 'region:' + id,
        group: 'Regions',
        label: (id === HOME ? 'Home: ' : '') + (b ? b.name : id) + ' (' + cx + ', ' + cy + ')',
        go: (s) => jumpRegion(s, cx, cy),
      });
    }
  for (const t of allTowns(s)) {
    const id = townId(t);
    out.push({
      id: 'town:' + id,
      group: 'Towns',
      label: t.name,
      go: (s) => {
        const rec = s.areas[townArea(s, t)];
        if (!rec) return false;
        const d = townDoor(s, t);
        jumpRegion(s, rec.cx, rec.cy, d.x, d.y, t.realm);
        s.player.x = d.x;
        s.player.y = d.y;
        return enterTown(s, t.x, t.y + 2) || true;
      },
    });
  }
  for (const f of PLACES) f(s, out);
  return out;
}
function jumpTo(s, id) {
  if (!s.godMode || s.over) return false;
  const p = places(s).find((q) => q.id === id);
  if (!p) return false;
  const ok = p.go(s);
  if (ok !== false) say(s, 'You are in ' + p.label + '.', 'good');
  return ok !== false;
}
// A tap on the world map: tile (gx, gy) counted from the home region's corner, wrapping round the world.
function jumpMap(s, gx, gy) {
  if (!s.godMode || s.over) return false;
  const w = s.world,
    h = w.home,
    tx = ((Math.floor(gx) % (w.cols * W)) + w.cols * W) % (w.cols * W),
    ty = ((Math.floor(gy) % (w.rows * H)) + w.rows * H) % (w.rows * H),
    cx = (h.cx + Math.floor(tx / W)) % w.cols,
    cy = (h.cy + Math.floor(ty / H)) % w.rows;
  jumpRegion(s, cx, cy, tx % W, ty % H, s.realm); // the map shows the world you are in
  // on a town: into it, and to the street nearest to where you pointed
  const t = townBlockAt(s, tx % W, ty % H);
  if (t) intoTown(s, t, (((gx % W) + W) % W) - (t.x - TOWN_R), (((gy % H) + H) % H) - (t.y - TOWN_R));
  return true;
}
function intoTown(s, t, bx, by) {
  const d = townDoor(s, t);
  s.player.x = d.x;
  s.player.y = d.y;
  if (!enterTown(s, t.x, t.y + TOWN_R) || !inTown(s)) return;
  const x0 = Math.floor(bx * TOWN_SPAN),
    y0 = Math.floor(by * TOWN_SPAN);
  for (let r = 0; r < W; r++)
    for (let y = y0 - r; y <= y0 + r; y++)
      for (let x = x0 - r; x <= x0 + r; x++) {
        if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) !== r || x < 0 || y < 0 || x >= W || y >= H) continue;
        if (s.terrain[idx(x, y)] === FLOOR && !standsAt(s, x, y)) return void ((s.player.x = x), (s.player.y = y));
      }
}
NOTES.push((s) =>
  s.cheated
    ? [{ label: 'God mode', text: 'This world has been walked in god mode' + (s.godMode ? ', and it is on now.' : '.') }]
    : [],
);

// Out of anywhere and back to the well at home: offered only after something has gone wrong (or in god mode), so a
// fault in the game never strands a traveller. It costs nothing; it is not a way to travel.
function rescue(s) {
  if (!s.player) return false;
  s.combat = null;
  s.moment = null;
  delete s.player.aloft;
  toOverworld(s);
  s.player.x = s.start.x;
  s.player.y = s.start.y;
  say(s, 'You find yourself back at the well where you set out, with no clear memory of how.', '');
  return true;
}
export { rescue, setGodMode, jumpTo, jumpMap, places, jumpRegion, freeNear };
