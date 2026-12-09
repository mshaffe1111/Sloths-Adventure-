/**
 * railArt — the roof-rail hunter on the screen (predators/rail.ts; ENG-35H, 3-5's Old Thorn): its body along its rail, its head in three
 * moods (shut / one eye / both eyes, thorns up), its eye-light (a soft cone straight down from the head), its feeling tip and the tip's
 * shadow on the ground, and the EDGE PULSE (a jagged pulse on the screen's edge while it is off screen and near: faster by mood).
 *
 * Every picture is baked ONCE (the cone, each mood's head): no per-frame gradient, tint or filter (PERFORMANCE-RULES). The head and the
 * body are placeholders drawn in code until the painted pieces land (reference/art/hf35/cut/: the lead's Hugging Face set); they are
 * replaced there, never shipped.
 */
import { POKEY_H, pulseOf } from './predators/rail.ts';
import type { PredatorDef, PredatorState } from './predators/types.ts';

/** the head's drawn size: about 1.5 Pokey tall, hung from its rail */
export const HEAD = { w: Math.round(1.5 * POKEY_H), h: Math.round(1.5 * POKEY_H) } as const;
/** the body: a roof root about 1 Pokey thick along the rail */
export const BODY_THICK = POKEY_H;
/** the edge pulse's beat by mood (pulses a second) */
export const PULSE_HZ = { asleep: 0.7, wary: 1.6, hunting: 3.2 } as const;

type Mood = 'asleep' | 'wary' | 'hunting';
const pics: { cone?: Record<'wary' | 'hunting', HTMLCanvasElement>; head?: Record<Mood, HTMLCanvasElement> } = {};

const canvas = (w: number, h: number): HTMLCanvasElement | null => {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};

