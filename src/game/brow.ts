/**
 * THE BROW, 7-9's last hall: HE HAS TO BE LEVEL. The rule is DIRECT-54's, number for number (qa-reports/DIRECT-79/hall9/rule.cjs, 012d6c0999; held against it in brow.test.ts).
 * The great face lies across the hall and tips. On its flat top: Pokey, and the three who always stand behind him on the middle's side, so they count too. Four fingertips show in a
 * wall for one breath; then a part of him slides in UNDER that end and lifts it. So: run TO the hand. As it slides on to its place the lift fades, and he has to come back with it.
 * Level: the frown goes smooth and the face sinks on to his own body. Tipped right over: the part goes back and comes again; nobody is hurt, and it is kinder each time.
 * x from the middle of the face (px, right is +); y its own measure down, `notch` a part. Pure: no canvas, no engine, no stage. pieces/browRoom.ts runs it, browArt.ts draws it.
 */
import type { Platform } from './types.ts';

export const BROW = {
  half: 230, edge: 216, march: 190, lag: 0.5, gap: 32, breath: 2, breathEasy: 2.5,
  /** weight times distance that is a tilt of 1; how much kinder after each one lost here; Easy's start */
  tips: 240, kind: 0.6, easy: 1.4,
  /** level is this wide, part by part (px to each side of the right spot); Easy so much wider */
  wide: [40, 38, 36, 34, 32], easyWide: 1.5,
  /** NOBODY STANDS WHERE NOTHING COMES (the lead, 6:11 PM): neither level nor over for this long (s), and the three take a step toward the high side, so far (px), one every so often (s), till
   *  it lies level or he moves so far (px). One who has not moved at all since the hand showed: it goes over, and the hand comes again */
  still: 3, step: 48, each: 0.7, moves: 24,
  /** it leans with this lag (s); sinks at this pace, this far a part; right over for this long and it slides back, up again in this long */
  slow: 0.8, sink: 48, notch: 100, over: 0.45,
  /** TOO FAR SLIDES BACK SOFTLY, never a reset (the lead, 7:44 PM): the hand stays where it is, he and the three slide back toward the high side for this long, this fast, and of what it has sunk so much
   *  is lost at the most (s, px/s, of a notch's 100) */
  home: 0.9, pull: 80, less: 25,
  /** one who has not moved at all since the hand showed: twice at the most it slides him back, then it stays tipped, this far, the hand where it is. But nobody waits for ever: after so long off level with no try of his own
   *  the three walk across by themselves and balance it, once a part (the lead, 9:12 PM: READ-2 calls it the sweetest thing in the room, and only who tips over got to see it) (s) */
  waits: 0.76, wonders: 8,
  /** where a part lifts, how far it slides on, and how long it takes to get its grip (px, px, s) */
  at: 215, creep: 150, grab: 0.35,
} as const;
/** what slides in, in its order: the part, from which side (-1 left), how heavy (he is 1) */
export const PARTS = [['foot', -1, 1.3], ['knee', 1, 1.8], ['belt', 1, 2.0], ['chest', -1, 2.2], ['hand', 1, 2.5]] as const;
export type PartName = (typeof PARTS)[number][0];
export type BrowEvent = 'tips' | 'shoves' | 'place' | 'slides' | 'again' | 'whole' | 'step';

