/**
 * THE POLITE CHAIRS (World 5, 5-2; ENG-W5C; w5-plan piece 4): grandmother's footsteps with armchairs. The rules only, pure (no canvas, no
 * engine): w5ChairsPlay.ts runs them in a stage, w5ChairsLook.ts draws them, lay.ts lays them (Beat.chairs, Beat.dining, Beat.cushions).
 *
 *   beside    a chair waits BESIDE the path (not solid, no cost) and bows as he passes: walking right through, nobody is ever caught
 *   dawdle    he dawdles with his back to it: on the room's beat it hops out behind him, its seat toward him, and creeps up, a hop a beat
 *   look      he FACES it: it freezes in whatever silly pose it was in and pretends to be furniture (caught mid-hop, it comes down first);
 *             he turns away, and after a moment (longer on Easy) it creeps again
 *   the seat  right behind him, it bows for a beat (the warning), then slides its seat under his feet. The seat is SOFT ground
 *             (w5Kit.ts SOFT and stepSoft, unchanged): 0.4 s to walk off, or he sits till he wiggles free, and is popped off at its FRONT.
 *             At most ONE catch a stretch. Walking into its front puts him on the seat too. Never a heart. A chair that has sat him takes an
 *             embarrassed hop back, off the road for good: no chair ever sits him twice (a ladder's chair may come out again)
 *   the back  hard carved wood: its top is a safe step for as long as he likes
 *   fair      it moves only behind his back; never while he is in the air near it, on it, or sat; never past its stretch; never so near
 *             that a chair on his other side would shut him in (CHAIRS.pocket)
 *   carry     (a row's `carry`, Normal only) once he is sat it politely hops BACK with him, a hop a beat, to where it started, and tips him out
 *             there: free fast, he loses a hop; slowly, all of it. Never off its stretch, so never off an edge or past a flag
 *   lip       (a row's `lip`) a chair on the ledge OVER a ladder: he keeps it still from below by facing it; his back turned, it creeps to the
 *             edge, its seat where he must land. That seat tosses him back down, and it hops back to where it started: the next try is open
 *   ladder    a stretch may end under a ledge too high to jump (5-2's "bring a chair"): a chair that follows him there always stops where
 *             its wooden back is a good step up to it, and stays for good; if he waits long enough it comes even while watched
 *
 * Every number is the rule, never a level's: px over the floor, px along it, seconds.
 */

const W = 78, BACK_W = 30, SEAT_UP = 34, BACK_UP = 84;
export const CHAIRS = {
  /** the ONE slow beat the whole room shares (s): every chair bobs on it, and hops only on it */
  beat: 1.1,
  /** its body: this wide, its wooden back this wide at the far end from its seat; the seat's top and the back's top over the floor. The seat
   *  is over the lip's hoist (FORGIVE.mantle 26: only this piece puts him on it), the back's top under a plain hop's rise (JUMP_RISE ~108) */
  w: W, backW: BACK_W, seatUp: SEAT_UP, backUp: BACK_UP,
  /** the seat's middle from the chair's, toward its front */
  seatMid: BACK_W / 2,
  /** a hop's length (px): near him, and when he is more than `farFrom` ahead. A hop a beat at most: 87 px/s, under a third of his run (285) */
  hop: 56, farHop: 96, farFrom: 240,
  /** a hop's time in the air (s) and its drawn height (px) */
  hopT: 0.4, arc: 26,
  /** a hop every this many beats */
  every: { normal: 1, easy: 2 },
  /** after he looks away it stays furniture this much longer (s) */
  after: { normal: 0.5, easy: 1.4 },
  /** slower than this (px/s) on its floor is dawdling, and this long of it with his back turned brings a chair out from beside the path */
  dawdleV: 120, dawdle: 0.6,
  /** stopped this long (s) with his back turned: the seat may come */
  still: 0.3,
  /** how far along the floor a chair follows him, and how far off he sees it (px) */
  follow: 620, sight: 900,
  /** it stops this short of him (its front to his side) before it bows and slides its seat under him, and from no further than `slide` */
  stand: 12, slide: 100,
  /** his body's half width (px; engine.ts's side-wall `half`) */
  half: 19,
  /** bark needed past each end of a stretch (px): room to stand, to be popped off onto, and never pinned (no wall, no gap, no soft) */
  bark: 110,
  /** with a chair on the road this close on his other side (px, body to body), none comes nearer than this on this side: one way is open */
  pocket: 240,
  /** two chairs on one stretch keep this far apart (px) */
  apart: 24,
  /** he is in the air within this of it (px, middles): it does not move along the floor */
  air: 200,
  /** a chair that sat him takes an embarrassed hop back beside the path, up to this far (px) */
  sorry: 90,
  /** it bows as he passes within this (px), for this long (s) */
  bowAt: 90, bow: 0.9,
  /** drawn this far up the bank while it waits beside the path (px): its feet in the grass behind the path, never over it */
  beside: 6,
  /** a stump's spot (STUMP.reach either side) and his body: near him, no chair rests on it, so the find is never blocked */
  stump: 46 + 19,
  /** how many silly poses it freezes in */
  poses: 3,
  /** clear over its back's top along a stretch (px): Pokey (89) standing on it and a hand more */
  headroom: 110,
} as const;