/** the eye-light, baked once per mood: a soft cone, brightest at the head, gone at its far end */
function conePics(): Record<'wary' | 'hunting', HTMLCanvasElement> | null {
  if (pics.cone) return pics.cone;
  const out = {} as Record<'wary' | 'hunting', HTMLCanvasElement>;
  for (const [mood, rgb] of [['wary', '214, 240, 150'], ['hunting', '255, 190, 120']] as const) {
    const c = canvas(128, 192);
    if (!c) return null;
    const g = c.getContext('2d')!;
    const grad = g.createLinearGradient(0, 0, 0, 192);
    grad.addColorStop(0, `rgba(${rgb}, 0.42)`);
    grad.addColorStop(0.55, `rgba(${rgb}, 0.18)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(64 - 10, 0);
    g.lineTo(64 + 10, 0);
    g.lineTo(128, 192);
    g.lineTo(0, 192);
    g.closePath();
    g.fill();
    out[mood] = c;
  }
  return (pics.cone = out);
}

/** PLACEHOLDER (replaced by the painted heads, hf35/cut): the head in a mood, baked once */
function headPics(): Record<Mood, HTMLCanvasElement> | null {
  if (pics.head) return pics.head;
  const out = {} as Record<Mood, HTMLCanvasElement>;
  for (const mood of ['asleep', 'wary', 'hunting'] as const) {
    const W = HEAD.w + 24, H = HEAD.h + 20;
    const c = canvas(W * 2, H * 2);
    if (!c) return null;
    const g = c.getContext('2d')!;
    g.scale(2, 2);
    const cx = W / 2, cy = H / 2 + 2;
    // thorns: flat asleep, up when awake
    const up = mood === 'asleep' ? 0.25 : mood === 'wary' ? 0.7 : 1;
    g.fillStyle = '#3b2a1e';
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.08 + (i / 8) * 0.84);
      const r0 = HEAD.w * 0.42, r1 = r0 + 8 + 9 * up;
      const bx = cx + Math.cos(a) * r0, by = cy + Math.sin(a) * r0 * 0.9;
      const tx = cx + Math.cos(a) * r1, ty = cy + Math.sin(a) * r1 * 0.9 - 4 * up;
      g.beginPath();
      g.moveTo(bx - 4, by + 2);
      g.lineTo(tx, ty);
      g.lineTo(bx + 4, by + 2);
      g.fill();
    }
    // the bud
    g.fillStyle = '#4a3324';
    g.beginPath();
    g.ellipse(cx, cy, HEAD.w / 2, HEAD.h / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#5c4030';
    g.beginPath();
    g.ellipse(cx - 6, cy - 8, HEAD.w / 3, HEAD.h / 3.2, -0.3, 0, Math.PI * 2);
    g.fill();
    // eyes: shut (two lids), one open, both open
    const eyes: Array<[number, boolean]> = [[cx - 15, mood !== 'asleep'], [cx + 15, mood === 'hunting']];
    for (const [ex, open] of eyes) {
      if (open) {
        g.fillStyle = mood === 'hunting' ? '#ffb347' : '#d9f99d';
        g.beginPath();
        g.ellipse(ex, cy + 2, 9, 7, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#1c1310';
        g.beginPath();
        g.ellipse(ex, cy + 2, 2.6, 6, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.strokeStyle = '#1c1310';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(ex, cy - 1, 8, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
      }
    }
    out[mood] = c;
  }
  return (pics.head = out);
}

/** where its head is drawn (its middle): hung from the rail; in its tell it pulls back like a breath, up and away from him */
export function headAt(def: PredatorDef, s: PredatorState, tellLen: number): { x: number; y: number } {
  const u = s.phase === 'tell' ? Math.min(1, s.t / Math.max(0.01, tellLen)) : 0;
  const breath = Math.sin(Math.PI * u);
  return { x: s.x - s.facing * 12 * breath, y: s.y + HEAD.h / 2 + 4 - 16 * breath };
}

/**
 * The hunter in the world (camera space): its body along the rail (the part on screen), its eye-light, its tip and the tip's shadow, and
 * its head. `view`: the camera's world box.
 */
export function drawRailHunter(ctx: CanvasRenderingContext2D, def: PredatorDef, s: PredatorState, t: number, tellLen: number, view: { x0: number; x1: number }, floorY = Infinity): void {
  const r = s.rail;
  if (!r || !def.rail) return;
  // the body (PLACEHOLDER until the painted roof-root tile): a thick root along the rail, on screen only
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#2e2119';
  ctx.lineWidth = BODY_THICK;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < r.pts.length; i++) {
    const p = r.pts[i], q = r.pts[Math.min(r.pts.length - 1, i + 1)], o = r.pts[Math.max(0, i - 1)];
    if (q.x < view.x0 - 200 && p.x < view.x0 - 200) continue;
    if (o.x > view.x1 + 200 && p.x > view.x1 + 200) break;
    if (!started) { ctx.moveTo(p.x, p.y - BODY_THICK / 2 + 6); started = true; } else ctx.lineTo(p.x, p.y - BODY_THICK / 2 + 6);
  }
  ctx.stroke();
  ctx.strokeStyle = '#4a3527';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  const h = headAt(def, s, tellLen);
  // its eye-light: a soft cone straight down from the head (awake only), ending on the ground under it
  const cones = conePics();
  if (cones && r.mood !== 'asleep') {
    const c = def.rail.cone;
    const top = h.y + HEAD.h / 2 - 8;
    const deep = Math.max(0, Math.min(c.deep, floorY - top + 6));
    const u = deep / c.deep;
    const pic = cones[r.mood];
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * (r.mood === 'hunting' ? 0.95 : 0.8);
    // (the top `u` of the baked cone: as wide as the cone is at the ground)
    if (u > 0.02) ctx.drawImage(pic, 0, 0, pic.width, pic.height * u, h.x - c.wide - 14, top, (c.wide + 14) * 2, deep);
    ctx.globalAlpha = a;
  }
  // the tip's shadow on the ground: THE FAIRNESS TELL, so it must read on a phone in the dark. A dark pool that grows and darkens as the
  // touch comes, ringed in the eye-light's colour and beating faster toward the touch; the tip comes down over it as it does
  if (r.tip !== 'none') {
    const shadowLen = Math.max(0.01, def.rail.shadow.normal);
    const k = r.tip === 'shadow' ? Math.min(1, r.tipT / shadowLen) : r.tip === 'touch' ? 1 : Math.max(0, 1 - r.tipT / 0.45);
    const rx = 24 + 18 * k, ry = 7 + 4 * k;
    ctx.fillStyle = `rgba(8, 4, 2, ${(0.5 + 0.4 * k).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(r.tipX, r.tipY - 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    if (r.tip !== 'up') {
      const beat = 0.5 + 0.5 * Math.sin(t * (10 + 18 * k));
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(255, 196, 120, ${(0.55 + 0.4 * beat).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(r.tipX, r.tipY - 2, rx + 5, ry + 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // the tip: a thorned tendril down from the head; it comes down through the shadow, to its reach while it touches
    const reach = s.y + def.rail.tip;
    const from = h.y + HEAD.h / 2;
    const end = r.tip === 'touch' ? reach : r.tip === 'shadow' ? from + (reach - from) * (0.2 + 0.55 * k) : from + (reach - from) * 0.6 * k;
    ctx.strokeStyle = '#3b2a1e';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(h.x, from - 6);
    ctx.quadraticCurveTo(h.x + 10 * Math.sin(t * 5), (from + end) / 2, r.tipX, end);
    ctx.stroke();
    ctx.fillStyle = '#5c4030';
    ctx.beginPath();
    ctx.moveTo(r.tipX - 7, end - 6);
    ctx.lineTo(r.tipX, end + 9);
    ctx.lineTo(r.tipX + 7, end - 6);
    ctx.fill();
  }
  // the head (PLACEHOLDER until the painted moods)
  const heads = headPics();
  if (heads) {
    const pic = heads[r.mood];
    const W = pic.width / 2, H = pic.height / 2;
    ctx.save();
    ctx.translate(h.x, h.y);
    if (s.facing < 0) ctx.scale(-1, 1);
    // (asleep it breathes slowly)
    const b = r.mood === 'asleep' ? 1 + 0.03 * Math.sin(t * 1.6) : 1;
    ctx.drawImage(pic, -W / 2, -H / 2, W, H * b);
    ctx.restore();
  }
}

/**
 * THE EDGE PULSE (screen space): while the head is off screen and within its pulse reach of the screen's edge (Easy further), a jagged
 * pulse on that edge, at the head's height (clamped to the screen), beating faster by mood. Upright and sideways alike.
 */
export function drawRailPulse(ctx: CanvasRenderingContext2D, def: PredatorDef, s: PredatorState, t: number, easy: boolean, cam: { x: number; y: number; w: number; h: number }): void {
  const r = s.rail;
  if (!r) return;
  const sx = s.x - cam.x;
  const off = sx < -HEAD.w / 2 ? -sx : sx > cam.w + HEAD.w / 2 ? sx - cam.w : 0;
  const reach = pulseOf(def, easy);
  if (off <= 0 || off > reach) return;
  const left = sx < 0;
  const near = 1 - off / reach;
  const beat = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * PULSE_HZ[r.mood]);
  const a = (0.35 + 0.45 * near) * (0.45 + 0.55 * beat);
  const sy = Math.max(60, Math.min(cam.h - 60, s.y + HEAD.h / 2 - cam.y));
  const span = 90 + 70 * near;
  const depth = 10 + 14 * near + 6 * beat;
  const x0 = left ? 0 : cam.w;
  const dir = left ? 1 : -1;
  const rgb = r.mood === 'hunting' ? '255, 140, 90' : r.mood === 'wary' ? '226, 244, 160' : '200, 215, 170';
  ctx.save();
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(x0, sy - span);
  const n = 9;
  for (let i = 1; i < n; i++) {
    const y = sy - span + (2 * span * i) / n;
    const out = i % 2 ? depth * (1 - Math.abs(i - n / 2) / (n / 2)) + 4 : 2;
    ctx.lineTo(x0 + dir * out, y);
  }
  ctx.lineTo(x0, sy + span);
  ctx.closePath();
  ctx.fillStyle = `rgba(20, 12, 8, ${(a * 0.7).toFixed(3)})`;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
  ctx.stroke();
  ctx.restore();
}

/**
 * In the dark (a dark zone's veil, zoneArt.ts drawDarkness): its eye-light IS light. Awake, a run of soft lights down its cone (brighter
 * hunting); asleep, only a faint glow round the head, so its shape still shows on the roof. Screen px (`cx0`, `cy0`: the camera).
 */
export function railLights(def: PredatorDef, s: PredatorState, t: number, cx0: number, cy0: number, w: number, out: Array<{ x: number; y: number; r: number; a?: number }>, floorY = Infinity): void {
  const r = s.rail;
  if (!r || !def.rail || s.x < cx0 - 300 || s.x > cx0 + w + 300) return;
  const h = headAt(def, s, 1);
  // (round the head, wide enough to show the roof root it hangs from)
  out.push({ x: h.x - cx0, y: h.y - 10 - cy0, r: 115, a: r.mood === 'asleep' ? 0.4 + 0.08 * Math.sin(t * 1.6) : 0.6 });
  if (r.mood === 'asleep') return;
  const c = def.rail.cone;
  const a = r.mood === 'hunting' ? 0.75 : 0.55;
  // (down its cone to the ground under it, never under the ground)
  const top = h.y + HEAD.h / 2, deep = Math.max(0, Math.min(c.deep, floorY - top));
  for (const u of [0.35, 0.7, 1]) out.push({ x: h.x - cx0, y: top + deep * u - 12 - cy0, r: c.near + (c.wide - c.near) * (deep / c.deep) * u * 0.9, a });
}

/** over the veil: its open eyes always show (as World 3's watcher's do); screen px */
export function drawRailEyes(ctx: CanvasRenderingContext2D, def: PredatorDef, s: PredatorState, tellLen: number, cx0: number, cy0: number): void {
  const r = s.rail;
  if (!r || r.mood === 'asleep') return;
  const h = headAt(def, s, tellLen);
  const ex = h.x - cx0, ey = h.y - cy0 + 4;
  const dir = s.facing < 0 ? -1 : 1;
  ctx.save();
  ctx.fillStyle = r.mood === 'hunting' ? 'rgba(255, 179, 71, 0.95)' : 'rgba(217, 249, 157, 0.95)';
  for (const side of r.mood === 'hunting' ? [-1, 1] : [-1]) {
    ctx.beginPath();
    ctx.ellipse(ex + dir * side * 15, ey, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