export interface BrowRun {
  t: number; easy: boolean;
  three: Array<{ x: number; goes: boolean }>;
  tilt: number; y: number;
  /** how many parts lie in their place; the one that comes, and since when (s) */
  n: number; part: { t: number } | null;
  over: number; lost: number; here: number; back: number;
  /** since he is whole (s); 0: not yet */
  done: number;
  /** neither level nor over: how long (s); the three help: how far they have gone over (px), and when they stepped last; he has moved since the hand showed, and where he stood */
  still: number; helps: boolean; help: number; stepT: number; moved: boolean; stood: number;
  /** it slides back: toward this side (-1 left), and to where it rises (px) */
  to: number; toY: number;
  /** how often it has slid since his thumb last moved him: from the second on the three help at once, or it would slide and tip for ever (DIRECT-54, 8:04 PM) */
  slid: number;
  /** off level, and he has not tried anything yet since the hand showed: how long (s) */
  wonder: number;
  /** nothing begins and nothing tips for so long: he is shown how the last part goes on (s) */
  rest: number;
  /** just after it the face tips only softly, for so long still (s) */
  soft: number;
  log: Array<[number, number]>;
}
export const newBrow = (easy: boolean, x = 0): BrowRun => ({ t: 0, easy, three: [1, 2, 3].map((k) => ({ x: x - k * BROW.gap, goes: false })), tilt: 0, y: 0, n: 0, part: null, over: 0, lost: 0, here: 0, back: 0, done: 0, still: 0, helps: false, help: 0, stepT: 0, moved: false, stood: 0, to: 0, toY: 0, slid: 0, wonder: 0, soft: 0, rest: 0, log: [[0, x]] });
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** where it lifts: at the very end first, and as the face sinks it slides on toward its place under the middle */
export const gripAt = (s: BrowRun): number => BROW.at - BROW.creep * clamp((s.y - s.n * BROW.notch) / BROW.notch, 0, 1);
export const tipsOf = (s: BrowRun): number => BROW.tips * (1 + BROW.kind * Math.min(4, s.here + (s.easy && s.here ? 1 : 0))) * (s.easy ? BROW.easy : 1);
export const breathOf = (s: BrowRun): number => (s.easy ? BROW.breathEasy : BROW.breath);
export const levelOf = (s: BrowRun): number => (BROW.wide[Math.min(4, s.n)] * (s.easy ? BROW.easyWide : 1) * 4) / tipsOf(s);
/** where he must stand so that it lies level, the three being on that side of him (-1 left, 1 right) */
export const levelAt = (n: number, side: number, at: number = BROW.at): number => (PARTS[n][1] * PARTS[n][2] * at) / 4 - side * 48;
/** the sum of who stands where, and what lifts under the end */
function turn(s: BrowRun, x: number, air: boolean): number {
  let T = s.three.reduce((a, q) => a + q.x, 0) + (air ? 0 : x);
  if (s.part && s.part.t > breathOf(s)) T -= PARTS[s.n][1] * PARTS[s.n][2] * gripAt(s) * Math.min(1, (s.part.t - breathOf(s)) / BROW.grab);
  return T;
}
/** on foot, down a steep tilt he slides a little; and back again after he went too far (px/s) */
export const slopeOf = (s: BrowRun): number => (s.back > 0 ? s.to * BROW.pull : Math.abs(s.tilt) > 0.8 && !s.done ? s.tilt * 60 * 2.2 : 0);

