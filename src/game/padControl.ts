import { padFullJump } from './helpLadder.ts';
/**
 * padControl — the maths of the floating thumb pad. Pure, so it can be tested without a screen.
 *
 * The pad appears under the thumb (the anchor). The thumb's offset from the anchor says what Pokey does:
 * sideways runs, down ducks, up jumps (and holds up, which is how trunks are climbed and ropes grabbed). On a trunk or a liana up and
 * down climb, and only the Jump button or a push well over leaps off (padLeap).
 */
export const PAD = {
  /** sideways offset before he runs */
  dead: 14,
  /** how far the knob may leave the anchor; past this the anchor follows, so reversing is instant */
  radius: 46,
  duckDy: 32,
  upDy: 38,
  /** a vertical move only counts when it is clearly more up/down than sideways, so running never ducks */
  vertical: 1,
  /**
   * on a trunk or a liana: up or down this far (and more up/down than sideways) climbs, and never jumps (Matt's vine rule: straight up or
   * down always climbs). Pad up used to be a jump there, so pushing up again on a trunk leapt off and a liana let go (polish report CT-2)
   */
  climbDy: 20,
  /** on a trunk: a push this far sideways steers (and, held 0.35 s, hops off) wherever it began, if twice as far across as up or down (CT-4). A shorter one, on a wall he dug: PadInput.side */
  vineSideDx: 40,
  /** … once it has gone on this long (ms) */
  sideMs: 80,
} as const;

/**
 * HOW FAR DOWN AN UPRIGHT SCREEN IS FREE OF THE BUTTONS (0..1), a screen `h` css px tall: the top of Kick, the highest of them (PadController.tsx: --b, 1.45 + 1 of it from the foot), a little air, and
 * what a tall phone keeps free at its own foot. A fight whose floor stands there has nothing under a thumb (READ-1 on 7-10, DIRECT-65's sums, 12-23)
 */
export function padClear(h: number): number {
  const b = Math.max(54, Math.min(80, 0.15 * h));
  return 1 - (2.45 * b + (h > 700 ? 34 : 10) + 8) / h;
}
/** and SIDEWAYS, how wide the strip at their edge is that they stand in (css px): to the inner side of Punch (1.55 + 1 of --b), a little air, and what a phone with a notch keeps free there */
export function padAside(h: number): number {
  return 2.55 * Math.max(54, Math.min(80, 0.15 * h)) + 44 + 8;
}

/**
 * on a trunk or a liana: a push this far up (upDy) that leans 45 degrees or more over (as far across as up) leaps off that way (-1, 1);
 * 0 for anything else
 */
export function padLeap(dx: number, dy: number): -1 | 0 | 1 {
  if (dy > -PAD.upDy || Math.abs(dx) < -dy) return 0;
  return dx < 0 ? -1 : 1;
}

/** on a trunk or a liana: what a push climbs (-1 up, 1 down, 0 neither) */
export function padClimb(dx: number, dy: number): -1 | 0 | 1 {
  if (Math.abs(dy) <= Math.abs(dx) * PAD.vertical) return 0;
  return dy < -PAD.climbDy ? -1 : dy > PAD.climbDy ? 1 : 0;
}

export interface PadIntent {
  move: 'left' | 'right' | 'none';
  duck: boolean;
  up: boolean;
}

export function padIntent(dx: number, dy: number): PadIntent {
  const move = dx > PAD.dead ? 'right' : dx < -PAD.dead ? 'left' : 'none';
  const vertical = Math.abs(dy) > Math.abs(dx) * PAD.vertical;
  return { move, duck: vertical && dy > PAD.duckDy, up: vertical && dy < -PAD.upDy };
}

/** drags the anchor along when the thumb runs past the pad's radius; returns the new anchor x */
export function followAnchor(anchorX: number, x: number): number {
  if (x - anchorX > PAD.radius) return x - PAD.radius;
  if (x - anchorX < -PAD.radius) return x + PAD.radius;
  return anchorX;
}

/** the knob is drawn clamped inside the ring */
export function clampKnob(dx: number, dy: number): { x: number; y: number } {
  const d = Math.hypot(dx, dy);
  if (d <= PAD.radius) return { x: dx, y: dy };
  const k = PAD.radius / d;
  return { x: dx * k, y: dy * k };
}

/** the parts of the InputEngine the Pad drives (inputEngine.ts) */
export interface PadInputTarget {
  onVine: boolean;
  /** on a climbable net (net.ts): the Pad climbs any way there, across as well as up and down */
  onNet?: boolean;
  /** on a wall he dug: there alone a push shorter than vineSideDx counts (PadInput.side) */
  onDug?: boolean;
  triggerTouchMove(d: 'left' | 'right' | 'none'): void;
  triggerTouchDuck(on: boolean): void;
  triggerTouchUp(lean?: -1 | 0 | 1, holdMs?: number): void;
  releaseTouchUp(): void;
  triggerTouchClimb(dir: -1 | 0 | 1): void;
  triggerHaptic(ms?: number): void;
  triggerTouchPunch(): void;
  triggerTouchMega(): void;
  setHold(src: string, on: boolean): void;
}

