/**
 * faceStone — A STONE WITH A FACE (ENG-W7FACE). "Plain stone never moves. A stone with a face hears him. It just answers late."
 * He asks by treading on one; it opens its eyes at once, takes ONE BREATH, and then a stone moves: itself, or another one with a face,
 * whose eyes opened on the same frame (that is how he knows where). A level lays one row (direct/lay.ts Beat.faces): this face, that
 * answer. Pure: no canvas, no engine. Run by pieces/facePiece.ts, drawn by faceArt.ts.
 *
 *   shut    its eyes are lines. Trodden on, it hears him: `breath`, the same step
 *   breath  eyes wide, brow and cheeks swell, a light runs along the carved groove and arrives as the breath ends. Trodden on again it
 *           blinks once; the breath never starts over
 *   move    the answering stone rises out of the ground at FACE.speed, eyes narrowed with the effort
 *   rest    it rests at the top FACE.rest s
 *   back    it goes down again and its eyes shut. He may ask again, for ever
 *
 * Trodden on without being asked for, an ANSWERING stone hears him too: its eyes open, look back at the stone he should ask, and shut
 * (FACE.peek s). It does not move.
 *
 * A GATE may answer instead (`answer.gate`, 7-1): a slab that hangs in the way, its face on its foot. Asked, it opens a breath later, quickly; it stands open GATE.rest
 * s, sags GATE.sags s with its eyes drooping, and drops shut. It never comes down on him: it waits. And a WEIGHT on the asking stone (a fallen tile, crackTile.ts) is a
 * foot that never leaves: it hears it, it opens, and it does not shut.
 * THE LIGHT RUNS BACK (the lead and DIRECT-62): from the moment a gate stands open the light goes out of its line, evenly, from the gate down to the face, and is gone as he no
 *  longer fits: that is how he knows, from wherever he is, that it is shutting. By the gate, never by him. A weight keeps the whole line lit. Asked again meanwhile, it is lit
 *  from the face again, and the gate opens again when it arrives, whatever it did till then.
 *
 * The answering stone is a pillar: its body comes up out of the ground with it, so nobody is ever under it, and it never sinks onto
 * someone who is in the way of it (puzzlePlay.ts liftOver, asked by the piece).
 */

/**
 * THE BREATH (s): how late every stone answers. ONE length for each setting, in this one place; everything reads it through breathNow.
 * Why 2 (the lead, 12-23, after playing it): a hop to an answering stone 240 px off, with a look first, takes 1.2 to 1.6 s. At 1.5 he had 0 to
 * 0.2 s left there and never felt a breath; at 2 he has about half a second. Easy is never shorter than Normal (setBreath refuses it).
 */
export const BREATH_START = { normal: 2, easy: 2.5 } as const;
/** the lengths the toy tries on each setting */
export const BREATH_TRY = { normal: [1, 1.5, 2], easy: [1.5, 2, 2.5] } as const;
let breath: { normal: number; easy: number } = { ...BREATH_START };
export const breathNow = (easy: boolean): number => (easy ? breath.easy : breath.normal);
/** change the breath now (the toy's switch, a test). A breath already being taken keeps the length it was asked at */
export function setBreath(next: Partial<{ normal: number; easy: number }> | null): void {
  const n = next ? { ...breath, ...next } : { ...BREATH_START };
  if (!(n.normal > 0) || !(n.easy >= n.normal)) throw new Error(`the breath: Normal ${n.normal} s, Easy ${n.easy} s: Easy is never shorter than Normal`);
  breath = n;
}

/** one of the toy's lengths on its setting, the other setting's kept no harder */
export const tryBreath = (setting: 'normal' | 'easy', s: number): void => setBreath(setting === 'easy' ? { normal: Math.min(s, BREATH_START.normal), easy: s } : { normal: s, easy: Math.max(s, BREATH_START.easy) });