/** the ledge a chair is a ladder to: the clear floor between its front and the ledge's face where it stops (his body and a half: he is
 *  never pinned there), how near the face he waits (px), when the level's hint is said (s), and when it comes even while watched (s) */
export const LADDER = {
  clear: 64, near: 260, hint: 8, anyway: 12,
  /** he stands in the way of its last step: this far short (px) is there too (the ledge heights are flown from here as well) */
  slack: 30,
  /** the ledge's top over the floor (px), lowest and highest, FLOWN in the real engine (w5ChairsLadder.test.ts holds them): on Normal no
   *  jump of his from the floor gets up there and the wooden back's double jump does; on Easy a good double jump makes it too */
  ledge: { normal: [206, 236], easy: [130, 188] },
} as const;

/** the chair on the ledge over a ladder: with its front nearer the edge than this (px) there is no room to stand before it, and whoever comes up
 *  is tossed; how high under the ledge's top his feet may be and still have come up (px; the lip's hoist is 26); the toss's time (s) and arc
 *  (px), and how far out from the ledge's face it sets him down (px: into LADDER.clear, clear of a chair under the ledge) */
export const LIP = { room: 54, under: 30, toss: 0.55, arc: 40, out: 32 } as const;

export type ChairPhase = 'beside' | 'stand' | 'tell' | 'hop';
export type HopKind = 'out' | 'creep' | 'turn' | 'seat' | 'sorry' | 'sheepish' | 'carry' | 'home';

/** a stretch of chairs on one hard floor (its top at `y`): their bodies never leave x0..x1 */
export interface ChairStretch {
  x0: number;
  x1: number;
  y: number;
  /** each chair's middle at the start */
  at: number[];
  /** they start on the road, not beside it, their seats opening this way */
  lane?: 'left' | 'right';
  /** chairs that NEVER move and never bow: the very same picture as one that creeps, to look at (5-9); hopped over, stood on and sat in alike */
  still?: true;
  /** false: they never bow as he passes (they still move): beside a `still` one nothing gives them away (5-9) */
  bow?: false;
  /** once he is sat it hops back with him to where it started, and tips him out (Normal; on Easy it stays where it is) */
  carry?: true;
  /** one chair on the ledge over a ladder, its seat (`lane`) toward the edge: he holds it still from below by facing it */
  lip?: true;
  /** Dot's line the first time a lip chair tosses him (once a stage: rows with the same words share it) */
  say?: string;
  /** the ledge it ends under: its face's x and its top's y (LADDER) */
  ladder?: { x: number; y: number; say?: string; thanks?: string };
  /** the card the last chair holds out as he nears it (5-2's napkin) */
  card?: string;
  /** the middles of the find stumps on it */
  stumps?: number[];
  id?: string;
  /** each chair's platforms, laid by lay.ts */
  ids?: Array<{ seat: number; back: number }>;
}

export interface ChairState {
  /** its middle, and the way its seat opens */
  x: number;
  face: -1 | 1;
  phase: ChairPhase;
  /** seconds in this phase */
  t: number;
  /** a hop under way: what for, and from where to where */
  hop: HopKind;
  from: number;
  to: number;
  /** he turned round while it was in the air: it wobbles as it comes down */
  startled: boolean;
  /** seconds since he last faced it */
  away: number;
  /** the silly pose it holds (0: standing straight) */
  pose: number;
  /** bow left (s), and whether he is inside its bow reach */
  bow: number;
  met: boolean;
  /** at its ladder spot, for good */
  latched: boolean;
  /** he was in its seat last frame; and it has sat him: it stays off the road (but a ladder's) */
  had: boolean;
  sorry: boolean;
  /** how many times its seat has taken him (a `still` one pops him onto its wooden back every second time: on his way, never a loop) */
  sits: number;
}

/** EVERYTHING a stretch remembers (newStretch makes it; a room's restart is a new one: ROOM-RESTART) */
export interface StretchState {
  /** its own clock, from 0 (s): the beat is read from it, so every chair on it (and on every stretch started with it) hops together */
  t: number;
  chairs: ChairState[];
  /** a chair he overlaps (put down in it) is not solid till he is clear of it; the last time he stood on a ladder's back; thanked for it */
  ghost: boolean[];
  onBack: number;
  thanked: boolean;
  /** the setting it last stepped on (its drawing's crouch) */
  easy: boolean;
  /** a seat has been slid under him on this stretch (once is all) */
  caught: boolean;
  /** how long he has dawdled, stood still, and waited by the ladder's ledge without a chair under it (s) */
  dawdle: number;
  still: number;
  wait: number;
  /** a lip chair on its way back to where it started, and how many times it has tossed him down */
  back: boolean;
  tossed: number;
}

