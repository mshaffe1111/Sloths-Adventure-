/**
 * oldHouse — AN OLD BUILDING ROUND A ROOF OF 7-6 (ENG-W6MUD, 12-24): the walls that keep him from going over the top stood in the sky as empty frames and thin strips. Behind them stands the building they
 * belong to: courses of the court's own stones (askStone.ts), pale with the air before them, windows with the sky in them, its top broken. And it STANDS (Matt: "if it's a rock or something that should be
 * fastened, it doesn't float"): columns behind him carry it down to the road, or into the pit, an arch from one to the next. Looks only: no box, no line round it; pale, so that nobody takes a column for a
 * wall. Each is laid once into a canvas and stamped with one draw. Named by a beat (direct/lay.ts Beat.houses).
 */
import { ASK_PARTS, askPart, loadAsks } from './askStone.ts';
import { canvasLost } from './canvasLost.ts';
import { wallStones, type WallStone } from './courtWall.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

export interface HouseRow { x0: number; x1: number; y0: number; y1: number; /** the middles of the columns it stands on, and how deep they go: each on ground, or down into a pit's dark. `y1` at `y0`: columns alone, under something else's stone */ legs: readonly number[]; foot: number; /** its columns go on down out of sight */ deep?: true; /** columns alone, put under another level's own stone (7-1, 7-2): the court walls round them keep their look */ plain?: true }
export interface House extends HouseRow { c?: HTMLCanvasElement; hour?: string }
/** a window: how wide and high, how far from one to the next and from a storey to the next, its sill over the building's foot (px) */
export const HOUSE = { window: { w: 66, h: 104 }, every: 210, storey: 262, sill: 92, side: 58 } as const;
/** a column: how wide, its head and its foot wider by so much at each side, how high these are; an arch between two no farther apart than `span`, so high; past that a bracket at each side, so far out (px) */
export const LEG = { w: 32, out: 8, head: 15, span: 300, arch: 46, bracket: 54, margin: 60 } as const;

