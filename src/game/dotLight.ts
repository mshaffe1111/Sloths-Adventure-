/**
 * dotLight — DOT IN THE LIGHT (3-4's piece F, ENG-34L; the board's rows 16 and 17, reference/design/v2/3-4.md s5, Matt's pick 12-04):
 * "Dot won't fly into the dark: she waits in each lit ring, and every thread Pokey sings stays lit, so he builds her a road; at the end
 * she flies the whole lit chamber", and "Dot's wings flash the count-in".
 *
 * On a stage with listening ledges and hum threads (pieces/threadPiece.ts fills a DotLight each frame through engine.ts guideView;
 * every other stage leaves it off and Dot is as she was):
 *   - HER PLACE between lines is the LIT thing nearest him at or behind him (`placeOf`): the ring of a listening ledge he has stood on,
 *     or a hum thread drawn lit (awake or gold). Never one ahead of him, so she never goes into the dark ahead nor past the light's
 *     edge. Before anything is lit behind him she rides at his shoulder (he carries his own light); once he has touched the open door,
 *     the door's light is hers too: his shoulder;
 *   - THE COUNT-IN: while he listens on a ledge after its score has shown, and while a phrase counts in (he stepped off, its ONE not yet
 *     come), her wings flash on every beat of the stage's bar, bigger on ONE (`wingFlash`), on the one clock: beat k at k x B, by index;
 *   - HER FLIGHT at the exit: the replay's notes, in its order, mapped into the replay's span (`flightAt`): she leaves his shoulder as it
 *     starts, flies along the lit path with its light, and is home at his shoulder when it ends (the card comes then, never later).
 *
 * Pure: no canvas, no DOM, no stage ids. World px in, world px out; `home` says how much of her place is his shoulder (the guide's own
 * screen spot beside him, dotGuidePerch.ts hoverSpot), so the guide blends the two on screen.
 */

/** a lit thing she may wait at (world px, her middle) */
export interface LitThing {
  x: number;
  y: number;
  kind: 'ring' | 'thread';
}

/** one point of her exit flight: the game time she is there and where (world px) */
export interface FlightPoint {
  t: number;
  x: number;
  y: number;
}

/** what Dot reads of the light each frame (GuideView.light; filled in place, nothing allocated per frame) */
export interface DotLight {
  /** this stage has the hum's light (a hum thread in a phrase): off, every field below is unread and Dot is as she always was */
  on: boolean;
  /** her place (world px, her middle); NaN: nothing lit behind him yet, or the door's light: she is at his shoulder */
  x: number;
  y: number;
  /** the count-in is on now: how bright her wings' flash is (0..1), and whether its beat is a ONE */
  flash: number;
  one: boolean;
  /** the beat the flash belongs to, by index (k: beat k of the stage at k x B) and its game time (k x B), or -1 / NaN with no count-in */
  beatK: number;
  beatAt: number;
  /** the exit replay's flight is on: where she is (world px) and how much of her place is his shoulder (1: there) */
  fly: boolean;
  fx: number;
  fy: number;
  home: number;
  /** he has touched the open door */
  door: boolean;
  /** she carries the light (dotLamp.ts, pieces/lampPiece.ts): the glowworm rides on her back */
  lamp?: boolean;
  /** she holds his claw (clawHold.ts, pieces/clawPiece.ts): drawn on the stage at his paw, so the guide draws no body of hers (her
   *  words still come from her place) */
  held?: boolean;
}

export const DOT_LIGHT = {
  /** a ring this far ahead of his middle is still AT him (px): the ledge he stands on */
  at: 24,
  /** a thread is her place once it is this far BEHIND his middle (px: his half width and hers, so she never sits on him): mid-phrase she
   *  is a thread behind him, and moves up to the one he just played as he creeps on from it */
  clear: 58,
  /** her place in a lit ring: this high over the ledge's top (px; the middle of its hoop of light, beside his chest), this far behind
   *  him, kept inside the ledge's ends; lifted over his head (`ringOver`) when the ledge's end keeps her nearer him than `clear` */
  ringUp: 58,
  ringOver: 135,
  ringBack: 70,
  ringIn: 24,
  /** her place by a lit thread: this far over its lower end (px) */
  threadUp: 30,
  /** a flash lasts this long from its beat (s), and this much of a beat at most */
  flash: 0.24,
  flashOfBeat: 0.4,
  /** an off-beat's flash is this bright beside ONE's */
  offBeat: 0.55,
  /** the share of the replay's span she takes to leave his shoulder, and to come home */
  leave: 0.2,
  back: 0.2,
} as const;

