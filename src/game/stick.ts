/**
 * stick — THE STICK HE BOUNCES ON (World 9's Pepper Air; ENG-W6LEAF). He carries it on his back. He jumps, and if his thumb is still on the glass as he comes down he
 * comes down ON it: it throws him up again, for as long as the thumb stays. Lifted, he stands. PULLED DOWN in the air he pushes it in: on hard ground it goes down deep and throws
 * him high, in soft earth it stays where it is and grows (the tree is the piece's: pieces/stickPiece.ts). Hot ground burns a bit off it at every landing, two for a deep one: the shorter it is
 * the lower it throws. Pure: no canvas, no engine.
 */
export const STICK = {
  /** a whole stick has this many landings on hot ground in it (Easy: more) */
  hots: 8, easyHots: 10,
  /** how high it throws him (px): the last stump, a whole one; and pushed in */
  low: 62, high: 132, deepLow: 118, deepHigh: 232,
  /** how long it is on the ground (s): as it goes, and pushed in */
  touch: 0.034, deep: 0.1,
  /** in soft earth, not pushed: it sinks a little, stays this long, and throws him only so high */
  sinks: 0.13, softRise: 84,
  /** a pull counts from this long after the flick that got him up on it: a thumb falls back by itself. (From bounce to bounce nobody flicks: there every pull counts, a late one goes deep at the next landing; ENG-BOTS2) */
  settle: 0.16,
  /** (on Easy) pushing on, and still on the same spot (px) for so many landings: the next time he pushes it in by himself, and so sees how */
  stuck: 4, spot: 16,
} as const;

/** what his hands say this step */
export interface Hands { /** a thumb is on the glass (or jump held) */ held: boolean; /** pulled down, or flicked again, just now */ pull: boolean; /** it was only a flick of a thumb put down anew: he goes as deep, but it burns no more than any landing (who hops everywhere is not made to pay for it) */ hop?: boolean; /** ... and this was a thumb pulled down, no flick */ sank?: boolean; /** ... slowly */ slow?: boolean }
export interface StickRun {
  has: boolean;
  /** he is on it, in the air or for the moment it touches */
  on: boolean;
  /** landings on hot ground left in it */
  left: number;
  /** he is up from the flick that got him on it, not from a bounce */
  flicked?: boolean;
  /** pushed in: it goes deep at the next landing */
  pull: boolean;
  /** ... by a flick (Hands.hop) */
  hop?: boolean;
  /** it touches the ground now, this long still (s); 0: it does not */
  touch: number;
  /** since he last left the ground on it (s) */
  air: number;
  /** what he had across as it came down */
  vx: number;
  /** it stands in soft earth */
  soft: boolean;
}
export const newStick = (hots: number, has = true): StickRun => ({ has, on: false, left: hots, pull: false, touch: 0, air: 0, vx: 0, soft: false });
export type StickEvent =
  | { what: 'on' } | { what: 'pull' } | { what: 'off' }
  | { what: 'lands'; deep: boolean; hot: boolean; soft: boolean }
  | { what: 'throws'; rise: number; deep: boolean }
  /** it stays in the earth */
  | { what: 'plants' }
  /** nothing is left of it: he stands on his own feet */
  | { what: 'gone' };

/** how much of it is left, 0 to 1 */
export const shareOf = (r: Pick<StickRun, 'left'>, hots: number): number => Math.max(0, Math.min(1, (r.left - 1) / (hots - 1)));
export function riseOf(share: number, deep: boolean): number {
  const a = deep ? STICK.deepLow : STICK.low, b = deep ? STICK.deepHigh : STICK.high;
  return a + (b - a) * share;
}

