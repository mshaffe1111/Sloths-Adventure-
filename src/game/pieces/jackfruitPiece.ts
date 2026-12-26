/**
 * pieces/jackfruitPiece — THE JACKFRUIT running on a stage (jackfruit.ts, ENG-W6MUD): the springy root and what it throws; the same fruit coming down.
 * Its pictures are NAMED STAND-INS (JACK_FRAMES), baked once. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { sound } from '../audio.ts';
import { drawFriend, wearFriends } from '../friendsPaint.ts'; // (ART-W6)
import { JACK, JACK_DOWN, JACK_UP, landsAt, type JackRow } from '../jackfruit.ts';

export const JACK_FRAMES = {
  jackfruit: { w: JACK.fruit.w, h: JACK.fruit.h, n: 1, what: 'a whole ripe jackfruit, green gold, all over blunt bumps, a stub of its stalk on top' },
  springRoot: { w: JACK.root.w, h: JACK.root.h, n: 1, what: 'a springy root: a low arch growing out of the ground at its left, its free tip curled up like a spoon' },
} as const;
type JackFrame = keyof typeof JACK_FRAMES;
type G = CanvasRenderingContext2D;
const baked = new Map<JackFrame, HTMLCanvasElement>(), INK = '#2a231d';
/** in paint (ART-W6), once */
let painted = false;
/** a picture by its painted name: the one place a painted frame drops in */
export function jackPic(name: JackFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = JACK_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * 2; c.height = f.h * 2;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(2, 2);
  if (!drawFriend(g, name, 0, f.w, f.h)) PAINT[name](g, f.w, f.h);
  baked.set(name, c);
  return c;
}
const PAINT: Record<JackFrame, (g: G, w: number, h: number) => void> = {
  jackfruit(g, w, h) {
    const m = w / 2, cy = h / 2 + 4, rx = w / 2 - 3, ry = h / 2 - 7;
    g.lineJoin = 'round';
    g.fillStyle = '#6b4a2c'; g.strokeStyle = INK; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(m - 4, 12); g.lineTo(m - 5, 2); g.lineTo(m + 5, 1); g.lineTo(m + 4, 12); g.closePath(); g.fill(); g.stroke();
    // its rim is its own bumps
    const rim = () => { g.beginPath(); for (let i = 0; i <= 44; i++) { const a = (i / 44) * Math.PI * 2, k = i % 2 ? 1 : 0.945; g.lineTo(m + rx * k * Math.cos(a) * (1 - 0.06 * Math.sin(a)), cy + ry * k * Math.sin(a)); } g.closePath(); };
    rim(); g.fillStyle = '#9aa63c'; g.fill();
    g.save(); rim(); g.clip();
    g.fillStyle = 'rgba(60, 74, 22, 0.42)'; g.beginPath(); g.ellipse(m + 13, cy + 12, rx, ry, 0, 0, 7); g.ellipse(m - 4, cy - 5, rx * 0.95, ry * 0.95, 0, 0, 7, true); g.fill('evenodd');
    for (let j = 0; j < 9; j++) for (let i = 0; i < 7; i++) {
      const x = 4 + i * 9 + (j % 2 ? 4.5 : 0), y = 12 + j * 8;
      g.fillStyle = 'rgba(52, 62, 20, 0.62)'; g.beginPath(); g.moveTo(x - 3.6, y + 2.6); g.lineTo(x, y - 2.4); g.lineTo(x + 3.6, y + 2.6); g.closePath(); g.fill();
      g.fillStyle = 'rgba(226, 226, 122, 0.75)'; g.beginPath(); g.moveTo(x - 2.8, y + 1.2); g.lineTo(x - 0.2, y - 2.8); g.lineTo(x + 0.6, y - 0.4); g.closePath(); g.fill();
    }
    g.restore();
    rim(); g.lineWidth = 2.8; g.stroke();
  },
  springRoot(g, w, h) {
    // out of the ground at the left, a low arch, its free tip curled up like a spoon
    const line = () => { g.beginPath(); g.moveTo(6, h - 1); g.bezierCurveTo(16, 6, 58, 6, 84, 22); g.bezierCurveTo(98, 31, 114, 32, 126, 15); };
    g.lineCap = 'round'; g.lineJoin = 'round';
    line(); g.strokeStyle = INK; g.lineWidth = 15; g.stroke();
    line(); g.strokeStyle = '#7b5a3e'; g.lineWidth = 10.4; g.stroke();
    g.save(); g.translate(-1, -2.6); line(); g.strokeStyle = '#b08a62'; g.lineWidth = 3; g.stroke(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.8; for (const [x, y] of [[30, 13], [52, 11], [74, 17]]) { g.beginPath(); g.moveTo(x, y - 4); g.quadraticCurveTo(x + 3, y, x, y + 5); g.stroke(); }
    // two small feet, so it grows
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(9, h - 8); g.quadraticCurveTo(9 + d * 8, h - 5, 9 + d * 8, h - 1); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.strokeStyle = '#7b5a3e'; g.lineWidth = 2.6; g.stroke(); }
  },
};

export interface JackNow { row: JackRow; /** when he set it off (game time), NaN: not yet */ at: number; /** where it lands */ x: number; done: boolean; /** heard it land */ landed: boolean }

