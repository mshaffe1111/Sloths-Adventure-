/**
 * thumbRig — a thumb on the real game for movesProof.test.ts: TouchRig (src/game/touchRig.ts: the real recogniser, InputEngine and engine on one clock) with what the page wires as well and the rig leaves out
 * (src/components/TouchController.tsx): the readers that own both thumbs, the glass watched (stick.ts), the steering finger, and the fingers counted from the raw touches (inputEngine.ts countTouches).
 * The camera runs, he can be hurt, and a lost life is the game's own unless a test says not.
 */
import { stroke, TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import { TouchGestures, type GestureSink } from '../../src/game/touchGestures.ts';
import { refinedControls } from '../../src/game/refinedControls.ts';
import { jumpHelp } from '../../src/game/jumpHelp.ts';
import { GameEngine } from '../../src/game/engine.ts';

export class Thumb extends TouchRig {
  constructor(stage: string, seed = 1, width = 800) {
    super(stage, seed, width);
    const inp = this.input, e = this.r.e;
    // (a canvas of 800 x 450: the window is the same)
    const sink = (this.g as unknown as { sink: GestureSink }).sink;
    const G = new TouchGestures(sink, () => this.width, {
      assist: () => jumpHelp() !== 'off', air: () => inp.airJumpReady, megaReady: () => inp.megaReady, refined: refinedControls, thumbs: () => inp.thumbs,
      branch: () => inp.branchSide, pulls: () => inp.pulls, calm: () => !inp.branchHot, comes: () => inp.branchComes, ducks: () => inp.duckComes, kickNear: () => inp.kickNear, onVine: () => inp.onVine, onSwing: () => inp.onSwing, onRope: () => inp.onRope, onNet: () => inp.onNet, onDug: () => inp.onDug, onField: () => inp.onField, steps: () => inp.steps, fieldTop: () => inp.fieldTop, atVine: () => inp.atVine, downs: () => inp.downs, inCover: () => inp.inCover, tapSlides: () => inp.tapSlides,
    });
    const down = G.down.bind(G), move = G.move.bind(G), up = G.up.bind(G), cancel = G.cancelFinger.bind(G);
    const on = new Map<number, { identifier: number; clientX: number; clientY: number }>();
    const raw = (type: string, id: number, x: number, y: number, t: number) => {
      const f = { identifier: id, clientX: x, clientY: y };
      if (type === 'touchstart' || type === 'touchmove') on.set(id, f); else on.delete(id);
      (inp as unknown as { countTouches(e: unknown): void }).countTouches({ type, timeStamp: t, touches: [...on.values()], changedTouches: [f] });
    };
    // (the window counts a touch before anybody else sees it)
    G.down = (id, x, y, t) => { raw('touchstart', id, x, y, t); down(id, x, y, t); inp.glass.down(id, x, y, t); };
    G.move = (id, x, y, t) => { raw('touchmove', id, x, y, t); inp.glass.move(id, x, y, t); move(id, x, y, t); };
    G.up = (id, x, y, t) => { raw('touchend', id, x, y, t); inp.glass.up(id); up(id, x, y, t); };
    G.cancelFinger = (id, t) => { raw('touchcancel', id, 0, 0, t); inp.glass.up(id); cancel(id, t); };
    (this as unknown as { g: TouchGestures }).g = G;
    inp.steerFinger = () => G.steerFinger();
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, unknown>).updateCamera;
    this.r.safe = false;
  }
  /** his feet here, standing, nothing on the glass */
  put(x: number, y: number) { this.r.put(x, y); this.clear(); return this; }
  /** the running piece of the stage that has this method or field */
  piece<T = Record<string, any>>(has: string): T { const q = (this.r.e.pieces as Array<Record<string, unknown>>).find((z) => has in z); if (!q) throw new Error(`no piece with ${has}`); return q as T; }
  /** TAP: 70 ms on the glass, nowhere */
  tap(x = 560, y = 260, ms = 70, id = 1) { this.push([{ t: 0, k: 'd', id, x, y }, { t: ms, k: 'u', id, x, y }]); return this; }
  /** FLICK: `dx`, `dy` px in `ms`, and off */
  flick(dx: number, dy: number, ms = 80, x = 560, y = 300, id = 1) { this.push(stroke(id, [[0, x, y], [ms, x + dx, y + dy]])); return this; }
  flickUp(ms = 80) { return this.flick(0, -80, ms); }
  /** SLIDE and stay: the thumb goes `dx`, `dy` in `ms` and stays on the glass */
  slide(dx: number, dy: number, ms = 120, x = 200, y = 260, id = 1) { this.push(stroke(id, [[0, x, y], [ms, x + dx, y + dy]], false)); this.at.set(id, [x + dx, y + dy]); return this; }
  /** the thumb that lies there goes on from where it is */
  on(dx: number, dy: number, ms = 120, id = 1) { const [x, y] = this.at.get(id)!; this.push(stroke(id, [[0, x, y], [ms, x + dx, y + dy]], false).slice(1)); this.at.set(id, [x + dx, y + dy]); return this; }
  /** a thumb down, and still */
  hold(x = 560, y = 260, id = 1) { this.push([{ t: 0, k: 'd', id, x, y }]); this.at.set(id, [x, y]); return this; }
  /** LIFT it */
  lift(id = 1) { const [x, y] = this.at.get(id) ?? [0, 0]; this.push([{ t: 0, k: 'u', id, x, y }]); this.at.delete(id); return this; }
  private at = new Map<number, [number, number]>();
  /** run till it is so (true), or the time is up (false) */
  till(ms: number, so: () => boolean): boolean { for (let t = 0; t < ms; t += 34) { if (so()) return true; this.runFrames(1); } return so(); }
}
export type { TouchEv };
export { stroke };