export interface Under { grounded: boolean; /** he has just gone up off the ground of his own */ rises: boolean; hot: boolean; soft: boolean }
/** one fixed step */
export function stepStick(r: StickRun, dt: number, hands: Hands, u: Under, vx: number, hots: number): StickEvent[] {
  const out: StickEvent[] = [];
  if (!r.has) return out;
  if (!r.on) {
    // (he stands, and pulls: he pushes it in where he stands, and up he goes. It was nothing at all, 9 of 9; READ-1, 12-28)
    if (hands.sank && u.grounded) { r.on = r.pull = true; r.flicked = r.hop = false; r.air = r.touch = 0; out.push({ what: 'on' }, { what: 'pull' }); }
    else {
      if (!u.rises) return out;
      r.on = r.flicked = true; r.air = 0; r.pull = r.hop = false; r.touch = 0;
      out.push({ what: 'on' });
      return out;
    }
  }
  if (r.touch > 0) {
    if (hands.pull && !r.pull) { r.pull = true; out.push({ what: 'pull' }); }
    r.touch -= dt;
    if (r.touch > dt * 0.01) return out;
    r.touch = 0;
    if (r.left <= 0) { r.has = r.on = false; out.push({ what: 'gone' }); return out; }
    out.push({ what: 'throws', rise: r.soft && !r.pull ? Math.min(STICK.softRise, riseOf(shareOf(r, hots), false)) : riseOf(shareOf(r, hots), r.pull), deep: r.pull });
    r.pull = r.hop = r.flicked = false; r.air = 0;
    return out;
  }
  r.air += dt;
  // (a thumb that flicked him up sinks back by itself, slowly: till he has landed once only a quick pull is one)
  if (hands.pull && !r.pull && (!r.flicked || (r.air >= STICK.settle && !hands.slow))) { r.pull = true; r.hop = hands.hop; out.push({ what: 'pull' }); }
  if (!u.grounded) return out;
  // (in soft earth a stick pushed in stays, and so does one he gets off: it stands there by itself)
  if (u.soft && (r.pull || !hands.held)) { r.on = false; r.has = false; r.pull = false; out.push({ what: 'plants' }); return out; }
  if (!hands.held && !r.pull) { r.on = false; out.push({ what: 'off' }); return out; }
  r.vx = vx;
  r.soft = u.soft;
  r.touch = r.pull ? STICK.deep : u.soft ? STICK.sinks : STICK.touch;
  if (u.hot && !u.soft) r.left = Math.max(0, r.left - (r.pull && !r.hop ? 2 : 1));
  out.push({ what: 'lands', deep: r.pull, hot: u.hot, soft: u.soft });
  return out;
}

/**
 * THE GLASS, WATCHED: how many fingers are on it, and has one just been pulled down. It takes nothing from the touch layer (touchGestures.ts reads the same fingers as ever);
 * TouchController.tsx tells it each finger. A pull is quick and mostly down, from wherever the thumb is: after a flick up it is nowhere near where it was put
 */
export const PULL = { px: 26, ms: 170, slant: 1.2, /** a slow one: so far within so long. (44 px in 0.35 s were no pull at all, 12 of 12 lost; 12-28) */ slowPx: 34, slowMs: 650, /** a glass says nothing while a thumb rests: so long without a word it rested, and what it said last holds up to shortly before the next word (`back`; ms). Taken at its age, a thumb that rested and then pulled down quickly had come from nowhere: 12 of 12 lost */ rests: 120, back: 16, /** a flick so long after the thumb sank (ms) still ends that pull */ after: 700 } as const;
export class GlassWatch {
  private readonly f = new Map<number, Array<{ t: number; x: number; y: number }>>();
  private pulled: false | 'quick' | 'slow' = false;
  /** how high this finger has been since it came down, and when it last sank from there, slowly or quick */
  private readonly high = new Map<number, number>();
  private sankAt = -1e9;
  private last = 0;
  get on(): number { return this.f.size; }
  /** a flick up after the thumb has sunk is the end of a slow pull. A thumb put down anew that flicks is only a hop (READ-1: who hops everywhere burned his stick twice as fast) */
  get sank(): boolean { return this.last - this.sankAt < PULL.after; }
  down(id: number, x: number, y: number, t: number) { this.f.set(id, [{ t, x, y }]); this.high.set(id, y); this.last = t; this.sankAt = -1e9; }
  move(id: number, x: number, y: number, t: number) {
    const h = this.f.get(id);
    if (!h) return;
    this.last = t;
    const hi = Math.min(y, this.high.get(id) ?? y);
    this.high.set(id, hi);
    if (y - hi >= PULL.px) { this.sankAt = t; this.high.set(id, y - PULL.px); }
    const z = h[h.length - 1]; if (t - z.t > PULL.rests) { h.length = 0; h.push({ t: t - PULL.back, x: z.x, y: z.y }); }
    // (from its highest place in the last moments)
    while (h.length > 1 && t - h[0].t > PULL.slowMs) h.shift();
    h.push({ t, x, y });
    const from = (ms: number, px: number) => { let top: { x: number; y: number } | null = null; for (const q of h) if (t - q.t <= ms && (!top || q.y < top.y)) top = q; return !!top && y - top.y >= px && y - top.y >= PULL.slant * Math.abs(x - top.x); };
    const how = from(PULL.ms, PULL.px) ? 'quick' : from(PULL.slowMs, PULL.slowPx) ? 'slow' : false;
    if (how) { if (this.pulled !== 'quick') this.pulled = how; h.length = 0; h.push({ t, x, y }); }
  }
  up(id: number) { this.f.delete(id); this.high.delete(id); }
  keepOnly(ids: readonly number[]) { for (const id of [...this.f.keys()]) if (!ids.includes(id)) this.f.delete(id); }
  takePull(): false | 'quick' | 'slow' { const q = this.pulled; this.pulled = false; return q; }
}

