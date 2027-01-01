/**
 * thumbRig — a thumb on the real game for movesProof.test.ts: TouchRig (src/game/touchRig.ts: the real recogniser, InputEngine and engine on one clock) with what the page wires as well and the rig leaves out
 * (src/components/TouchController.tsx): the readers that own both thumbs, the glass watched (stick.ts), the steering finger, and the fingers counted from the raw touches (inputEngine.ts countTouches).
 * The camera runs, he can be hurt, and a lost life is the game's own unless a test says not.
 */
import { stroke, TouchRig, type TouchEv } from '../../src/game/touchRig.ts';
import { TouchGestures, type GestureSink } from '../../src/game/touchGestures.ts';
import { refinedControls } from '../../src/game/refinedControls.ts';
import { ownsGlass } from '../../src/game/padGlass.ts';
import { jumpHelp } from '../../src/game/jumpHelp.ts';
import { GameEngine } from '../../src/game/engine.ts';
import { PadFingers, PadInput } from '../../src/game/padControl.ts';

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
export type Device = 'pad' | 'keys';
/**
 * THE SAME GAME BY THE DRAWN PAD OR BY THE KEYS: the pad by what PadController.tsx calls (PadFingers, PadInput, its `told`: where a reader asks the whole glass the pad steps aside and hands it every finger), the keys
 * by the input's own key handlers. No recogniser listens.
 */
export class Hands extends Thumb {
  private readonly P: PadInput;
  private readonly F: PadFingers<'jump' | 'punch'>;
  private readonly held = new Set<string>();
  constructor(stage: string, readonly dev: Device) {
    super(stage);
    const inp = this.input, P = (this.P = new PadInput(inp));
    Object.assign(inp, { source: dev, steerFinger: null, pressing: null, pullHeld: null, pullBegins: null, onFocusLost: null, onCleared: dev === 'pad' ? () => P.restate() : null, onBareTop: dev === 'pad' ? (b: -1 | 0 | 1) => P.bareTop(b) : null });
    this.F = new PadFingers(P, { shown() {}, place() {}, press: (b) => (b === 'jump' ? P.jumpButton(true) : P.punchButton(true)), letGo: (b) => (b === 'jump' ? P.jumpButton(false) : P.punchButton(false)) });
    if (dev === 'pad') inp.onThumbs = (r) => { this.asked.clear(); if (!r?.touched) return; this.F.clear(); P.punchButton(false); P.jumpButton(false); if (r.wantsOld) for (const id of this.glass2) { this.asked.add(id); r.down(id, 0, 0, this.now, true); } };
  }
  private readonly glass2 = new Set<number>(); private readonly asked = new Set<number>();
  /** is the pad there to be seen, or has a reader of the whole glass taken its place */
  get padAway(): boolean { return ownsGlass(this.input.thumbs); }
  private raw(type: string, id: number, x: number, y: number) { if (type === 'touchend') this.glass2.delete(id); else this.glass2.add(id); (this.input as unknown as { countTouches(e: unknown): void }).countTouches({ type, timeStamp: this.now, touches: [...this.glass2].map((i) => ({ identifier: i, clientX: 0, clientY: 0 })), changedTouches: [{ identifier: id, clientX: x, clientY: y }] }); }
  /** PadController.tsx `told`: true when the finger is the reader's, and the pad never hears of it */
  private told(what: 'down' | 'move' | 'up', id: number, x: number, y: number): boolean { const r = this.input.thumbs; if (!r || !ownsGlass(r)) return false; if (what === 'up') { this.asked.delete(id); r.up(id, this.now); return true; } const old = what === 'move' && !this.asked.has(id); if (what === 'down' || old) { this.asked.add(id); r.down(id, x, y, this.now, old ? true : undefined); } if (what === 'move') r.move(id, x, y, this.now); return true; }
  private key(code: string, on: boolean) { if (this.held.has(code) === on) return; if (on) this.held.add(code); else this.held.delete(code); (this.input as unknown as Record<string, (e: unknown) => void>)[on ? 'handleKeyDown' : 'handleKeyUp']({ code, repeat: false, target: null, preventDefault() {} }); }
  /** the pad pushed, or the direction keys held, that way from now on; (0, 0): let go */
  way(x: -1 | 0 | 1, y: -1 | 0 | 1 = 0) {
    if (this.dev === 'keys') { this.key('KeyA', x < 0); this.key('KeyD', x > 0); this.key('KeyW', y < 0); this.key('KeyS', y > 0); }
    else if (!x && !y) { if (this.glass2.has(1)) { this.raw('touchend', 1, 200, 300); if (!this.told('up', 1, 0, 0)) this.F.up(1); } }
    else { const px = 200 + 44 * x, py = 300 + 44 * y; if (!this.glass2.has(1)) { this.raw('touchstart', 1, 200, 300); if (!this.told('down', 1, 200, 300)) this.F.padDown(1, 200, 300); } this.raw('touchmove', 1, px, py); if (!this.told('move', 1, px, py)) this.F.padMove(1, px, py); }
    return this;
  }
  /** the Jump button, or Space; the Punch button, or J: pressed, or let go */
  button(b: 'jump' | 'punch', on: boolean) {
    if (this.dev === 'keys') { this.key(b === 'jump' ? 'Space' : 'KeyJ', on); return this; }
    const id = b === 'jump' ? 2 : 3;
    if (on) { this.raw('touchstart', id, 700, 380); if (!this.told('down', id, 700, 380)) this.F.btnDown(id, b, this.now); } else { this.raw('touchend', id, 700, 380); if (!this.told('up', id, 0, 0)) this.F.up(id); }
    return this;
  }
  /** pressed for so long (ms), the clock running */
  press(b: 'jump' | 'punch', ms = 90) { this.button(b, true); this.run(ms); this.button(b, false); return this; }
  letGo() { this.way(0); this.button('jump', false); this.button('punch', false); return this; }
  override put(x: number, y: number) { this.letGo(); super.put(x, y); this.input.source = this.dev; return this; }
  /** that way till it is so, and on */
  runs(x: 1 | -1, ms: number, so: () => boolean): boolean { this.way(x); return this.till(ms, so); }
  /** ... and lets go */
  walks(x: 1 | -1, ms: number, so: () => boolean): boolean { const q = this.runs(x, ms, so); this.way(0); this.run(200); return q; }
}
export type { TouchEv };
export { stroke };
