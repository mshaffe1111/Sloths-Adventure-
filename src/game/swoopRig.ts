/**
 * swoopRig — 8-6's flier as he is DRAWN (ENG-SWIM; Matt, 12-24: the leaf "like a parachute", nothing strapped to his back): one big leaf bowed like a canopy over his head, he hangs under it
 * by both hands from two thin stems. Shut, it is a furled umbrella held in both his hands AHEAD of him, its point first, while he dives after it (the lead, 12-24: never along his back); thrown open it snaps past its size, the leaf is yanked
 * first and he swings through after it. Only the look: the rules and the touch line (his feet at f.y) are swoop.ts's. The leaf is a gray toy's STAND-IN, drawn by code in its final shape.
 */
import { drawRopePose, ROPE_K, type RopePose } from './heroRope.ts';
import { drawDotOnHead, type DotDoes } from './swoopDot.ts';
import type { Flight } from './swoop.ts';
import { canopyReady, paintCanopy } from './swoopLeafArt.ts';

/** feet to grip (px); the leaf's rib, its top over his hands open and shut (px), and how far its ribs stand out open and shut (radians) */
const HANG = 97, LEAF = { rib: 80, top: [104, 70], out: [0.085, 1.13] } as const;
/** his body under the leaf: how quick it swings and how soon it is still (rad/s, share), how far it trails his way through the air (share), and how far past his size the leaf snaps */
const SWING = { quick: 10.5, damp: 0.4, trail: 0.5, snap: 0.3 } as const;
/** where Dot sits, seen from his grip in his own picture (px of the sheet), and how that place is turned: on top of his head, and, head first, on the back of it, which is up then */
const TOP: Record<RopePose, readonly [number, number, number]> = { f1: [-6, 19, -0.05], f6: [-47, 24, -0.4], t56: [-56, 27, -0.3] }, BACK = [-66, 44, -1.75] as const;
/** the leaf furls over him this long before he tips over (s) */
const FURL = 0.1;
/** the picture he needs over his feet: himself and the leaf (px) */
export const RIG_OVER = HANG + LEAF.top[1] + 14;

