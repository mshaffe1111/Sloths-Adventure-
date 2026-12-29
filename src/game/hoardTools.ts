/**
 * hoardTools — THE THINGS ARE TOOLS (twoHands.ts; World 9, 9-9; ENG-W5D). Each does what it is for by itself, the moment it is needed; the thumb learns nothing new.
 *   the sock   on hot ground he is in it, up to his middle: he hops along on one leg, nothing warms him, and his jump is low. On cool ground he is out of it, and has it in his hand
 *   the stick  he flicks up and leaves his thumb there: he comes down on it and bounces, higher each time (HANDS2.bounces). He lifts, and it ends. While he has it no leaf opens
 *   the lid    a coal that rolls at him hops off it and goes home. Without it the coal takes him along, back the way he came (never a heart), and whatever lies loose with him
  *   the hot floor (HoardRow.hot) asks for the sock: without it he is a little way in, yelps, sits down, and trots back where he came from. No heart, whatever he holds is still his
 * The stick is a STAND-IN until 9-1's own is built. Pure of drawing and of sound; names no level.
 */
import { HANDS2, type HoardRow, type TwoHands } from './twoHands.ts';

export interface ToolHim { x: number; y: number; vx: number; vy: number; facing: 1 | -1; grounded: boolean; climbing: boolean; steer: -1 | 0 | 1; /** his thumb is left up after a flick */ flick: boolean }
export interface Coal { x: number; y: number; vx: number; vy: number; turn: number; /** off the lid: on its way home */ home: boolean; row: number }
export interface ToolStep { vx?: number; vy?: number; /** his thumb does nothing */ limp?: true }
export type ToolEvent = 'in' | 'outOf' | 'sockHops' | 'bounces' | 'coal' | 'bump' | 'clang' | 'fizz' | 'yelps' | 'trots';

export class HoardTools {
  /** he is in the sock */
  worn = false;
  private cool = 0;
  /** bounces on end (0: none), and whether he was in the air */
  bounce = 0;
  private flew = false;
  /** in the air with the stick, his thumb left up: he means to come down on it */
  aims = false;
  readonly coals: Coal[] = [];
  private readonly next: number[];
  /** a coal has him: so long still (s), and which way */
  private back = 0;
  private way: 1 | -1 = -1;
  /** on the hot floor without the sock: the side he came from (0: he is not on it); how long he still sits (s); he trots back */
  side: -1 | 0 | 1 = 0;
  sits = 0;
  private fell = 0;
  trots = false;
  readonly count = { hops: 0, bounces: 0, bumps: 0, clangs: 0 };
  constructor(private readonly row: HoardRow, private readonly hands: TwoHands, private readonly floor: (x: number, y: number) => number) { this.next = (row.coals ?? []).map((c) => c.every * 0.5); }
  has(kind: 'lid' | 'stick' | 'sock') { return this.hands.held.some((i) => this.hands.things[i].kind === kind); }
  /** no leaf opens over him */
  get noLeaf() { return this.worn || this.has('stick') || this.side !== 0; /* (in the hot air it droops: or it would carry him over) */ }
  reset() { this.side = 0; this.sits = 0; this.trots = false; this.worn = false; this.bounce = 0; this.aims = false; this.back = 0; this.coals.length = 0; }