/** a Pad button on screen: its centre and radius (px) */
export interface PadButtonSpot<B extends string = string> {
  b: B;
  cx: number;
  cy: number;
  r: number;
}

/** each button answers a touch this much bigger than it is drawn (polish report CT-18) */
export const BUTTON_REACH = 1.3;

/**
 * Which button a touch in the buttons' half of the screen presses (polish report CT-18: a touch that missed by a few px did nothing, and
 * the gap between Jump and Kick is 15-22 px): one inside a button's reach (BUTTON_REACH) presses it; anywhere else in that half, the
 * nearest button, measured from its edge, so the big Jump keeps its share. `near`: only one this close to its reach (0: inside it).
 */
export function pickButton<B extends string>(x: number, y: number, spots: PadButtonSpot<B>[], near = Infinity): B | null {
  let best: B | null = null;
  let bestD = near;
  for (const s of spots) {
    const d = Math.hypot(x - s.cx, y - s.cy) - s.r * BUTTON_REACH;
    if (d < bestD) {
      bestD = d;
      best = s.b;
    }
  }
  return best;
}

/**
 * the Jump button's minimum hold (ms): a quick tap is a short hop (62 px), held it goes full height (98 px), as the Pad lesson says
 * (Matt, 2026-10-29, polish report CT-13 / CT-27). Every tap up to about 120 ms gives the same hop; touch jumps keep their 220 ms
 */
export const PAD_HOP_MS = 80;

/** the Punch button held this long upgrades its punch to the mega (ms) */
export const MEGA_HOLD_MS = 320;

/**
 * The Pad's thumb pad and Jump button, turned into input (PadController.tsx draws them and feeds this). Pure apart from the input it
 * drives, so the tests can play it against the real engine.
 */
export class PadInput {
  private move: 'left' | 'right' | 'none' = 'none';
  private duck = false;
  /** who holds Jump down: the pad pushed up, the Jump button */
  private jumpSrc = new Set<string>();

  constructor(private readonly inp: PadInputTarget) {}

  /** climbing a trunk or a liana (-1 up, 1 down) */
  private climb: -1 | 0 | 1 = 0;

  private jumpSet(src: string, on: boolean, lean: -1 | 0 | 1 = 0) {
    const s = this.jumpSrc;
    const before = s.size > 0;
    if (on) s.add(src);
    else s.delete(src);
    const after = s.size > 0;
    if (!before && after) {
      // (Easy's help at 5 put-backs in one piece of 1-1: a tap is a full jump there, helpLadder.ts; no hold given rises 97 px)
      this.inp.triggerTouchUp(lean, src === 'btn' && !padFullJump() ? PAD_HOP_MS : undefined);
      this.inp.triggerHaptic(15);
    } else if (before && !after) this.inp.releaseTouchUp();
  }

  /** the thumb is (dx, dy) from the pad's anchor */
  private setClimb(d: -1 | 0 | 1) {
    if (d === this.climb) return;
    this.climb = d;
    this.inp.triggerTouchClimb(d);
  }

  /** the pad's thumb only rests: it runs, ducks, climbs and jumps nothing */
  get idle(): boolean { return this.move === 'none' && !this.duck && this.climb === 0 && !this.jumpSrc.has('pad'); }

  /** where the thumb is across the pad (px from its anchor), and the lean a climb left it with as he vaulted off its top (bareTop) */
  private dx = 0;
  private dy = 0;
  private lean = 0;
  /** he vaulted off a climb's top whose side `bare` has no ledge (InputEngine.onBareTop): the lean the climb left the thumb with is no push;
   *  it runs him once it goes further that way by the pad's dead zone, or once it has come back and is pushed again. 0: over */
  bareTop(bare: -1 | 0 | 1) {
    this.lean = bare !== 0 && this.move === 'none' && this.dx * bare > 0 ? this.dx : 0;
  }

  /**
   * On a wall he dug a push sideways is told by its way, not by its length (READ-1 on 7-6's claw wall, 12-24; touchGestures.ts sidePush): as far as it takes to walk (dead), twice as far across as up or
   * down, from here: where the thumb went down, or was as he took hold, or as its climb began or ended. A thumb left a little sideways by a climbing stroke is none (CT-4)
   */
  private side = { x: 0, y: 0 };
  private held = false;
  private fresh = true;
  /** a push shorter than vineSideDx counts once it has gone on this long (PAD.sideMs): a climbing stroke that begins with a hook to the side is up or down by then */
  private wait: number | undefined;
  private long = false;
  private noPush() { if (this.wait !== undefined) window.clearTimeout(this.wait); this.wait = undefined; this.long = false; }

