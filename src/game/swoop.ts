/**
 * swoop — LET GO TO FALL, HOLD TO FLY (8-6's flying, ENG-SWIM; Matt picked Super Mario World's cape; pieces/swoopPiece.ts runs it on a stage). One thumb, one question: down or up.
 *
 *   held      the leaf is open: he sails on, sinking slowly
 *   let go    it folds: he drops like a stone, faster and faster
 *   held again   it opens with a crack and what he fell turns into height: he is swung round the bottom of the drop and up the other side
 *
 * NO LUCK IN IT: how high he comes up is `riseOf(his speed as the leaf opened)` and nothing else, and it only ever grows with the drop. A short drop gives less back than it cost, a
 * deep one a little MORE: that is the whole game (the lower he dares, the higher he goes), and why holding on all the way gets him nowhere.
 * Plain rules, no engine, no stage: x and feet y in world px, y down, seconds.
 */
export const SWOOP = {
  /** the leaf open and nothing else happening: he sinks this fast, and goes on this fast (px/s) */
  sink: 95,
  cruise: 170,
  /** how quickly he comes to that (1/s) */
  settle: 3.2,
  /** folded: how he falls (px/s^2), the fastest he could (px/s; the air holds him more the nearer he is to it, so deeper is always faster), and what is left of his way across */
  fall: 1350,
  most: 1250,
  across: 120,
  /** the leaf opens on a drop at least this fast to swing him up (px/s); under it, it only catches him */
  from: 240,
  /** round the bottom: he is turned this fast (rad/s) till he goes up this steeply (degrees) */
  turn: 10,
  up: 78,
  /** what the turn leaves him of his speed: from a drop only just fast enough, and from the fastest */
  keep: [0.4, 1.3],
  /** on the way up, the leaf open (px/s^2); at the top he hangs, light, this much of it, while he goes slower than this (px/s) */
  rise: 1050,
  hang: [0.55, 130],
  /** from a perch: a leap up (px/s) */
  leap: 440,
  /** HOW DEEP HE MAY GO INTO THE LEAVES: they brush him this far (px), and no more; the leaf open, he ploughs on through at that depth and loses this much of his speed (1/s) */
  brush: 48,
  plough: 1.5,
  /** folded, on leaves that fall away from under him at least this steeply he skims down them, leaves flying, and loses nothing (the hill he has just left is no wall); flatter, it is a thump */
  skim: 0.5,
  /** he comes down soft if he sinks no faster than this (px/s), on leaves no steeper than this */
  soft: 230,
  level: 0.62,
  /** LAND LIKE A FEATHER: the leaf opened on a drop this near a crown (px over its leaves, and so much more for each px/s he falls at) does not swing him up again, it sets him down, stopping
   *  him this hard (px/s^2). Higher up he swoops on; a little too low and it is a bump, no faster than this (px/s): one of them opens one eye; lower still, a thump */
  feather: [70, 0.17],
  stop: 5000,
  bump: 430,
  /** set down, he comes the last of it this fast (px/s) */
  down: 150,
  /** and from high over the last bed so much faster for each px that is still under him (1/s): quick down, and gentle at the end */
  sinks: 1.2,
  /** THE OPEN LEAF CARRIES HIM INTO THE LIGHT (the lead, 12-24: who lets go, opens and holds on is doing nothing stupid): over the last bed, once he has let go, it bears him to the middle of the free place,
   *  so quickly for each px he is off it (1/s), no faster than this forward and back (px/s); and who opened early comes down slowly, so much faster for each px under him (1/s) */
  bears: [2.4, 150, 70],
  floats: 0.5,
  /** over the last bed warm air rises from all who sleep there: he falls this much more slowly (px/s^2) and no faster than this (px/s), so that there is time to open */
  warm: [700, 520],
  /** OPENED TOO EARLY HE IS NOT THROWN BACK (the lead's ruling, 12-24): he drifts into the hill's near side and slides up over it at this pace along the leaves (px/s), and stands on it this far in
   *  from its edge (px), his speed gone. Only after a real dive, at least this deep (px, a third of a second): who holds on, or only taps, is thrown back (with taps of 0.2 s let through, one steady beat crossed the whole level) */
  climb: 340,
  /** letting go over it a little before its edge he is pushed off outwards (px/s), clear of its shoulder: a thumb that is early there has dived all the same */
  off: 230,
  /** the breath over, the leaf spills: he sinks this much faster for so long (share, s), if he does not let go: who only floats comes down short of the next crown */
  spills: [1.35, 1],
  /** AIR THAT RISES OUT OF A VALLEY he has fallen into again and again (the piece says where and how much, Treetops.air): folded he falls so much less fast (share, at 1), and this near the leaves (px) no faster
   *  than this (px/s), so that a late thumb is in time; and the leaf open, it carries him so far over the next crown's leaves (px) */
  air: { slows: 0.22, near: 190, most: 270, over: 60, /** so long a fall is a long one (px) */ far: 500 },
  inside: 18,
  dared: 115,
} as const;

