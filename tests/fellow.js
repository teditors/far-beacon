// What a bot does that likes company (C13): MATE=1 node tests/playtest.js 150 takes whoever will come; MATE=song,mend only
// those callings. MULE=1 buys a mule where there is a stable, when it can spare the coin. It looks round a town once a visit,
// for half an hour, sees to whoever is hurt, and asks a friend to live at its home if it has one (SETTLE=1).
const { Rules: R } = require('./lib');
const WHO = process.env.MATE,
  MULE = !!process.env.MULE;
const wants = (q) => q && (WHO === '1' || WHO.split(',').includes(q));
const callFor = (p) =>
  p.age === 'grown' && !p.keeper && p.job && (R.C.company.callings.find((q) => q.jobs.includes(p.job.id)) || {}).id;
const use = (s, id) => R.companyInfo(s) && R.companyInfo(s).options.some((o) => o.id === id) && R.companyUse(s, id);
function fellow(s, stats) {
  if (!(WHO || MULE) || s.over || s.combat || s.moment) return false;
  const p = s.player,
    c = R.mateOf(s);
  if (c && c.hurt && stats.woundAt !== c.hurt.t) (stats.woundAt = c.hurt.t), (stats.hurt = (stats.hurt || 0) + 1);
  if (c && c.hurt && !c.hurt.bound && R.inOverworld(s) && use(s, 'bind')) return (stats.bound = (stats.bound || 0) + 1);
  if (c && R.homeHere(s) && R.inOverworld(s)) {
    const n = R.folkOf(R.homeHere(s)).length;
    if (use(s, 'settle') && R.folkOf(R.homeHere(s)).length > n) return (stats.housed = (stats.housed || 0) + 1);
  }
  if (R.areaRec(s).kind !== 'town') return false;
  const visit = s.area + ':' + R.clock(s).day;
  if (stats.asked === visit) return false;
  stats.asked = visit;
  if (MULE && !p.items.some((i) => i.base === 'mule')) {
    const k = Object.keys(s.sites || {}).find((i) => s.sites[i].kind === 'stable'),
      was = [p.x, p.y];
    if (k !== undefined) {
      [p.x, p.y] = [k % 36, Math.floor(k / 36)];
      const o = ((R.serviceInfo(s) || {}).options || []).find((q) => q.id === 'mule');
      if (o && p.coin >= o.price + 12 && R.useService(s, 'mule')) stats.mule = 1;
      [p.x, p.y] = was;
    }
  }
  if (!WHO || c) return false;
  const was = [p.x, p.y];
  for (const q of R.peopleOf(s, s.area)) {
    if (!wants(callFor(q))) continue;
    const v = R.nowAt(s, q);
    if (v.area !== s.area) continue;
    [p.x, p.y] = [v.x, v.y];
    if (!R.meet(s, q.id)) continue;
    const o = () => (R.talkInfo(s) || { options: [] }).options.find((k) => k.id === 'company');
    if (!o()) continue;
    R.talkUse(s, 'company', 'ask');
    if (o() && (o().price || 0) + 6 <= p.coin) R.talkUse(s, 'company', 'go');
    if (R.mateOf(s)) {
      stats.mates = (stats.mates || []).concat(callFor(q));
      break;
    }
  }
  [p.x, p.y] = was;
  s.time += 30;
  return false;
}
function tell(res) {
  if (!WHO && !MULE) return;
  const by = {};
  for (const r of res)
    for (const k of new Set([...(r.mates || ['alone']), ...(r.mule ? ['mule'] : [])])) {
      by[k] = by[k] || [0, 0];
      by[k][0]++;
      if (r.won) by[k][1]++;
    }
  const n = (k) => res.reduce((a, r) => a + (r[k] || 0), 0);
  console.log('company (worlds, wins)', JSON.stringify(by), ' set out', n('mateCount'), ' hurt', n('hurt'), ' bound', n('bound'), ' housed', n('housed'), ' dead', n('dead')); // prettier-ignore
}
module.exports = { fellow, tell };