export interface ChairInput {
  /** his middle, feet, speed along the floor, thumb, the way he faces, and whether he stands on something (not climbing) */
  mid: number;
  feet: number;
  vx: number;
  steer: -1 | 0 | 1;
  facing: -1 | 1;
  grounded: boolean;
  /** a soft seat has him (sinking in, held, popping off), and which of this stretch's chairs it is (-1 none of them) */
  held: boolean;
  seat: number;
  easy: boolean;
  /** the silk is on him to the full: not sinking in, not popping off (a `carry` chair may go) */
  sat?: boolean;
}

export interface ChairEvents {
  /** hops that landed on the road this frame, and whether one of them came at him (Dot's line) */
  landed: number;
  crept: boolean;
  /** the chair whose seat is under his feet from this frame (-1 none) */
  seated: number;
  /** a chair began its warning bow behind him */
  told: boolean;
  /** the chair that has carried him all the way back: it tips him out (-1 none) */
  tipped: number;
}

/** the ladder's side (1: the ledge is at the right end) and the middle a chair stops at under it */
export const ladderDir = (s: ChairStretch): -1 | 1 => (s.ladder && s.ladder.x < (s.x0 + s.x1) / 2 ? -1 : 1);
export const ladderStop = (s: ChairStretch): number => s.ladder!.x - ladderDir(s) * (LADDER.clear + W / 2);

export const newStretch = (s: ChairStretch): StretchState => ({
  t: 0, ghost: s.at.map(() => false), onBack: -99, thanked: false, easy: false,
  chairs: s.at.map((x) => ({
    x, face: s.lane === 'right' ? 1 : -1, phase: s.lane ? 'stand' : 'beside', t: 0, hop: 'creep', from: x, to: x, startled: false, away: 0, pose: 0, bow: 0, met: false, latched: false, had: false, sorry: false, sits: 0,
  })),
  caught: false, dawdle: 0, still: 0, wait: 0, back: false, tossed: 0,
});

/** a lip chair's edge: its x, the way into the ledge from it, and how far its seat's front stands from it (px) */
export const lipEdge = (s: ChairStretch): { x: number; d: -1 | 1 } => (s.lane === 'right' ? { x: s.x1, d: -1 } : { x: s.x0, d: 1 });
export const lipGap = (s: ChairStretch, c: Pick<ChairState, 'x'>): number => { const e = lipEdge(s); return (c.x - e.x) * e.d - W / 2; };

/** a chair's seat and wooden back where it stands: [x0, x1] and their tops */
export function chairParts(s: Pick<ChairStretch, 'y'>, c: Pick<ChairState, 'x' | 'face'>): { seat: { x0: number; x1: number; y: number }; back: { x0: number; x1: number; y: number } } {
  const l = c.x - W / 2, r = c.x + W / 2;
  return c.face > 0
    ? { back: { x0: l, x1: l + BACK_W, y: s.y - BACK_UP }, seat: { x0: l + BACK_W, x1: r, y: s.y - SEAT_UP } }
    : { seat: { x0: l, x1: r - BACK_W, y: s.y - SEAT_UP }, back: { x0: r - BACK_W, x1: r, y: s.y - BACK_UP } };
}

/** how many beats of the room have gone by, and how far through this one (0..1) */
export const beatAt = (t: number): { n: number; u: number } => { const k = t / CHAIRS.beat; return { n: Math.floor(k + 1e-6), u: k - Math.floor(k + 1e-6) }; };

/** he faces it, on or over its floor and near enough to see it */
export const watched = (s: Pick<ChairStretch, 'y'>, c: Pick<ChairState, 'x'>, inp: Pick<ChairInput, 'mid' | 'feet' | 'facing'>): boolean =>
  (c.x - inp.mid) * inp.facing >= 0 && Math.abs(c.x - inp.mid) <= CHAIRS.sight && Math.abs(inp.feet - s.y) <= 400;

/** the clear floor between its body and his side, on the side of it he is on (negative: they overlap) */
export const chairGap = (x: number, mid: number): number => Math.abs(mid - x) - W / 2 - CHAIRS.half;

/** on the road: in his way, and a body the others keep clear of */
export const onRoad = (c: Pick<ChairState, 'phase'>): boolean => c.phase !== 'beside';

/** how far chair `i` may go toward `d` from where it stands (px, never negative): its stretch, its ladder spot, the other chairs */
function room(s: ChairStretch, st: StretchState, i: number, d: -1 | 1): number {
  const c = st.chairs[i];
  let lim = d > 0 ? s.x1 - W / 2 : s.x0 + W / 2;
  if (s.ladder && ladderDir(s) === d) lim = d > 0 ? Math.min(lim, ladderStop(s)) : Math.max(lim, ladderStop(s));
  st.chairs.forEach((o, k) => {
    if (k === i || !onRoad(o)) return;
    // (one in the air counts where it is and where it is going)
    for (const ox of o.phase === 'hop' ? [o.x, o.to] : [o.x]) if ((ox - c.x) * d > 0) {
      const at = ox - d * (W + CHAIRS.apart);
      lim = d > 0 ? Math.min(lim, at) : Math.max(lim, at);
    }
  });
  return Math.max(0, (lim - c.x) * d);
}