export type SwoopMode = 'perch' | 'rise' | 'glide' | 'dive' | 'turn' | 'settle' | 'climb' | 'down';
export interface Flight {
  x: number;
  y: number;
  vx: number;
  vy: number;
  mode: SwoopMode;
  /** since the mode began (s) */
  t: number;
  /** the height the leaf folded at, and how fast he went as it opened again */
  foldY: number;
  took: number;
  /** how deep his last dive since a crown was (px) */
  dove: number;
  /** he has rested on this crown: he may leap off it */
  rested: boolean;
  /** he has let go since he last stood somewhere */
  dropped: boolean;
  /** the leaf spills for so long yet (s); it has been carried up by a breath */
  spill: number;
  lifted: boolean;
  /** what the turn has left to take from his speed */
  left: number;
  /** a thumb that was down as he came to rest must lift before it means anything */
  stale: boolean;
}
/** what a stretch of the wood is of */
export type Wood = 'round' | 'fan' | 'roof' | 'needle';
/** the treetops: the height of the leaves at x, and how steep they are there */
export interface Treetops { /** which wood stands at x (unset: round leaves) */ wood?(x: number): Wood; /** rising air from x0 to x1, `k` how much (0 to 1), out of a valley with a crown `top` high (y) beyond it */ air?: { k: number; x0: number; x1: number; top: number; /** and who has fallen so far (px) it throws up to there (y): a dead top stands in that valley */ far?: readonly [number, number] }; at(x: number): number; slope(x: number): number; /** is this a crown, level, where he may stand */ crown(x: number): boolean; /** the last one of all: opened over it from ever so high the leaf sets him down, there is nowhere further to swoop to */ last?(x: number): boolean; /** a crown to rest on: sailing over it he is set down */ rests?(x: number): boolean; /** the middle of the one free place on the last crown, between those who sleep there (x) */ free?: number; /** warm breath from below: an open leaf is carried up here this fast (px/s; 0: none) */ lift?(x: number, y: number): number; /** and on so slowly that it comes to the crown's edge as the breath ends (px/s) */ drift?(x: number): number; /** the hill's near side is bare here: nobody slides up over it */ bare?(x: number, y: number): boolean }
/** what happened this step */
export type SwoopEvent = { what: 'fold' | 'open' | 'catch' | 'top' | 'leap' | 'soft' | 'thump' | 'flank' | 'climb'; v: number };

export const newFlight = (x: number, y: number): Flight => ({ x, y, vx: 0, vy: 0, mode: 'perch', t: 0, foldY: y, took: 0, dove: 0, rested: false, dropped: false, spill: 0, lifted: false, left: 1, stale: false });

/** the share of his speed a drop at v gives back */
export const keepOf = (v: number): number => {
  const S = SWOOP, u = Math.max(0, Math.min(1, (v - S.from) / (S.most - S.from)));
  return S.keep[0] + (S.keep[1] - S.keep[0]) * u;
};
/** how high a drop at v takes him over the point where he is let out of the turn (px): it only grows with v */
export const riseOf = (v: number): number => { const u = v * keepOf(v) * Math.sin((SWOOP.up * Math.PI) / 180); return (u * u) / (2 * SWOOP.rise); };

