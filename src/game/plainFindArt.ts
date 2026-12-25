/**
 * plainFindArt — A FIND THAT LIES IN PLAIN SIGHT, drawn as the thing it is (direct/lay.ts `finds: [{ id, x, floor, plain: true }]`, ENG-W6LIGHTS): in the
 * water nobody can crouch by a fern. One picture for each find that may lie so, baked once and stamped: the game's own painting of the thing where there is
 * one (pickupSprites.ts), else a NAMED STAND-IN; a find without one is a lay error. In the water it sways a little, on the ground it lies; and a soft light round it says it may be taken, in the dark too.
 */
import { drawBow } from './bowArt.ts';
import type { Collectible } from './types.ts';
import { drawPickup, pickupReady } from './pickupSprites.ts';
type G = CanvasRenderingContext2D;
/** which finds have a picture of their own, and what it shows */
export const PLAIN_FINDS: Readonly<Record<string, { frame: PlainFrame }>> = { w6_pocket: { frame: 'feather' }, w6_keepsake: { frame: 'rattle' }, w7_keepsake: { frame: 'bear' }, w7_pocket: { frame: 'ribbon' }, w8_pocket: { frame: 'map' } };
export const PLAIN_FRAMES = {
  feather: { w: 96, h: 96, what: 'a big soft grey feather, curled at its tip, down at its foot, a pale light round it' },
  /** (painted: the cut-out of the picture on its own card. It lies on the ground, `down` px under where it is touched, and now and then it gives a small rattle by itself) */
  rattle: { w: 96, h: 96, what: 'an old wooden rattle on its side, a pale light round it', painted: { name: 'rattle', size: 58, lies: 0.62, down: 10 } },
  /** (painted: cut whole out of the picture on its own card, reference/art/w7-bear on t-art-w6. It sits, its feet on the floor) */
  bear: { w: 104, h: 104, what: 'a small worn toy bear, sitting, one eye sewn, a pale light round it', painted: { name: 'teddy', size: 60, lies: 0, down: 0, still: true } },
  /** (bowArt.ts: the same bow he saw in the carving. On the floor, so it does not sway) */
  ribbon: { w: 96, h: 96, what: 'a blue ribbon tied in a bow, two loops, a knot and two short tails, a pale light round it', still: true },
  /** (A STAND-IN, never to ship: ART-W6 paints it, 12-25. Caught on a twig, it stirs in the wind) */
  map: { w: 84, h: 84, what: 'a map the size of a leaf, one tree circled over and over, a pale light round it' },
} as const;
export type PlainFrame = keyof typeof PLAIN_FRAMES;
const DENSITY = 2, INK = '#2a3134';
const light = (g: G, w: number, h: number, strong = 1) => {
  const m = w / 2, l = g.createRadialGradient(m, h / 2, 6, m, h / 2, m);
  l.addColorStop(0, `rgba(255, 246, 206, ${0.62 * strong})`); l.addColorStop(0.45, `rgba(255, 240, 180, ${0.26 * strong * strong})`); l.addColorStop(1, 'rgba(255, 240, 180, 0)');
  g.fillStyle = l; g.fillRect(0, 0, w, h);
};
const PAINT: Record<PlainFrame, (g: G, w: number, h: number) => void> = {
  map(g, w, h) {
    light(g, w, h, 1.1); g.translate(w / 2, h / 2); g.rotate(-0.22); g.lineJoin = g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(20, -14, 15, 8); g.quadraticCurveTo(9, 20, 0, 23); g.quadraticCurveTo(-10, 19, -15, 7); g.quadraticCurveTo(-19, -13, 0, -22); g.fillStyle = '#e9dcae'; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke();
    g.lineWidth = 1.5; g.strokeStyle = '#8a6a3c'; for (const r of [5.5, 7, 8.5]) { g.beginPath(); g.ellipse(2, 1, r, r * 0.86, r, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(2, 4); g.lineTo(2, -2); g.stroke();
  },
  /** (the small cut-out's own ink line is ragged: a whole one goes under it, of its own shape) */
  rattle(g, w, h) {
    light(g, w, h, 1.45);
    const q = PLAIN_FRAMES.rattle.painted, ink = document.createElement('canvas'), k = ink.getContext('2d');
    ink.width = w * DENSITY; ink.height = h * DENSITY;
    if (!k) return;
    k.scale(DENSITY, DENSITY); k.translate(w / 2, h / 2); drawPickup(k, q.name, q.size, q.lies);
    k.globalCompositeOperation = 'source-in'; k.fillStyle = INK; k.fillRect(-w, -h, 2 * w, 2 * h);
    for (let i = 0; i < 16; i++) g.drawImage(ink, Math.cos((i / 8) * Math.PI) * 1.7, Math.sin((i / 8) * Math.PI) * 1.7, w, h);
    g.translate(w / 2, h / 2); drawPickup(g, q.name, q.size, q.lies);
  },
  bear(g, w, h) { light(g, w, h, 1.2); const q = PLAIN_FRAMES.bear.painted; g.translate(w / 2, h / 2); drawPickup(g, q.name, q.size, q.lies); },
  ribbon(g, w, h) { light(g, w, h, 1.3); g.translate(w / 2, h / 2 - 2); drawBow(g, 27, INK); },
  feather(g, w, h) {
    const m = w / 2;
    light(g, w, h);
    g.translate(m, h / 2); g.rotate(0.62);
    // (its vane: one long leaf, the far side narrower, two splits in it)
    const vane = () => { g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-15, 12, -15, -14, 3, -35); g.quadraticCurveTo(9, -37, 11, -33); g.bezierCurveTo(14, -12, 11, 8, 0, 20); g.closePath(); };
    vane(); g.fillStyle = '#c3cbcc'; g.fill();
    g.save(); vane(); g.clip();
    g.fillStyle = '#e4e9e6'; g.beginPath(); g.ellipse(-6, -4, 6, 26, 0.12, 0, 7); g.fill();
    g.fillStyle = 'rgba(92, 106, 112, 0.5)'; g.beginPath(); g.ellipse(10, 0, 6, 28, 0.05, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70, 84, 90, 0.5)'; g.lineWidth = 1.1; g.beginPath(); for (let k = 0; k < 8; k++) { const y = 12 - k * 6; g.moveTo(1, y); g.lineTo(-13, y - 8); g.moveTo(1, y); g.lineTo(13, y - 7); } g.stroke();
    g.restore();
    vane(); g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    // (the quill, and the down at its foot)
    g.lineCap = 'round';
    g.strokeStyle = INK; g.lineWidth = 4.6; g.beginPath(); g.moveTo(0, 33); g.quadraticCurveTo(-1, 0, 6, -29); g.stroke();
    g.strokeStyle = '#f4f1e2'; g.lineWidth = 2; g.stroke();
    for (const [x, y, r] of [[-5, 19, 4.6], [4, 21, 4.2], [-2, 24, 3.8]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#eef1ec'; g.fill(); g.strokeStyle = 'rgba(42, 49, 52, 0.7)'; g.lineWidth = 1.3; g.stroke(); }
  },
};
const baked = new Map<PlainFrame, HTMLCanvasElement>();
function pic(name: PlainFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = PLAIN_FRAMES[name];
  if ('painted' in f && !pickupReady(f.painted.name)) return null;
  const c = document.createElement('canvas');
  c.width = f.w * DENSITY; c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h);
  baked.set(name, c);
  return c;
}
/** the find itself at its place (0, 0: 26 px over its foot, where it is touched), rocking as a thing in the water does */
export function drawPlainFind(ctx: G, item: Collectible, time: number): void {
  const row = PLAIN_FINDS[item.findId ?? ''], c = row && pic(row.frame);
  if (!c) return;
  const f = PLAIN_FRAMES[row.frame];
  if ('painted' in f) {
    const q = f.painted, u = (time + item.id) % 3.4, shake = u < 0.5 && !('still' in q) ? Math.sin(u * 50) * 0.09 * (1 - u / 0.5) : 0;
    ctx.save();
    ctx.translate(0, q.down);
    ctx.rotate(shake);
    ctx.drawImage(c, -f.w / 2, -f.h / 2, f.w, f.h);
    ctx.restore();
    return;
  }
  ctx.save();
  if (!('still' in f)) { ctx.translate(0, Math.sin(time * 1.4 + item.id) * 4); ctx.rotate(Math.sin(time * 0.9 + item.id) * 0.14); }
  ctx.drawImage(c, -f.w / 2, -f.h / 2, f.w, f.h);
  ctx.restore();
}
