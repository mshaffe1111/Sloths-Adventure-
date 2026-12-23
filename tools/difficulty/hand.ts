/**
 * VERSION 1.2, 2026-12-23 (over 1.1: a drop with a price is a fall the moment it takes him, fallPrice.ts. World 6's gray water has him 36 px under its top, a
 *  heart gone and back on his root: 1.1 saw it on Normal only once his hearts were gone, the fifth fall, and on Easy never; found by DIRECT-65. And the level's list takes a leap over gray, however
 *  near its bed. A flower with a pace of its own (5-9) is read by it, DIRECT-59's line. Elsewhere every number is 1.1's to the digit: 478 of 480 readings of World 5; the two that moved, by 0 and 2 of 60, are 5-6's boughs over the mist, the same fault).
 * Version 1.1 (over 1: in a level with rooms, 5-9, he reads a flower by its own clock, which its room starts again, not the stage's; found by
 * DIRECT-59. Elsewhere every number is version 1's to the digit). FROZEN for this release (the lead, 12-23): every level reads by the same hand, so nobody edits it; what is wrong goes to the lead.
 * A HUMAN HAND ON A CROSSING (the lead's shared tool, 2026-12-23; made of DIRECT-58's hand for the wave of 5-8 and DIRECT-57's for the leaps of 5-7).
 * The bots count right and hardly miss a leap, so a place they never lose says nothing about a person. This takes one crossing over and over in the
 * real engine with thumbs that are late by a random bit each time, and prints how many of 300 fall: a sure hand, an ordinary one, a child.
 *
 *   npx tsx tools/difficulty/hand.ts 5-8                                         every crossing of the level, found on the grown-up bot's own way
 *   npx tsx tools/difficulty/hand.ts 5-8 --place 21300:22500                    the crossings on that way between two x's
 *   npx tsx tools/difficulty/hand.ts 5-7 --place 900,2000:1700,1000              and, on a tower, between two heights (x,y:x,y)
 *   npx tsx tools/difficulty/hand.ts 5-7 --leaps 2100,610:2357,610:2617,610:2900,610     these floors, in order: from, each hold, to
 *     (heights are the engine's, as this prints them; a level's file may count from another line)
 *     [--setting normal|easy] (normal)  [--hands sure,ordinary,child]  [--n 300]  [--seed 1] (the level's layout)  [--json file]
 *
 * READ IT AS ROUGH. The habits in HANDS are GUESSES, nobody's measured thumbs, and they move the numbers a lot: say "about". It is for laying two places,
 * or a place before and after a change, side by side. 300 crossings are good to about 6 in a hundred either way.
 *
 * WHAT HE DOES: he waits on each hold till he sees the next one there and not going (a petal or a leaf that folds), goes a little late, now and
 * then goes without looking, slides toward it and flicks: from where he stands when a plain hop reaches it, else at the edge. Whether he
 * means one jump or two is a chance that rises with the height and the gap: up to a high floor the second comes on a beat, over a wide gap at the top of the
 * first. Meaning one, he jumps again as fast as he can when he sees, coming down, that it will not reach. Sat down by soft ground, he wiggles free. Caught by
 * a vine, his thumb goes on with the flick till he has seen it (that throws him back off a vine at a leap's edge); then he jumps on from it.
 * WHAT IT COUNTS, as misses: `fell`, with nothing under him; `low`, he came down on a floor under the crossing (a road back, or a storey to climb again:
 * look which); `lost`, he got nowhere in 60 s.
 * WHAT IT CANNOT DO: crossings by liana, climb, steam, rope or lift, or by steps a flower opens for him (the level's list leaves them out and says so), animals, and anything that needs punching.
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { breathAt } from '../../src/game/w5Moon.ts';
import type { Platform, Vine } from '../../src/game/types.ts';

type Setting = 'normal' | 'easy';
/** which hand a number was read by: name it with the number */
export const VERSION = 'version 1.2, 2026-12-23';
export type Who = 'sure' | 'ordinary' | 'child';
/** THE HABITS, ALL GUESSES (the lead and DIRECT-58, 12-22: "a sure hand up to 0.15 s late, an ordinary one up to 0.35 s, a child up to 0.6 s, and now and
 *  then one hop too early"). `late`: each thing he does comes 0 to this many seconds late, any lateness as likely as another. `early`: one hop in
 *  this many he goes without looking */