export const FACE = {
  /** the answering stone rises and sinks this fast (px/s) unless its row says, and rests this long at the top (s) */
  speed: 160,
  rest: 2,
  /** the face's block (px): how deep the front it is carved on is, and a stone's usual width */
  h: 92,
  w: 120,
  /** a blink (s) */
  blink: 0.16,
  /** hearing him, it starts: eyes over-wide and brow up for this long (s). An answering stone trodden on looks back at its asker this long (s) */
  start: 0.3,
  peek: 0.8,
  /** its eyes begin to droop this long before it goes down (s) */
  droop: 0.6,
  /** standing still upright he sees 308 px ahead (measured on the page, 320 to 412 wide): the WHOLE answering stone is no further from where he asks */
  ahead: 300,
  /** an asking stone set up on a block is this deep to stand on: a shelf, so he may run on past in front of it, and treading on it is a choice */
  shelf: 40,
  /** the groove runs this far under the floor's top (px), and is this wide */
  groove: 58,
} as const;

/**
 * A GATE'S TIMES, from the lead's and DIRECT-62's clock for 7-1: open `opens` s after the breath ends; he fits under it `rest` + `sags` s more (3.4, Easy 4.3). `fits`:
 * it sags down to this much room (px), his drawn height and a hair, then drops shut in `drops` s. `shows`: this much of it, its eyes, stays in sight when it is open. `near`: he is at it (px)
 */
export const GATE = { opens: 0.4, rest: { normal: 2.5, easy: 3.4 }, sags: 0.9, fits: 94, drops: 0.22, shows: 26, w: 36, near: 96 } as const;

/** ONE ROW: this face, that answer. `x` is a stone's middle, `floor` the ground's y it is set in */
export interface FaceRow {
  /** the stone he asks by treading on. `up`: its top stands this far over the floor (0, or unset: flush with it) */
  x: number;
  floor: number;
  w?: number;
  up?: number;
  /** (DIRECT-58, 7-6's last floor, to try) it BENDS AWAY under him this long after his first foot on it (s), and is whole again at a put-back: a finger, no place to wait */
  bends?: number;
  /** (the same, to try) its answer SHINES ahead of itself: a light climbs from y `from` to y `to` over the answer's width while the stone's top climbs to y `out` */
  shines?: { from: number; to: number; out: number };
  /** it is no stone: a finger of the great hand asks, its palm answers (pieces/greatHandArt.ts, ENG-W7DIG). The rule is the same; no face */
  hand?: true;
  /** MERCY: after so many misses here (he was put back while his answer was on its way) it sets off this much further up (px), and does so until he is through: nobody is stuck for good */
  soon?: { after: number; up: number };
  /** how far the answering stone rises (px) */
  rise: number;
  /** how fast it rises and sinks (px/s), where he has to step from one moving stone to another (FACE.speed) */
  speed?: number;
  /** the stone that answers, when it is not the one he trod on */
  answer?: { x: number; floor: number; w?: number; /** a gate this tall (px), hanging down to the floor from what is over it */ gate?: number; /** this gate stands open so long (s) before it sags, where a level wants it shorter or longer than GATE.rest: his light and its sag follow it */ rest?: { normal: number; easy: number } };
  /** a face with a name, and a face that SLEEPS till the one named here (laid before it) hears him: asleep it asks nothing; it wakes on the
   *  frame that one hears, and sleeps again once that one's stone is up */
  id?: string;
  after?: string;
  /** the groove's way, its first point on the asking stone and its last on the answering one, where the straight one (FACE.groove under
   *  the floor) would run through another face */
  groove?: ReadonlyArray<{ x: number; y: number }>;
}

/** a row as the stage holds it: its stones' platforms (`ask` is `stone` when it lifts him itself) */
export interface FaceLaid {
  ask: number;
  stone: number;
  /** the answering stone's top at rest, and how far it rises */
  baseY: number;
  rise: number;
  speed?: number;
  /** a gate, this tall, open this long (s) before it sags */
  gate?: { h: number; rest: number };
  /** drawn as the great hand (FaceRow.hand) */
  hand?: true;
  /** how soon its asking stone bends away under him (s) */
  bends?: number;
  /** its mercy (FaceRow.soon) */
  soon?: { after: number; up: number };
  /** the light ahead of it (FaceRow.shines) */
  shines?: { from: number; to: number; out: number };
  /** it sleeps till this row (its index in the stage's faces) hears him */
  after?: number;
  /** the groove the light runs along, from the asking stone to the answering one; empty when they are one stone (the light runs round
   *  its face) */
  groove: Array<{ x: number; y: number }>;
}