/** the three help: who has tried, and who has only stood there and wondered for long enough */
const cared = (s: BrowRun): boolean => s.moved || s.wonder >= BROW.wonders;
/** it waits for his thumb */
export const waits = (s: BrowRun): boolean => !s.moved && s.wonder < BROW.wonders && s.slid >= 2 && s.back <= 0 && !!s.part;
/** one step: he is at x, on his feet or in the air; `walks`: a thumb moves him */
export function stepBrow(s: BrowRun, dt: number, x: number, air: boolean, walks: boolean): BrowEvent[] {
  const out: BrowEvent[] = [], slope = slopeOf(s);
  s.t += dt;
  const walk = (q: { x: number; goes: boolean }, to: number, slack: number) => { const m = to - q.x; q.goes = Math.abs(m) > slack; if (q.goes) q.x += Math.sign(m) * Math.min(BROW.march * dt, Math.abs(m)); };
  if (s.done) {
    s.done += dt; s.tilt *= Math.exp(-dt * 3);
    s.three.forEach((q, i) => walk(q, x + (x < 0 ? 1 : -1) * BROW.gap * (i + 1), 3));
    return out;
  }
  if (s.back > 0) {
    s.back -= dt; s.tilt *= Math.exp(-dt * 4); s.y += (s.toY - s.y) * Math.min(1, dt * 5);
    if (s.back <= 0) { const at = cared(s) && s.slid > 1; s.still = at ? BROW.still : 0; s.helps = at; if (!at) s.help = 0; out.push('again'); }
  }
  s.log.push([s.t, x]);
  while (s.log.length > 1 && s.log[1][0] <= s.t - BROW.lag) s.log.shift();
  const seen = s.log[0][1], d = seen < 0 ? 1 : -1;
  s.three.forEach((q, i) => { walk(q, clamp(seen + d * BROW.gap * (i + 1) + s.help, -BROW.edge - 8, BROW.edge + 8), 3); q.x = clamp(q.x + slope * dt, -BROW.edge - 8, BROW.edge + 8); });
  if (s.back > 0) return out;
  if (s.rest > 0) { s.rest -= dt; s.tilt *= Math.exp(-dt * 4); if (s.rest <= 0) s.soft = SHOWN.soft; return out; }
  if (!s.part) { s.part = { t: 0 }; out.push('tips'); }
  if (!s.part.t) { s.wonder = 0; s.moved = false; s.still = 0; s.helps = false; s.help = 0; }
  // (he has just been shown a part and stands where the last one had him: all of it, the tipping and the next hand, comes on by and by, or who looked would pay for looking)
  const soft = s.soft > 0 ? Math.max(0.05, 1 - s.soft / SHOWN.soft) : 1;
  s.soft = Math.max(0, s.soft - dt);
  const b = breathOf(s), was = s.part.t;
  s.part.t += dt * soft;
  if (was <= b && s.part.t > b) out.push('shoves');
  if (walks) { s.moved = true; if (Math.abs(x - s.stood) > BROW.moves) { s.stood = x; s.still = 0; s.helps = false; s.help = 0; s.slid = 0; } }
  const rests = waits(s), want = rests ? -s.to * BROW.waits : s.still >= BROW.still && !cared(s) ? 1.3 * (Math.sign(s.tilt) || 1) : turn(s, x, air) / tipsOf(s);
  s.tilt += (clamp(want, -1.6, 1.6) * soft - s.tilt) * Math.min(1, dt / BROW.slow);
  const held = s.part.t > b + BROW.grab, flat = Math.abs(s.tilt) < levelOf(s);
  if (!s.moved && held && !flat && (s.wonder += dt) >= BROW.wonders) { s.helps = true; s.still = Math.max(s.still, BROW.still); }
  if (held && !flat) s.still += dt; else if (!s.helps && !(s.still >= BROW.still)) s.still = 0;
  if (cared(s) && (s.still >= BROW.still || (!s.moved && s.helps))) {
    s.helps = true;
    if (Math.abs(s.tilt) > levelOf(s) * 0.5 && s.t - s.stepT >= BROW.each) { s.stepT = s.t; s.help -= Math.sign(s.tilt) * BROW.step; out.push('step'); }
  }
  if (held && flat && !rests) {
    s.y += BROW.sink * dt;
    if (s.y >= (s.n + 1) * BROW.notch) {
      s.y = (s.n + 1) * BROW.notch; s.n++; s.here = 0; s.part = null; out.push('place');
      if (s.n >= PARTS.length) { s.done = 0.01; out.push('whole'); }
    }
  }
  s.over = Math.abs(s.tilt) >= 1 ? s.over + dt : 0;
  if (s.over > BROW.over) { s.over = 0; s.lost++; s.here++; s.slid++; s.back = BROW.home; s.to = -Math.sign(s.tilt); s.toY = Math.max(s.n * BROW.notch, s.y - BROW.less); out.push('slides'); }
  return out;
}

/** HOW LEVEL IT LIES, SEEN (the lead, 7:44 PM: the rule of this room is a SMALL lean, and nothing said so): in a groove on his forehead a bead rolls to the low side; in the middle the groove is gold, as
 *  wide as level is. This far from the middle to its end (px). He stands still for so long and it is not level: the gold part blinks once, so long. After a wrong one an eye opens a little and looks up at it (s) */