export const HANDS: Record<Who, { late: number; early: number }> = {
  sure: { late: 0.15, early: 40 },
  ordinary: { late: 0.35, early: 20 },
  child: { late: 0.6, early: 12 },
};
/** and the smaller ones, the same for all three. `see`: he goes this long after the next hold is there (s), and his lateness; `stood`: going without
 *  looking he still lands first (s). `flick`: the flick comes 0 to this share of `late` after his slide; `hop`: a gap this wide he takes from where he
 *  stands (px), once the next hold's near side is within `reach` of him, a wider one at the edge: `edge` px before it, and up to `off` px a second of lateness after that. `again`: short, he flicks again
 *  after this long (s) and 0 to half his lateness. `high`: up to a floor this high over him (px) he hardly ever means two jumps, up to one this high he
 *  always does, a smooth chance between (a plain hop rises about 105), the second `beat` s after the first, half his lateness early or late. `wide`: the
 *  same for the gap (px), the second at the top of the first, `top` s after it and 0 to half his lateness. `hold`: a flick is held this long (s) */
export const HABITS = { see: 0.2, stood: 0.15, flick: 0.5, hop: 110, reach: 150, edge: 34, off: 36, again: 0.12, high: [60, 110], beat: 0.3, wide: [110, 170], top: 0.05, hold: 0.28, vine: 0.3 } as const;
/** `lost`: he has got no further in LIMIT s. He is falling once he is this far under both floors of the hop (px); he is down on some other floor this far under them */
const FELL = 130, LOW = 70, LIMIT = 60, DT = 1 / 30;

export interface Spot { x: number; y: number }
export interface HandResult { who: Who; n: number; fell: number; low: number; lost: number; sat: number; vine: number; at: Record<string, number>; seconds: number }

/** the floor nearest (x, y), at most 60 px off to the side and 80 up or down (a petal over its bark counts as the bark's place) */
function floorsAt(sim: RealPlay, s: Spot): Platform[] {
  const c = sim.platforms.filter((q) => s.x >= q.x - 60 && s.x <= q.x + q.width + 60 && Math.abs(q.y - s.y) <= 80);
  const far = (q: Platform) => Math.max(0, q.x - s.x, s.x - q.x - q.width) + Math.abs(q.y - s.y);
  const best = [...c].sort((a, b) => far(a) - far(b))[0];
  if (!best) throw new Error(`no floor at ${s.x},${s.y}`);
  // (a step that is a petal by light and bark by shade is two platforms at one place: he uses whichever is there)
  return c.filter((q) => Math.abs(q.x + q.width / 2 - best.x - best.width / 2) < 4 && Math.abs(q.width - best.width) < 8 && Math.abs(q.y - best.y) < 40);
}
type W5Flower = { phase: number; turn?: Parameters<typeof breathAt>[2]; dark?: true; follow?: true; steps: ReadonlyArray<{ petal?: number; bark?: number }> };
type W5 = { moon?: { moons: ReadonlyArray<W5Flower>; clock(m: W5Flower): number }; web?: { groups: ReadonlyArray<{ pads: ReadonlyArray<{ plat: number }> }>; at(i: number, k: number): { phase: string } } };
const w5Of = (sim: RealPlay): W5 | undefined => (sim.e as unknown as { w5?: W5 }).w5;
/** is one of a hold's platforms going away as he looks at it: a moon petal whose light goes out, a step of the shade as the light comes, a leaf that folds */
export function goingOf(sim: RealPlay, setting: Setting): (q: Platform) => boolean {
  const w5 = w5Of(sim);
  const petal = new Map<number, W5Flower>(), bark = new Map<number, W5Flower>(), pad = new Map<number, [number, number]>();
  // (a step with bark under its petal never leaves him)
  for (const m of w5?.moon?.moons ?? []) if (!m.dark && !m.follow) for (const s of m.steps) {
    if (s.petal !== undefined && s.bark === undefined) petal.set(s.petal, m);
    if (s.bark !== undefined && s.petal === undefined) bark.set(s.bark, m);
  }
  (w5?.web?.groups ?? []).forEach((g, i) => g.pads.forEach((p, k) => pad.set(p.plat, [i, k])));
  return (q) => {
    const id = q.id as unknown as number, light = petal.get(id), shade = bark.get(id), at = pad.get(id);
    if (light) return breathAt(w5!.moon!.clock(light), light.phase, light.turn ?? setting).phase === 'going';
    if (shade) return breathAt(w5!.moon!.clock(shade), shade.phase, shade.turn ?? setting).phase === 'coming';
    if (at) return w5!.web!.at(at[0], at[1]).phase === 'fold';
    return q.type === 'fragile' && (q as { fragileTimer?: number }).fragileTimer !== undefined;
  };
}

