// 5-9's rooms under every cast bot (DIRECT-59): one JSON line a run (misses and seconds by room), then a COUNTS line.
//   npx tsx tools/engine/d59bar.ts 1-12 [bots|all] [rooms by id|-] [normal|easy]
import '../../src/game/headlessDom.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { withFixtureConfig, type RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { ROOMS_TOY } from '../../src/game/direct/roomsHarness.ts';
import { build59 } from '../../src/game/direct/level59.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { W5Play } from '../../src/game/w5Play.ts';
const { CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');
// (the bots judge a timed piece as a person does, a little early or late: ENG-BOTS2's eye, which is off on a toy's id by itself)
(await import('../inspect/timingEye.ts')).EYE.on = 'all';
const [a, b] = (process.argv[2] ?? '1-12').split('-').map(Number);
const bots = !process.argv[3] || process.argv[3] === 'all' ? Object.keys(CAST_BOTS) : process.argv[3].split(',');
const only = !process.argv[4] || process.argv[4] === '-' ? undefined : process.argv[4].split(',');
const settings = (bot: string) => (Object.keys(CAST_BOTS[bot]) as Setting[]).filter((q) => !process.argv[5] || q === process.argv[5]);
// (the whole level is the real 5-9; a few of its rooms are laid on the rooms toy's id)
const id = only ? ROOMS_TOY : '5-9';
if (only) DIRECT_LEVELS[id] = { id, layouts: [{ normal: build59('normal', only).layout, easy: build59('easy', only).layout }] };
/** the level's own way (level59.ts `way`), a point every 24 px, as towerRoute.ts samples a tower's: the tracer cannot follow a way a chair or a flower makes */
const routeOf = (s: Setting) => {
  const c = build59(s, only).way;
  return [...c.slice(1).flatMap((b, i) => {
    const a = c[i], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24));
    return Array.from({ length: n }, (_, j) => ({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n, ...(b.rope ? { rope: true as const } : {}) }));
  }), { x: c[c.length - 1].x, y: c[c.length - 1].y }];
};
// (he starts and ends ON a floor of the level, on both settings: 12-22, Easy's start was 100 px under the ground, and no maker's check says so)
for (const s of ['normal', 'easy'] as const) {
  const L = build59(s, only).layout, on = (q: { x: number; floor: number }) => L.beats.some((b) => (b.floors ?? []).some((f) => q.x >= f.x0 && q.x <= f.x1 && Math.abs(f.y - q.floor) < 1));
  for (const [what, q] of [['start', L.spawn], ['shrine', L.exit]] as const) if (!on(q)) throw new Error(`${s}: his ${what} (${q.x}, ${q.floor}) stands on no floor`);
}
// (nor does his way go through the ground of a floor over it: 12-22, a longer turn was laid inside the bed of the landing above, and every bot stood at its wall)
for (const s of ['normal', 'easy'] as const) {
  const F = build59(s, only).layout.beats.flatMap((b) => (b.floors ?? []).map((f) => ({ ...f, foot: f.thin === undefined ? Infinity : f.y + f.thin })));
  for (const q of routeOf(s)) for (const f of F) if (q.x > f.x0 + 2 && q.x < f.x1 - 2 && q.y > f.y + 60 && q.y < f.foot) throw new Error(`${s}: his way (${Math.round(q.x)}, ${Math.round(q.y)}) is inside the ground of the floor ${f.x0} to ${f.x1} at ${f.y}`);
}
// (nor past the shrine: a level that travels right stops him 35 px past it, at every height: rules.ts SHRINE_STOP; ENG-BOTS2, 12-22)
for (const s of ['normal', 'easy'] as const) {
  const b = build59(s, only), far = Math.max(...b.way.map((q) => q.x));
  if (far > b.layout.exit.x + 35) throw new Error(`${s}: his way goes to x ${Math.round(far)}, past the level's end at the shrine (${b.layout.exit.x} + 35)`);
}
let runs = 0, bad = 0;
const play = (f: () => void) => (only ? withFixtureConfig(threadFixtureLevel(id), f) : f());
play(() => {
  for (const bot of bots) for (const s of settings(bot)) for (let seed = a; seed <= (b ?? a); seed++) {
    setDifficulty(s);
    const names = build59(s, only).rooms.map((r) => r.name.split(' ')[0]);
    const secs = names.map(() => 0);
    let why: string[] = [], n = 0, tries: number[] = [], stood = 0, at = [0];
    /** a fall between the rooms: down over 100 px from where he last stood (his way only ever climbs there; the bots' own lift past a place is no fall), its x */
    const falls: number[] = [];
    // (ONE run gives every number of its line; judged as castBots.ts castRun judges it)
    const c = firstTimer(id, seed, CAST_BOTS[bot][s]!, { route: routeOf(s), cap: 420, dotSetting: true, knows: ['double', 'jump', 'glide'], realInput: true, onFrame: (sim: RealPlay) => {
      const r = (sim.e as unknown as { w5: W5Play | null }).w5?.rooms;
      if (!r) return;
      if (r.at >= 0) secs[r.at] += 1 / 30;
      if (r.at >= 0 || r.crowd) stood = 0; // (nor is the crowd, which sets him back in a room to run it once more)
      else if (sim.p.grounded) { if (stood && sim.p.y - stood > 100 && Math.abs(sim.p.x - at[0]) < 400) falls.push(Math.round(sim.p.x)); at = [sim.p.x]; stood = sim.p.y; }
      if (r.misses > n) { n = r.misses; why.push(`${names[r.at]}:${r.missed?.why}`); }
      tries = [...r.count];
    } });
    const lives = c.harms.filter((h) => h.kind === 'life').length;
    // (and he went into every room: a room nobody entered proves nothing)
    const ok = c.end === 'shrine' && (!c.goal || c.goal.got >= c.goal.need) && c.rescues === 0 && lives === 0 && tries.length === names.length && tries.every((n) => n > 0);
    runs++;
    if (!ok) bad++;
    console.log(JSON.stringify({ bot, s, seed, ok, end: c.end, time: +c.time.toFixed(1), rescues: c.rescues, ...(c.rescues ? { at: c.rescueXs, what: c.rescueWhat } : {}), lives, lost: why.length + falls.length, falls, tries, secs: secs.map((q) => +q.toFixed(1)), why }));
  }
});
console.log(`COUNTS runs ${runs} bad ${bad}`);
