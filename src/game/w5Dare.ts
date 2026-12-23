/**
 * w5Dare — the rules of 5-5's pieces (ENG-W5F): THE GOLDEN ORCHID POST (a rest he may trade for its orchid, and a wilted one he may wake by
 * giving an orchid back), TEAPOT STEAM (World 5's warm air, steady or breathing) and THE BASKET ROW (hanging baskets as small hard landings
 * between glides). Plain functions and numbers, no drawing (w5DareLook.ts) and no engine (pieces/darePiece.ts runs them; direct/lay.ts lays
 * them by `layDare`). None of it ever costs a heart. No stage id, world number, seed or x of its own.
 */
import { GLIDE } from './glide.ts';
import { airStep, flightReach, PHYS, reachGlide, SIM_DTS, TAKEOFF_SLACK, type AirBody } from './physics.ts';
import type { Platform } from './types.ts';

/** what Dot says the first time (the lead's words, 12-22, direct-55.txt; w5Lines.ts and dotTips.ts read them here) */
export const DARE_TEACH = {
  /** the first golden post in view (the lead, 12-22 10:10 AM: one card, not two) */
  post: 'A resting place! Duck to pick it, but then it\'s gone.',
  /** the first warm steam in view (the id 'w5.steam' is the old sleepy pots' line, still played by shipped stages: this is 'w5.warmSteam') */
  warmSteam: 'Warm steam! Open your leaf and ride it.',
  /** a wilted post in view, only while he carries an orchid */
  plant: 'Duck to plant one. It\'ll wake up.',
} as const;

/** the moments a level's line may wait on (lay.ts Say.on). `carried` is there only while he carries one; the others stay once they came.
 *  `rested`: put back at a post that is still his rest (whole, or woken; never Easy's bud), once he has stood there REST_SAY s */
export const DARE_MOMENTS = { taken: 'orchid:taken', taken2: 'orchid:taken2', kept: 'orchid:kept', planted: 'orchid:planted', carried: 'orchid:carried', rested: 'orchid:rested' } as const;
/** put back at a post, he has stood this long (s) before `rested` comes: the view is open on him again (engine.ts IRIS_OPEN_SECS 0.45) */
export const REST_SAY = 0.7;

// ───────────────────────────── the golden orchid post ─────────────────────────────

/** a post as a level lays it (direct/lay.ts Beat.posts): its foot at x on the floor at `floor`; `wilted`: it saves nobody until he plants */
export interface PostRow { x: number; floor: number; wilted?: true }
/** a post as the stage holds it */
export interface Post { x: number; y: number; wilted?: true }
/** whole: the golden orchid is on it, it saves him; bud: taken on Easy, it saves him once more; bare: it saves nobody; planted: woken */
export type PostPhase = 'whole' | 'bud' | 'bare' | 'planted';
export const POST_PHASES: readonly PostPhase[] = ['whole', 'bud', 'bare', 'planted'];
export interface PostState {
  phase: PostPhase;
  /** how far the taking (or the planting) has come, 0..1 */
  hold: number;
  /** how long he has stood at it, up and free (s), and whether a crouch begun now counts */
  stood: number;
  armed: boolean;
}

/**
 * the post's numbers: how near its foot (px, his middle) he must stand; how long he stands there first with no crouch (`settle` s), and how
 * long he then holds the crouch (`hold` s, the hidden ferns' own search); how fast a let-go hold drains (per s); at most `run` golden posts
 * in a row with no plain flag between; a wilted post has a real rest within `back` px before it; `flat` hard floor each side of its foot;
 * `beside`: as he holds the crouch he shuffles this far to the post's side (px), so the bloom is before him and not over his head;
 * `apart`: this clear of a thing the same stand or crouch would set off (a stump, a hidden find)
 */
export const POST = { reach: 40, settle: 0.35, hold: 0.9, drain: 1.6, run: 2, back: 1500, flat: 70, apart: 130, beside: 27 } as const;

export const newPost = (p: Pick<Post, 'wilted'>): PostState => ({ phase: p.wilted ? 'bare' : 'whole', hold: 0, stood: 0, armed: false });

export interface PostInput {
  /** his middle's distance along the floor from its foot (px, signed), and his feet's height off its floor */
  dx: number; dy: number;
  /** on the ground, not climbing, not held by anything */
  free: boolean;
  /** he crouches this step */
  duck: boolean;
  /** he walks (px/s) */
  vx: number;
  /** a golden post has saved him already (its orchid is offered only then) */
  saved: boolean;
  /** orchids in his satchel now */
  carries: number;
  easy: boolean;
}