/** where its windows are, from its upper left: in whole storeys, evenly, none cut by a side */
export function windowsOf(r: HouseRow): Array<{ x: number; y: number }> {
  const w = r.x1 - r.x0, h = r.y1 - r.y0, H = HOUSE, n = Math.floor((w - 2 * H.side + H.every - H.window.w) / H.every), out: Array<{ x: number; y: number }> = [];
  for (let y = h - H.sill - H.window.h; n > 0 && y > 70; y -= H.storey) for (let i = 0; i < n; i++) out.push({ x: w / 2 + (i - (n - 1) / 2) * H.every - H.window.w / 2, y });
  return out;
}
/** which of its stones are left: its top is broken; one stays there only if all it lies on is left too, or it stood in the air */
export function standing(stones: readonly WallStone[], rnd: () => number): WallStone[] {
  const tops = [...new Set(stones.map((s) => s.y))].sort((a, b) => a - b), row = (j: number) => stones.filter((s) => s.y === tops[j]), left = new Set(stones);
  if (tops.length < 5) return [...stones];
  for (const [j, gone] of [[1, 0.2], [0, 0.5]] as const) for (const s of row(j)) if (rnd() < gone || !row(j + 1).filter((q) => q.x < s.x + s.w - 2 && q.x + q.w > s.x + 2).every((q) => left.has(q))) left.delete(s);
  return stones.filter((s) => left.has(s));
}
function lay(r: House): HTMLCanvasElement {
  const M = LEG.margin, w = r.x1 - r.x0, h = r.y1 - r.y0, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil(w + 2 * M); c.height = Math.ceil(r.foot - r.y0); if (!g) return c;
  const seed = Math.round(r.x0) % 9973; let k = (seed * 7919 + 71) % 233280; const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
  const set = (list: readonly WallStone[], x: number, y: number) => { for (const s of list) { const p = ASK_PARTS[s.n], b = askPart(s.n), kx = s.w / (p[6] - 6), ky = s.h / 46; if (!b) continue; g.fillStyle = '#211d1b'; g.fillRect(x + s.x + 1, y + s.y + 1, s.w - 2, s.h - 2); g.drawImage(b, x + s.x + p[4] * kx, y + s.y + p[5] * ky, p[6] * kx, p[7] * ky); } };
  g.translate(M, 0); if (h > 0) set(standing(wallStones(w, h, seed), rnd), 0, 0);
  const W = HOUSE.window, arch = (x: number, y: number, o: number) => { g.beginPath(); g.moveTo(x - o, y + W.h + o); g.lineTo(x - o, y + W.w / 2); g.arc(x + W.w / 2, y + W.w / 2, W.w / 2 + o, Math.PI, 0); g.lineTo(x + W.w + o, y + W.h + o); g.closePath(); };
  // (a rim of its own round each window, the wall's thickness seen inside it at its right and its sill, and the sky)
  for (const { x, y } of windowsOf(r)) {
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#2a2521'; arch(x, y, 11); g.fill(); g.fillStyle = '#8f8878'; arch(x, y, 8); g.fill(); g.fillStyle = '#3b352f'; arch(x, y, 1.5); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.save(); g.translate(-7, -6); arch(x, y, 0); g.clip(); g.translate(7, 6); arch(x, y, 0); g.fill(); g.restore();
  }
  // (what it stands on: the stones over the arches first, cut to them; then each column, its head and its foot)
  g.globalCompositeOperation = 'source-over'; const L = LEG, legs = [...r.legs].sort((a, b) => a - b).map((x) => x - r.x0), tall = r.foot - r.y1;
  if (h > 0) {
    g.save(); g.beginPath();
    legs.forEach((x, i) => { for (const d of [-1, 1] as const) { const to = legs[i + d], near = to !== undefined && Math.abs(to - x) <= L.span, a = near ? Math.abs(to - x) / 2 : Math.max(0, Math.min(L.bracket, (d < 0 ? x : w - x) + L.w)), high = Math.min(L.arch, tall * 0.4); g.moveTo(x, h - 1); g.lineTo(x, h + high); g.quadraticCurveTo(x + d * a * 0.3, h + 5, x + d * a, h + (near ? 5 : 0)); g.lineTo(x + d * a, h - 1); g.closePath(); } });
    g.clip(); set(wallStones(w + 2 * M, L.arch, seed + 5), -M, h); g.restore();
    // (the arches' own edge)
    g.strokeStyle = '#211d1b'; g.lineWidth = 3; legs.forEach((x, i) => { for (const d of [-1, 1] as const) { const to = legs[i + d], near = to !== undefined && Math.abs(to - x) <= L.span, a = near ? Math.abs(to - x) / 2 : Math.max(0, Math.min(L.bracket, (d < 0 ? x : w - x) + L.w)); g.beginPath(); g.moveTo(x, h + Math.min(L.arch, tall * 0.4)); g.quadraticCurveTo(x + d * a * 0.3, h + 5, x + d * a, h + (near ? 5 : 0)); g.stroke(); } });
  }
  legs.forEach((x, i) => { const y = Math.max(0, h); set(wallStones(L.w, tall, seed + 11 + i), x - L.w / 2, y); for (const at of r.deep ? [y] : [y, y + tall - L.head]) set([{ x: 0, y: 0, w: L.w + 2 * L.out, h: L.head, n: 'b36a' }], x - L.w / 2 - L.out, at); });
  // (the hour, and the air between him and it; a column that goes down into a pit is lost in its dark)
  g.setTransform(1, 0, 0, 1, 0, 0); const hour = skyHour(); if (hour) layHour(g, hour.earth, 0, 0, c.width, c.height, hour.pale);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214, 198, 170, 0.42)'; g.fillRect(0, 0, c.width, c.height);
  if (r.deep) { const f = g.createLinearGradient(0, c.height - 900, 0, c.height - 300); f.addColorStop(0, 'rgba(0, 0, 0, 0)'); f.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, c.height - 900, c.width, 900); }
  g.globalCompositeOperation = 'source-over'; return c;
}
/** false while the stones are not in */
export function drawHouse(g: CanvasRenderingContext2D, r: House): boolean {
  if (!loadAsks()) return false;
  if (!r.c || r.hour !== skyHourKey() || canvasLost(r.c, 'oldHouse')) { r.c = lay(r); r.hour = skyHourKey(); }
  g.drawImage(r.c, r.x0 - LEG.margin, r.y0); return true;
}