export const BEAD = { far: 74, still: 2, blinks: 1, eye: 2.2 } as const;
/** half the gold (px from the middle): as he sees it, never shorter than it was, and longer after each time too far here. (Drawn in the tilt's own measure it shrank with every kindness: READ-2) */
export const goldOf = (s: BrowRun): number => BEAD.far * Math.min(0.8, (s.easy ? 0.6 : 0.5) + 0.08 * Math.min(4, s.here));
/** the bead (px from the middle): in the gold exactly while it is level, at the end of the groove where it goes over */
export const beadAt = (s: BrowRun): number => { const l = Math.min(0.95, levelOf(s)), t = Math.min(1, Math.abs(s.tilt)), g = goldOf(s); return Math.sign(s.tilt) * (t < l ? (t / l) * g : g + ((t - l) / (1 - l)) * (BEAD.far - g)); };
// ───────────────────────────── in the world ─────────────────────────────
/** the face, how far it sinks a part (px: 210 on the gray page; half of it, so that his body is built near enough to be in the picture sideways: READ-2), the hall round it, and how deep it lies in the end: his whole body under it */
export const FACE = { w: 460, h: 236, step: 104, hall: 660 } as const;
export const BODY = [['foot', 64], ['knee', 84], ['belt', 54], ['chest', 150]] as const;
export const FLOOR = PARTS.length * FACE.step + FACE.h - 8 + 64 + 84 + 54 + 150 - 24;
/** the angle that is drawn and stood on (radians): what lies level looks level */
export const angle = (tilt: number): number => 0.15 * tilt * Math.pow(Math.abs(tilt), 0.6);
export const topOf = (s: BrowRun): number => (s.y / BROW.notch) * FACE.step;
/** the face's top at x (px from its top at rest) */
export const surface = (s: BrowRun, x: number): number => topOf(s) + x * Math.tan(angle(s.tilt));
/** HE SEES HIM BUILT (READ-2: sideways the parts fell out of the picture; the lead, 8:47 PM): as a part drops, the view opens and goes down to his feet for one breath, he still in it, till it lies on the others; then in
 *  again, and only then the next hand comes. The first time so long, then shorter (the lead, 8:59 PM); of it the view goes in again for so long at the end; how far it may open; and the feet, the first of all, stand a full second in it and so far up from its edge (the lead, 9:12 PM: they tell him what is being built) (s, s, s, times the usual, px).
 *  And after it the face comes to tip only by and by, for so long (s) */
export const SHOWN = { first: 2.8, long: 1.4, in: 0.4, wide: 2.9, low: 120, soft: 0.8 } as const;
/** the end, since he is whole (s): the view goes back, the eyes open, and for two seconds there is nothing else on the screen; then GOOD. and the moss, then the other eight words in the
 *  order he met them; his thumb is free from the eyes on; about 8.5 s in all (the lead, 6:05 and 6:11 PM) */
export const END = { back: [0.4, 1.7], eyes: [1.8, 2.6], good: 4.6, moss: 4.6, words: 6, each: 0.28, over: 9 } as const;
/** GOOD. stands in its own place from the start, the last of the nine: good, and then not very good */
export const WORDS = [['MIND', 'THE', 'STEP.', 'THE', 'FLOOR'], ['IS', 'NOT', 'VERY', 'GOOD.']] as const;
/** he comes in on this ledge at the left, level with the face's top; all four on the face for so long and it draws back into the wall; or he alone has stood there for so long (s) */
export const LEDGE = { deep: 34, all: 0.35, alone: 1.4 } as const;
/** its place in a level: the middle of the face and its top as it lies at first */
export interface BrowPlace { x: number; y: number }
/** where he stands when he has come through the last door: on the ledge before it (px from its middle) */
export const COMES_IN = -285;
export interface BrowLaid extends BrowPlace { plat: number; ledge: number }
export function layBrow(r: BrowPlace, add: (q: Omit<Platform, 'id'>) => Platform): BrowLaid {
  const H = FACE.hall / 2, solid = { type: 'solid', style: 'moss_stone', art: 'kit' } as const, block = (x0: number, x1: number, y0: number, y1: number) => add({ ...solid, x: r.x + x0, y: r.y + y0, width: x1 - x0, height: y1 - y0 } as Omit<Platform, 'id'>);
  block(-H - 60, -H, -700, FLOOR);
  block(H, H + 60, -700, FLOOR);
  block(-H - 60, H + 60, FLOOR, FLOOR + 700);
  return { ...r, ledge: block(-H, -BROW.half, 0, 50).id, plat: block(-BROW.half, BROW.half, 0, 50).id };
}