  step(dt: number, him: ToolHim, hot: boolean, out: ToolEvent[]): ToolStep {
    const H = HANDS2, does: ToolStep = {};
    // THE SOCK
    if (!this.has('sock') || him.climbing) { if (this.worn) out.push('outOf'); this.worn = false; }
    else if (him.grounded && hot) { if (!this.worn) out.push('in'); this.worn = true; this.cool = 0; }
    else if (this.worn && him.grounded && (this.cool += dt) >= H.sockOff) { this.worn = false; out.push('outOf'); }
    if (this.worn) {
      if (him.grounded && him.steer) { does.vy = -H.sockHop; does.vx = him.steer * 285; this.count.hops++; out.push('sockHops'); }
      else if (!him.grounded && him.vy < -H.sockJump) does.vy = -H.sockJump;
    }
    this.floorIsHot(dt, him, does, out);
    // THE STICK
    this.aims = !him.grounded && !him.climbing && him.flick && this.has('stick');
    if (him.grounded || him.climbing) {
      if (this.flew && him.grounded && him.flick && !this.worn && this.sits <= 0 && !this.trots && this.has('stick') && this.back <= 0) { does.vy = -H.bounces[Math.min(this.bounce, H.bounces.length - 1)]; this.bounce++; this.count.bounces++; out.push('bounces'); } else this.bounce = 0;
      this.flew = false;
    } else { this.flew = true; if (!him.flick && him.vy > 0) this.bounce = 0; }
    this.roll(dt, him, does, out);
    return does;
  }
  /** THE HOT FLOOR, and no sock */
  private floorIsHot(dt: number, him: ToolHim, does: ToolStep, out: ToolEvent[]) {
    const h = this.row.hot, H = HANDS2;
    if (!h) return;
    // (a hop pressed just before he lands leaves the ground in the same step: he was down all the same)
    const down = him.grounded || (this.fell > 60 && him.vy < 0 && him.y > h.floor - 60);
    this.fell = him.vy;
    const on = him.x > h.x0 && him.x < h.x1 && him.y > h.floor - 600 && him.y < h.floor + 8;
    if (!on || (this.worn && !this.trots)) { if (him.grounded || !on) { this.side = 0; this.trots = false; } if (!this.trots) return; }
    if (!this.side) this.side = him.x < (h.x0 + h.x1) / 2 ? -1 : 1;
    if (this.sits > 0) { does.vx = 0; does.limp = true; if ((this.sits -= dt) <= 0) { this.trots = true; out.push('trots'); } return; }
    if (this.trots) { does.limp = true; does.vx = this.side * H.trots; if (him.grounded) does.vy = -H.trotHop; return; }
    if (down && (this.side < 0 ? him.x - h.x0 : h.x1 - him.x) > H.deep) { this.sits = H.yelps; does.vx = 0; does.vy = -170; does.limp = true; out.push('yelps'); }
  }
  /** THE COALS, and the lid */
  private roll(dt: number, him: ToolHim, does: ToolStep, out: ToolEvent[]) {
    const H = HANDS2, R = this.row, T = this.hands;
    (R.coals ?? []).forEach((c, k) => {
      const s = R.shapes[c.from], way = Math.sign(c.to - s.x);
      if (T.filled(c.from) >= 0) { this.next[k] = c.every * 0.5; return; }
      if ((this.next[k] -= dt) > 0) return;
      this.next[k] = c.every;
      this.coals.push({ x: s.x, y: s.floor, vx: way * c.v, vy: 0, turn: 0, home: false, row: k });
      out.push('coal');
      // (what lies on its hole goes along too: a lid put down there lay behind every coal, and he never got to it)
      for (const q of T.things) if (q.is === 'lies' && Math.abs(q.y - s.floor) < 30 && Math.abs(q.x - s.x) < 34) Object.assign(q, { is: 'falls', x: s.x + way * 16, vx: way * c.v, vy: -60, free: true, mine: false });
    });
    for (let n = this.coals.length - 1; n >= 0; n--) {
      const c = this.coals[n], row = R.coals![c.row], s = R.shapes[row.from], way = Math.sign(row.to - s.x) as 1 | -1;
      c.vy += H.g * dt; c.x += c.vx * dt; c.turn += (c.vx * dt) / H.coal;
      const f = this.floor(c.x, c.y - 1);
      c.y = Math.min(f, c.y + c.vy * dt);
      if (c.y >= f) c.vy = 0;
      // (home again, or over the edge and out)
      if ((c.home && (c.x - s.x) * way <= 0) || (c.x - row.to) * way > 0) { this.coals.splice(n, 1); out.push('fizz'); continue; }
      if (c.home) continue;
      // what lies loose goes along
      for (const q of T.things) if (q.is === 'lies' && Math.abs(q.y - c.y) < 30 && Math.abs(q.x - (c.x + way * 16)) < 18) { Object.assign(q, { is: 'falls', vx: c.vx, vy: -60, free: true, mine: false }); }
      if (Math.abs(c.x - him.x) > H.coal + 14 || c.y - 2 * H.coal > him.y - 2 || c.y < him.y - 60) continue;
      if (this.has('lid')) { c.home = true; c.vx = -way * row.v * 1.5; c.vy = -160; this.count.clangs++; out.push('clang'); }
      else if (this.back <= 0) { this.back = H.backs; this.way = way; this.count.bumps++; out.push('bump'); does.vy = -170; }
    }
    if (this.back > 0) {
      this.back -= dt; does.limp = true;
      // (never from cool ground onto the hot floor: his sock hung in its place by then, and he sat there, and trotted off to where the room begins)
      const h = this.row.hot, to = him.x + this.way * (H.back * dt + 16), on = (x: number) => !!h && x > h.x0 && x < h.x1;
      does.vx = h && Math.abs(him.y - h.floor) < 60 && !on(him.x) && on(to) ? 0 : this.way * H.back;
    }
  }
}
