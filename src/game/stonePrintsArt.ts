/**
 * stonePrintsArt — the dust with the prints of stone feet in it, and the window he looked out of (stonePrints.ts). STAND-INS until they are painted (ART-W6): code-drawn, for the gray hall. Each is
 * made once, as the level is, and stamped: no path, no gradient in a frame. A painted one takes the place of `makeDust` or `makeWindow`, and nothing else changes.
 */
import { canvasLost } from './canvasLost.ts';
import { hallBeam, hallDustLay, hallFoot, hallMote, hallWindow, loadHall } from './hallStone.ts';
import { feetAtWindow, feetOf, STONE_PRINT, type StoneFoot, type StonePrints } from './stonePrints.ts';

type G = CanvasRenderingContext2D;
/** the dust lies from a little over the floor's edge down over its lip (px); it runs out to nothing so far past a stretch; a cut is so long at the most; made at so many px a px */
const DUST = { over: 5, under: 29, runs: 44, cut: 360, z: 2 } as const, WINDOW = { w: 116, h: 118, sill: 128, spill: 74, top: 30, z: 2 } as const;
interface Pic { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number }
/** a number between 0 and 1 for a place, always the same */
const rough = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (x: number, y: number, w: number, h: number, z: number): [Pic, G] | null => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * z); cv.height = Math.ceil(h * z); const g = cv.getContext('2d'); if (!g) return null; g.scale(z, z); g.translate(-x, -y); return [{ cv, x, y, w, h }, g]; };

/** one foot pressed into it: a heel and a ball in one, three blunt toes before them; the dust's own color, dark under its far rim, light along the near one. (Dark and rimmed all round they read
 *  as pebbles lying there, 12-23) */