/** the leaf from his hands at (0, 0), its top up the page: `o` how far it is open (0 a furled umbrella, 1 open, more: stretched), `apart` his hands' half distance, `turn` how far they are turned under it (radians) */
export function drawCanopy(ctx: CanvasRenderingContext2D, o: number, apart: number, flap = 0, turn = 0, /** its stems (paintCanopy) */ held = 1) {
  const { rib, top, out } = LEAF, a = out[0] + (out[1] - out[0]) * o, w = rib * Math.sin(a), h = top[0] + (top[1] - top[0]) * o, r = h - rib * Math.cos(a), d = h - r, k = Math.max(0, Math.min(1, o));
  if (canopyReady()) return paintCanopy(ctx, o, w, h, r, apart, flap, turn, held);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // the far side of the bowl, seen from under
  ctx.beginPath(); ctx.ellipse(0, -r - 2, w * 0.97, 1 + 11 * k, 0, 0, Math.PI * 2); ctx.fillStyle = '#24502a'; ctx.fill();
  // two thin stems, one to each hand
  for (const [lw, col] of [[5, '#2c3a1c'], [2.6, '#a9b765']] as const) {
    ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
    for (const s of [-1, 1]) { const hx = s * apart * Math.cos(turn), hy = s * apart * Math.sin(turn); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + s * w * 0.2, -r * 0.55, s * w * 0.56, -r - 3); }
    ctx.stroke();
  }
  // the leaf: a stalk's end on his left, the pointed tip ahead of him, the rim in bights
  const rim = (u: number) => -r + flap * Math.sin(u * 7) * 2 * k, tip = w * (1 + 0.16 * k);
  ctx.beginPath(); ctx.moveTo(-w, rim(-1));
  ctx.bezierCurveTo(-w * 0.95, -r - d * 0.78, -w * 0.5, -h, 0, -h);
  ctx.bezierCurveTo(w * 0.52, -h, w * 0.98, -r - d * 0.74, tip, rim(1) + 7 * k);
  const n = 5; for (let i = 0; i < n; i++) { const x0 = w * (1 - (2 * i) / n), x1 = w * (1 - (2 * (i + 1)) / n), xm = (x0 + x1) / 2; if (i === 0) ctx.lineTo(x0 * 0.94, rim(1)); ctx.quadraticCurveTo(xm, rim(xm / w) - 11 * k - 3, x1, rim(x1 / w) + (i < n - 1 ? 5 * k : 0)); }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -h, 0, -r + 6); g.addColorStop(0, '#a5d95c'); g.addColorStop(0.55, '#5fae3f'); g.addColorStop(1, '#357a34');
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1b3a1d'; ctx.lineWidth = 3; ctx.stroke();
  // its veins: one along the back of it, the others down to the rim
  ctx.strokeStyle = 'rgba(214,240,150,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-w * 0.97, -r - 3); ctx.bezierCurveTo(-w * 0.8, -r - d * 0.66, -w * 0.4, -h + 9 * k + 3, 0, -h + 9 * k + 3); ctx.bezierCurveTo(w * 0.42, -h + 9 * k + 3, w * 0.85, -r - d * 0.6, tip * 0.97, -r + 4 * k); ctx.stroke();
  ctx.strokeStyle = 'rgba(33,84,36,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath();
  for (const u of [-0.6, -0.2, 0.2, 0.6]) { const y = -r - d * (1 - Math.pow(Math.abs(u), 2.2)) * 0.82; ctx.moveTo(w * u * 0.82, y); ctx.quadraticCurveTo(w * u * 1.02, (y - r) / 2, w * u, -r + 2 * k); }
  ctx.stroke();
  // (a light along its back: the moon)
  ctx.strokeStyle = 'rgba(240,250,220,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-w * 0.72, -r - d * 0.7); ctx.quadraticCurveTo(-w * 0.45, -h + 5, -w * 0.05, -h + 4); ctx.stroke();
  // (furled: a turn of its own stalk round it)
  if (o < 0.35) { ctx.strokeStyle = '#a9b765'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-w, -r - rib * 0.28); ctx.lineTo(w, -r - rib * 0.34); ctx.stroke(); }
  ctx.restore();
}