export class JackfruitPiece implements StagePiece {
  readonly kind = 'jackfruit';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly now: JackNow[];
  private readonly whistle: number;
  constructor(rows: readonly JackRow[], easy: boolean) {
    this.now = rows.map((row) => ({ row, at: NaN, x: row.x, done: false, landed: false }));
    this.whistle = JACK.whistle * (easy ? JACK.easy : 1);
    jackPic('jackfruit');
    if (!painted) wearFriends(() => { if (!painted) { painted = true; const had = [...baked.keys()]; baked.clear(); had.forEach(jackPic); } });
    if (rows.some((r) => r.way === 'up')) jackPic('springRoot');
  }
  /** seconds from the start of the whistle to the landing */
  get lead(): number { return this.whistle; }

  step(_dt: number, host: PieceHost): void {
    const p = host.player;
    for (const j of this.now) {
      const r = j.row;
      if (Number.isNaN(j.at)) {
        if (!p.grounded || Math.abs(p.y - r.floor) > 40) continue;
        if (r.way === 'up' ? Math.abs(p.x - r.x) > JACK.on : Math.abs(p.x - r.x) > JACK.see) continue;
        j.at = host.t;
        if (r.way === 'down') sound.playFruitWhistle(this.whistle);
        continue;
      }
      if (j.done) continue;
      const s = host.t - j.at;
      if (r.way === 'up') {
        if (!j.landed && s >= JACK.bend) { j.landed = true; sound.playBounce(); sound.playFruitWhistle(0); host.moment?.(JACK_UP); }
        if (s > JACK.bend + 2.5) j.done = true;
      } else {
        // (its place is settled as it comes into the picture: clear of him where he is then, and of where his feet take him while it falls)
        if (s < this.whistle - JACK.fall) j.x = landsAt(r, p.x + p.vx * JACK.fall, host.platforms);
        if (s >= this.whistle) { j.landed = j.done = true; sound.playKnock(); sound.playLand(1); host.shake(0.28); host.moment?.(JACK_DOWN); }
      }
    }
  }

  draw(ctx: G, layer: PieceLayer, host: PieceHost): void {
    const v = host.view, x0 = v.x - 90, x1 = v.x + v.w + 90, t = host.t;
    for (const j of this.now) {
      const r = j.row, s = t - j.at, f = JACK.fruit;
      if (Math.max(r.x, j.x) < x0 || Math.min(r.x, j.x) > x1) continue;
      if (r.way === 'up') {
        // the root gives under him, then it is up and shivering
        const down = Number.isNaN(s) ? 0 : s < JACK.bend ? s / JACK.bend : -Math.exp(-(s - JACK.bend) * 4.2) * Math.cos((s - JACK.bend) * 34), tipY = r.floor - 26 + 13 * down;
        if (layer === 'world') { const c = jackPic('springRoot'); if (c) ctx.drawImage(c, r.x - 60, r.floor - JACK.root.h * (1 - 0.32 * down) + 1, JACK.root.w, JACK.root.h * (1 - 0.32 * down)); }
        const q = s - JACK.bend, up = q > 0 ? JACK.v * q - 90 * q * q : 0, y = tipY - f.h / 2 + 6 - up;
        if (!j.done && y > v.y - f.h && (q > 0) === (layer === 'front')) this.fruit(ctx, r.x + JACK.root.tip + 6 + (q > 0 ? 34 * q : 0), y, q > 0 ? q * 9 : 0.18 + 0.1 * down, 1);
        continue;
      }
      if (Number.isNaN(s)) continue;
      const u = Math.min(1, s / this.whistle), left = this.whistle - s;
      if (layer === 'world') {
        // its shadow, small and faint, then dark
        if (!j.done) { ctx.fillStyle = `rgba(20, 22, 18, ${(0.12 + 0.36 * u).toFixed(2)})`; ctx.beginPath(); ctx.ellipse(j.x, r.floor + 3, 12 + 26 * u, 3 + 3.5 * u, 0, 0, 7); ctx.fill(); }
        // landed: it squashes, rocks and stays, sunk a little in the ground
        else { const q = t - j.at - this.whistle, k = q < 0.16 ? 1 - 0.2 * Math.sin((q / 0.16) * Math.PI) : 1; this.fruit(ctx, j.x, r.floor - (f.h * k) / 2 + 9, 0.5 + 0.14 * Math.exp(-q * 3) * Math.sin(q * 15), k); }
      } else if (left > 0 && left < JACK.fall) { const w = 1 - left / JACK.fall, top = v.y - f.h; this.fruit(ctx, j.x, top + (r.floor - f.h / 2 + 9 - top) * w * w, 0.5 + left * 7, 1); }
    }
  }
  private fruit(ctx: G, x: number, y: number, turn: number, k: number): void {
    const c = jackPic('jackfruit'), f = JACK.fruit;
    if (!c) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 / Math.sqrt(k), k); ctx.rotate(turn); ctx.drawImage(c, -f.w / 2, -f.h / 2, f.w, f.h); ctx.restore();
  }
}

export const JACKFRUIT_PIECE: PieceKind = { id: 'jackfruit', start: (stage: GeneratedStage, host) => (stage.jackfruit?.length ? new JackfruitPiece(stage.jackfruit, host.easy) : null) };