export function swoopStep(f: Flight, held: boolean, T: Treetops, dt: number, out: SwoopEvent[], /** his leap from this perch (px/s) */ leap: number = SWOOP.leap, /** the leaf's kindness over a bed: 1 as the rules say; more after he missed the same crown a few times: he may open sooner and later, it stops him harder, and he falls slower over it */ kind = 1): void {
  const S = SWOOP, was = f.mode;
  if (!held) f.stale = false;
  const hold = held && !f.stale;
  f.t += dt;
  if (f.mode === 'down') return;
  if (f.mode === 'perch') {
    f.rested = true;
    if (!hold) return;
    f.vx = S.cruise; f.vy = -leap; f.mode = 'rise'; f.dropped = false; f.lifted = false; f.spill = 0;
    out.push({ what: 'leap', v: leap });
  }
  // ── the thumb
  if (f.mode === 'climb') { climbOn(f, held, T, dt, out); return; }
  // (being set down he is as good as landed: a thumb lifted now changes nothing)
  if (!hold && f.mode !== 'dive' && f.mode !== 'settle') { f.mode = 'dive'; f.dropped = true; f.foldY = f.y; if (f.lifted && T.lift && T.crown(f.x)) f.vx = Math.max(f.vx, S.off); out.push({ what: 'fold', v: f.vy }); }
  else if (hold && f.mode === 'dive') {
    const v = Math.hypot(f.vx, f.vy);
    f.dove = Math.max(f.dove, f.y - f.foldY);
    if (f.vy >= S.from && T.crown(f.x) && (T.last?.(f.x) || T.at(f.x) - f.y < (S.feather[0] + S.feather[1] * f.vy) * kind)) { f.mode = 'settle'; f.took = v; out.push({ what: 'catch', v }); }
    else if (f.vy >= S.from) { f.mode = 'turn'; f.took = v; f.left = keepOf(v); out.push({ what: 'open', v }); }
    else { f.mode = f.vy < 0 ? 'rise' : 'glide'; out.push({ what: 'catch', v: f.vy }); }
  }
  if (!T.rests?.(f.x)) f.rested = false;
  // (over a crown to rest on the leaf sets him down by itself, however high he comes)
  if ((f.mode === 'glide' || f.mode === 'rise') && T.rests?.(f.x) && !f.rested) f.mode = 'settle';
  // (the last bed: he has let go, his leaf is open: it sets him down in the light, slowly)
  const free = T.free !== undefined && f.dropped && T.last?.(f.x) && !T.rests?.(f.x) ? T.free : undefined, bears = free === undefined ? 0 : Math.max(-S.bears[2], Math.min(S.bears[1], (free - f.x) * S.bears[0]));
  if (f.mode === 'glide' && free !== undefined) { f.mode = 'settle'; f.took = 0; }
  // (warm breath under an open leaf: up)
  const lift = T.lift && hold && (f.mode === 'glide' || (f.mode === 'rise' && -f.vy < SWOOP.cruise)) ? T.lift(f.x, f.y) : 0;
  if (lift > 0) { f.mode = 'glide'; f.lifted = true; f.dropped = false; f.spill = S.spills[1]; }
  else if (f.mode !== 'glide') f.spill = 0;
  else f.spill = Math.max(0, f.spill - dt);
  // ── the way he goes
  const air = T.air && T.air.k > 0 && f.x > T.air.x0 && f.x < T.air.x1 ? T.air : undefined;
  if (f.mode === 'dive') {
    const warm = T.last?.(f.x) && !T.rests?.(f.x), near = air ? Math.max(0, Math.min(1, 1.35 * (1 - (T.at(f.x) - f.y) / S.air.near))) * air.k : 0, most = warm ? S.warm[1] : air ? S.most * (1 - S.air.slows * air.k) * (1 - near) + S.air.most * near : S.most;
    f.vy = f.vy > most ? Math.max(most, f.vy - (air ? 7000 : 2600) * dt) : Math.min(most, f.vy + ((warm ? S.warm[0] : S.fall) / (T.crown(f.x) ? kind : 1)) * (f.vy < 0 ? 1.5 : 1 - Math.pow(f.vy / most, 3)) * dt);
    f.vx += (S.across - f.vx) * Math.min(1, S.settle * dt);
  } else if (f.mode === 'turn') {
    let v = Math.hypot(f.vx, f.vy), a = Math.atan2(f.vy, f.vx);
    const to = (-S.up * Math.PI) / 180, go = S.turn * dt, all = a - to, k = all <= go ? f.left : Math.pow(f.left, go / all);
    // (what the turn takes or gives, it takes evenly all the way round)
    v *= k; f.left /= k; a = Math.max(to, a - go);
    f.vx = v * Math.cos(a); f.vy = v * Math.sin(a);
    if (a <= to + 1e-6) { f.mode = 'rise'; if (air) f.vy = Math.min(f.vy, -Math.sqrt(2 * S.rise * Math.max(0, f.y - (air.far && f.dove >= air.far[0] ? air.far[1] : air.top) + S.air.over)) * (0.8 + 0.2 * air.k)); }
  } else if (f.mode === 'rise') {
    f.vy += S.rise * (-f.vy < S.hang[1] ? S.hang[0] : 1) * dt;
    f.vx += ((free === undefined ? S.cruise : bears) - f.vx) * Math.min(1, (free === undefined ? 1.8 : 4) * dt);
    if (f.vy >= S.sink * 0.5) { f.mode = 'glide'; out.push({ what: 'top', v: 0 }); }
  } else if (f.mode === 'settle') {
    // (set down where he opened: he does not sail on over the bed he meant)
    const want = S.down + (free !== undefined && !f.took ? S.floats : S.sinks) * Math.max(0, T.at(f.x) - f.y - 40);
    f.vy = f.vy < want ? Math.min(want, f.vy + 2600 * dt) : Math.max(want, f.vy - S.stop * kind * kind * dt);
    f.vx += ((free === undefined ? S.across * (T.last?.(f.x) ? 0.12 : 0.3) : bears) - f.vx) * Math.min(1, 6 * dt);
    if (!T.crown(f.x)) f.mode = 'glide';
  } else if (f.mode === 'glide') {
    f.vy += ((lift > 0 ? -lift : S.sink * (f.spill > 0 ? S.spills[0] : 1)) - f.vy) * Math.min(1, (lift > 0 ? 5 : 9) * dt);
    f.vx += ((lift > 40 && T.drift ? T.drift(f.x) : S.cruise) - f.vx) * Math.min(1, S.settle * dt);
  }
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.mode !== 'dive' && T.crown(f.x)) f.dove = 0;
  const climbs = (v: number) => { f.mode = 'climb'; f.t = 0; f.vx = f.vy = 0; f.stale = held; f.y = Math.min(f.y, T.at(f.x) + S.brush); out.push({ what: 'climb', v }); };
  // ── the leaves
  const top = T.at(f.x), deep = f.y - top, steep = T.slope(f.x);
  const into = f.vy - steep * f.vx; // (how fast he goes into them)
  if (deep >= 0 && f.mode !== 'dive' && into >= 0 && f.vy >= 0 && f.vy <= (f.mode === 'settle' ? S.bump * kind : S.soft) && f.mode !== 'turn' && Math.abs(steep) <= S.level) {
    if (!T.crown(f.x) && steep <= 0 && f.dove >= S.dared && !T.bare?.(f.x, f.y)) { climbs(into); return; }
    Object.assign(f, { y: top, vx: 0, vy: 0, mode: 'perch', stale: held });
    out.push({ what: 'soft', v: into });
  } else if (deep >= 0 && f.vy > (f.mode === 'settle' ? S.bump * kind : S.soft) && T.crown(f.x)) {
    // (a crown stops him. WITH THE LEAF OPEN, however late, it is a bump and he is down on it; shut, it is a thump: the lead's one sentence, 12-25, "with the leaf open nobody wakes; a hard fall wakes whoever he hits")
    if (f.mode === 'dive') { out.push({ what: 'thump', v: f.vy }); Object.assign(f, { y: top, vx: 0, vy: 0, mode: 'down', stale: held }); }
    else { out.push({ what: 'soft', v: f.vy }); Object.assign(f, { y: top, vx: 0, vy: 0, mode: 'perch', dove: 0, stale: held }); }
  } else if (deep > S.brush && into > 0) {
    if (f.mode === 'dive' && steep >= S.skim) {
      const n = Math.hypot(1, steep), v = Math.max(0, (f.vx + steep * f.vy) / n);
      f.y = top + S.brush; f.vx = v / n; f.vy = (v * steep) / n;
    } else if (f.mode === 'dive') { out.push({ what: 'thump', v: f.vy }); Object.assign(f, { y: top + S.brush, vx: 0, vy: 0, mode: 'down', stale: held }); }
    else if (f.dove >= S.dared && !T.bare?.(f.x, f.y) && (f.mode === 'glide' || (f.mode === 'rise' && Math.hypot(f.vx, f.vy) < 160))) { climbs(into); return; }
    else if (f.mode === 'glide') { out.push({ what: 'flank', v: into }); Object.assign(f, { y: top + S.brush, vx: 0, vy: 0, mode: 'down', stale: held }); }
    else {
      // (the leaf open and pulling: the leaves carry him along, at a price)
      f.y = top + S.brush;
      const v = Math.hypot(f.vx, f.vy) * Math.max(0, 1 - S.plough * dt);
      const a = f.mode === 'turn' ? Math.min(Math.atan2(f.vy, f.vx), Math.atan(steep)) : Math.atan(steep);
      f.vx = v * Math.cos(a); f.vy = v * Math.sin(a);
      if (f.mode === 'rise' && v < 160) { out.push({ what: 'flank', v: into }); Object.assign(f, { vx: 0, vy: 0, mode: 'down', stale: held }); }
    }
  }
  if (f.mode !== was) f.t = 0;
}