/**
 * WHAT A LEVEL LAYS: its soft earth (each strip a cool place in sight for the level check, heatGround.ts `earth`: the level lays that row too; the hot ground itself is Beat.hot), the stands of sticks he
 * takes one from (none: he has one from the start), the big ones who lie on their backs (`bellies`: the belly's middle and the ground under it; it throws him highest, stick or feet, and burns nothing),
 * the basin at the end (its middle, its water's top), and one look ahead (`look`): once, as he takes a stick on foot between x0 and x1, the picture goes to `to` and comes back
 */
export interface StickRow { /** the step where he learns the pull: its foot from x0 on, its edge at x1. Unset: nothing is said here */ teach?: { x0: number; x1: number }; soft: readonly Strip[]; stands?: ReadonlyArray<{ x: number; y: number }>; bellies?: readonly BellyRow[]; basin?: { x: number; y: number }; look?: { x0: number; x1: number; to: readonly [number, number] }; roofs?: ReadonlyArray<Strip & { /** a push under it only sits him down: here he learns it */ mild?: true; /** so low that he makes himself small under it and hops low by himself (LOW) */ low?: true }> }
/** `size`: a cub, this share of a big one: a small bounce, whatever he fell */
export interface BellyRow {
  x: number; y: number; size?: number;
  /** he sleeps and breathes: a breath in and out takes `s`; `at`: so far on as the level starts (s). Full he throws far, empty he only gives a little. `joins`: who has jumped about there long enough (ENOUGH) has him breathe in step with him */ breath?: { s: number; at: number; joins?: boolean; /** full he gives so much of the fall back (BELLY.breathes unset) */ gives?: number; /** who comes down on him empty has him, and the one beside him, draw a deep breath at once: full again as he comes down (GASP) */ again?: boolean };
  /** she looks for shade: as he comes near she rolls to here (x), the edge of the soft earth, looks at it, pants, and shifts about till a tree stands there */ seeks?: number;
  /** he lies in the way, on the cool earth: a tree near him, and he goes into its shade; or whoever jumps on him long enough has him roll off to here (x) */ yields?: number;
  /** a step short of a rock he throws up onto: who waits long at the rock has him come there by himself (x) */ comes?: number;
  /** each time he is landed on he rolls a bit further (ROLLS) toward the second of these, hard by a wall: there he sleeps on in its shade. Who waits long at the wall has him come by himself */ rolls?: readonly [number, number];
  /** awake, under a low rock: she rolls on under him, there where he will come down, from the first of these to the second and back */ rides?: readonly [number, number];
  /** takes a deep breath as he comes, and throws him up so high (px), however he comes down on him */ flings?: number;
  /** ... and laughs so hard that he rolls over: he throws him sideways, so fast (px/s), till he comes down */ kicks?: number;
  /** he is only here if the one of this place in the list was given shade (he finds the cub again that he helped) */ helped?: number;
}
/** a low roof over the way: its underside at `y` from x0 to x1. On a whole stick he sits too high for it: he knocks his head and is thrown back; on a worn one he goes under */
export const HEAD = 78;
/** UNDER A LOW ROCK (StickRow.roofs low; the lead, 12-28) he makes himself small, hops this high (px) however whole his stick is, and off the little one there this high: he fits. Only a push brings his head to the stone */
export const LOW = { duck: 30, hop: 84, off: 118 } as const;
/** how full a breathing one is now, 0 to 1: he fills slowly, holds, and lets it go */
export const FULL = { in: 0.42, holds: 0.26, out: 0.18, /** from here he throws */ throws: 0.6, /** his belly's height, empty and full, as a share */ low: 0.62, high: 1.16 } as const;
export function airOf(b: { s: number; at: number }, t: number): number {
  const u = ((((t + b.at) / b.s) % 1) + 1) % 1, soft = (q: number) => q * q * (3 - 2 * q);
  return u < FULL.in ? soft(u / FULL.in) : u < FULL.in + FULL.holds ? 1 : u < FULL.in + FULL.holds + FULL.out ? 1 - soft((u - FULL.in - FULL.holds) / FULL.out) : 0;
}
export interface Strip { x0: number; x1: number; y: number }
export const BELLY = { w: 118, h: 46, /** all of him, head to hind paws, carries (px): off the belly it is only a small bounce, this high */ body: 224, small: 130, /** he goes up this far (px) at the least, this share of a longer fall, and never further than */ rise: 300, gives: 0.84, /** pushed in on her he goes so much higher (px): it was lost there */ pulled: 60, /** rolled hard against a wall (BellyRow.rolls) he lies as tight as a drum, and throws at least this high, wherever on him one comes down: at 300 a hand that steers came up a third of a second late and hit the rock 26 px under its edge, for good (the late hand stood there 48 s) */ tight: 400, /** who breathes gives more than he got: full after full he goes higher each time */ breathes: 1.25, most: 640 } as const;
/** how high a belly throws who fell `fall` px onto it: the long fall gives the long bounce */
export const bellyRise = (fall: number, size = 1, gives: number = BELLY.gives): number => (size < 1 ? BELLY.rise * size : Math.max(BELLY.rise, Math.min(BELLY.most, fall * gives)));
/** so many times on the same one: he has had enough and rolls off (BellyRow.yields), or, one who breathes, he falls in step with him who jumps */
export const ENOUGH = 8;
/** ... one who breathes needs less: so often on the same one, and he breathes with him, and all of him throws */
export const JOINS = 5;
/** ... or on this one and his neighbor together so often */
export const ENOUGH2 = 6;
/** the deep breath after somebody came down on him empty: in, held, and out again (s). In is shorter than the small bounce off an empty one is long (0.7); held over that landing and the full throw after it (1.2 more) */
export const GASP = { in: 0.55, holds: 1.75, out: 0.4 } as const;
export const gaspOf = (t: number): number => { const e = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)); return t < 0 ? 0 : t < GASP.in ? e(t / GASP.in) : e(1 - (t - GASP.in - GASP.holds) / GASP.out); };
/** two who breathe, beside each other: who has come down in the gap between them so often sees the first roll up to the second, so near that nobody falls between (px, middle to middle) */
export const NESTLE = { misses: 2, near: 230, /** so far from each other they are still a pair: the second may have rolled up to the wall in the meantime (BellyRow.comes) */ pair: 420 } as const;
/** so far with each landing (px); who has come down so often at the wall without him sees him come */
export const ROLLS = { step: 135, comes: 6 } as const;
/**
 * HOW FAR A HALF WORN STICK GOES over hot ground, from a cool place to the next (px): a sure hand, thumb to one side, on what is left of a stick worn halfway; measured (stick.test.ts), and no gap may
 * be wider. In a gap a belly counts as ground to come down on
 */