const ramp = (v: number, [a, b]: readonly [number, number]): number => { const u = Math.max(0, Math.min(1, (v - a) / (b - a))); return u * u * (3 - 2 * u); };
/** he comes down and it will not reach: carried on as he goes, he is under the next floor before he is at its near side (his fall: 1.2 px a frame, a frame) */
const short = (p: { x: number; y: number; vx: number; vy: number }, to: Platform, go: number): boolean => {
  const near = (go > 0 ? to.x - p.x : p.x - to.x - to.width) - 6, over = to.y - p.y;
  if (near <= 0 && over >= 0) return false;
  if (over < 0) return true;
  const v = p.vy * DT, n = (-v + Math.sqrt(v * v + 4.8 * over)) / 2.4;
  return near > Math.max(0, p.vx * go * DT) * n;
};
/** `n` crossings of these floors by one hand. `sim`: a level, or a bare world of a test's own */
export function cross(sim: RealPlay, spots: readonly Spot[], who: Who, setting: Setting, n = 300, seed = 58): HandResult {
  const H = HANDS[who], B = HABITS, holds = spots.map((s) => floorsAt(sim, s)), going = goingOf(sim, setting);
  let r = seed;
  const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  const there = (h: Platform[]) => h.find((q) => !q.broken), good = (h: Platform[]) => h.some((q) => !q.broken && !going(q)), any = (h: Platform[]) => there(h) ?? h[0];
  const res: HandResult = { who, n, fell: 0, low: 0, lost: 0, sat: 0, vine: 0, at: {}, seconds: 0 };
  sim.safe = true;
  // (A DROP WITH A PRICE, engine.ts pricedFall: it has taken his heart and put him back on his ledge before he is FELL px down)
  const e = sim.e as unknown as { pricedFall?: (...a: unknown[]) => boolean }, price = e.pricedFall, own = Object.hasOwn(e, 'pricedFall');
  let paid = false;
  if (price) e.pricedFall = (...a) => { const yes = price.apply(e, a); paid ||= yes; return yes; };
  try {
  const first = holds[0][0], dir = spots[1].x >= spots[0].x ? 1 : -1, gap0 = dir > 0 ? any(holds[1]).x - first.x - first.width : first.x - any(holds[1]).x - any(holds[1]).width;
  // (a leap that needs a run gets one, as far as the floor goes; a hop starts a step from the edge)
  const run = Math.min(first.width - 24, gap0 > B.hop ? 320 : 60), from0 = dir > 0 ? first.x + first.width - run : first.x + run;
  for (let c = 0; c < n; c++) {
    sim.died = false;
    sim.stand(from0, first.y);
    sim.wait(1 + rnd() * 8);
    // (what crumbled under the last one is whole again, as it is when he comes back in the game)
    for (const q of sim.platforms) if (q.type === 'fragile' && q.fragileTimer !== undefined) { q.broken = false; q.fragileTimer = undefined; q.regrowAt = undefined; }
    // (never from the same pixel: a step is 9 px, and with one start every crossing would come to the edge on the same one)
    sim.stand(from0 - dir * rnd() * 12, first.y);
    const t0 = sim.t;
    paid = false;
    let k = 0, wait = -1, late = rnd() * H.late, blind = rnd() < 1 / H.early, went = false, off = 0, hold = 0, press = 0, flick = 0, stood = 0, still = 0, wig = 0, lastX = sim.p.x, sat = false, hung = -1, slow = 0, air = 0, beat = 0, high = false, wide = false, snagged = false, end = '';
    for (let i = 0, since = 0; i - since < LIMIT / DT && !end; i++) {
      const p = sim.p, now = any(holds[k]), to = any(holds[k + 1]), last = k + 2 === holds.length, pad: { left?: boolean; right?: boolean; press?: boolean; jump?: boolean } = {};
      const go = to.x + to.width / 2 >= now.x + now.width / 2 ? 1 : -1, edge = go > 0 ? now.x + now.width : now.x, gap = go > 0 ? to.x - edge : edge - to.x - to.width;
      const aim = last && to.width > 110 ? (go > 0 ? to.x + 38 : to.x + to.width - 38) : to.x + to.width / 2, left = (aim - p.x) * go;
      const caught = !!(p.climbing || p.isVineSwinging || p.hanging);
      // (a vine has him. His thumb goes on with what it was doing till he has seen it, which is what throws him off a vine at a leap's edge)
      if (caught && hung < 0) { hung = 0; if (!snagged) { snagged = true; res.vine++; } slow = rnd() * H.late; }
      if (hung >= 0) hung += DT;
      if (caught && hung > B.vine + slow) {
        // (he sees where he is, and jumps on from it)
        pad[go > 0 ? 'right' : 'left'] = true;
        pad.press = pad.jump = true;
        hung = 0; went = true; off = 1; hold = 0; air = 0; slow = rnd() * H.late;
      } else {
        if (hung >= 0 && p.grounded) hung = -1;
        if (p.grounded && !went) {
          stood += DT;
          // (his own hold is going: he goes while the next is there at all)
          const see = good(holds[k + 1]) || (k > 0 && !good(holds[k]) && !!there(holds[k + 1]));
          wait = see ? Math.max(0, wait) + DT : wait;
          if ((see && wait > B.see + late) || (blind && stood > B.stood)) {
            went = true; press = 0; flick = rnd() * H.late * B.flick; off = 0; air = 0;
            // (one jump or two: nobody knows it to the pixel, so it is a chance that rises with the height and with the gap)
            high = rnd() < ramp(now.y - to.y, B.high);
            wide = rnd() < ramp(gap, B.wide);
            beat = B.beat + (rnd() - 0.5) * H.late;
          }
          else if (k > 0 && Math.abs(p.x - now.x - now.width / 2) > 12 && now.width <= 140) pad[p.x < now.x + now.width / 2 ? 'right' : 'left'] = true;
        }
        if (went) {
          if (left > 8) pad[go > 0 ? 'right' : 'left'] = true;
          else if (left < -14 && !p.grounded) pad[go > 0 ? 'left' : 'right'] = true;
          press += DT;
          const atEdge = (p.x - edge) * go >= -B.edge + flick * 2 * B.off, moving = Math.abs(p.vx) > 20,
            // (from far back on a wide hold he walks till a plain hop reaches the next one)
            reach = (go > 0 ? to.x - p.x : p.x - to.x - to.width) <= B.reach || atEdge;
          if (off === 0 && (!p.grounded || (gap > B.hop ? atEdge : press > flick && reach && (moving || press > 1.2)))) { pad.press = true; off = 1; hold = 0; }
          if (off >= 1 && off !== 2) { hold += DT; if (hold < B.hold) pad.jump = true; }
          if (off === 1 && !p.grounded) air += DT;
          // (up to a high floor he meant two jumps from the start: the second on the beat)
          if (off === 1 && high && !p.grounded && !caught && air >= beat) { pad.press = true; off = 3; }
          // (over a wide gap he meant the second at the top of the first; meaning one, he sees as he comes down that it will not reach, and jumps again)
          else if (off === 1 && !high && !p.grounded && !caught && p.vy > 0 && (wide || short(p, to, go))) { off = 2; hold = -((wide ? B.top : B.again) + rnd() * H.late * 0.5); }
          else if (off === 2) { hold += DT; if (hold >= 0) { pad.press = true; off = 3; } }
          else if (off === 3) pad.jump = true;
        }
        // (sat down by soft ground: he wiggles, as Dot tells him, till he is up)
        still = p.grounded && (pad.left || pad.right) && Math.abs(p.x - lastX) < 0.4 ? still + 1 : 0;
        // (held by the side of a step it is no soft ground: he jumps)
        const soft = sim.platforms.some((f) => f.soft && !f.broken && Math.abs(p.y - f.y) < 24 && p.x >= f.x - 20 && p.x <= f.x + f.width + 20);
        if (still > 5 && !soft) { still = 0; pad.press = true; off = 1; hold = 0; }
        if (still > 5) { if (!sat) { sat = true; res.sat++; } wig = 30; }
        if (wig > 0) {
          wig--;
          const l = Math.floor(i / 5) % 2 === 0;
          pad.left = l; pad.right = !l; pad.press = pad.jump = false;
          off = 0; press = 0;
          if (p.grounded && Math.abs(p.vx) > 20) { wig = 0; still = 0; }
        }
      }
      lastX = p.x;
      sim.frame(pad);
      const q = sim.p;
      // (a fall is one with no floor under it: over one he comes down there, `low`)
      if (sim.died || paid || (q.y > Math.max(now.y, to.y) + FELL && !sim.platforms.some((f) => !f.broken && (f as { pit?: string }).pit !== 'hurt' && q.x >= f.x - 8 && q.x <= f.x + f.width + 8 && f.y >= q.y - 6 && f.y < q.y + 700))) { end = 'fell'; break; }
      if (!q.grounded) continue;
      const on = holds.findIndex((h, j) => j > k && h.some((f) => !f.broken && Math.abs(q.y - f.y) < 24 && q.x >= f.x - 30 && q.x <= f.x + f.width + 30));
      if (on > k) {
        k = on; since = i;
        went = false; wait = -1; off = 0; stood = 0; hung = -1; late = rnd() * H.late; blind = rnd() < 1 / H.early;
        if (k + 1 === holds.length) end = 'over';
      } else if (q.y > Math.max(now.y, to.y) + LOW) end = 'low';
      // (back on the hold he left, or beside it: he tries again)
      else if (went && off > 0 && hold > B.hold + 0.1) { went = false; off = 0; wait = -1; stood = 0; }
    }
    if (end !== 'over') { res[end === 'fell' ? 'fell' : end === 'low' ? 'low' : 'lost']++; const at = `leap ${k + 1}`; res.at[at] = (res.at[at] ?? 0) + 1; }
    res.seconds += (sim.t - t0) / n;
  }
  } finally { if (price) { if (own) e.pricedFall = price; else delete e.pricedFall; } }
  return res;
}
/** the crossings that did not get over: fell, came down on a floor under it, or got nowhere */
export const misses = (r: HandResult): number => r.fell + r.low + r.lost;
export const say = (r: HandResult): string => `${r.who.padEnd(8)} about ${String(Math.round((100 * misses(r)) / r.n)).padStart(2)} in 100 miss (${misses(r)} of ${r.n}${misses(r) ? `: ${[r.fell && `${r.fell} fall`, r.low && `${r.low} come down on a floor under it`, r.lost && `${r.lost} got nowhere`].filter(Boolean).join(', ')}` : ''})`
  + `${Object.keys(r.at).length ? `; where: ${Object.entries(r.at).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}` : ''}${r.sat ? `; sat down by soft ground ${r.sat}` : ''}${r.vine ? `; caught by a vine ${r.vine}` : ''}; ${r.seconds.toFixed(1)} s each`;