/** up the near side of the hill, slowly, his feet dragging through the leaves, to a stand just inside its crown */
function climbOn(f: Flight, held: boolean, T: Treetops, dt: number, out: SwoopEvent[]): void {
  const S = SWOOP, s = T.slope(f.x), v = S.climb * Math.min(1, 0.45 + f.t * 3), n = Math.hypot(1, s);
  f.vx = v / n; f.vy = (v * s) / n;
  // (a thumb lifted on the way and set down again is a hop: he leaps the moment he is up)
  if (!held) f.stale = false;
  f.x += f.vx * dt;
  const deep = f.y - T.at(f.x - f.vx * dt);
  f.y = T.at(f.x) + deep * Math.max(0, 1 - 3 * dt);
  if (T.crown(f.x) && T.crown(f.x - S.inside)) { Object.assign(f, { y: T.at(f.x), vx: 0, vy: 0, mode: 'perch', t: 0, dove: 0, stale: held && f.stale }); out.push({ what: 'soft', v: 0 }); }
}

/** how round a crown's shoulder is, the n-th of them: 1 a plain wave, more a broader top and a steeper foot. Uneven, as trees are */
export const shoulder = (n: number): number => 1.12 + 0.34 * ((Math.imul(n + 3, 2654435761) >>> 0) / 4294967296);
/** treetops through these points, crest and dip in turn, round at each */
export function treetops(points: ReadonlyArray<readonly [number, number]>): Treetops {
  const seg = (x: number) => { let i = 0; while (i < points.length - 2 && x > points[i + 1][0]) i++; return i; };
  const at = (x: number): number => {
    const i = seg(x), [x0, y0] = points[i], [x1, y1] = points[i + 1], u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
    if (y0 === y1) return y0;
    // (measured from the crown, whichever side it is on)
    const down = y1 > y0, q = down ? u : 1 - u, k = 0.5 - 0.5 * Math.cos(Math.PI * Math.pow(q, shoulder(i)));
    return down ? y0 + (y1 - y0) * k : y1 + (y0 - y1) * k;
  };
  return { at, slope: (x) => (at(x + 4) - at(x - 4)) / 8, crown: (x) => { const i = seg(x); return points[i][1] === points[i + 1][1]; } };
}