/** where a chair comes onto the road from beside it: at its own x, or slid back behind him so it never lands on him; null: no room */
function outSpot(s: ChairStretch, st: StretchState, i: number, mid: number): number | null {
  const c = st.chairs[i], d = (mid >= c.x ? 1 : -1) as -1 | 1;
  const clear = mid - d * (CHAIRS.half + CHAIRS.stand + W / 2);
  let x = d > 0 ? Math.min(c.x, clear) : Math.max(c.x, clear);
  if (s.ladder) x = ladderDir(s) > 0 ? Math.min(x, ladderStop(s)) : Math.max(x, ladderStop(s));
  if (x - W / 2 < s.x0 || x + W / 2 > s.x1) return null;
  const hit = st.chairs.some((o, k) => k !== i && onRoad(o) && [o.x, o.phase === 'hop' ? o.to : o.x].some((ox) => Math.abs(ox - x) < W + CHAIRS.apart));
  return hit ? null : x;
}

/** a chair on the road stands on his other side, near enough to shut him in with one coming from `d`'s far side */
const pocketed = (st: StretchState, i: number, mid: number, d: -1 | 1): boolean =>
  st.chairs.some((o, k) => k !== i && onRoad(o) && (o.x - mid) * d > 0 && chairGap(o.x, mid) < CHAIRS.pocket);

const start = (c: ChairState, hop: HopKind, to: number) => Object.assign(c, { phase: 'hop', t: 0, hop, from: c.x, to, startled: false, pose: 0 });