export type FacePhase = 'shut' | 'breath' | 'move' | 'rest' | 'back';
export interface FaceRun {
  phase: FacePhase;
  /** seconds in this phase */
  t: number;
  /** the breath this ask is taking (s) */
  breath: number;
  /** how far the answering stone is up (px) */
  up: number;
  /** he stood on the asking stone last step */
  on: boolean;
  /** seconds left of a blink */
  blink: number;
  /** he stood on the answering stone last step, and seconds left of its look back at its asker */
  onStone: boolean;
  peek: number;
  /** it sleeps (FaceRow.after), how long it has, and seconds left of its brow's twitch as he treads on it asleep */
  asleep: boolean;
  slept: number;
  twitch: number;
  /** a gate asked again while it stood open or sagged: seconds since (undefined: not) */
  ask?: number;
  /** awake because the face it waits for has heard him */
  woken: boolean;
}
export const newFaceRun = (): FaceRun => ({ phase: 'shut', t: 0, breath: 0, up: 0, on: false, blink: 0, onStone: false, peek: 0, asleep: false, slept: 0, twitch: 0, woken: false });

/** does a face that waits for another sleep now: awake from the step that one hears him till its stone is up */
export function drowse(r: FaceRun, first: FaceRun): void {
  r.woken = first.phase === 'breath' || first.phase === 'move';
  r.asleep = !r.woken;
}

/** what a step made happen, for the sounds and the play log */
/** the moment the stone face `i` moves has come to the top and rests (the level's faces in order, from 0) */
export const faceTop = (i: number) => `face:${i}:top`;
export type FaceEvent = 'heard' | 'blink' | 'move' | 'top' | 'back' | 'shut' | 'peek' | null;

/**
 * one fixed step. `on`: he stands on the asking stone now. `held`: someone is where the stone would come down (it waits). `breathS`:
 * the breath's length now (breathNow); `weight`: a fallen tile lies on the asking stone
 */
export function stepFace(l: Pick<FaceLaid, 'rise' | 'speed' | 'gate'>, r: FaceRun, dt: number, on: boolean, held: boolean, breathS: number, onStone = false, weight = false): FaceEvent {
  const trod = on && !r.on, trodStone = onStone && !r.onStone;
  r.on = on;
  r.onStone = onStone;
  r.peek = Math.max(0, r.peek - dt);
  r.blink = Math.max(0, r.blink - dt);
  let ev: FaceEvent = null;
  const go = (phase: FacePhase, e: FaceEvent) => { r.phase = phase; r.t = 0; ev = e; };
  r.twitch = Math.max(0, r.twitch - dt);
  if (r.phase === 'shut') {
    r.slept = r.asleep ? r.slept + dt : 0;
    if (r.asleep) { if (trod) r.twitch = FACE.start; else if (trodStone) { r.peek = FACE.peek; ev = 'peek'; } }
    else if (trod || weight) { r.breath = breathS; r.peek = 0; go('breath', 'heard'); }
    else if (trodStone) { r.peek = FACE.peek; ev = 'peek'; }
    return ev;
  }
  r.t += dt;
  const eps = dt * 0.01;
  // (a gate asked again: heard on the same step, and a breath later it opens from wherever it has sunk to)
  if (l.gate && weight) r.ask = undefined;
  else if (r.ask !== undefined) { r.ask += dt; if (r.ask >= r.breath - eps) { r.ask = undefined; go('move', 'move'); return ev; } }
  else if (l.gate && trod && (r.phase === 'rest' || r.phase === 'back')) { r.breath = breathS; r.ask = 0; ev = 'heard'; }
  if (r.phase === 'breath') { if (r.t >= r.breath - eps) go('move', 'move'); }
  else if (r.phase === 'move') { r.up = Math.min(l.rise, r.up + (l.gate ? l.rise / GATE.opens : l.speed ?? FACE.speed) * dt); if (r.up >= l.rise) go('rest', 'top'); }
  else if (r.phase === 'rest') { if (weight) r.t = 0; else if (r.t >= (l.gate?.rest ?? FACE.rest) - eps) { const was = ev; go('back', was ?? 'back'); } }
  // (a gate the weight comes on to as it sags goes up again: it is a foot, and it is on it now)
  else if (l.gate && weight) go('move', 'move');
  else if (!held) { r.up = Math.max(0, r.up - (l.gate ? (r.up > GATE.fits ? (l.rise - GATE.fits) / GATE.sags : GATE.fits / GATE.drops) : l.speed ?? FACE.speed) * dt); if (r.up <= 0 && r.ask === undefined) { go('shut', 'shut'); r.blink = 0; } }
  // (asked again while it is busy: it heard him, one blink, and nothing starts over)
  if (trod && ev === null) { r.blink = FACE.blink; ev = 'blink'; }
  return ev;
}