/** A CROWN: a crest he can stand on, and who is asleep on it. All x from its middle (px) */
export interface Crown {
  /** level this far to each side (unset: CROWN) */
  flat?: readonly [number, number];
  /** he has to come down on it: flown over, it does not count, and the way on is too high from the air */
  land?: true;
  /** and sailing over it he is set down by himself: a place to rest and look (with `land`) */
  rest?: true;
  /** who sleeps here: each one's middle. One hard landing and all their eyes open; soft on top of somebody, he slides down off a belly, and nobody wakes */
  sleepers?: readonly number[];
  /** WHERE IT IS LEARNED (the lead, 12-25: "taught once early, where it costs nothing"): a hard fall here opens one eye and no more, he is told how, and stays where he is */
  learns?: true;
  /** the smallest of them (its middle): it has no leaf over it */
  small?: number;
  /** the bough throws him this high as he leaps from it (px over the crown; unset: his own leap) */
  spring?: number;
  /** A TREE THAT BREATHES (swoopBreath.ts): hollow, and full of sleepers. While they breathe out, an open leaf over it is carried up so high over the crown (px). Nobody there wakes: he may stand on its rim */
  breath?: number;
  /** THE QUIET PLACE (8-6's level page, part 8): he is set down here (`rest`), and in the tree beyond the lit window is near. Stands he still, so does somebody (swoopQuiet.ts) */
  quiet?: true;
  /** SHE TURNS OVER (swoopTurns.ts): a big soft one sleeps across it, and there is room beside her. Her turning over is what throws him (`spring`), nothing else does */
  turns?: true;
  /** and the small ones on this crown, the one after hers, roll over one after the other when she does: the free place runs along the row. All of them lie at one end */
  rolls?: true;
  /** a dead top out of the wood over this crown, so far along and so high over it (px): the find is up there */
  mast?: readonly [number, number];
  /** a story find caught on that dead top (finds.ts id), beside the scratches: his as he lands there, and shown only at the door (nobody says a word up here) */
  holds?: string;
}
/** A WAVE: so much air between his crown and the next (px, edge to edge, a basin not counted), its dip this deep under the lower of the two, and the next this much higher (px; under 0, lower).
 *  NO TWO ALIKE IN A ROW: a narrow shallow one wants a short fold, a wide deep one a long one, so no steady beat fits them and he has to look */