/** a crossing found on a bot's way: its floors, or why it is left out */
export interface Found { spots: Spot[]; skip?: string }
/**
 * the level's crossings, off the grown-up bot's own cleanest way: the floors he stood on in turn, cut at every rest (hard floor 200 px long or more),
 * those kept that have a leap in them over a drop (nothing within 160 px under it) or a hold that comes and goes
 */
export async function crossings(stage: string, setting: Setting, seed = 1): Promise<Found[]> {
  const { firstTimer, taughtBefore } = await import('../inspect/firsttimer.ts'), { CAST_BOTS } = await import('../inspect/castBots.ts');
  const way: Array<{ q: Platform; x: number; deep: boolean; by: string }> = [];
  let lastId: unknown = null, deep = false, by = '';
  firstTimer(stage, seed, CAST_BOTS.adult[setting]!, {
    cap: 1200, dotSetting: true, knows: [...new Set([...taughtBefore(stage, setting), 'double', 'jump', 'glide'])], realInput: true,
    onFrame: (sim: RealPlay) => {
      const p = sim.p, e = sim.e as unknown as { standingOnId?: unknown };
      // (gray water under him is a drop, however near its bed)
      const gray = (sim.stage as unknown as { openWater?: ReadonlyArray<{ kind: string; x0: number; x1: number; y: number }> }).openWater?.filter((r) => r.kind === 'gray') ?? [];
      if (p.climbing) by = 'a climb'; else if (p.isVineSwinging) by = 'a liana or line'; else if (p.hanging) by = 'a rope';
      if (!p.grounded) { if (gray.some((r) => p.x > r.x0 && p.x < r.x1 && p.y < r.y + 40 && p.y > r.y - 400) || !sim.platforms.some((q) => !q.broken && p.x >= q.x && p.x <= q.x + q.width && q.y >= p.y - 6 && q.y < p.y + 200)) deep = true; return; }
      const q = sim.platforms.find((z) => z.id === e.standingOnId);
      if (!q || q.id === lastId) return;
      if (['moving', 'drift'].includes(q.type)) by ||= 'a floor that moves';
      if (w5Of(sim)?.moon?.moons.some((m) => (m.dark || m.follow) && m.steps.some((s) => s.bark === (q.id as unknown as number) || s.petal === (q.id as unknown as number)))) by ||= 'steps that open by what he does (a dark flower woken, a great flower walked from)';
      way.push({ q: { ...q }, x: p.x, deep, by });
      lastId = q.id; deep = false; by = '';
    },
  } as never);
  const out: Found[] = [];
  let cur: typeof way = [];
  const rest = (w: (typeof way)[number]) => w.q.type === 'solid' && !w.q.soft && w.q.width >= 200;
  const close = () => {
    const c = cur;
    if (c.length > 1 && c.slice(1).some((w) => w.deep)) {
      const how = c.slice(1).map((w) => w.by).find(Boolean);
      // (a petal and the bark under it are one hold)
      const spots = c.map((w) => ({ x: w.q.x + w.q.width / 2, y: w.q.y })).map((s, i) => (i === 0 ? { x: c[0].q.x + c[0].q.width - 20, y: s.y } : i === c.length - 1 && c[i].q.width > 110 ? { x: c[i].q.x + 30, y: s.y } : s)).filter((s, i, a) => !i || Math.abs(s.x - a[i - 1].x) > 8);
      const back = spots.some((s, i) => i && s.x < spots[i - 1].x - 8);
      out.push({ spots, ...(how ? { skip: `it goes by ${how}` } : back ? { skip: 'his way turned back in it' } : {}) });
    }
  };
  for (const w of way) { cur.push(w); if (rest(w)) { close(); cur = [w]; } }
  close();
  return out;
}