/** is there something for a crouch to do at this post now: an orchid to pick, or a wilted post and an orchid to plant */
export const postOffers = (p: Pick<Post, 'wilted'>, s: PostState, i: Pick<PostInput, 'saved' | 'carries'>): boolean =>
  (s.phase === 'whole' && i.saved) || (!!p.wilted && s.phase === 'bare' && i.carries > 0);

/**
 * one step of a post. NEVER BY ACCIDENT: only a crouch BEGUN at the post counts, after he has stood there up and free for POST.settle s: a
 * landing with the thumb down, a crouch slid in from the side and waking there with a finger on the glass never start it, and a dip let go
 * before POST.hold s drains away. Leaving it, or leaving the ground, starts all over
 */
export function stepPost(p: Pick<Post, 'wilted'>, s: PostState, i: PostInput, dt: number): { s: PostState; did: 'took' | 'planted' | null } {
  const here = i.free && Math.abs(i.dx) <= POST.reach && Math.abs(i.dy) < 4;
  if (!here || !postOffers(p, s, i)) {
    return { s: { ...s, hold: Math.max(0, s.hold - POST.drain * dt), stood: 0, armed: false }, did: null };
  }
  if (!i.duck) {
    const stood = s.stood + dt;
    return { s: { ...s, stood, armed: s.armed || stood >= POST.settle, hold: Math.max(0, s.hold - POST.drain * dt) }, did: null };
  }
  // (a crouch before he has stood there: it waits till he is up again)
  if (!s.armed) return { s: { ...s, stood: 0 }, did: null };
  const hold = Math.min(1, s.hold + dt / POST.hold);
  if (hold < 1) return { s: { ...s, hold }, did: null };
  const done = { hold: 0, stood: 0, armed: false };
  return p.wilted ? { s: { phase: 'planted', ...done }, did: 'planted' } : { s: { phase: i.easy ? 'bud' : 'bare', ...done }, did: 'took' };
}

/** orchids picked from this stage's posts, and those he still carries (one planted is given back) */
export function orchidCount(posts: readonly Post[], st: readonly PostState[]): { picked: number; carries: number; of: number } {
  let picked = 0, planted = 0, of = 0;
  posts.forEach((p, i) => {
    if (p.wilted) planted += st[i].phase === 'planted' ? 1 : 0;
    else { of++; picked += st[i].phase === 'whole' ? 0 : 1; }
  });
  return { picked, carries: picked - planted, of };
}

/** THE STORY'S HOOK: did he end this level carrying an orchid (the stage report's `orchids`, badges.ts StageStats) */
export const carriesOrchid = (s: { orchids?: { got: number; of?: number } } | null | undefined): boolean => (s?.orchids?.got ?? 0) > 0;

type Flag = { x: number; y: number; order?: number };
type Floorish = Pick<Platform, 'x' | 'y' | 'width' | 'height' | 'type'> & { soft?: boolean; broken?: boolean; id?: number };

/** a stretch [x0, x1] at height y wholly on hard, still floor */
export function onHard(platforms: readonly Floorish[], x0: number, x1: number, y: number): boolean {
  let x = x0;
  const on = platforms.filter((q) => q.type === 'solid' && !q.soft && !q.broken && Math.abs(q.y - y) < 1).sort((a, b) => a.x - b.x);
  for (const q of on) if (q.x <= x + 0.5 && q.x + q.width > x) x = q.x + q.width;
  return x >= x1 - 0.5 && !platforms.some((q) => q.soft && Math.abs(q.y - y) < 30 && q.x < x1 && q.x + q.width > x0);
}

/**
 * the posts' faults, in words (none: they may be laid): each on hard floor POST.flat each side; POST.apart clear of anything the same stand
 * or crouch sets off, and of another rest; at most POST.run golden posts in a row with no plain flag between them (all taken, a fall must
 * not go back to the start); a wilted post with a real rest within POST.back px before it (a plain flag, or for the level's first wilted
 * post a golden one: who carries no orchid has kept it)
 */