export interface Wave { air: number; deep: number; up: number; /** the crown it comes to */ crown?: Crown; /** who sleeps in the dip, each one's middle from its bottom: leaves brushed beside one wake them all */ nest?: readonly number[]; /** its bottom is level this far to each side (unset: 0): room to sweep across over a nest */ basin?: number; /** warm air rises out of it from the first (0 to 1; SWOOP.air): over who sleeps there, and where he is still learning */ warm?: number; /** petals in the air of it: each along from its bottom, and so high over that (px; swoopPetals.ts) */ petals?: ReadonlyArray<readonly [number, number]>; /** what the second shadow does over it, and he after her (swoopHer.ts): only to be seen */ her?: 'combs' | 'rolls' | 'beside' }
/** ONE FLIGHT OVER THE TREETOPS, as a level lays it (direct/lay.ts Beat.swoop): from the tree he stands on at (x, y), wave by wave to the one he comes down on */
export interface SwoopRow {
  x: number;
  y: number;
  waves: ReadonlyArray<Wave>;
  /** the second shadow comes in over this wave (its number, from 0) and shows him the way from there to the end (swoopShadow.ts) */
  shadow?: number;
  /** the first crown, where he starts, if it is more than a plain one */
  first?: Crown;
  /** warm air rises out of EVERY valley from the first try, at least so much (0 to 1; SWOOP.air): Easy (the lead, 12-24; nothing else is different there) */
  warm?: number;
  /** HE COMES WALKING (swoopEnds.ts): the leaf grows at the brink of the first crown, and till he takes it his legs are his own */
  walk?: true;
  /** THE WOOD CHANGES ON THE WAY: from this crest on (its number) it is of this kind; before the first, round leaves. One gives way to the next at the bottom of the valley between */
  woods?: ReadonlyArray<readonly [number, Wood]>;
  /** and after the last bed he lays it over the smallest one, goes in at the great trunk and comes out here, at the foot of the wood; the door is there */
  foot?: { x: number; y: number };
  /** the crest with the lit window in the tree behind it (its number; unset: the highest) */
  window?: number;
  /** behind the last bed a hill too high to fly over stands this far on (px): who sails on past the bed is caught by it and thrown back. The flight then ends by itself, with no door */
  hill?: number;
}
/** a crest is a crown he can stand on: level this far to each side (px) */
export const CROWN = 48;
/** how near a sleeper's middle is on top of it, and how near one in a dip the leaves may not stir (px) */
export const SLEEPER = { half: 30, near: 95 } as const;
/** and she who turns over lies so far to each side of her middle (px) */
export const SHE = 74;
export interface Crest extends Crown { x: number; y: number; flat: readonly [number, number] }
/** the crests, the first his own */
export const crestsOf = (r: SwoopRow): Crest[] => {
  const out: Crest[] = [{ flat: [CROWN, CROWN], ...r.first, x: r.x, y: r.y } as Crest];
  for (const w of r.waves) { const q = out[out.length - 1], flat = w.crown?.flat ?? [CROWN, CROWN]; out.push({ ...w.crown, flat, x: q.x + q.flat[1] + w.air + 2 * (w.basin ?? 0) + flat[0], y: q.y - w.up }); }
  return out;
};
/** the bottom of the dip of wave i */
export const dipOf = (r: SwoopRow, c: readonly Crest[], i: number): { x: number; y: number } => ({ x: (c[i].x + c[i].flat[1] + c[i + 1].x - c[i + 1].flat[0]) / 2, y: Math.max(c[i].y, c[i + 1].y) + r.waves[i].deep });
/** the petals in the air of the valleys: where, and in which wave */
export const petalsOf = (r: SwoopRow): Array<{ x: number; y: number; wave: number }> => { const c = crestsOf(r); return r.waves.flatMap((w, i) => { const d = dipOf(r, c, i); return (w.petals ?? []).map(([x, up]) => ({ x: d.x + x, y: d.y - up, wave: i })); }); };
/** his leap from a crown (px/s) */
export const leapFrom = (c: Crown): number => (c.spring ? Math.sqrt(2 * SWOOP.rise * c.spring) : SWOOP.leap);
/** how much of the world a flight shows, sideways its height and upright its width (px; protoStage.ts view): the whole of the next wave, before he has to choose.
 *  Sideways 780 is as much as the engine will show on a phone 390 px high (cameraFollow.ts ZOOM_RANGE.min) */