async function main(): Promise<void> {
  const arg = (k: string, d = ''): string => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const stage = process.argv[2], setting = arg('setting', 'normal') as Setting, seed = Number(arg('seed', '1')), n = Number(arg('n', '300')), hands = arg('hands', 'sure,ordinary,child').split(',') as Who[];
  if (!/^\d+-\d+$/.test(stage ?? '') || !['normal', 'easy'].includes(setting) || hands.some((h) => !HANDS[h])) { console.error('usage: npx tsx tools/difficulty/hand.ts <stage> [--place x,y:x,y | --leaps x,y:x,y:...] [--setting normal|easy] [--hands sure,ordinary,child] [--n 300]'); process.exit(2); }
  const spots = (s: string): Spot[] => s.split(':').map((q) => { const [x, y = NaN] = q.split(',').map(Number); return { x, y }; });
  let list: Found[];
  if (arg('leaps')) list = [{ spots: spots(arg('leaps')) }];
  else {
    list = await crossings(stage, setting, seed);
    if (arg('place')) { const [a, b] = spots(arg('place')), x0 = Math.min(a.x, b.x) - 40, x1 = Math.max(a.x, b.x) + 40, y0 = Number.isNaN(a.y) ? -Infinity : Math.min(a.y, b.y) - 120, y1 = Number.isNaN(a.y) ? Infinity : Math.max(a.y, b.y) + 120; list = list.filter((c) => c.spots.some((s) => s.x >= x0 && s.x <= x1 && s.y >= y0 && s.y <= y1)); if (!list.length) console.log('no crossing there on the way the grown-up bot takes: name its floors with --leaps'); }
  }
  console.log(`A HUMAN HAND ON ${stage}, ${setting}: ${n} crossings a hand (${VERSION}). Rough: the habits are guesses (HANDS, HABITS in tools/difficulty/hand.ts)`);
  const rows: unknown[] = [];
  for (const c of list) {
    const name = `x ${Math.round(c.spots[0].x)} to ${Math.round(c.spots[c.spots.length - 1].x)}, y ${Math.round(c.spots[0].y)} to ${Math.round(c.spots[c.spots.length - 1].y)}, ${c.spots.length - 1} leap${c.spots.length > 2 ? 's' : ''}`;
    if (c.skip) { console.log(`\n${name}: NOT MEASURED, ${c.skip}`); rows.push({ ...c }); continue; }
    console.log(`\n${name}`);
    for (const who of hands) {
      setDifficulty(setting);
      try { const r = cross(new RealPlay(stage, seed), c.spots, who, setting, n); console.log(`  ${say(r)}`); rows.push({ spots: c.spots, ...r }); }
      catch (e) { console.log(`  ${who}: NOT MEASURED, ${(e as Error).message}`); }
    }
  }
  if (arg('json')) fs.writeFileSync(arg('json'), JSON.stringify(rows));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
export type { Vine };
