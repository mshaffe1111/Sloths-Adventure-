/**
 * TWO THUMBS ON HIS WALL (ENG-W6LEAF; src/game/hands.ts): the toy's wall climbed over and over by made-up thumbs, on real screen sizes, both ways of
 * reading the glass side by side: the thumbs at rest (a hand goes the way its thumb went), or each thumb on the hold itself.
 *   npx tsx tools/difficulty/thumbHand.ts [--n 200] [--ways rest,touch] [--choose: the second wall] [--easy] [--json]
 * THE HABITS ARE GUESSES, nobody's measured thumbs: read it as rough, for one way beside the other. It says how often a hand got the hold it meant, how
 * often he came down, how long the wall took, and how much of the time a thumb lay over his face, his body or the hold he was going for. What it CANNOT
 * say is whether it feels like holding on.
 */
import { pathToFileURL } from 'node:url';
import { GLASS, HANDS, HandsWall, wallWays, HandThumbs, type HandsGlass, type HandsWay, type Hold, type Side } from '../../src/game/hands.ts';
import { chooseRow, handsRow } from '../../src/game/direct/handsHarness.ts';

/** `late`: he sees and starts (s, and up to so much more); `off`: his thumb comes down this far from where he meant (css px, one sigma); `goes`: how long a
 *  thumb is in the air (s); `short`: how far of the way he goes; `pulls`: how often he pulls himself up after a hold; `sees`: how soon he minds a flash (s);
 *  `reach`: from the root of the thumb, at the screen's edge, to its tip at the most (css px, about 6 to a mm) */
export const THUMBS = {
  sure: { late: [0.08, 0.12], off: 6, goes: 0.16, short: [0.85, 1.15], pulls: 0.9, sees: [0.2, 0.2], reach: 400 },
  ordinary: { late: [0.15, 0.3], off: 11, goes: 0.22, short: [0.7, 1.3], pulls: 0.6, sees: [0.3, 0.4], reach: 380 },
  child: { late: [0.25, 0.7], off: 18, goes: 0.3, short: [0.5, 1.5], pulls: 0.2, sees: [0.4, 0.9], reach: 290 },
  // (an ordinary hand that minds the flash too late; one whose thumbs slip off the glass by themselves, every few seconds; and somebody with one thumb)
  late: { late: [0.15, 0.3], off: 11, goes: 0.22, short: [0.7, 1.3], pulls: 0.6, sees: [1.1, 1.2], reach: 380 },
  slips: { late: [0.15, 0.3], off: 11, goes: 0.22, short: [0.7, 1.3], pulls: 0.6, sees: [0.3, 0.4], reach: 380, slips: 3.5 },
  one: { late: [0.15, 0.3], off: 11, goes: 0.22, short: [0.7, 1.3], pulls: 0, sees: [0.3, 0.4], reach: 380, one: true },
  // (and THE TAPPER: left, right, left, right, always straight up, never a look at the wall; he minds the thunder)
  taps: { late: [0.15, 0.3], off: 11, goes: 0.22, short: [0.7, 1.3], pulls: 0, sees: [0.3, 0.4], reach: 380, taps: true },
  // (and one who has learned to pull, and does it every time, but still never looks which hand)
  tapsPulling: { late: [0.15, 0.3], off: 11, goes: 0.22, short: [0.7, 1.3], pulls: 1, sees: [0.3, 0.4], reach: 380, taps: true },
} as const satisfies Record<string, { late: readonly [number, number]; off: number; goes: number; short: readonly [number, number]; pulls: number; sees: readonly [number, number]; reach: number; slips?: number; one?: true; taps?: true }>;
export type Who = keyof typeof THUMBS;
export const SCREENS = [['small upright', 360, 640], ['upright', 390, 844], ['small sideways', 640, 360], ['sideways', 844, 390]] as const;
const DT = 1 / 30;
const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** where a thumb rests on this screen */
export const restAt = (s: Side, w: number, h: number) => (h > w ? { x: w * (s ? 0.76 : 0.24), y: h * 0.8 } : { x: w * (s ? 0.87 : 0.13), y: h * 0.66 });
/** what of the wall the screen shows: he hangs over the thumbs where they rest, or low enough for them to get to his holds */
export const lookAt = (wall: HandsWall, w: number, h: number, way: HandsWay = 'rest'): HandsGlass => { const zoom = h > w ? 0.89 : 0.72; return { w, h, zoom, x: wall.row.x - w / zoom / 2, y: wall.y - (h > w ? (way === 'rest' ? 0.45 : 0.62) : way === 'rest' ? 0.56 : 0.72) * (h / zoom) }; };

