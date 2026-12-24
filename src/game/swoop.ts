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
  skim: 0.9,
  /** he comes down soft if he sinks no faster than this (px/s), on leaves no steeper than this */
  soft: 230,
  level: 0.62,
} as const;

export type SwoopMode = 'perch' | 'rise' | 'glide' | 'dive' | 'turn' | 'down';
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
  /** what the turn has left to take from his speed */
  left: number;
  /** a thumb that was down as he came to rest must lift before it means anything */
  stale: boolean;
}
/** the treetops: the height of the leaves at x, and how steep they are there */
export interface Treetops { at(x: number): number; slope(x: number): number }
/** what happened this step */
export type SwoopEvent = { what: 'fold' | 'open' | 'catch' | 'top' | 'leap' | 'soft' | 'thump' | 'flank'; v: number };

export const newFlight = (x: number, y: number): Flight => ({ x, y, vx: 0, vy: 0, mode: 'perch', t: 0, foldY: y, took: 0, left: 1, stale: false });

/** the share of his speed a drop at v gives back */
export const keepOf = (v: number): number => {
  const S = SWOOP, u = Math.max(0, Math.min(1, (v - S.from) / (S.most - S.from)));
  return S.keep[0] + (S.keep[1] - S.keep[0]) * u;
};
/** how high a drop at v takes him over the point where he is let out of the turn (px): it only grows with v */
export const riseOf = (v: number): number => { const u = v * keepOf(v) * Math.sin((SWOOP.up * Math.PI) / 180); return (u * u) / (2 * SWOOP.rise); };