  pad(dx: number, dy: number) {
    const it = padIntent(dx, dy);
    this.dx = dx;
    this.dy = dy;
    if (this.inp.onVine && !this.held && !this.fresh) this.side = { x: dx, y: dy };
    this.held = this.inp.onVine;
    this.fresh = false;
    if (this.lean !== 0) {
      const way = Math.sign(this.lean);
      if (dx * way <= PAD.dead || (dx - this.lean) * way > PAD.dead) this.lean = 0;
      else it.move = 'none';
    }
    // (on a trunk or a liana a thumb resting a little sideways is not a push to get off: CT-4)
    // (on a net, across is a climb like up and down: a push that leans either way moves him that way too)
    if (this.inp.onVine && !this.inp.onNet && !(Math.abs(dx) >= PAD.vineSideDx && Math.abs(dx) >= 2 * Math.abs(dy))) {
      const far = (dx - this.side.x) * Math.sign(dx);
      if (!this.inp.onDug || it.move === 'none' || padClimb(dx, dy) !== 0 || !(far > PAD.dead && far >= 2 * Math.abs(dy - this.side.y))) { it.move = 'none'; this.noPush(); }
      else if (!this.long) {
        it.move = 'none';
        this.wait ??= window.setTimeout(() => { this.wait = undefined; this.long = true; this.pad(this.dx, this.dy); }, PAD.sideMs);
      }
    } else { this.noPush(); this.long = true; }
    if (it.move !== this.move) {
      this.move = it.move;
      this.inp.triggerTouchMove(it.move);
    }
    if (this.inp.onVine) {
      // on a trunk or a liana: up and down climb; only a push well over (45 degrees, 38 px up) leaps, the way it leans
      if (this.duck) {
        this.duck = false;
        this.inp.triggerTouchDuck(false);
      }
      // (on a net a push that leans over climbs that way, up or down AND across: there the Jump button is the only leap off)
      const leap = this.inp.onNet ? 0 : padLeap(dx, dy);
      const was = this.climb;
      this.setClimb(leap ? 0 : this.inp.onNet ? (dy < -PAD.climbDy ? -1 : dy > PAD.climbDy ? 1 : 0) : padClimb(dx, dy));
      if (this.climb !== was) this.side = { x: dx, y: dy };
      this.jumpSet('pad', leap !== 0, leap);
      return;
    }
    this.setClimb(0);
    if (it.duck !== this.duck) {
      this.duck = it.duck;
      this.inp.triggerTouchDuck(it.duck);
    }
    this.jumpSet('pad', it.up);
  }

  /**
   * The game dropped every held input (a new stage: InputEngine.clearAll) while the thumb may still be on the pad: forget what the pad
   * had said (silently), so its next report says it again. It only speaks when its push changes, so a thumb held right under the title
   * card never ran him (audit A, input slice). A held Jump is not pressed again: the stage does not start with a jump nobody made.
   */
  restate() {
    this.noPush();
    this.move = 'none';
    this.duck = false;
    this.climb = 0;
    // (a thumb held quite still as the stage starts makes no next report: its push sideways is said again at once. READ-1's push at 1-10 that did nothing)
    if (!this.inp.onVine && this.lean === 0 && Math.abs(this.dx) > PAD.dead) this.inp.triggerTouchMove((this.move = this.dx > 0 ? 'right' : 'left'));
  }

  /** the pad's thumb lifted */
  padUp() {
    this.move = 'none';
    this.dx = this.lean = 0;
    this.side = { x: 0, y: 0 };
    this.fresh = true;
    this.noPush();
    this.duck = false;
    this.inp.triggerTouchMove('none');
    this.inp.triggerTouchDuck(false);
    this.setClimb(0);
    this.jumpSet('pad', false);
  }

  /** the Jump button pressed or let go */
  jumpButton(on: boolean) {
    // a press of the button is always a new jump press, even while the pad is held up (the second jump; or a leap off a trunk the pad
    // held up from before the grab): the pad holding Jump down swallowed it (polish report CT-26)
    if (on && this.jumpSrc.size > 0 && !this.jumpSrc.has('btn')) {
      this.jumpSrc.add('btn');
      this.inp.triggerTouchUp(0, padFullJump() ? undefined : PAD_HOP_MS);
      this.inp.triggerHaptic(15);
      return;
    }
    this.jumpSet('btn', on);
  }