/**
 * THE LAST OF THE BIG ONES COMES TOO (World 9's rule: whoever he grows fond of, the level answers, without a word, at no cost). Pokey is in the basin; the one who threw him there lifts himself, rolls off his
 * step and into the cool water beside him, and floats on his back. Who climbs on his belly now is not thrown: he may lie there, and is carried slowly to the far rim. `u`: how long ago Pokey went in (s)
 */
export const FRIEND = { /** he looks, he rolls to his step's end, he falls */ looks: 0.35, rolls: 0.75, falls: 0.32, /** where he floats, from the basin's middle; how far he sinks in; how high his belly lies over the water; how fast he drifts with somebody on him, and how far */ at: -54, sinks: 14, belly: 32, drift: 42, to: 74 } as const;
export function friendAt(u: number, home: { x: number; y: number }, edge: number, basin: { x: number; y: number }): { x: number; y: number; turn: number; in: boolean } {
  const F = FRIEND, out = { x: home.x, y: home.y, turn: 0, in: false }, x2 = basin.x + F.at, y2 = basin.y + F.sinks;
  if (u < F.looks) return out;
  const r = Math.min(1, (u - F.looks) / F.rolls), f = Math.min(1, Math.max(0, (u - F.looks - F.rolls) / F.falls));
  // (once over on the way to the edge and through the air: he is on his back again as he lands)
  out.x = home.x + (edge - home.x) * r * r + (x2 - edge) * f; out.y = home.y + (y2 - home.y) * f * f; out.turn = Math.PI * 2 * (0.72 * r * r + 0.28 * f); out.in = f >= 1;
  if (out.in) out.turn = 0;
  return out;
}
export const REACH = { normal: 660, easy: 850 } as const;
/**
 * WHO IT IS FOR (the lead, 12-25, from the cold read): a tree grown beside one of the big ones who lies in the heat (no further than `near` px): he rolls over into its shade, and sleeps. No tree: he stays as he is.
 * He carries as before where he lies now, and no way on may need him where he lay (tested). `waits`: after the tree stands (s); `pace`: how fast he rolls (px/s); `off`: how far from the trunk his middle comes to lie
 */