/** one frame of a stretch (pure) */
export function stepChairs(s: ChairStretch, st0: StretchState, inp: ChairInput, dt: number): { st: StretchState; ev: ChairEvents } {
  const st: StretchState = { ...st0, t: st0.t + dt, easy: inp.easy, ghost: [...st0.ghost], chairs: st0.chairs.map((c) => ({ ...c, t: c.t + dt })) };
  const ev: ChairEvents = { landed: 0, crept: false, seated: -1, told: false, tipped: -1 };
  const C = CHAIRS;
  const mode = inp.easy ? 'easy' : 'normal';
  const onFloor = inp.grounded && Math.abs(inp.feet - s.y) < 4;
  const here = inp.mid > s.x0 - C.follow && inp.mid < s.x1 + C.follow;
  const stopped = Math.abs(inp.vx) < 20 && inp.steer === 0;
  st.dawdle = onFloor && here && !inp.held && Math.abs(inp.vx) < C.dawdleV ? st.dawdle + dt : 0;
  st.still = onFloor && !inp.held && stopped ? st.still + dt : 0;
  const latched = st.chairs.some((c) => c.latched);
  const atLedge = !!s.ladder && onFloor && !inp.held && Math.abs(inp.mid - s.ladder.x) < LADDER.near && (s.ladder.x - inp.mid) * ladderDir(s) > 0;
  if (atLedge && !latched) st.wait += dt;
  const anyway = atLedge && !latched && st.wait >= LADDER.anyway;

  const b = beatAt(st.t), was = beatAt(st0.t);
  const beat = b.n !== was.n;
  // (by the ledge it is wanted, not feared: it comes a hop every beat, on Easy too)
  const hopBeat = beat && (atLedge || b.n % C.every[mode] === 0);

  if (s.lip) return { st: stepLip(s, st, inp, dt, beat && b.n % C.every[mode] === 0, ev), ev };
  if (s.still) {
    // (furniture, for good: it only bobs on the beat as the others do while his back is turned)
    for (const c of st.chairs) c.away = watched(s, c, inp) ? 0 : c.away + dt;
    return { st, ev };
  }

  // each chair: is he looking, has he passed, and the hop it is in
  st.chairs.forEach((c, i) => {
    const looked = watched(s, c, inp);
    c.away = looked ? 0 : c.away + dt;
    c.bow = Math.max(0, c.bow - dt);
    const by = Math.abs(inp.mid - c.x) < C.bowAt && Math.abs(inp.feet - s.y) < 200;
    if (s.bow !== false && by && !c.met && c.phase !== 'hop' && !inp.held) c.bow = C.bow;
    c.met = by;
    const mine = inp.seat === i;
    // (it has sat him: once he is off, an embarrassed hop back, looked at or not; it goes the way its back is)
    if (c.had && !inp.held && c.phase !== 'hop' && !c.latched) {
      const back = -c.face as -1 | 1;
      // (beside the path the others wait too: clear of them, or where it stands)
      const at = [C.sorry, 60, 30, 0].map((k) => c.x + back * k).find((x) => x - W / 2 >= s.x0 && x + W / 2 <= s.x1 && st.chairs.every((o, k) => k === i || onRoad(o) || Math.abs(o.x - x) >= W));
      start(c, 'sorry', at ?? c.x);
      c.sorry = true;
    }
    c.had = mine && inp.held;
    if (c.phase !== 'hop') {
      if (looked && c.phase === 'tell') Object.assign(c, { phase: 'stand', t: 0 });
      return;
    }
    // in the air
    const d = Math.sign(c.to - c.x) as -1 | 0 | 1;
    if (looked && !c.startled && c.hop !== 'sorry' && c.hop !== 'sheepish' && c.hop !== 'carry') {
      c.startled = true;
      // (caught sliding its seat under him: it comes down where it started instead)
      if (c.hop === 'seat') c.to = c.from;
    }
    // (he walks off while the seat is on its way: the same)
    if (c.hop === 'seat' && c.to !== c.from && !(onFloor && stopped)) c.to = c.from;
    const u = Math.min(1, c.t / C.hopT);
    let nx = c.hop === 'seat' && c.to === c.from ? c.x + (c.from - c.x) * u : c.from + (c.to - c.from) * u;
    // (he has come down on it: it holds where it is, under him)
    if (c.hop !== 'carry' && inp.grounded && inp.feet < s.y - 4 && inp.feet > s.y - BACK_UP - 6 && Math.abs(inp.mid - c.x) < W / 2 + 12) nx = c.x;
    // (never pushes him, never comes under a landing: toward him on its floor it keeps off him, and with him in the air near it, it
    //  comes straight down. The seat's own slide goes under him: he is on the floor, stopped, his back turned)
    if (d !== 0 && c.hop !== 'seat' && c.hop !== 'carry' && (inp.mid - c.x) * d > 0) {
      if (!inp.grounded && Math.abs(inp.mid - c.x) < C.air) nx = c.x;
      else if (chairGap(nx, inp.mid) < 2 && chairGap(nx, inp.mid) < chairGap(c.x, inp.mid)) nx = c.x;
    }
    c.x = nx;
    if (u < 1) return;
    // down
    if (c.hop === 'turn') c.face = (-c.face) as -1 | 1;
    if (c.hop === 'seat' && c.to !== c.from) {
      st.caught = true;
      ev.seated = i;
    }
    const at = s.ladder && Math.abs(c.x - ladderStop(s)) < 0.5;
    if (at) c.latched = true;
    // (startled, or looked at as it lands: the pose it is caught in)
    const pose = c.hop !== 'carry' && (c.startled || looked) ? 1 + ((b.n + i) % C.poses) : 0;
    ev.landed++;
    if (c.hop === 'out' || c.hop === 'creep') ev.crept = true;
    Object.assign(c, { phase: c.hop === 'sorry' ? 'beside' : 'stand', t: 0, pose: c.hop === 'sorry' ? 0 : pose });
  });

  // CARRY: he sits in it, and on the beat it hops back with him (its back goes first) toward where it started; there, or up against another
  // chair, it tips him out. One that has not left its place has nowhere to take him
  const own = s.carry && !inp.easy && inp.held && inp.sat ? st.chairs[inp.seat] : undefined;
  // (the first the moment the silk is on him, so even the quickest wiggle costs a hop; then on the beat)
  if (own && !own.latched && own.phase !== 'hop' && (own.hop !== 'carry' || (beat && own.t > 0.3))) {
    const back = -own.face as -1 | 1;
    const go = Math.min((s.at[inp.seat] - own.x) * back, C.farHop, room(s, st, inp.seat, back));
    if (go >= 1) start(own, 'carry', own.x + back * go);
    else if (own.hop === 'carry') ev.tipped = inp.seat;
  }

  // on the beat, the chairs behind his back: the nearest first, so each sees where the one before it went
  if (!hopBeat || inp.held || ev.seated >= 0 || !here) return { st, ev };
  const order = st.chairs.map((_, i) => i).sort((p, q) => Math.abs(st.chairs[p].x - inp.mid) - Math.abs(st.chairs[q].x - inp.mid));
  let out = false;
  for (const i of order) {
    const c = st.chairs[i];
    if (c.phase === 'hop' || c.latched || !onFloor) continue;
    const dist = Math.abs(c.x - inp.mid);
    if (!anyway && (c.away < C.after[mode] || (dist > C.follow && !s.ladder))) continue;
    const d = (inp.mid >= c.x ? 1 : -1) as -1 | 1;
    if (c.phase === 'beside') {
      // (out onto the road, one a beat, only for a dawdler)
      if (out || st.dawdle < C.dawdle || (c.sorry && !s.ladder)) continue;
      const x = outSpot(s, st, i, inp.mid);
      if (x === null || (pocketed(st, i, inp.mid, d) && chairGap(x, inp.mid) < C.pocket)) continue;
      start(c, 'out', x);
      c.face = d;
      out = true;
      continue;
    }
    // (the sheepish shuffle: to its ladder spot, watched or not, round him never through him)
    const way = anyway ? ladderDir(s) : d;
    if (c.face !== way) {
      // (it turns in its own place: its body's two ends do not move, so it can never touch him)
      if (chairGap(c.x, inp.mid) >= 0) start(c, 'turn', c.x);
      continue;
    }
    const gap = (inp.mid - c.x) * way > 0 ? chairGap(c.x, inp.mid) : Infinity;
    const shut = gap !== Infinity && pocketed(st, i, inp.mid, way);
    const free = Math.min(room(s, st, i, way), gap - (shut ? C.pocket : C.stand));
    let go = Math.min(free, gap > C.farFrom && gap !== Infinity ? C.farHop : C.hop);
    // (near him it never comes to rest on a find stump's spot: it stops short of it)
    for (const sx of s.stumps ?? []) {
      if (Math.abs(inp.mid - sx) > C.stump + W) continue;
      const near = (sx - c.x) * way - C.stump - W / 2;
      if ((sx - c.x) * way > 0 && go > near) go = Math.max(0, near);
    }
    if (go >= 8 || (go > 0.5 && s.ladder && Math.abs(c.x + way * go - ladderStop(s)) < 0.5)) {
      start(c, anyway ? 'sheepish' : 'creep', c.x + way * go);
      continue;
    }
    // (at the ledge, all but there, and he is in the way of the rest: it is his step from here)
    if (s.ladder && way === ladderDir(s) && Math.abs(ladderStop(s) - c.x) <= LADDER.slack) {
      Object.assign(c, { latched: true, phase: 'stand' });
      continue;
    }
    // right behind him: a bow for a beat, then the seat
    if (anyway || shut || st.caught || st.still < C.still || gap > C.slide) { if (c.phase === 'tell') Object.assign(c, { phase: 'stand', t: 0 }); continue; }
    const to = inp.mid - way * C.seatMid;
    if ((to - c.x) * way > room(s, st, i, way) + 0.5) continue;
    if (c.phase === 'tell') start(c, 'seat', to);
    else {
      Object.assign(c, { phase: 'tell', t: 0, pose: 0 });
      ev.told = true;
    }
  }
  return { st, ev };
}

