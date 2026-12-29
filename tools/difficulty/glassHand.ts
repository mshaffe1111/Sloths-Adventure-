/**
 * A HAND ON THE GLASS (ENG-W9FIRE, 12-28): what a thumb of fireHands.ts wants, done as people do it, finger by finger through the real recogniser (touchGestures.ts) into the real input. Our hands tapped perfectly, 0.07 s, and none
 * of them could feel what Matt felt in his first minute on 9-3: "it's not reactive enough". `quick`: that tap. `slow`: 0.12 to 0.2 s on the glass, his thumb lifted from the run first. `swipe`: the running thumb goes down to get under and up to
 * get over, and never lifts
 */
import type { InputEngine } from '../../src/game/inputEngine.ts';
import { TouchGestures } from '../../src/game/touchGestures.ts';
import type { FirePad } from './fireHands.ts';
export type Style = 'quick' | 'slow' | 'swipe';
export const STYLES: readonly Style[] = ['quick', 'slow', 'swipe'];
/** how long the n-th tap of a style lies on the glass (ms) */
export const tapMs = (how: Style, n: number): number => (how === 'slow' ? 120 + ((n * 37) % 81) : 70);
export class GlassHand {
  readonly G: TouchGestures; private on = false; private x = 0; private y = 0; private way = ''; private lift = 0; private n = 0; private back = 0; private slides = 0; private pull: Array<[number, number]> | null = null; private pulled = false;
  constructor(private readonly inp: InputEngine, private readonly how: Style, private readonly w = 390, private readonly h = 844, /** he holds right for ever, and taps with the other thumb (fireHands.ts `stubborn`) */ private readonly held = false) {
    this.G = new TouchGestures({ move: (d) => inp.triggerTouchMove(d), duck: (q) => inp.triggerTouchDuck(q), pull: (home) => inp.triggerPull(home), jumpPress: (l, s) => inp.triggerTouchUp(l ?? 0, undefined, s ?? 0), jumpRelease: () => inp.releaseTouchUp(), punch: (q) => inp.triggerTouchPunch(q), punchCancel: () => inp.triggerTouchPunchCancel(), kick: (d) => inp.triggerTouchKick(d ?? 0), mega: () => inp.triggerTouchMega(), climb: (d) => inp.triggerTouchClimb(d), feedback() {}, branch: (q) => inp.triggerBranch(q) },
      () => w, { assist: () => true, air: () => inp.airJumpReady, refined: () => true, kickNear: () => inp.kickNear, onVine: () => inp.onVine, onRope: () => inp.onRope, branch: () => inp.branchSide, pulls: () => inp.pulls, calm: () => !inp.branchHot, comes: () => inp.branchComes, ducks: () => inp.duckComes });
    inp.source = 'gesture'; inp.pressing = () => this.G.presses(this.now); inp.pullHeld = () => this.G.pullHeld(); inp.pullBegins = () => this.G.pullBegins(this.now);
  }
  private now = 0;
  private down(t: number, at = 0.3) { this.on = true; this.x = this.w * at; this.y = this.h * 0.6; this.way = ''; this.G.down(1, this.x, this.y, t); }
  private up(t: number) { if (this.on) this.G.up(1, this.x, this.y, t); this.on = false; this.way = ''; }
  private go(dx: number, dy: number, t: number, ms: number) { for (let i = 1; i <= 3; i++) this.G.move(1, this.x + (dx * i) / 3, this.y + (dy * i) / 3, t + (ms * i) / 3); this.x += dx; this.y += dy; }
  /** one step of the game: from `t` (ms) on */
  step(pad: FirePad, t: number, under: boolean) {
    this.now = t; this.G.tick(t); if (this.lift) { if (t < this.lift) return; this.up(this.lift); this.lift = 0; this.now = t; }
    if (this.slides) { this.go(0, this.slides, t, 25); this.slides = 0; return; }
    // (on a lamp road down is a pull, never a held thumb: quick, 28 px, and off; slow, 40 px in 0.2 s, and off; swipe, 34 px by the thumb that ran him, which goes on)
    if (this.pull) { while (this.pull.length && this.pull[0][0] <= t + 33) { const [at, dy] = this.pull.shift()!; this.y += dy; this.G.move(1, this.x, this.y, at); } if (this.pull.length) return; this.pull = null; if (this.how !== 'swipe' || !this.way) { this.up(t + 33); return; } }
    if (pad.down && this.inp.pulls && !this.back) { if (this.pulled) return; this.pulled = true; const [far, ms] = this.how === 'quick' ? [28, 90] : this.how === 'slow' ? [40, 200] : [34, 100]; if (this.how !== 'swipe' || !this.on) { this.up(t); this.down(t + 4, this.how === 'swipe' ? 0.3 : 0.75); } this.pull = Array.from({ length: 7 }, (_, i) => [t + 6 + (ms * (i + 1)) / 7, far / 7]); return; }
    if (!pad.down) this.pulled = false;
    if (this.back && t >= this.back) { this.back = 0; if (this.on) this.go(0, 58, t, 20); }
    // (a thumb that never lets go: the other one taps)
    if (pad.punch && pad.right && this.how === 'quick' && this.held) { this.G.down(2, this.w * 0.78, this.h * 0.6, t + 4); this.G.up(2, this.w * 0.78, this.h * 0.6, t + 4 + tapMs(this.how, this.n++)); return; }
    if (pad.punch) {
      if (this.how === 'swipe' && this.inp.branchSide) { if (!this.on) this.down(t); this.slides = under ? -24 : 24; this.go(0, this.slides, t + 2, 25); return; }
      this.up(t); this.down(t + 8); this.lift = t + 8 + tapMs(this.how, this.n++); return;
    }
    if (pad.press) { if (!this.on) this.down(t); this.go(0, -58, t + 2, 28); this.back = t + 150; return; }
    const way = pad.down ? 'down' : pad.left ? 'left' : pad.right ? 'right' : ''; if (way === this.way) return; if (!way) { this.up(t); return; } if (way === 'down' || this.way === 'down') this.up(t); if (!this.on) this.down(t);
    if (way === 'down') this.go(0, 66, t + 2, 28); else { if (this.x < 60 || this.x > this.w * 0.8 || Math.abs(this.y - this.h * 0.6) > 160) { this.up(t); this.down(t + 2); } this.go(way === 'left' ? -60 : 60, 0, t + 4, 26); } this.way = way;
  }
}