/** where the head of the light ahead of a rising stone is (y), or null: none (not on its way, or its top is past it) */
export function shineHead(l: Pick<FaceLaid, 'baseY' | 'shines'>, r: Pick<FaceRun, 'phase' | 'up'>): number | null {
  const s = l.shines;
  if (!s || r.phase !== 'move') return null;
  const y = s.from + (s.to - s.from) * Math.min(1, r.up / (l.baseY - s.out));
  return l.baseY - r.up > y ? y : null;
}

/** the walls beside the rising stone light up ahead of it, fast: how far up (y) their light has run, and how strong (0..1); null: none */
export function shineWalls(l: Pick<FaceLaid, 'baseY' | 'shines'>, r: Pick<FaceRun, 'phase' | 'up'>): { y: number; u: number } | null {
  const s = l.shines, y = shineHead(l, r);
  if (!s || y === null) return null;
  const u = Math.min(1, r.up / (l.baseY - s.out));
  return { y: Math.min(y, s.from + (s.to - s.from) * Math.min(1, SHINE.first + u * SHINE.ahead)), u: SHINE.dim + (1 - SHINE.dim) * u };
}
/**
 * THE GREAT HAND'S OWN FINGERTIPS come up out of the hole ahead of its palm (READ-2 took the light on the walls for warning tape, then for a ladder; the lead, 12-23): from the moment the first tile over it
 * goes (`reach`: since then, s) they rise out of the dark to `seen` under the floor, where they are just in sight whichever way he holds the phone, and there they WAIT, pale: not yet. When they CLIMB the hand has him:
 * from there on whoever falls is caught (HURRY), and they are under his feet as the palm is. (READ-2 and ENG-W6MUD both fell through fingers they could see: what is seen coming must be there; 12-23.) The y of the
 * highest, or null: none (nothing has gone yet, or the palm has them)
 */
export const TIPS = { rise: 0.8, seen: 172, near: 20, /** and never faster than this (px/s) */ fast: 900, /** they begin to climb with this share of the palm's way done */ climbs: 0.35 } as const;
export function handTips(l: Pick<FaceLaid, 'baseY' | 'shines'>, r: Pick<FaceRun, 'phase' | 'up'>, reach: number): number | null {
  const s = l.shines;
  if (!s || reach <= 0 || (r.phase !== 'breath' && r.phase !== 'move')) return null;
  const q = Math.min(1, reach / TIPS.rise), seen = TIPS.seen - Math.min(12, 6 * Math.max(0, reach - TIPS.rise)), u = r.phase === 'move' ? Math.min(1, r.up / (l.baseY - s.out)) : 0;
  const y = s.from + 40 + (s.to + seen - s.from - 40) * q * (2 - q) - (seen - TIPS.near) * (Math.max(0, u - TIPS.climbs) / (1 - TIPS.climbs));
  return l.baseY - r.up > y ? y : null;
}
/** the hand hurries for whoever falls once its fingers climb: this fast (px/s), as he is this far under the floor (px), and never past his feet by less than `room` (px) */
export const HURRY = { speed: 1300, under: 24, room: 70 } as const;
/** the walls' light: how far up it stands at once, how much faster than the floor's it climbs, how strong it begins; and a finger that has bent away sinks with its pole for this long (s), so fast (px/s²) */
export const SHINE = { first: 0.4, ahead: 3, dim: 0.65, wide: 22, sinks: 0.8, g: 1500 } as const;

/** how a face looks now: its lids (0 shut, a line; 1 a round hole), how far brow and cheeks swell (0..1), how hard it strains (0..1),
 *  how much it starts at hearing him (0..1), and how far the light has run along the groove (0..1) */