export const SWOOP_VIEW = { land: 780, port: 720 } as const;
/** level where he starts and where he comes down */
export const SWOOP_ENDS = 260;
/** a tree that breathes (swoopBreath.ts) */
export const BREATH = {
  /** out and in (s) */
  out: 2,
  in: 1.5,
  /** how fast it lifts an open leaf (px/s), and it dies away over the last of its height (px) */
  lift: 255,
  dies: 70,
  /** it swells and fades in so long (s) */
  swells: 0.15,
  fades: 0.25,
  /** as he comes flying they hurry or dawdle this much, to be ready for him (share) */
  waits: [0.6, 1.9],
  /** thrown back on to the rim he stands so long before they breathe out (s) */
  ready: 0.45,
  /** WHAT IS SEEN FIRST (the lead, 12-24: the reason, and not only the light): in the last of the in-breath, so long, their chests are full and the leaves on the rim stand up (s); the light in the
   *  breath comes so long after the leaves have gone up, and is whole so long after that (s) */
  lifts: 0.5,
  light: [0.2, 0.35],
  /** who sets off while they breathe out has the whole breath before him, however late his thumb was: it begins again from here (s) */
  whole: 0.2,
} as const;
/** he is up on a dead top if he comes this near its middle, at most this much under its tip or over it (px), and not faster up than this (px/s) */
export const MAST = { wide: 58, short: 45, over: 45, fast: 420 } as const;
/** ... he comes by it like that in this step (`wasY`: where he was before it) */
export const onMast = (f: Pick<Flight, 'mode' | 'x' | 'y' | 'vy'>, wasY: number, m: { x: number; y: number }): boolean => (f.mode === 'glide' || f.mode === 'rise') && f.vy > -MAST.fast && Math.abs(f.x - m.x) < MAST.wide && f.y > m.y - MAST.over && Math.min(f.y, wasY) < m.y + MAST.short;
/** so much of a high crown's near side, from its top down, has leaves to slide up by (px): less than a swoop without the breath comes short by */
const LEAFY = 100;
/** that hill's height (px) */
const HILL = 900;
/** where she comes beside him (swoopHer.ts) who has fallen long is thrown up so high over the next crown (px): one long glide over all of it, wing to leaf */
const SOAR = 480;
/** the air that rises out of the valley behind crest `i`, so much of it (0 to 1). A bed close under the crest is no valley: none there */
export function airOut(r: SwoopRow, c: readonly Crest[], i: number, k: number): Treetops['air'] {
  const w = r.waves[i], a = c[i], b = c[i + 1];
  return w && b && w.air >= 360 && k > 0 ? { k, x0: a.x + a.flat[1] + 10, x1: b.x - b.flat[0] + 10, top: b.y, ...(b.mast ? { far: [SWOOP.air.far, b.y - b.mast[1]] as const } : w.her === 'beside' ? { far: [SWOOP.air.far, b.y - SOAR] as const } : {}) } : undefined;
}
export function treetopsOf(r: SwoopRow): Treetops {
  const c = crestsOf(r), last = c[c.length - 1], pts: Array<[number, number]> = [[c[0].x - SWOOP_ENDS, c[0].y]];
  c.forEach((q, i) => { pts.push([q.x - q.flat[0], q.y], [q.x + q.flat[1], q.y]); if (c[i + 1]) { const d = dipOf(r, c, i), b = r.waves[i].basin ?? 0; if (b) pts.push([d.x - b, d.y], [d.x + b, d.y]); else pts.push([d.x, d.y]); } });
  if (r.hill) pts.push([last.x + last.flat[1] + r.hill, last.y], [last.x + last.flat[1] + r.hill + 330, last.y - HILL], [last.x + last.flat[1] + r.hill + 330 + SWOOP_ENDS, last.y - HILL]);
  else pts.push([last.x + last.flat[1] + SWOOP_ENDS, last.y]);
  const gap = last.sleepers ? bedsOn(last).filter(([a, b]) => b - a >= 60 && a > -last.flat[0] && b < last.flat[1]).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] : undefined;
  // (the crown after a tree that breathes stands higher than any swoop: its near side is bare, all but the last of it, LEAFY)
  const bare = r.waves.flatMap((w, i) => (c[i].breath && w.up > 150 ? [[c[i].x + c[i].flat[1], c[i + 1].x - c[i + 1].flat[0], c[i + 1].y + LEAFY] as const] : []));
  const woods = (r.woods ?? []).map(([n, w]) => [n ? dipOf(r, c, n - 1).x : -Infinity, w] as const);
  return { ...treetops(pts), ...(woods.length ? { wood: (x: number) => { let k: Wood = 'round'; for (const [from, w] of woods) if (x >= from) k = w; return k; } } : {}), ...(bare.length ? { bare: (x: number, y: number) => bare.some(([a, b, t]) => x > a && x < b && y > t) } : {}), ...(gap ? { free: last.x + (gap[0] + gap[1]) / 2 } : {}), last: (x) => (x >= last.x - last.flat[0] && x <= last.x + last.flat[1]) || c.some((q) => q.rest && x >= q.x - q.flat[0] && x <= q.x + q.flat[1]), rests: (x) => c.some((q) => q.rest && x >= q.x - q.flat[0] + 10 && x <= q.x + q.flat[1]), crown: (x) => c.some((q, i) => x >= q.x - q.flat[0] - (i ? 0 : SWOOP_ENDS) && x <= q.x + q.flat[1] + (i === c.length - 1 ? (r.hill ?? SWOOP_ENDS) : 0)) };
}
/** the free places on a crown between its sleepers, x from its middle: [from, to] */
export function bedsOn(c: Crest): Array<[number, number]> {
  const s = [...(c.sleepers ?? [])].sort((a, b) => a - b), out: Array<[number, number]> = []; let from = -c.flat[0];
  for (const x of [...s, Infinity]) { const to = x === Infinity ? c.flat[1] : x - SLEEPER.half; if (to - from > 0) out.push([from, to]); from = x + SLEEPER.half; }
  return out;
}
/** what is wrong with a row, in words (nothing: []) */
export function swoopFaults(r: SwoopRow): string[] {
  const bad: string[] = [], c = crestsOf(r), most = 60;
  if (!r.waves.length) bad.push('a swoop of no waves');
  if (r.shadow !== undefined && !r.hill) bad.push('a second shadow, and no hill behind the last bed: he can sail on past it with his thumb down');
  r.waves.forEach((w, i) => {
    const n = `swoop wave ${i + 1}`, to = c[i + 1], was = r.waves[i - 1];
    // (straight down from a crest on to a bed far below there is nothing to swing round in: a cliff may be close)
    const cliff = w.up <= -300 && !!w.crown?.land;
    if ((w.air < 360 && !(cliff && w.air >= 140)) || w.air > 640) bad.push(`${n} has ${w.air} px of air between its crowns: 360 to 640`);
    if (was && r.waves[i - 2] && Math.max(w.deep, was.deep, r.waves[i - 2].deep) - Math.min(w.deep, was.deep, r.waves[i - 2].deep) < 60) bad.push(`${n} is the third in a row as deep as the last: one steady beat fits them all`);
    if (w.nest?.length && !((w.basin ?? 0) >= 70)) bad.push(`${n} has sleepers in its dip and no basin of 70 px to sweep across over them`);
    if (cliff ? w.deep < 0 || w.deep > 660 : w.deep < 340 || w.deep > 660) bad.push(`${n} is ${w.deep} px deep: 340 to 660`);
    if (w.deep < 440 && w.up > -20 && !c[i].breath) bad.push(`${n} is only ${w.deep} px deep: so short a drop gives less back than it cost, and the next crown has to lie 20 px lower or more`);
    if (c[i].breath && (c[i].breath! < 300 || c[i].breath! > 440)) bad.push(`${n} leaves from a tree that breathes him ${c[i].breath} px high: 300 to 440`);
    if (c[i].breath && w.up > c[i].breath! - 100) bad.push(`${n} climbs ${w.up} px, and the breath lifts him ${c[i].breath}: he needs 100 more`);
    if (c[i].breath && w.air < 520) bad.push(`${n} has ${w.air} px of air after a breath: so long a drop needs 520 to swing round in`);
    if (c[i].breath && c[i].flat[0] + c[i].flat[1] < 170) bad.push(`the tree that breathes before ${n} is narrower than 170 px: one breath carries him past it`);
    if (w.up > most && !c[i].spring && !c[i].breath) bad.push(`${n} climbs ${w.up} px: over ${most} no drop there gives it back, and no bough throws him`);
    if (c[i].spring && w.up > c[i].spring - 40) bad.push(`${n} climbs ${w.up} px, and the bough throws him ${c[i].spring}: he needs 40 more`);
    if ((c[i].spring ?? 0) > 400 && w.air < 520) bad.push(`${n} has ${w.air} px of air after a throw of ${c[i].spring}: so long a drop needs 520 to swing round in`);
    if (c[i].turns && !(c[i].land && (c[i].spring ?? 0) >= 300 && !c[i].sleepers && c[i].flat[0] + c[i].flat[1] >= 2 * SHE + 100)) bad.push(`${n} leaves from her who turns over: he comes down beside her (land), she throws him 300 px or more (spring), nobody else sleeps there, and there are 100 px beside her`);
    if (to.rolls && !(c[i].turns && to.land && to.sleepers?.length && bedsOn(to).filter(([a, b]) => b - a >= 60).length === 1)) bad.push(`the small ones after ${n} roll over when she does: she has to sleep on the crown before, and they at one end of theirs`);
    if (i && c[i].spring && !c[i].land) bad.push(`${n} leaves from a bough nobody has to land on`);
    if (to.sleepers?.length && !bedsOn(to).some(([a, b]) => b - a >= 100)) bad.push(`the crown after ${n} has no bed of 100 px between its sleepers`);
    if (to.sleepers?.some((x) => x < -to.flat[0] || x > to.flat[1])) bad.push(`a sleeper of the crown after ${n} lies off it`);
  });
  return bad;
}