export const SHADE = { near: 490, waits: 0.45, pace: 250, off: 46 } as const;
export function stickFaults(row: StickRow, hot: readonly Strip[], easy: boolean): string[] {
  const out: string[] = [], reach = REACH[easy ? 'easy' : 'normal'];
  for (const h of hot) {
    const cool = [{ x0: h.x0, x1: h.x0 }, ...row.soft.filter((q) => Math.abs(q.y - h.y) < 12 && q.x1 > h.x0 && q.x0 < h.x1), ...(row.bellies ?? []).filter((q) => Math.abs(q.y - h.y) < 12 && q.x > h.x0 && q.x < h.x1).map((q) => ({ x0: q.x - BELLY.w / 2, x1: q.x + BELLY.w / 2 })), { x0: h.x1, x1: h.x1 }].sort((a, b) => a.x0 - b.x0);
    for (let i = 1; i < cool.length; i++) if (cool[i].x0 - cool[i - 1].x1 > reach) out.push(`hot ground ${h.x0}..${h.x1}: ${Math.round(cool[i].x0 - cool[i - 1].x1)} px from ${cool[i - 1].x1} to the next place, over ${reach}: a half worn stick does not get there`);
  }
  return out;
}
/** where a big one carries: all of him, and no further than the hot ground he lies on */
export function bodyOf(q: BellyRow, hot: readonly Strip[]): { x: number; width: number } {
  const half = (BELLY.body / 2) * (q.size ?? 1), h = hot.find((o) => q.x > o.x0 && q.x < o.x1 && Math.abs(o.y - q.y) < 12), x0 = Math.max(h?.x0 ?? -Infinity, q.x - half), x1 = Math.min(h?.x1 ?? Infinity, q.x + half);
  return { x: x0, width: x1 - x0 };
}
/** `spares`: ledges that are not there yet, for the crowns */
export interface StickLaid extends StickRow { spares: readonly number[]; /** the bellies' own ledges, in their order */ bellyIds: readonly number[] }
/** the words he is told, by Dot in the game and as a line on the toy page (StickPiece.line) */
export const SAYS = { thumb: 'Flick up and leave your thumb there.', pull: 'Pull down. Higher!', low: 'Low rock. Stay low!', wait: 'Wait. Here she comes!' } as const;
export const STICK_SPARES = 16;
/** a tree: how long it grows (s); how tall and wide from a stump and from a whole stick (px); he takes a stick this near (off a tree: anywhere under its crown), this soon after it stands */
export const TREE = { /** a stick pushed in deep on its crown makes a small tree shoot up a bit (px), never over a tall one: who keeps at it gets there, who brings a fresh stick is there sooner */ shoots: 8, /** pushed in deep on its crown it springs with him, so much more (px): from a full-grown one the wall's edge was 24 px under the top of his flight, and a late hand came down beside it again and again */ springs: 36, /** ... and at its foot he is thrown so far over its crown (px) */ roots: 34, grows: 0.55, low: 98, high: 172, narrow: 130, wide: 236, reach: 60, snaps: 0.22, snapsNew: 0.12, crown: 22, /** its roots reach so far past its crown (px): in a gap a thumb held to one side bounced hard by the wall 9 px outside them, low, for good (12-28) */ beside: 46 } as const;