export function postFaults(posts: readonly Post[], platforms: readonly Floorish[], flags: readonly Flag[], quiet: ReadonlyArray<{ x: number; y: number; what: string }>): string[] {
  const out: string[] = [];
  const name = (p: Post) => `the ${p.wilted ? 'wilted' : 'golden'} post at ${p.x}`;
  for (const [i, p] of posts.entries()) {
    if (!onHard(platforms, p.x - POST.flat, p.x + POST.flat, p.y)) out.push(`${name(p)}: no hard floor ${POST.flat} px each side of it (a gap, an edge or soft ground)`);
    for (const q of quiet) if (Math.abs(q.y - p.y) < 60 && Math.abs(q.x - p.x) < POST.apart) out.push(`${name(p)}: the ${q.what} at ${q.x} is within ${POST.apart} px (one crouch or stand would do both)`);
    for (const f of [...flags, ...posts.slice(i + 1)]) if (Math.abs(f.y - p.y) < 60 && Math.abs(f.x - p.x) < 2 * POST.apart) out.push(`${name(p)}: another rest stands at ${f.x}, within ${2 * POST.apart} px`);
  }
  // (in the order he meets them: every rest by its x)
  const all = [...flags.map((f) => ({ ...f, kind: 'flag' as const })), ...posts.map((p) => ({ ...p, kind: p.wilted ? ('wilted' as const) : ('gold' as const) }))].sort((a, b) => a.x - b.x);
  let run = 0, wilts = 0;
  for (const [i, r] of all.entries()) {
    if (r.kind === 'flag') run = 0;
    else if (r.kind === 'gold') {
      if (++run > POST.run) out.push(`the golden post at ${r.x} is number ${run} in a row with no plain flag between (at most ${POST.run}: with every orchid picked a fall would go too far back)`);
    } else {
      wilts++;
      const rest = all.slice(0, i).some((q) => r.x - q.x <= POST.back && (q.kind === 'flag' || (q.kind === 'gold' && wilts === 1)));
      if (!rest) out.push(`the wilted post at ${r.x} has no real rest within ${POST.back} px before it (whoever carries no orchid would fall far back)`);
    }
  }
  return out;
}

// ───────────────────────────── teapot steam ─────────────────────────────

/**
 * steam as a level lays it (direct/lay.ts Beat.steam): the column's middle `x`, the hard floor the pot stands on, and `top`, the height every
 * pour carries an open leaf to. With no `breath` it is a STEADY pot. `breath`: it BREATHES: `rest` s quiet (at least STEAM.restMin), the lid
 * rattles, it pours; `high`: a pour first swells to this height, then settles to `top` (in early he rides high, in late low); `offset` s into
 * its cycle at the start (two pots out of step). `flip`: the pot stands right of its column, not left
 */
export interface SteamRow { x: number; floor: number; top: number; high?: number; breath?: { rest: number; offset?: number }; flip?: true }
export interface Steam {
  x: number; x0: number; x1: number; floor: number; top: number; high: number; flip?: true;
  breath?: { rest: number; rattle: number; rise: number; high: number; ease: number; low: number; thin: number; sink: number; offset: number };
}
/**
 * the steam's numbers: the column's width (Easy wider), the least rise worth a leaf, the least rest, the lid's rattle (Easy longer), the
 * pour's rise, its ease from high to low, how long it stays low, its sink, and the spare on every ride (s: a falling leaf takes about 1.4 s more than its
 * height at full speed to be turned and carried, measured in the engine). The LIFT is the warm air's own
 * (glide.ts GLIDE.lift, liftMax). `clear`: a high road is at least this far over the low one; `hover` and `slack`: the level check's (px)
 */
export const STEAM = { w: 200, wEasy: 250, riseMin: 160, restMin: 1, rattle: 1.2, rattleEasy: 1.8, hops: 5, rise: 0.5, ease: 1, low: 1, sink: 0.6, spare: 1.7, clear: 80, hover: 36, slack: 30 } as const;
/** how long an open leaf takes from the pot's floor up to y (s), with the spare */
const ride = (floor: number, y: number) => (floor - y) / GLIDE.liftMax + STEAM.spare;

/**
 * a row's steam on its setting. The times are worked out here, never written by a level: the high swell lasts a whole ride to `high`, and THE
 * THINNING lasts a whole ride to `top`: whoever is in the column when the steam starts to thin is still carried up to `top`, and then has a
 * whole leaf (the lift gives it back): a pot that rests never drops anyone who had not seen it thin first
 */