/** one frame of a LIP chair (stepChairs has moved the clock): it creeps to the edge while he is on the floor below with his back to it, holds still
 *  while he faces it, and once it has tossed him hops all the way back before it comes again */
function stepLip(s: ChairStretch, st: StretchState, inp: ChairInput, dt: number, hopBeat: boolean, ev: ChairEvents): StretchState {
  const c = st.chairs[0], C = CHAIRS, e = lipEdge(s), looked = watched(s, c, inp);
  c.away = looked ? 0 : c.away + dt;
  if (c.phase === 'hop') {
    if (looked && c.hop === 'creep') c.startled = true;
    const u = Math.min(1, c.t / C.hopT);
    c.x = c.from + (c.to - c.from) * u;
    if (u < 1) return st;
    ev.landed++;
    if (c.hop === 'creep') ev.crept = true;
    Object.assign(c, { phase: 'stand', t: 0, pose: c.hop === 'creep' && (c.startled || looked) ? 1 + (beatAt(st.t).n % C.poses) : 0 });
  }
  if (!hopBeat) return st;
  if (st.back) {
    const go = Math.min((s.at[0] - c.x) * e.d, C.farHop);
    if (go >= 1) start(c, 'home', c.x + e.d * go);
    else st.back = false;
    return st;
  }
  const below = inp.grounded && !inp.held && inp.feet > s.y + LIP.under && inp.feet < s.y + 400 && Math.abs(inp.mid - e.x) < C.follow;
  const go = Math.min(lipGap(s, c), C.hop);
  if (below && c.away >= C.after[inp.easy ? 'easy' : 'normal'] && go >= 1) start(c, 'creep', c.x - e.d * go);
  return st;
}
/** he has come up onto a lip chair's ledge where its seat is: onto the seat, against its front, or up on the edge with no room before it. He comes
 *  down on it or is stopped by it (`vy` >= 0); past it onto its wooden back he is safe */
export function lipCatches(s: ChairStretch, st: StretchState, inp: Pick<ChairInput, 'mid' | 'feet'> & { vy: number }): boolean {
  const c = st.chairs[0], e = lipEdge(s), gap = lipGap(s, c);
  if (!s.lip || st.back || gap >= LIP.room || inp.vy < 0 || inp.feet < s.y - SEAT_UP - 3 || inp.feet > s.y + LIP.under) return false;
  const into = (inp.mid - e.x) * e.d;
  return into > Math.min(gap, 0) - CHAIRS.half - 4 && into < gap + W - BACK_W;
}
/** ... and is tossed: it hops back at once, all the way before it comes again */
export function lipToss(s: ChairStretch, st: StretchState): void {
  const c = st.chairs[0], e = lipEdge(s);
  st.back = true;
  st.tossed++;
  start(c, 'home', c.x + e.d * Math.min((s.at[0] - c.x) * e.d, CHAIRS.farHop));
}

/** a find stump on a stretch fills only while he FACES the nearest chair of it (5-2 beat 4: still and looking, both at once) */
export function stumpWatched(s: ChairStretch, st: StretchState, stumpX: number, inp: Pick<ChairInput, 'mid' | 'feet' | 'facing'>): boolean {
  if (s.still || stumpX < s.x0 || stumpX > s.x1) return true;
  let best: ChairState | null = null;
  for (const c of st.chairs) if (!c.latched && Math.abs(c.x - inp.mid) <= CHAIRS.follow && (!best || Math.abs(c.x - inp.mid) < Math.abs(best.x - inp.mid))) best = c;
  return !best || watched(s, best, inp);
}