/** he and his leaf in the air: stepped once a frame by the piece, drawn from the flight's own place */
export class SwoopRig {
  /** the body under his hands: 0 straight down, plus: his feet behind him (radians), and how fast it turns */
  swing = 0;
  private spin = 0;
  /** the leaf over his hands: 0 straight up, plus: ahead of him */
  lean = 0;
  /** his head-first lie in a dive (0 flat, plus down) */
  rot = 0;
  open = 0;
  private snap = 0;
  private hung = 1;
  /** head down, the furled leaf in his hands ahead of him */
  private head = false;
  get headDown(): boolean { return this.head; }
  private pose: RopePose = 'f1';
  private since = 0;
  /** how long the leaf has been shut (s), or -1: first it furls over him, then he tips over it head down */
  private shut = -1;
  /** thrown open, at `hard` of the most speed there is (0..1) */
  yank(hard: number) {
    // (his feet are where they were in the dive, up behind him; the leaf has him by the hands)
    this.snap = 0.45 + 0.55 * hard; this.swing = Math.max(this.swing, Math.PI / 2 + Math.min(1, this.rot) * 0.8); this.spin = -2;
  }
  step(dt: number, f: Flight, tumbles: number | null) {
    const a = Math.atan2(f.vy, Math.max(60, f.vx)), shut = tumbles !== null || f.mode === 'dive', sp = Math.min(1, Math.hypot(f.vx, f.vy) / 900);
    if (!shut) this.shut = -1; else { if (this.shut < 0) this.rot = 0.35; this.shut = this.shut < 0 ? 0 : this.shut + dt; }
    const tips = tumbles !== null || this.shut > FURL;
    if (tips) this.rot = tumbles ?? this.rot + (Math.max(0.7, Math.min(1.42, a)) - this.rot) * Math.min(1, dt * 15);
    // (the leaf is quick, he comes after it)
    const up = f.mode === 'perch' ? 0 : -Math.min(0, a);
    this.lean += ((shut ? 0 : up * 0.5 * sp + (f.mode === 'turn' ? 0.2 : 0.04)) - this.lean) * Math.min(1, dt * 16);
    // (diving, he is behind the leaf in his hands, whichever way he falls; else he swings under it)
    if (tips) { const over = Math.PI / 2 + this.rot; this.swing = tumbles !== null ? over : this.swing + (over - this.swing) * Math.min(1, dt * 13); this.spin = 0; }
    else {
      const want = f.mode === 'settle' ? 0 : f.mode === 'climb' ? 0.55 : up * SWING.trail * sp + 0.07, w = SWING.quick;
      this.spin += (-(this.swing - want) * w * w - 2 * SWING.damp * w * this.spin) * dt; this.swing += this.spin * dt;
    }
    this.open += ((shut || f.mode === 'perch' ? 0 : f.mode === 'climb' ? 0.5 : 1) - this.open) * Math.min(1, dt * (shut ? 22 : 26));
    this.snap = Math.max(0, this.snap - dt * 3.6);
    this.head = tips;
    this.hung += ((tips ? 0 : 1) - this.hung) * Math.min(1, dt * 18);
    this.since += dt;
    const p: RopePose = this.spin < -2.2 && this.swing < 0.8 ? 't56' : this.swing < -0.16 ? 'f6' : 'f1';
    if (p !== this.pose && this.since > 0.12) { this.pose = p; this.since = 0; }
  }
  /** she on his head, and what she does; null: she is not there */
  dot: DotDoes | null = 'sits';
  /** him and the leaf; false until his pictures have loaded */
  draw(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): boolean {
    // his hands: over him as he hangs; ahead of him as he dives, the shut leaf out before them; on the way from the one to the other as it is thrown open
    const big = 1 + SWING.snap * Math.sin(Math.min(1, this.snap) * Math.PI * 0.5) * (this.open > 0.6 ? 1 : 0), up = this.hung * this.hung * (3 - 2 * this.hung), R = HANG - 34, gx = x + (1 - up) * R * Math.sin(this.swing), gy = y - 34 - R * (up + (1 - up) * Math.cos(this.swing));
    const pose: RopePose = this.head ? 'f6' : this.pose, apart = pose === 'f1' ? 15 : 3, tilt = this.head ? this.swing : this.lean + (this.swing - this.lean) * (1 - up) * 0.5;
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(tilt + (this.head ? 0 : Math.sin(t * 2.1) * 0.03)); if (this.head) ctx.translate(0, 38); ctx.scale(big, big); drawCanopy(ctx, this.open, apart / big, this.snap > 0 ? Math.sin(t * 40) : 0.3 * Math.sin(t * 5), this.swing - tilt); ctx.restore();
    const drawn = drawRopePose(ctx, pose, gx, gy, this.swing);
    if (drawn && this.dot) {
      const a = TOP[pose], b = BACK, u = this.head ? 1 - up : 0, dx = (a[0] + (b[0] - a[0]) * u) * ROPE_K, dy = (a[1] + (b[1] - a[1]) * u) * ROPE_K, c = Math.cos(this.swing), s = Math.sin(this.swing);
      drawDotOnHead(ctx, gx + dx * c - dy * s, gy + dx * s + dy * c, this.swing + a[2] + (b[2] - a[2]) * u, this.head && up < 0.5 ? 'dives' : this.dot, t);
    }
    return drawn;
  }
}