function foot(g: G, f: StoneFoot, floor: number) {
  g.save(); g.translate(f.x, floor + (f.near ? 17 : 5.5)); if (f.way < 0) g.scale(-1, 1);
  if (hallFoot(g, !!f.way)) { g.restore(); return; }
  const L = STONE_PRINT.long, dent = (d: number) => {
    g.beginPath();
    if (f.way) { const a = -L / 2 - d; g.moveTo(a, 0); g.bezierCurveTo(a, -4 - d, -7, -3.2 - d, 1, -4.6 - d); g.quadraticCurveTo(8 + d, -5 - d, 8 + d, 0); g.quadraticCurveTo(8 + d, 5 + d, 1, 4.6 + d); g.bezierCurveTo(-7, 3.2 + d, a, 4 + d, a, 0); for (const [x, y] of [[11.5, -3.9], [13.6, 0], [11.5, 3.9]] as const) { g.moveTo(x + 3.6 + d, y); g.ellipse(x, y, 3.6 + d, 1.75 + d * 0.7, 0, 0, 7); } }
    // (he stands: his toes to the wall)
    else { g.ellipse(0, 1.4, 7.4 + d, 3.9 + d, 0, 0, 7); for (const x of [-5.2, 0, 5.2]) { g.moveTo(x + 2 + d, -4); g.ellipse(x, -4 - (x ? 0 : 0.6), 2 + d, 2 + d, 0, 0, 7); } }
    g.fill();
  };
  g.save(); g.translate(0, 1.3); g.fillStyle = '#f3ecd9'; dent(0.3); g.restore(); g.fillStyle = '#7d7259'; dent(0.2); g.save(); g.translate(0, 1.5); g.fillStyle = '#a2967b'; dent(-0.9); g.restore();
  g.restore();
}
/** the dust of one stretch, a to b, in cuts; its feet pressed into it */
function makeDust(p: StonePrints, from: number, to: number, feet: readonly StoneFoot[]): Pic[] {
  const a = Math.min(from, to) - DUST.runs, b = Math.max(from, to) + DUST.runs, out: Pic[] = [], F = p.floor;
  // (how deep it lies at x: nothing at its ends, uneven between)
  const deep = (x: number) => Math.min(1, (x - a) / DUST.runs, (b - x) / DUST.runs) * (0.82 + 0.18 * Math.sin(x * 0.043) * Math.sin(x * 0.017 + 2)), lip = (x: number) => F + 6 + (DUST.under - 9) * deep(x) + 3.4 * deep(x) * Math.sin(x * 0.19 + 3 * Math.sin(x * 0.031));
  for (let x = a; x < b; x += DUST.cut) {
    const w = Math.min(DUST.cut + 1, b - x) /* (one px into the next: two cut side by side let the wall through between them) */, made = sheet(x, F - DUST.over - 1, w, DUST.over + DUST.under + 4, DUST.z); if (!made) return out; const [pic, g] = made;
    const body = (d: number) => { g.beginPath(); g.moveTo(x - 4, F + 6); for (let u = x - 4; u <= x + w + 4; u += 3) g.lineTo(u, F + 1 - (DUST.over - 1) * Math.max(0, deep(u))); for (let u = x + w + 4; u >= x - 4; u -= 3) g.lineTo(u, lip(u) + d); g.closePath(); };
    g.save(); g.beginPath(); g.rect(a, F - 20, b - a, 60); g.clip();
    // (its paint: hallStone.ts's)
    if (!hallDustLay(g, x, x + w, F, (u) => Math.max(0, deep(u)))) {
    g.fillStyle = 'rgba(38, 34, 30, 0.35)'; body(2.4); g.fill(); g.fillStyle = '#b9ae94'; body(0); g.fill(); g.save(); body(-3.2); g.clip(); g.fillStyle = '#d8ceb5'; g.fillRect(x - 4, F - 10, w + 8, 60);
    for (let i = Math.floor(x / 5); i < (x + w) / 5; i++) { const u = i * 5 + 4 * rough(i), v = F - 2 + 18 * rough(i + 0.5) * 1.4; g.fillStyle = rough(i + 0.3) > 0.5 ? '#e8e0ca' : '#c3b89e'; g.fillRect(u, v, 1.6 + 1.6 * rough(i + 0.7), 1.3); }
    g.restore(); }
    for (const f of feet) if (f.x > x - 40 && f.x < x + w + 40) foot(g, f, F);
    g.restore(); out.push(pic);
  }
  return out;
}
/** the window, high in the wall, and its light down to the floor */
function makeWindow(x: number, floor: number): Pic | null {
  const W = WINDOW, half = W.w / 2, low = floor - W.sill, top = low - W.h, made = sheet(x - half - W.spill, top - W.top, W.w + 2 * W.spill, W.top + W.h + W.sill + 6, W.z); if (!made) return null; const [pic, g] = made;
  const hole = (d: number) => { g.beginPath(); g.moveTo(x - half - d, low + d); g.lineTo(x - half - d, top + 44); g.bezierCurveTo(x - half - d, top + 6 - d, x - 24, top - d, x, top - d); g.bezierCurveTo(x + 24, top - d, x + half + d, top + 6 - d, x + half + d, top + 44); g.lineTo(x + half + d, low + d); g.closePath(); };
  // (its light falls the way the wind blows: down to the floor, a patch there)
  if (!hallBeam(g, x, low)) { const l = g.createLinearGradient(0, top, 0, floor); l.addColorStop(0, 'rgba(255, 243, 200, 0.5)'); l.addColorStop(1, 'rgba(255, 243, 200, 0.16)'); g.fillStyle = l; g.beginPath(); g.moveTo(x - half, low - 40); g.lineTo(x + half, top + 30); g.lineTo(x + half + 66, floor); g.lineTo(x - half + 20, floor); g.closePath(); g.fill(); }
  // (its paint: hallStone.ts's)
  if (hallWindow(g, x, low)) return pic;
  // the stones round it, each a little other
  g.fillStyle = '#2b2b30'; hole(17); g.fill(); g.save(); hole(15); g.clip(); g.fillStyle = '#8d8d95'; g.fillRect(pic.x, pic.y, pic.w, pic.h);
  g.strokeStyle = '#4a4a51'; g.lineWidth = 2; for (let i = 0; i < 17; i++) { const u = Math.PI * (0.04 + i / 17.4), c = top + 58; g.beginPath(); g.moveTo(x - Math.cos(u) * 40, c - Math.sin(u) * 40); g.lineTo(x - Math.cos(u) * 130, c - Math.sin(u) * 130); g.stroke(); }
  for (let y = top + 72; y < low + 14; y += 23) { g.beginPath(); g.moveTo(pic.x, y + 3 * rough(y)); g.lineTo(pic.x + pic.w, y + 3 * rough(y + 1)); g.stroke(); } g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.fillRect(pic.x, top - 16, pic.w, 6); g.restore();
  g.fillStyle = '#2b2b30'; hole(3); g.fill(); g.save(); hole(0); g.clip(); const s = g.createLinearGradient(0, top, 0, low); s.addColorStop(0, '#fff8dc'); s.addColorStop(1, '#ffe7a6'); g.fillStyle = s; g.fillRect(x - half, top - 4, W.w, W.h + 8);
  // two bars broken off, so that he could look out
  g.fillStyle = '#3a3a41'; for (const [u, up, h] of [[-30, 0, 34], [-30, W.h - 22, 30], [30, 0, 22], [30, W.h - 14, 20]] as const) g.fillRect(x + u - 4, top + up - 4, 8, h); g.fillStyle = 'rgba(43, 43, 48, 0.28)'; g.fillRect(x - half, top - 4, 9, W.h + 8); g.restore();
  g.fillStyle = '#2b2b30'; g.fillRect(x - half - 25, low + 1, W.w + 50, 17); g.fillStyle = '#a3a3ab'; g.fillRect(x - half - 23, low + 3, W.w + 46, 12); g.fillStyle = '#c4c4ca'; g.fillRect(x - half - 23, low + 3, W.w + 46, 3.5);
  return pic;
}