// ───────────────────────────── the dining room ─────────────────────────────
//
// Long tabletops and carved wooden chair backs, hard steps at three heights, and the soft seats between two backs: the trap. Each is a
// block down to the bed, as a hop prop is. Popped out of a seat he is set down on the wooden back beside it: wood is safe.

export const DINING = {
  /** the three heights' tops over the floor (px): from the floor a plain hop makes the first two, from any one a hop makes the next */
  tops: [56, 84, 112] as const,
  /** a wooden back's width, and a trap seat's (between two backs' inner sides) with its top */
  backW: 30, seatW: 64, seatUp: 34,
  /** the shortest tabletop (px): a run-up and his body */
  table: 120,
  /** the widest gap between two pieces of one dining room that a plain hop crosses with room (px) */
  gap: 110,
} as const;
export type DiningTier = 1 | 2 | 3;
/** one laid piece: a tabletop, a wooden back or a trap seat, [x0, x1] on the floor at y, its top `up` over it */
export interface DiningPiece {
  kind: 'table' | 'back' | 'seat';
  x0: number;
  x1: number;
  y: number;
  up: number;
  id?: number;
}

/** a cushion he bounces on: the engine's bouncy platform with a cushion's look (never soft: he cannot sit on one) */
export interface Cushion { x: number; y: number; w: number }
export const CUSHION_W = 84;

// ───────────────────────────── what a bad row says ─────────────────────────────

interface Floorish { id: number; x: number; y: number; width: number; height: number; type: string; soft?: boolean; broken?: boolean }

const covered = (floors: readonly Floorish[], a: number, b: number): boolean => {
  let x = a;
  for (const q of [...floors].sort((p, r) => p.x - r.x)) if (q.x <= x + 0.5 && q.x + q.width > x) x = q.x + q.width;
  return x >= b - 0.5;
};

/**
 * The chairs' faults (none: they may be laid). A stretch is hard floor from end to end and CHAIRS.bark beyond each end, with nothing else
 * standing on it (a ladder's end is its ledge's face, CHAIRS.bark not asked there); clear over the backs; no flag or spawn in it; no two
 * stretches sharing floor; its chairs inside it and apart; a ladder's ledge a solid face at LADDER's height for the setting, with floor to
 * stand on at its top. `pieces` are this lane's other solids (the dining room's), `own` the chairs' platforms
 */