export function swoopStep(f: Flight, held: boolean, T: Treetops, dt: number, out: SwoopEvent[]): void {
  const S = SWOOP, was = f.mode;
  if (!held) f.stale = false;
  const hold = held && !f.stale;
  f.t += dt;
  if (f.mode === 'down') return;
  if (f.mode === 'perch') {
    if (!hold) return;
    f.vx = S.cruise; f.vy = -S.leap; f.mode = 'rise';
    out.push({ what: 'leap', v: S.leap });
  }
  // ── the thumb
  if (!hold && f.mode !== 'dive') { f.mode = 'dive'; f.foldY = f.y; out.push({ what: 'fold', v: f.vy }); }
  else if (hold && f.mode === 'dive') {
    const v = Math.hypot(f.vx, f.vy);
    if (f.vy >= S.from) { f.mode = 'turn'; f.took = v; f.left = keepOf(v); out.push({ what: 'open', v }); }
    else { f.mode = f.vy < 0 ? 'rise' : 'glide'; out.push({ what: 'catch', v: f.vy }); }
  }
  // ── the way he goes
  if (f.mode === 'dive') {
    f.vy = Math.min(S.most, f.vy + S.fall * (f.vy < 0 ? 1.5 : 1 - Math.pow(f.vy / S.most, 3)) * dt);
    f.vx += (S.across - f.vx) * Math.min(1, S.settle * dt);
  } else if (f.mode === 'turn') {
    let v = Math.hypot(f.vx, f.vy), a = Math.atan2(f.vy, f.vx);
    const to = (-S.up * Math.PI) / 180, go = S.turn * dt, all = a - to, k = all <= go ? f.left : Math.pow(f.left, go / all);
    // (what the turn takes or gives, it takes evenly all the way round)
    v *= k; f.left /= k; a = Math.max(to, a - go);
    f.vx = v * Math.cos(a); f.vy = v * Math.sin(a);
    if (a <= to + 1e-6) f.mode = 'rise';
  } else if (f.mode === 'rise') {
    f.vy += S.rise * (-f.vy < S.hang[1] ? S.hang[0] : 1) * dt;
    f.vx += (S.cruise - f.vx) * Math.min(1, 1.8 * dt);
    if (f.vy >= S.sink * 0.5) { f.mode = 'glide'; out.push({ what: 'top', v: 0 }); }
  } else if (f.mode === 'glide') {
    f.vy += (S.sink - f.vy) * Math.min(1, 9 * dt);
    f.vx += (S.cruise - f.vx) * Math.min(1, S.settle * dt);
  }
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  // ── the leaves
  const top = T.at(f.x), deep = f.y - top, steep = T.slope(f.x);
  const into = f.vy - steep * f.vx; // (how fast he goes into them)
  if (deep >= 0 && f.mode !== 'dive' && into >= 0 && f.vy >= 0 && f.vy <= S.soft && f.mode !== 'turn' && Math.abs(steep) <= S.level) {
    Object.assign(f, { y: top, vx: 0, vy: 0, mode: 'perch', stale: held });
    out.push({ what: 'soft', v: into });
  } else if (deep > S.brush && into > 0) {
    if (f.mode === 'dive' && steep >= S.skim) {
      const n = Math.hypot(1, steep), v = Math.max(0, (f.vx + steep * f.vy) / n);
      f.y = top + S.brush; f.vx = v / n; f.vy = (v * steep) / n;
    } else if (f.mode === 'dive') { out.push({ what: 'thump', v: f.vy }); Object.assign(f, { y: top + S.brush, vx: 0, vy: 0, mode: 'down', stale: held }); }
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

/** treetops through these points, crest and dip in turn, round at each */
export function treetops(points: ReadonlyArray<readonly [number, number]>): Treetops {
  const seg = (x: number) => { let i = 0; while (i < points.length - 2 && x > points[i + 1][0]) i++; return i; };
  const at = (x: number): number => {
    const i = seg(x), [x0, y0] = points[i], [x1, y1] = points[i + 1], u = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
    return y0 + (y1 - y0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
  };
  return { at, slope: (x) => (at(x + 4) - at(x - 4)) / 8 };
}

/** ONE FLIGHT OVER THE TREETOPS, as a level lays it (direct/lay.ts Beat.swoop): from the tree he stands on at (x, y), wave by wave to the one he comes down on */
export interface SwoopRow {
  x: number;
  y: number;
  /** each wave: this far to the next crest, its dip this deep under the lower of the two, and the next crest this much higher (px; under 0, lower) */
  waves: ReadonlyArray<{ w: number; deep: number; up: number }>;
}
/** the crests, the first his own */
export const crestsOf = (r: SwoopRow): Array<{ x: number; y: number }> => {
  const out = [{ x: r.x, y: r.y }];
  for (const w of r.waves) { const q = out[out.length - 1]; out.push({ x: q.x + w.w, y: q.y - w.up }); }
  return out;
};
/** how much of the world a flight shows, sideways its height and upright its width (px; protoStage.ts view): the whole of the next wave, before he has to choose */
export const SWOOP_VIEW = { land: 780, port: 660 } as const;
/** level where he starts and where he comes down */
export const SWOOP_ENDS = 260;
/** a crest is a crown he can stand on: level this far to each side (px) */
export const CROWN = 48;
export function treetopsOf(r: SwoopRow): Treetops {
  const c = crestsOf(r), pts: Array<[number, number]> = [[c[0].x - SWOOP_ENDS, c[0].y]];
  c.forEach((q, i) => { pts.push([q.x - CROWN, q.y], [q.x + CROWN, q.y]); const n = c[i + 1]; if (n) pts.push([(q.x + n.x) / 2, Math.max(q.y, n.y) + r.waves[i].deep]); });
  pts.push([c[c.length - 1].x + SWOOP_ENDS, c[c.length - 1].y]);
  return treetops(pts);
}
/** what is wrong with a row, in words (nothing: []) */
export function swoopFaults(r: SwoopRow): string[] {
  const bad: string[] = [];
  if (!r.waves.length) bad.push('a swoop of no waves');
  r.waves.forEach((w, i) => {
    if (w.w < 480 || w.w > 700) bad.push(`swoop wave ${i + 1} is ${w.w} px across: 480 to 700`);
    if (w.deep < 440 || w.deep > 640) bad.push(`swoop wave ${i + 1} is ${w.deep} px deep: 440 to 640`);
    if (w.up > 60) bad.push(`swoop wave ${i + 1} climbs ${w.up} px: over 60 no drop there gives it back`);
  });
  return bad;
}