export function steamOf(r: SteamRow, easy: boolean): Steam {
  const w = easy ? STEAM.wEasy : STEAM.w, high = r.high ?? r.top;
  return {
    x: r.x, x0: r.x - w / 2, x1: r.x + w / 2, floor: r.floor, top: r.top, high, ...(r.flip ? { flip: true as const } : {}),
    ...(r.breath ? {
      breath: {
        rest: r.breath.rest, rattle: easy ? STEAM.rattleEasy : STEAM.rattle, rise: STEAM.rise, high: high < r.top ? ride(r.floor, high) : 0, ease: high < r.top ? STEAM.ease : 0,
        low: STEAM.low, thin: ride(r.floor, r.top), sink: STEAM.sink, offset: r.breath.offset ?? 0,
      },
    } : {}),
  };
}
export const steamPeriod = (s: Steam): number => (s.breath ? s.breath.rest + s.breath.rattle + s.breath.rise + s.breath.high + s.breath.ease + s.breath.low + s.breath.thin + s.breath.sink : 0);

/** everything a pot remembers (ROOM-RESTART: one state, its own clock from 0): its clock, and the puff his opened leaf gave (0..1, drawn) */
export interface SteamState { t: number; puff: number; riding: boolean }
export const newSteam = (_s: Steam): SteamState => ({ t: 0, puff: 0, riding: false });
export const stepSteam = (st: SteamState, riding: boolean, dt: number): SteamState => ({ t: st.t + dt, puff: riding && !st.riding ? 1 : Math.max(0, st.puff - dt * 1.6), riding });

export type SteamPhase = 'steady' | 'rest' | 'rattle' | 'pour' | 'thin' | 'sink';
/**
 * where a pot is `t` s into its own clock: its phase, how far into it (0..1), the height the column lifts to now (`top`; the floor when it
 * lifts nobody), how thick the steam is (0..1, drawn) and how long before it starts to thin (s; Infinity: steady)
 */
export function steamAt(s: Steam, t: number): { phase: SteamPhase; u: number; top: number; k: number; left: number } {
  const b = s.breath;
  if (!b) return { phase: 'steady', u: 0, top: s.top, k: 1, left: Infinity };
  let c = (t + b.offset) % steamPeriod(s);
  if (c < b.rest) return { phase: 'rest', u: c / b.rest, top: s.floor, k: 0, left: 0 };
  if ((c -= b.rest) < b.rattle) return { phase: 'rattle', u: c / b.rattle, top: s.floor, k: 0, left: 0 };
  c -= b.rattle;
  const pour = b.rise + b.high + b.ease + b.low;
  if (c < pour) {
    const left = pour - c, u = c / pour;
    if (c < b.rise) return { phase: 'pour', u, top: s.floor + (s.high - s.floor) * (c / b.rise), k: c / b.rise, left };
    const e = b.ease ? Math.max(0, Math.min(1, (c - b.rise - b.high) / b.ease)) : 1;
    return { phase: 'pour', u, top: s.high + (s.top - s.high) * e * e * (3 - 2 * e), k: 1, left };
  }
  if ((c -= pour) < b.thin) return { phase: 'thin', u: c / b.thin, top: s.top, k: 1 - 0.6 * (c / b.thin), left: 0 };
  c -= b.thin;
  return { phase: 'sink', u: c / b.sink, top: s.top + (s.floor - s.top) * (c / b.sink), k: 0.4 * (1 - c / b.sink), left: 0 };
}
/**
 * the lid's hops while a pot rattles (0..1 through it): which hop it is (they come quicker and quicker, STEAM.hops in all) and how far through
 * it (0..1). The eye and the ear share it: the lid jumps, a puff bursts from the spout and the china taps on the same beat
 */
export function lidHop(u: number): { n: number; q: number } {
  const v = ((u + u * u) / 2) * STEAM.hops, n = Math.min(STEAM.hops - 1, Math.floor(v));
  return { n, q: Math.min(1, v - n) };
}
/** is (x, y) in the lifting steam `t` s into the pot's clock */
export function steamLifts(s: Steam, t: number, x: number, y: number): boolean {
  if (x < s.x0 || x > s.x1 || y > s.floor) return false;
  const at = steamAt(s, t);
  return at.phase !== 'rest' && at.phase !== 'rattle' && y >= at.top;
}
/** the steam as warm air for the level checks (levelCheck.ts drafts): up to `high`, which every pour holds for a whole ride from the pot's
 *  own floor (steamOf), so whoever waits for a pour can always get there */