export function offLight(): DotLight {
  return { on: false, x: NaN, y: NaN, flash: 0, one: false, beatK: -1, beatAt: NaN, fly: false, fx: NaN, fy: NaN, home: 1, door: false, lamp: false };
}

/** the lit thing nearest him AT or BEHIND him (`px`: his middle, `dir`: +1 the way on is to the right, -1 to the left), or null; the
 *  first `n` of `lit` (a reused pool). A ring counts from where he stands on it (DOT_LIGHT.at); a thread once it is clear behind him */
export function placeOf(lit: readonly LitThing[], px: number, dir: 1 | -1 = 1, n = lit.length): LitThing | null {
  let best: LitThing | null = null;
  for (let i = 0; i < n; i++) {
    const l = lit[i];
    if ((l.x - px) * dir > (l.kind === 'ring' ? DOT_LIGHT.at : -DOT_LIGHT.clear)) continue;
    if (!best || (l.x - best.x) * dir > 0) best = l;
  }
  return best;
}

/** the time a flash lasts on a beat of `B` s */
export const flashLen = (B: number): number => Math.min(DOT_LIGHT.flash, B * DOT_LIGHT.flashOfBeat);

/**
 * Her wings' flash at game time `t` on a stage beat of `B` s and `beats` a bar: the beat it belongs to BY INDEX (k = the beats wholly
 * begun, its time k x B: never a sum of steps), whether that beat is a ONE (k a whole bar), and how bright (1 at the beat, falling to 0
 * over flashLen; an off-beat's at DOT_LIGHT.offBeat of ONE's). Written into `out`.
 */
export function wingFlash(t: number, B: number, beats: number, out: Pick<DotLight, 'flash' | 'one' | 'beatK' | 'beatAt'>): void {
  const k = Math.floor(t / B + 1e-9);
  const at = k * B;
  const since = t - at;
  const one = ((k % beats) + beats) % beats === 0;
  const len = flashLen(B);
  const u = since < len ? 1 - Math.max(0, since) / len : 0;
  out.beatK = k;
  out.beatAt = at;
  out.one = one;
  out.flash = u * (one ? 1 : DOT_LIGHT.offBeat);
}

const smooth = (u: number) => {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
};

/**
 * Her flight at game time `t`: the replay's notes (`pts`, each where its thread lights and the game time it plays, in the replay's order)
 * between its first beat `start` and its end `end`. She leaves his shoulder over the first DOT_LIGHT.leave of the span, reaches each
 * note's thread at the note's time mapped into the middle of the span (the notes' own spacing, kept), and comes home over the last
 * DOT_LIGHT.back, at his shoulder by `end`. Written into `out` (fx, fy: where she is; home: 1 at his shoulder, 0 out on the path).
 */
export function flightAt(pts: readonly FlightPoint[], start: number, end: number, t: number, out: Pick<DotLight, 'fx' | 'fy' | 'home'>): void {
  const n = pts.length;
  if (!n || !(end > start)) {
    out.home = 1;
    out.fx = n ? pts[0].x : NaN;
    out.fy = n ? pts[0].y : NaN;
    return;
  }
  const span = end - start;
  const a = start + span * DOT_LIGHT.leave;
  const b = end - span * DOT_LIGHT.back;
  const t0 = pts[0].t, t1 = pts[n - 1].t;
  const when = (i: number) => (n === 1 || !(t1 > t0) ? a : a + ((pts[i].t - t0) / (t1 - t0)) * (b - a));
  if (t <= a) {
    out.fx = pts[0].x;
    out.fy = pts[0].y;
    out.home = 1 - smooth((t - start) / (a - start));
    return;
  }
  if (t >= b) {
    out.fx = pts[n - 1].x;
    out.fy = pts[n - 1].y;
    out.home = smooth((t - b) / (end - b));
    return;
  }
  out.home = 0;
  let i = 0;
  while (i < n - 1 && when(i + 1) <= t) i++;
  if (i >= n - 1) {
    out.fx = pts[n - 1].x;
    out.fy = pts[n - 1].y;
    return;
  }
  const w0 = when(i), w1 = when(i + 1);
  const u = w1 > w0 ? smooth((t - w0) / (w1 - w0)) : 1;
  out.fx = pts[i].x + (pts[i + 1].x - pts[i].x) * u;
  out.fy = pts[i].y + (pts[i + 1].y - pts[i].y) * u;
}