  private megaTimer = 0;
  /**
   * the Punch button pressed or let go. It punches as it is pressed, and held MEGA_HOLD_MS upgrades to the mega; it used to wait for the
   * release, so every punch came a whole press late (polish report CT-17)
   */
  punchButton(on: boolean) {
    window.clearTimeout(this.megaTimer);
    this.inp.setHold('pad', on);
    if (!on) return;
    this.inp.triggerTouchPunch();
    this.inp.triggerHaptic(20);
    this.megaTimer = window.setTimeout(() => {
      this.inp.triggerTouchMega();
      this.inp.triggerHaptic(35);
    }, MEGA_HOLD_MS);
  }
}

/**
 * WHOSE FINGER THE PAD IS, AND THE BUTTONS' (the lead, 2026-12-24: no thumb is ever dead). The pad took the first finger on its half and was deaf to every other for as long as that one stayed
 * down, a hand gripping the phone's edge included; one that waited there stayed dead after the first had lifted; a finger resting on a button shut that button to every other; and a lift the
 * phone never reported held them all. Now, on the pad's half: a new finger has the pad if the one that has it only rests; one that waits takes it with its push (PAD.dead; `over` px from a
 * thumb that is running him) and gets it when the other lifts. A button pressed by a second finger is pressed anew. Pure: PadController.tsx draws it, the tests drive it.
 */
export const PAD_FINGERS = { /** a second finger's push takes the pad from one that runs him (px) */ over: 30, /** a second finger on the same button this soon (ms) is the same thumb, reported twice */ same: 120 } as const;
export interface PadView<B extends string> { /** the ring is there or not */ shown(on: boolean): void; /** its middle, and the knob from there */ place(ax: number, ay: number, dx: number, dy: number): void; press(b: B): void; letGo(b: B): void }
export class PadFingers<B extends string = string> {
  private readonly on = new Map<number, { ax: number; ay: number; x: number; y: number }>();
  private readonly btns = new Map<number, { b: B; t: number }>();
  private id: number | null = null;
  constructor(private readonly P: Pick<PadInput, 'pad' | 'padUp' | 'idle'>, private readonly view: PadView<B>) {}

  /** a finger on the pad's half */
  padDown(id: number, x: number, y: number) {
    this.on.set(id, { ax: x, ay: y, x, y });
    if (this.id === null || this.P.idle) this.give(id);
  }
  private give(id: number) {
    const f = this.on.get(id)!;
    if (this.id !== null && this.id !== id) this.P.padUp();
    this.id = id;
    this.view.shown(true);
    this.view.place(f.ax, f.ay, f.x - f.ax, f.y - f.ay);
  }
  padMove(id: number, x: number, y: number) {
    const f = this.on.get(id);
    if (!f) return;
    f.x = x;
    f.y = y;
    f.ax = followAnchor(f.ax, x);
    if (id !== this.id) {
      const far = Math.abs(x - f.ax);
      if (far <= (this.P.idle ? PAD.dead : PAD_FINGERS.over) || far < Math.abs(y - f.ay)) return;
      f.ay = y;
      this.give(id);
    }
    this.P.pad(x - f.ax, y - f.ay);
    this.view.place(f.ax, f.ay, x - f.ax, y - f.ay);
  }

  btnDown(id: number, b: B, t: number) {
    const had = [...this.btns.values()].filter((q) => q.b === b);
    this.btns.set(id, { b, t });
    if (had.some((q) => t - q.t < PAD_FINGERS.same)) return;
    if (had.length) this.view.letGo(b);
    this.view.press(b);
  }

  /** it is on the pad's half, or on a button */
  has(id: number): boolean { return this.on.has(id) || this.btns.has(id); }

  /** a finger lifted, wherever it was */
  up(id: number) {
    if (this.on.delete(id) && id === this.id) {
      this.id = null;
      this.P.padUp();
      // (the newest that waits there has it now, with the push sideways it has; how far up or down it lay is no jump and no duck)
      const next = [...this.on.keys()].pop();
      if (next === undefined) this.view.shown(false);
      else {
        const f = this.on.get(next)!;
        f.ay = f.y;
        this.give(next);
        this.P.pad(f.x - f.ax, 0);
      }
    }
    const q = this.btns.get(id);
    if (!q) return;
    this.btns.delete(id);
    // (two fingers on one button: it is let go when the last one lifts)
    if (![...this.btns.values()].some((o) => o.b === q.b)) this.view.letGo(q.b);
  }
  /** every finger the phone still reports (a touchstart's e.touches): one not among them lost its lift */
  keepOnly(ids: readonly number[]) { for (const id of new Set([...this.on.keys(), ...this.btns.keys()])) if (!ids.includes(id)) this.up(id); }
  /** all of them let go */
  clear() {
    this.on.clear();
    this.id = null;
    this.P.padUp();
    this.view.shown(false);
    const held = new Set([...this.btns.values()].map((q) => q.b));
    this.btns.clear();
    for (const b of held) this.view.letGo(b);
  }
}