export interface FaceLook { open: number; swell: number; strain: number; start: number; light: number }
const ease = (u: number): number => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
/** how much of a gate's line is still lit as it stands open and sags: 1 the moment it is up, 0 when he no longer fits */
const left = (r: FaceRun, gate: { rest: number }): number => Math.max(0, 1 - (r.t + (r.phase === 'back' ? gate.rest : 0)) / (gate.rest + GATE.sags));
export function faceLook(r: FaceRun, gate?: { rest: number }): FaceLook {
  const o: FaceLook = { open: 0, swell: 0, strain: 0, start: 0, light: 0 };
  if (r.phase === 'shut') {
    // (asleep: shut, breathing slowly, its brow twitching if he treads on it; woken and waiting for him: half open)
    if (r.asleep) { o.swell = 0.5 - 0.5 * Math.cos(r.slept * 1.6); o.start = r.twitch / FACE.start; }
    else if (r.woken) o.open = 0.6;
    return o;
  }
  if (r.phase === 'breath') { const u = r.t / r.breath; o.open = 1; o.swell = ease(u); o.start = Math.max(0, 1 - r.t / FACE.start); o.light = Math.min(1, u); }
  else if (r.phase === 'move') { o.open = 0.45; o.strain = 1; o.swell = 1 - ease(r.t / 0.5); o.light = 1; }
  else if (r.phase === 'rest') { o.open = 1 - 0.55 * ease((r.t - (FACE.rest - FACE.droop)) / FACE.droop); o.light = 1; }
  else { o.open = 0.45; o.strain = 0.4; o.light = 0; }
  if (gate && (r.phase === 'rest' || r.phase === 'back')) {
    o.light = left(r, gate);
    if (r.ask !== undefined) { o.light = Math.min(1, r.ask / r.breath); o.open = 1; o.swell = ease(r.ask / r.breath); }
  }
  if (r.blink > 0) o.open = 0;
  return o;
}

/** the ANSWERING stone's own look, when it is not the one he trod on: its peek back at its asker, else its row's */
export const stoneLook = (r: FaceRun, gate?: { rest: number }): FaceLook => (r.phase === 'shut' && r.peek > 0 ? { open: 1, swell: 0, strain: 0, start: Math.max(0, 1 - (FACE.peek - r.peek) / FACE.start), light: 0 } : faceLook(r, gate));

/** the great hand lying open is this thick (px): it lies in a hollow so deep, and its arm goes down into the ground there */
export const OPEN_HAND = 84;
/** what is wrong with a row, in words (none: it may be laid) */
export function faceFaults(f: FaceRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number; roof?: true }>, height: number): string[] {
  const out: string[] = [];
  const at = `the face at x ${f.x}`, w = f.w ?? FACE.w;
  const ground = (x: number, y: number, half: number) => floors.some((q) => Math.abs(q.y - y) < 1 && x - half >= q.x0 - 1 && x + half <= q.x1 + 1);
  // (a finger that bends away has nothing under it, and no ground within a double jump beside it: he would step on, step back, and wait there in safety)
  if (f.bends !== undefined) { for (const q of floors) if (q.y > f.floor - 190 && q.y < f.floor + 190 && q.x1 > f.x - w / 2 - 300 && q.x0 < f.x + w / 2 + 300) out.push(`${at}: it bends away, and he can step back from it on to the floor at x ${q.x0}..${q.x1}, y ${q.y}`); }
  else if (!ground(f.x, f.hand && !f.answer ? f.floor + OPEN_HAND : f.floor, w / 2)) out.push(`${at}: no floor laid at y ${f.floor} under the whole of it`);
  if (f.floor + FACE.h > height) out.push(`${at}: its front (${FACE.h} px) runs out of the world's foot`);
  if (!(f.rise > 0)) out.push(`${at}: its answer rises ${f.rise} px`);
  const a = f.answer;
  if (a) {
    const aw = a.w ?? FACE.w;
    if (!ground(a.x, a.floor, aw / 2)) out.push(`${at}: no floor laid at y ${a.floor} under the whole of its answer at x ${a.x}`);
    const near = Math.abs(a.x - f.x) - aw / 2;
    if (a.rest && a.gate === undefined) out.push(`${at}: only a gate has a rest of its own`);
    if (near < w / 2 && a.gate === undefined) out.push(`${at}: its answer at x ${a.x} stands in it`);
    if (a.gate !== undefined) { if (!(f.rise >= GATE.fits + 6 && f.rise <= a.gate)) out.push(`${at}: its gate, ${a.gate} px tall, rises ${f.rise}: he fits under ${GATE.fits}, and it goes no higher than itself`);
      if (a.rest && !(a.rest.normal >= 0.3 && a.rest.easy >= a.rest.normal)) out.push(`${at}: its gate rests ${a.rest.normal} s, Easy ${a.rest.easy}: at least 0.3, and Easy never the shorter`);
      // (a plain block is no roof: tucked in against the gate under its edge he goes up through it, over the gate: 7-1's gate 2, flown)
      const top = a.floor - a.gate, g0 = a.x - (a.w ?? GATE.w) / 2, g1 = g0 + (a.w ?? GATE.w);
      const over = floors.find((q) => !q.roof && q.y < top - 1 && q.y + (q.thin ?? Infinity) > top - 24 && q.x0 < g1 && q.x1 > g0 && (q.x0 < g0 - 1 || q.x1 > g1 + 1));
      if (over) out.push(`${at}: the stone over its gate, x ${over.x0}..${over.x1}, stands out past it (${g0}..${g1}): he gets up behind its edge; flush with the gate, or a roof`); }
    else if (near + aw > FACE.ahead) out.push(`${at}: the far edge of its answer is ${Math.round(near + aw)} px from where he asks, out of an upright view (${FACE.ahead})`);
  } else if (f.up) out.push(`${at}: a stone that lifts him itself lies flush with the floor`);
  return out;
}