interface One { up: boolean; time: number; meant: number; got: number; old: number; wrong: number; shakes: number; slides: number; far: number; face: number; body: number; next: number; steps: number }
export function climb(who: Who, way: HandsWay, w: number, h: number, seed: number, easy: boolean, row = handsRow()): One {
  const r = rng(seed), T: { late: readonly [number, number]; off: number; goes: number; short: readonly [number, number]; pulls: number; sees: readonly [number, number]; reach: number; slips?: number; one?: true; taps?: true } = THUMBS[who], wall = new HandsWall(row, easy), ways = wallWays(row, way === 'rest') /* (a thumb on the hold itself does not pull here: it is sent only where it reaches without) */, g = { ...lookAt(wall, w, h, way) }, thumbs = new HandThumbs(wall, () => g, way);
  const norm = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r()), span = ([a, b]: readonly [number, number]) => a + (b) * r();
  const o: One = { up: false, time: 0, meant: 0, got: 0, old: 0, wrong: 0, shakes: 0, slides: 0, far: 0, face: 0, body: 0, next: 0, steps: 0 };
  // (each thumb: on the glass or in the air, and what it does next)
  const at = ([0, 1] as const).map((s) => ({ ...restAt(s, w, h), on: false })), root = ([0, 1] as const).map((s) => ({ x: s ? w : 0, y: h > w ? h * 0.76 : h * 0.9 }));
  const css = (q: { x: number; y: number }) => ({ x: (q.x - g.x) * g.zoom, y: (q.y - g.y) * g.zoom });
  const put = (s: Side, x: number, y: number) => {
    const d = Math.hypot(x - root[s].x, y - root[s].y);
    if (d > T.reach) { o.far++; x = root[s].x + ((x - root[s].x) / d) * T.reach; y = root[s].y + ((y - root[s].y) / d) * T.reach; }
    at[s] = { x: Math.max(6, Math.min(w - 6, x)), y: Math.max(6, Math.min(h - 6, y)), on: true };
    thumbs.down(s + 1, at[s].x, at[s].y);
  };
  let turn: Side = 0, t = 0, wait = 0.5, moving: { s: Side; t: number; goal: Hold | null } | null = null, pull: { s: Side; t: number; y0: number } | null = null, judge: { s: Side; goal: Hold; t: number; old: Hold | null } | null = null, minds = NaN, wasFlash = false;
  while (t < (T.one ? 40 : 120) && wall.state !== 'over') {
    const G = lookAt(wall, w, h, way);
    g.x += (G.x - g.x) * Math.min(1, DT * 5); g.y += (G.y - g.y) * Math.min(1, DT * 5); g.zoom = G.zoom;
    if (!Number.isNaN(wall.flash) && !wasFlash) minds = t + span(T.sees);
    wasFlash = !Number.isNaN(wall.flash);
    const heeds = (wasFlash || wall.rolls) && t >= minds;
    if (T.slips && !moving && r() < DT / T.slips) { const s: Side = r() < 0.5 ? 0 : 1; if (at[s].on) { thumbs.up(s + 1); at[s].on = false; moving = { s, t: 0.15 + 0.3 * r(), goal: null }; } }
    if (T.one) {
      // (one thumb, the left: down, up, further up, down)
      if (!moving && (wait -= DT) <= 0) { if (at[0].on) { thumbs.up(1); at[0].on = false; at[0].y -= 50; } else { if (at[0].y < h * 0.3) at[0].y = restAt(0, w, h).y; thumbs.down(1, at[0].x, at[0].y); at[0].on = true; } wait = span(T.late); }
      wall.step(DT); wall.says.length = 0; t += DT; o.steps++;
      continue;
    }
    if (moving) {
      moving.t -= DT;
      if (moving.t <= 0) {
        const { s } = moving, from = wall.hands[s].from;
        // (on the hold itself: with nowhere it came from, the nearest one of its side over him; back to its own, else)
        const near = () => wall.holds.filter((q) => wall.reaches(s, q) && (s ? q.x > wall.row.x : q.x < wall.row.x)).sort((p, q) => Math.hypot(p.x - wall.x, p.y - wall.y + 110) - Math.hypot(q.x - wall.x, q.y - wall.y + 110))[0] ?? null;
        const goal = moving.goal ?? (way === 'touch' ? (from ?? near()) : null), climbs = !!moving.goal;
        moving = null;
        const n = () => norm() * T.off;
        if (way === 'touch') { const q = goal && css(goal); if (q) put(s, q.x + n(), q.y + n()); else { const c = restAt(s, w, h); put(s, c.x, c.y); } }
        else if (goal && from) { const k = (g.zoom / GLASS.gain) * (T.short[0] + (T.short[1] - T.short[0]) * r()); put(s, at[s].x + (goal.x - from.x) * k + n(), at[s].y + (goal.y - from.y) * k + n()); }
        else { const c = restAt(s, w, h); put(s, c.x + n(), c.y + n()); }
        if (goal && climbs) { o.meant++; judge = { s, goal, t: 0.45, old: from }; }
        wait = span(T.late);
      }
    } else if (judge && (judge.t -= DT) > 0 && !wall.hands[judge.s].hold) { /* (his hand is on its way) */ } else if (!heeds) {
      if (judge) {
        const got = wall.hands[judge.s].hold;
        if (got === judge.goal) o.got++; else if (got && got === judge.old) o.old++; else o.wrong++;
        if (got && r() < T.pulls && way === 'rest') pull = { s: judge.s, t: 0.25, y0: at[judge.s].y };
        judge = null;
      }
      wait -= DT;
      if (wait <= 0 && wall.state !== 'falls' && wall.state !== 'climbs') {
        const off = ([0, 1] as const).find((s) => !at[s].on);
        if (off !== undefined) moving = { s: off, t: T.goes * 0.5, goal: null };
        else if (!wall.hands[0].hold || !wall.hands[1].hold) { const s: Side = wall.hands[0].hold ? 1 : 0; thumbs.up(s + 1); at[s].on = false; moving = { s, t: T.goes, goal: null }; }
        else {
          // (he looks: which hand, and to which hold, the shortest way up from here. The tapper only takes turns)
          const m = T.taps ? null : ways.next(wall.hands[0].hold.id, wall.hands[1].hold.id), s: Side = T.taps ? turn : m ? m[0] : 0;
          turn = (1 - s) as Side;
          const goal: { x: number; y: number } | null = T.taps ? { x: wall.hands[s].x, y: wall.hands[s].y - 110 } : m ? wall.holds.find((q) => q.id === m[1]) ?? null : null;
          if (goal) {
            // (too far as he hangs: he slides the thumb that holds down first, and pulls himself up)
            const o = wall.hands[1 - s], ot = 1 - s;
            if (!T.taps && way === 'rest' && o.py < HANDS.pull * 0.8 && Math.hypot(goal.x - o.hold!.x, goal.y - o.hold!.y) > HANDS.span - 2) { at[ot].y = Math.min(h - 8, at[ot].y + 62); thumbs.move(ot + 1, at[ot].x, at[ot].y); wait = 0.25; }
            else {
            // (his thumb has run up the glass: he sets it down where it rests again first)
            if (way === 'rest' && Math.hypot(at[s].x - root[s].x, at[s].y - 60 - root[s].y) > T.reach * 0.92) { thumbs.up(s + 1); at[s].on = false; const c = restAt(s, w, h); at[s] = { x: c.x, y: c.y, on: true }; thumbs.down(s + 1, c.x, c.y); wait = span(T.late); }
            else { thumbs.up(s + 1); at[s].on = false; moving = { s, t: T.goes * (0.8 + 0.5 * r()), goal: goal as Hold }; }
            }
          }
        }
      }
    }
    if (pull && at[pull.s].on) { pull.t -= DT; const c = restAt(pull.s, w, h); at[pull.s].y += (Math.max(at[pull.s].y, c.y) - at[pull.s].y) * 0.35; thumbs.move(pull.s + 1, at[pull.s].x, at[pull.s].y); if (pull.t <= 0) pull = null; }
    wall.step(DT); wall.says.length = 0;
    t += DT; o.steps++;
    // (a thumb: its tip, and all of it back to its root, about 50 px wide)
    const under = (q: { x: number; y: number }) => { const c = css(q); return at.some((a, s) => { if (!a.on) return false; const dx = root[s].x - a.x, dy = root[s].y - a.y, u = Math.max(0, Math.min(1, ((c.x - a.x) * dx + (c.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(c.x - a.x - dx * u, c.y - a.y - dy * u) < 27; }); };
    if (under({ x: wall.x, y: wall.y - 40 })) o.face++;
    if (under({ x: wall.x, y: wall.y + 8 })) o.body++;
    const aim = moving?.goal ?? judge?.goal;
    if (aim && under(aim)) o.next++;
  }
  if (wall.state !== 'over' && process.env.STUCK) console.log(way, who, seed, wall.state, wall.hands.map((q) => `${q.does}${q.down ? '+' : '-'} ${q.hold ? `${q.hold.id}` : '.'}`).join(' | '), Math.round(wall.row.foot - wall.y), JSON.stringify(at.map((q) => q.on)));
  o.up = wall.state === 'over'; o.time = t; o.shakes = wall.shakes; o.slides = wall.slides;
  return o;
}
export function table(n: number, ways: readonly HandsWay[], easy = false, row = handsRow(), whose: readonly Who[] = Object.keys(THUMBS) as Who[]) {
  const out: Array<Record<string, string | number>> = [];
  for (const way of ways) for (const [name, w, h] of SCREENS) for (const who of whose) {
    const all = Array.from({ length: n }, (_, i) => climb(who, way, w, h, i * 7919 + 13, easy, row)), sum = (f: (o: One) => number) => all.reduce((a, o) => a + f(o), 0), pct = (a: number, b: number) => Math.round((100 * a) / Math.max(1, b));
    const times = all.filter((o) => o.up).map((o) => o.time).sort((a, b) => a - b);
    out.push({ way, screen: name, who, up: pct(sum((o) => +o.up), n), right: pct(sum((o) => o.got), sum((o) => o.meant)), old: pct(sum((o) => o.old), sum((o) => o.meant)), wrong: pct(sum((o) => o.wrong), sum((o) => o.meant)), secs: Math.round(times[times.length >> 1] ?? 0), shaken: +(sum((o) => o.shakes) / n).toFixed(2), slid: +(sum((o) => o.slides) / n).toFixed(2), tooFar: pct(sum((o) => o.far), sum((o) => o.meant)), overFace: pct(sum((o) => o.face), sum((o) => o.steps)), overBody: pct(sum((o) => o.body), sum((o) => o.steps)) });
  }
  return out;
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const rows = table(Number(arg('n', '200')), arg('ways', 'rest,touch').split(',') as HandsWay[], process.argv.includes('--easy'), process.argv.includes('--choose') ? chooseRow() : handsRow());
  if (process.argv.includes('--json')) console.log(JSON.stringify(rows)); else console.table(rows);
}