export const steamDraft = (s: Steam) => ({ x0: s.x0, x1: s.x1, top: s.high, bottom: s.floor });

/** how far an open leaf drifts out of the steam's top onto a floor `drop` px under where he hangs (px; the level check's own flight) */
const drift = (drop: number): number => Math.min(...SIM_DTS.map((dt) => flightReach(-drop, { v0: 0, vx: PHYS.maxRun, dbl: false, dt, glide: true })));

/**
 * the steam's faults, in words (none: it may be laid): inside the world, worth a leaf, on hard floor under its whole width, nothing solid in
 * its column up to its highest, a high road well over the low one and only on a pot that breathes, a rest long enough to be a rest, clear of
 * another column; and from ANY spot in the column, let go at the low top, an open leaf reaches a floor other than the pot's own
 */
export function steamFaults(all: readonly Steam[], platforms: readonly Floorish[], world: { width: number; height: number }): string[] {
  const out: string[] = [];
  for (const [i, s] of all.entries()) {
    const at = `the steam at ${s.x}`;
    if (s.x0 < 0 || s.x1 > world.width || s.high < 0 || s.floor > world.height) out.push(`${at} is outside the world`);
    if (s.floor - s.top < STEAM.riseMin) out.push(`${at} rises ${s.floor - s.top} px, under ${STEAM.riseMin} (no ride)`);
    if (s.high > s.top || (s.high < s.top && s.top - s.high < STEAM.clear)) out.push(`${at}: its high (${s.high}) is not ${STEAM.clear} px over its top (${s.top})`);
    if (s.high < s.top && !s.breath) out.push(`${at}: a steady pot has one height (high needs breath)`);
    if (s.breath && !(s.breath.rest >= STEAM.restMin)) out.push(`${at}: its rest ${s.breath.rest} s is under ${STEAM.restMin} s`);
    if (!onHard(platforms, s.x0, s.x1, s.floor)) out.push(`${at}: no hard floor at ${s.floor} under all of its width (${s.x0}..${s.x1})`);
    const shut = platforms.find((p) => !p.broken && p.x < s.x1 && p.x + p.width > s.x0 && p.y < s.floor - 1 && p.y + p.height > s.high);
    if (shut) out.push(`${at}: a solid at x ${shut.x} y ${shut.y} stands in its column`);
    for (const q of all.slice(i + 1)) if (q.x0 < s.x1 && q.x1 > s.x0 && q.high < s.floor && q.floor > s.high) out.push(`${at}: it shares its air with the steam at ${q.x}`);
    const hang = s.top + STEAM.hover;
    const spans = platforms.filter((p) => !p.broken && p.type !== 'bouncy' && p.y - hang >= 10 && p.y < s.floor - 1).map((p) => {
      const r = Math.max(0, drift(p.y - hang) * 0.97 - STEAM.slack);
      return [p.x - r, p.x + p.width + r] as const;
    });
    let lost: number | null = null;
    for (let x = s.x0; x <= s.x1 && lost === null; x += 10) if (!spans.some(([a, b]) => x >= a && x <= b)) lost = x;
    if (lost !== null) out.push(`${at}: from x ${lost} at its low top (${s.top}) an open leaf reaches no ledge: a rest would drop him`);
  }
  return out;
}

// ───────────────────────────── the basket row ─────────────────────────────

/**
 * hanging orchid baskets over a gap (direct/lay.ts Beat.basketRows): from the ledge's lip `from` to the far ledge's lip `to`, a small hard
 * landing at each of `baskets` (its middle x, its rim's y), at different heights, petals strung on the leaf's own arc into each hop (`petals`:
 * false for none)
 */
export interface BasketRow { from: { x: number; floor: number }; baskets: Array<{ x: number; y: number }>; to: { x: number; floor: number }; petals?: false }
export interface Basket { x: number; y: number; w: number; id: number }
/** a basket's width (Easy wider) and depth (px); `share`: how much of the leaf's reach (one jump, held) a hop may ask on each setting;
 *  `skip`: the landing after the next lies within this much of the leaf's reach on BOTH jumps: a child who sails right over a basket still
 *  comes down on the one after it (the toy bar's kid, seed 6, fell 50 px short three times); `step`: neighbours stand at least this much higher or lower; `room`: open air over a rim (px); `apart`: petals on the arc (petals.ts) */