/**
 * WHO HAS NO STICK ANY MORE GOES BACK FOR ONE BY HIMSELF (the lead, 12-28: sitting with the leaf looked like a rest, and then he was put back). He looks round, and trots there over the floors
 * between: up and down what a hop takes him over (`hop`), across a gap no wider than `leap`. Where something higher stands in the way he trots off and the picture closes on him (`cut` s later).
 */
export const HOME = { pace: 330, /** and never longer than this on his way (s) */ most: 2.1, /** (his two jumps, one on the other, take him 185) */ hop: 176, leap: 300, over: 34, cut: 0.6, least: 50, bare: 2 } as const;
export interface HomeHop { x0: number; y0: number; x1: number; y1: number; /** a hop: so high over the higher of its two ends; 0: he runs */ up: number }
/** his way from (x, y) to (tx, ty) over `tops` (the floors, left to right or not); null: something is in the way */
export function wayHome(x: number, y: number, tx: number, ty: number, tops: ReadonlyArray<{ x0: number; x1: number; y: number }>): HomeHop[] | null {
  const way = Math.sign(tx - x) || 1, out: HomeHop[] = [], under = (at: number, from: number): number => { let y1 = Infinity; for (const f of tops) if (at >= f.x0 && at <= f.x1 && f.y > from - 420 && f.y < y1) y1 = f.y; return y1; };
  let ax = x, ay = under(x, y), from0 = x;
  // (he sits on somebody: a hop down off her first)
  if (ay - y > 14 && ay - y < 90) { from0 = x + 44 * way; const to = under(from0, ay); if (Math.abs(to - ay) > 2) return null; out.push({ x0: x, y0: y, x1: from0, y1: ay, up: HOME.over }); ax = from0; } else if (Math.abs(ay - y) > 14) return null;
  const run = (to: number, y1: number) => { if ((to - ax) * way > 0) out.push({ x0: ax, y0: ay, x1: to, y1, up: 0 }); };
  for (let at = from0; (tx - at) * way > 0; ) {
    const next = (tx - at) * way < 6 ? tx : at + 6 * way, h = under(next, ay);
    if (Math.abs(h - ay) < 2) { at = next; continue; }
    // (the edge: over a gap to its other side, if there is one near; else down it, or up)
    let to = next + 40 * way, y1 = under(to, ay);
    if (h > ay + 2) for (let d = 12; d <= HOME.leap; d += 6) { const q = under(at + d * way, ay); if (q < ay + 40) { to = at + (d + 24) * way; y1 = q; break; } }
    if (!(y1 < Infinity) || ay - y1 > HOME.hop) return null;
    if ((to - tx) * way > 0) to = tx;
    const lip = at - (y1 < ay - 2 ? 60 : 14) * way, from = (lip - ax) * way > 0 ? lip : ax;
    run(from, ay); out.push({ x0: from, y0: ay, x1: to, y1, up: HOME.over }); ax = at = to; ay = y1;
  }
  run(tx, ay);
  return Math.abs(ay - ty) < 14 ? out : null;
}
/** where he is on it, `gone` px along: feet, and whether they are off the ground */
export function homeAt(path: readonly HomeHop[], gone: number): { x: number; y: number; air: boolean; done: boolean } {
  let left = gone;
  for (const q of path) {
    const l = Math.abs(q.x1 - q.x0);
    if (left > l) { left -= l; continue; }
    const u = l ? left / l : 1, x = q.x0 + (q.x1 - q.x0) * u;
    if (!q.up) return { x, y: q.y0, air: false, done: false };
    // (one throw through both ends and a top over the higher one)
    const top = Math.min(q.y0, q.y1) - q.up, a = Math.sqrt(q.y0 - top), b = Math.sqrt(q.y1 - top), v = u * (a + b) - a;
    return { x, y: top + v * v, air: u > 0 && u < 1, done: false };
  }
  const e = path[path.length - 1];
  return { x: e.x1, y: e.y1, air: false, done: true };
}
export const homeLong = (path: readonly HomeHop[]): number => path.reduce((n, q) => n + Math.abs(q.x1 - q.x0), 0);