/** a row's platforms (pushed by the lay, drawn by the face's own art) and the row as the stage holds it */
export function layFace<P>(f: FaceRow, put: (p: { x: number; y: number; width: number; height: number; type: 'solid'; art: 'kit'; rises?: true; shuts?: true }) => P & { id: number }, after?: number, easy = false): FaceLaid {
  const w = f.w ?? FACE.w, up = f.up ?? 0;
  const stone = (x: number, y: number, width: number, height: number = FACE.h) => put({ x: x - width / 2, y, width, height, type: 'solid', art: 'kit', rises: true }).id;
  const ask = f.bends === undefined ? stone(f.x, f.floor - up, w, up ? FACE.shelf : FACE.h)
    : put({ x: f.x - w / 2, y: f.floor - up, width: w, height: 20, type: 'fragile', art: 'kit', hold: f.bends, ownCrumbs: true } as unknown as Parameters<typeof put>[0]).id;
  const a = f.answer;
  // (`hand` without an answer: the great hand itself, lying open; it lifts whoever stands on its palm)
  if (!a) return { ask, stone: ask, baseY: f.floor, rise: f.rise, ...(f.speed ? { speed: f.speed } : {}), ...(f.hand ? { hand: true as const } : {}), groove: [], ...(after !== undefined ? { after } : {}) };
  if (a.gate !== undefined) {
    const gw = a.w ?? GATE.w, foot = f.floor + FACE.groove;
    const gate = put({ x: a.x - gw / 2, y: a.floor - a.gate, width: gw, height: a.gate, type: 'solid', art: 'kit', shuts: true }).id;
    return {
      ask, stone: gate, baseY: a.floor - a.gate, rise: f.rise, gate: { h: a.gate, rest: (a.rest ?? GATE.rest)[easy ? 'easy' : 'normal'] }, ...(after !== undefined ? { after } : {}),
      groove: (f.groove ?? (Math.abs(a.floor - f.floor) < 1 ? [{ x: f.x + ((a.x > f.x ? 1 : -1) * w) / 2, y: foot }, { x: a.x, y: foot }, { x: a.x, y: a.floor }] : [])).map((q) => ({ ...q })),
    };
  }
  const dir = a.x > f.x ? 1 : -1, y = Math.max(f.floor, a.floor) + FACE.groove;
  return {
    ask, stone: stone(a.x, a.floor, a.w ?? FACE.w), baseY: a.floor, rise: f.rise, ...(f.speed ? { speed: f.speed } : {}), ...(f.shines ? { shines: { ...f.shines } } : {}), ...(f.soon ? { soon: { ...f.soon } } : {}), ...(f.bends === undefined ? {} : { bends: f.bends }), ...(f.hand ? { hand: true as const } : {}), ...(after !== undefined ? { after } : {}),
    groove: f.groove ? f.groove.map((q) => ({ ...q })) : [{ x: f.x + (dir * w) / 2, y }, { x: a.x - (dir * (a.w ?? FACE.w)) / 2, y }],
  };
}