export const BASKET = { w: 120, wEasy: 150, h: 26, share: 0.97, shareEasy: 0.85, skip: 0.8, step: 24, room: 150, apart: 155, petalUp: 26 } as const;

/** the hops of a row, lip to rim to lip: from (x, y) and to the near edge, the middle and the height he lands on; `dir` the way it goes */
export function basketHops(r: BasketRow, w: number): Array<{ x: number; y: number; near: number; mid: number; ty: number; dir: 1 | -1 }> {
  const dir: 1 | -1 = r.to.x >= r.from.x ? 1 : -1;
  const out: ReturnType<typeof basketHops> = [];
  let x = r.from.x, y = r.from.floor;
  for (const b of r.baskets) {
    out.push({ x, y, near: b.x - (dir * w) / 2, mid: b.x, ty: b.y, dir });
    x = b.x + (dir * w) / 2;
    y = b.y;
  }
  out.push({ x, y, near: r.to.x, mid: r.to.x + dir * 60, ty: r.to.floor, dir });
  return out;
}

/** the leaf's natural arc from a lip onto a landing: one running jump, Jump held, the leaf open as he falls, at the speed that comes down on
 *  its middle; his feet each step ([] when no speed does) */
export function leafArc(h: { x: number; y: number; mid: number; ty: number; dir: 1 | -1 }): Array<{ x: number; y: number }> {
  const dt = 1 / 30;
  let best: Array<{ x: number; y: number }> = [], off = Infinity;
  for (let vx = 60; vx <= PHYS.maxRun; vx += 5) {
    const b: AirBody = { x: 0, y: 0, vx, vy: -PHYS.jumpV };
    const pts = [{ x: h.x, y: h.y }];
    let fall = 0, left: number = GLIDE.maxTime;
    for (let i = 0; i < 150; i++) {
      const x0 = b.x, y0 = b.y;
      airStep(b, dt, 1, true);
      Object.assign(b, { x: x0, y: y0, vx });
      fall = b.vy > GLIDE.minFall ? fall + dt : 0;
      if (fall >= GLIDE.onset && left > 0) { left -= dt; if (b.vy > GLIDE.fallSpeed) b.vy = Math.max(GLIDE.fallSpeed, b.vy - GLIDE.brake * dt); }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      pts.push({ x: h.x + h.dir * b.x, y: h.y + b.y });
      if (b.vy > 0 && h.y + b.y >= h.ty) break;
    }
    const miss = Math.abs(pts[pts.length - 1].x - h.mid);
    if (miss < off) { off = miss; best = pts; }
  }
  return off <= 40 ? best : [];
}
/** the petals of one hop, on that arc: BASKET.apart px between them, never over the lip or the landing's own rim */
export function arcPetals(h: Parameters<typeof leafArc>[0]): Array<{ x: number; y: number }> {
  const arc = leafArc(h);
  if (!arc.length) return [];
  const span = Math.abs(h.mid - h.x), n = Math.max(1, Math.min(2, Math.floor((span - 60) / BASKET.apart)));
  return Array.from({ length: n }, (_, k) => {
    const want = n === 1 ? span / 2 : (span - 60 - BASKET.apart) / 2 + 30 + k * BASKET.apart;
    const q = arc.reduce((a, p) => (Math.abs(Math.abs(p.x - h.x) - want) < Math.abs(Math.abs(a.x - h.x) - want) ? p : a));
    return { x: Math.round(q.x), y: Math.round(q.y - BASKET.petalUp) };
  });
}

/**
 * a basket row's faults, in words (none: it may be laid): both lips are floors' ends; two baskets or more; every hop within the leaf's reach
 * on its setting (one held jump: the second jump is his spare); neighbours at different heights; open air over and around every rim
 */