export function chairFaults(rows: readonly ChairStretch[], platforms: readonly Floorish[], spots: ReadonlyArray<{ x: number; y: number; what: string }>, easy: boolean): string[] {
  const out: string[] = [];
  const C = CHAIRS;
  const own = new Set(rows.flatMap((r) => (r.ids ?? []).flatMap((q) => [q.seat, q.back])));
  const live = platforms.filter((q) => !own.has(q.id) && !q.broken);
  rows.forEach((s, n) => {
    const at = `the chairs at ${s.x0}..${s.x1}`;
    if (!s.at.length) out.push(`${at}: no chair on it`);
    if (s.still && (!s.lane || s.ladder || s.card)) out.push(`${at}: still chairs stand on the road (lane) and never come to a ledge or hold out a card`);
    if (s.carry && (s.still || s.lip)) out.push(`${at}: a chair that carries him must be one that comes for him (no still, no lip)`);
    const side = s.ladder ? ladderDir(s) : 0;
    const lip = s.lip ? lipEdge(s) : null;
    if (s.say && !s.lip) out.push(`${at}: say on the row itself is a lip chair's (a ladder's goes on its ladder)`);
    if (lip) {
      if (!s.lane || s.at.length !== 1 || s.still || s.ladder || s.card) out.push(`${at}: a lip chair is one chair on the road, its seat (lane) toward the edge; no still, ladder or card`);
      if (!rows.some((o) => o.ladder && Math.abs(o.ladder.x - lip.x) < 1 && Math.abs(o.ladder.y - s.y) < 1 && ladderDir(o) === lip.d)) out.push(`${at}: a lip chair stands on the ledge over a ladder: no ladder's ledge ends at ${lip.x},${s.y}`);
      if (s.at.length && lipGap(s, { x: s.at[0] }) < LIP.room + 6) out.push(`${at}: its front starts ${lipGap(s, { x: s.at[0] })} px from the edge; ${LIP.room + 6} at least, so the ledge is open to begin with`);
    }
    const a = s.x0 - (side < 0 || lip?.d === 1 ? 0 : C.bark), b = s.x1 + (side > 0 || lip?.d === -1 ? 0 : C.bark);
    const floors = live.filter((q) => q.type === 'solid' && Math.abs(q.y - s.y) < 1);
    if (!covered(floors, a, b)) out.push(`${at}: not one hard floor at ${s.y} from ${a} to ${b} (a gap or an edge)`);
    if (floors.some((q) => q.soft && q.x < b && q.x + q.width > a)) out.push(`${at}: soft ground on it`);
    const over = live.find((q) => q.x < b && q.x + q.width > a && q.y < s.y - 1 && q.y + q.height > s.y - C.backUp - C.headroom);
    if (over) out.push(`${at}: something stands on it or low over it (the platform at ${over.x},${over.y})`);
    s.at.forEach((x, i) => {
      if (x - W / 2 < s.x0 || x + W / 2 > s.x1) out.push(`${at}: the chair at ${x} is outside its stretch`);
      for (const o of s.at.slice(i + 1)) if (Math.abs(o - x) < W + C.apart) out.push(`${at}: the chairs at ${x} and ${o} are too close (${W + C.apart} px apart at least)`);
    });
    for (const p of spots) if (Math.abs(p.y - s.y) < 4 && p.x > s.x0 - C.half - C.stand && p.x < s.x1 + C.half + C.stand) out.push(`${at}: the ${p.what} at ${p.x} is on it: he could start inside a chair`);
    for (const o of rows.slice(n + 1)) if (Math.abs(o.y - s.y) < 1 && o.x0 < s.x1 + C.bark && o.x1 > s.x0 - C.bark) out.push(`${at}: it shares its floor with the chairs at ${o.x0}..${o.x1}`);
    if (!s.ladder) return;
    const up = s.y - s.ladder.y, [lo, hi] = LADDER.ledge[easy ? 'easy' : 'normal'];
    if (up < lo || up > hi) out.push(`${at}: its ledge is ${up} px up; ${easy ? 'Easy' : 'Normal'} takes ${lo} to ${hi}`);
    const face = live.find((q) => q.type === 'solid' && !q.soft && Math.abs(q.y - s.ladder!.y) < 1 && Math.abs((side > 0 ? q.x : q.x + q.width) - s.ladder!.x) < 1 && q.y + q.height >= s.y);
    if (!face) out.push(`${at}: no ledge with a solid face at ${s.ladder.x},${s.ladder.y}`);
    else if (face.width < 120) out.push(`${at}: its ledge is only ${face.width} px wide`);
    const stop = ladderStop(s);
    if (stop - W / 2 < s.x0 - 0.5 || stop + W / 2 > s.x1 + 0.5) out.push(`${at}: its stop under the ledge (${stop}) is outside its stretch`);
    if ((s.ladder.x - (side > 0 ? s.x1 : s.x0)) * side < 0) out.push(`${at}: it runs into its ledge's face`);
  });
  return out;
}

/**
 * The dining room's faults: each piece on hard floor; a top at one of the three heights; a seat touching a wooden back at both ends (so the
 * pop always finds wood); no two pieces inside each other; and never a wall: a piece of the third height has a lower one beside it on the
 * way in from each side, so a plain hop always goes on
 */
export function diningFaults(pieces: readonly DiningPiece[], platforms: readonly Floorish[]): string[] {
  const out: string[] = [];
  const own = new Set(pieces.map((p) => p.id));
  const live = platforms.filter((q) => !own.has(q.id as number) && !q.broken);
  const all = [...pieces].sort((p, q) => p.x0 - q.x0);
  all.forEach((p, i) => {
    const at = `the ${p.kind} at ${p.x0}..${p.x1}`;
    if (p.kind !== 'seat' && !DINING.tops.includes(p.up as 56)) out.push(`${at}: its top is ${p.up} px up, not one of ${DINING.tops.join(', ')}`);
    if (p.kind === 'table' && p.x1 - p.x0 < DINING.table) out.push(`${at}: shorter than ${DINING.table}`);
    const floors = live.filter((q) => q.type === 'solid' && Math.abs(q.y - p.y) < 1);
    if (!covered(floors, p.x0, p.x1) || floors.some((q) => q.soft && q.x < p.x1 && q.x + q.width > p.x0)) out.push(`${at}: no hard floor under all of it`);
    const other = live.find((q) => q.x < p.x1 && q.x + q.width > p.x0 && q.y < p.y - 1 && q.y + q.height > p.y - p.up - CHAIRS.headroom);
    if (other) out.push(`${at}: inside or under another piece (the platform at ${other.x},${other.y})`);
    const l = all[i - 1], r = all[i + 1];
    if (r && r.y === p.y && r.x0 < p.x1 - 0.5) out.push(`${at}: inside the ${r.kind} at ${r.x0}..${r.x1}`);
    if (p.kind === 'seat' && !(l?.kind === 'back' && Math.abs(l.x1 - p.x0) < 1 && r?.kind === 'back' && Math.abs(r.x0 - p.x1) < 1)) out.push(`${at}: not between two wooden backs`);
    if (p.up === DINING.tops[2]) for (const [q, gap] of [[l, l ? p.x0 - l.x1 : 0], [r, r ? r.x0 - p.x1 : 0]] as const) {
      if (!q || q.y !== p.y || gap > DINING.gap) out.push(`${at}: at the third height with the floor beside it: no plain hop up to it from there`);
    }
  });
  return out;
}