/** a trail's pictures, made once and stamped */
export class StoneTrail {
  private pics: Pic[] = [];
  private painted = false;
  constructor(private readonly row: StonePrints) {}
  warm(): void {
    if (typeof document === 'undefined' || (this.pics.length && this.painted === loadHall() && !this.pics.some((q) => canvasLost(q.cv, 'stone prints')))) return;
    this.painted = loadHall();
    const p = this.row, w = p.window; this.pics = w === undefined ? [] : [makeWindow(w, p.floor)].filter((q): q is Pic => !!q);
    // (the dust under the window and the first stretch's are one: he walked out of it)
    p.stretches.forEach((s, i) => { const first = i === 0 && w !== undefined; this.pics.push(...makeDust(p, first ? w + (s[1] < s[0] ? 34 : -34) : s[0], s[1], [...(first ? feetAtWindow(p) : []), ...feetOf(s)])); });
  }
  draw(g: G, from: number, to: number): void { this.warm(); for (const q of this.pics) if (q.x < to && q.x + q.w > from) g.drawImage(q.cv, q.x, q.y, q.cv.width / DUST.z, q.cv.height / DUST.z); }
  /** what the wind carries in: bits of dust, down from the window and along the floor the way he went */
  wind(g: G, t: number, from: number, to: number): void {
    const p = this.row, w = p.window; if (w === undefined || w < from - 400 || w > to + 400) return; const way = p.stretches[0][1] < p.stretches[0][0] ? -1 : 1; g.fillStyle = '#f3ead0';
    for (let i = 0; i < 9; i++) { const k = rough(i + 0.2), u = (t * (0.13 + 0.07 * k) + i / 9) % 1, x = w + way * (-40 + 60 * rough(i) + 330 * u), y = p.floor - 12 - (WINDOW.sill + 60 * k) * (1 - u) ** 2 - 7 * Math.sin(u * 17 + i); g.globalAlpha = 0.85 * Math.min(1, u * 6, (1 - u) * 4); if (!hallMote(g, x, y, 0.8)) g.fillRect(x, y, 3.2, 3.2); }
    g.globalAlpha = 1;
  }
}