export function basketFaults(r: BasketRow, platforms: readonly Floorish[], own: ReadonlySet<number>, easy: boolean): string[] {
  const out: string[] = [];
  const w = easy ? BASKET.wEasy : BASKET.w, at = `the basket row from ${r.from.x} to ${r.to.x}`;
  const dir = r.to.x >= r.from.x ? 1 : -1;
  const ends = (x: number, y: number, side: number) => platforms.some((q) => q.type === 'solid' && !q.soft && Math.abs(q.y - y) < 1 && Math.abs((side > 0 ? q.x + q.width : q.x) - x) < 1);
  if (!ends(r.from.x, r.from.floor, dir)) out.push(`${at}: no hard floor at ${r.from.floor} ends at its start`);
  if (!ends(r.to.x, r.to.floor, -dir)) out.push(`${at}: no hard floor at ${r.to.floor} begins at its end`);
  if (r.baskets.length < 2) out.push(`${at}: ${r.baskets.length} basket(s) is not a row (two or more)`);
  const hops = basketHops(r, w);
  hops.slice(1).forEach((n, i) => {
    const h = hops[i], far = (n.near - h.x) * h.dir, most = reachGlide(h.y - n.ty, true) * BASKET.skip;
    if (far > most) out.push(`${at}: flown over from ${h.x} on both jumps, the landing at ${h.near} leaves him short of ${n.near} (${Math.round(far)} px, over ${Math.round(most)})`);
  });
  for (const h of hops) {
    const gap = (h.near - h.x) * h.dir;
    const reach = reachGlide(h.y - h.ty, false) * (easy ? BASKET.shareEasy : BASKET.share) - TAKEOFF_SLACK;
    if (gap < 40) out.push(`${at}: no gap before the landing at ${h.near}`);
    else if (!(gap <= reach)) out.push(`${at}: the hop from ${h.x} to ${h.near} (${Math.round(gap)} px, ${h.y - h.ty} up) is past the leaf's ${Math.round(reach)}`);
  }
  r.baskets.forEach((b, i) => {
    const next = r.baskets[i + 1];
    if (next && Math.abs(next.y - b.y) < BASKET.step) out.push(`${at}: the baskets at ${b.x} and ${next.x} hang at one height (${BASKET.step} px apart at least)`);
    const shut = platforms.find((q) => !own.has(q.id ?? -1) && !q.broken && q.x < b.x + w / 2 && q.x + q.width > b.x - w / 2 && q.y < b.y + BASKET.h + 40 && q.y + q.height > b.y - BASKET.room);
    if (shut) out.push(`${at}: the basket at ${b.x} has a solid at x ${shut.x} y ${shut.y} in its air`);
  });
  return out;
}

// ───────────────────────────── laying them ─────────────────────────────

/** what the stage holds of these pieces (GeneratedStage.dare) */
export interface DareLaid { posts: Post[]; steams: Steam[]; baskets: Basket[] }

/** what the maker lends (direct/lay.ts layRows): its lists, and its own ways to add a platform and a petal */
export interface DareMaker {
  easy: boolean;
  world: { width: number; height: number };
  platforms: readonly Platform[];
  flags: readonly Flag[];
  quiet: ReadonlyArray<{ x: number; y: number; what: string }>;
  platform(p: Omit<Platform, 'id'>): number;
  petal(x: number, y: number): void;
}
type DareBeat = { posts?: PostRow[]; steam?: SteamRow[]; basketRows?: BasketRow[] };

/** lay every beat's posts, steam and basket rows, and THROW (in words) on any fault; undefined when a level has none */
export function layDare(id: string, beats: readonly DareBeat[], m: DareMaker): DareLaid | undefined {
  const posts: Post[] = beats.flatMap((b) => (b.posts ?? []).map((r) => ({ x: r.x, y: r.floor, ...(r.wilted ? { wilted: true as const } : {}) })));
  const steams = beats.flatMap((b) => (b.steam ?? []).map((r) => steamOf(r, m.easy)));
  const rows = beats.flatMap((b) => b.basketRows ?? []);
  if (!posts.length && !steams.length && !rows.length) return undefined;
  const w = m.easy ? BASKET.wEasy : BASKET.w;
  const baskets: Basket[] = rows.flatMap((r) => r.baskets.map((b) => ({
    x: b.x, y: b.y, w, id: m.platform({ x: b.x - w / 2, y: b.y, width: w, height: BASKET.h, type: 'solid', style: 'log', art: 'kit' } as Omit<Platform, 'id'>),
  })));
  const own = new Set(baskets.map((b) => b.id));
  const bad = [...postFaults(posts, m.platforms, m.flags, m.quiet), ...steamFaults(steams, m.platforms, m.world), ...rows.flatMap((r) => basketFaults(r, m.platforms, own, m.easy))];
  if (bad.length) throw new Error(`direct level ${id}: ${bad.join('; ')}`);
  for (const r of rows) if (r.petals !== false) for (const h of basketHops(r, w)) for (const q of arcPetals(h)) m.petal(q.x, q.y);
  return { posts, steams, baskets };
}
