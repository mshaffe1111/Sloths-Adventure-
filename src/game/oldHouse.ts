/**
 * oldHouse — AN OLD BUILDING ROUND A ROOF OF 7-6 (ENG-W6MUD, 12-24): the walls that keep him from going over the top stood in the sky as empty frames and thin strips (the lead and ART-W6, 12-24).
 * Behind them lies the building they belong to: courses of the court's own stones (askStone.ts), pale with the air before them, windows with the sky in them, its top broken; where nothing holds his head under it,
 * its foot is broken too and fades, so that nobody takes it for a roof. Looks only: no box, no line round it. Each is laid once into a canvas and stamped with one draw. Named by a beat (direct/lay.ts Beat.houses).
 */
import { ASK_PARTS, askPart, loadAsks } from './askStone.ts';
import { canvasLost } from './canvasLost.ts';
import { wallStones } from './courtWall.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

export interface HouseRow { x0: number; x1: number; y0: number; y1: number; /** no roof under it: its foot is worn away */ worn?: true }
export interface House extends HouseRow { c?: HTMLCanvasElement; hour?: string }
/** a window: how wide and high, how far from one to the next and from a storey to the next, its sill over the building's foot (px) */
export const HOUSE = { window: { w: 66, h: 104 }, every: 210, storey: 262, sill: 92, side: 58, fade: 70 } as const;

/** where its windows are, from its upper left: in whole storeys, evenly, none cut by a side, none in a worn foot */
export function windowsOf(r: HouseRow): Array<{ x: number; y: number }> {
  const w = r.x1 - r.x0, h = r.y1 - r.y0, H = HOUSE, n = Math.floor((w - 2 * H.side + H.every - H.window.w) / H.every), out: Array<{ x: number; y: number }> = [];
  for (let y = h - H.sill - H.window.h; n > 0 && y > 70; y -= H.storey) for (let i = 0; i < n; i++) out.push({ x: w / 2 + (i - (n - 1) / 2) * H.every - H.window.w / 2, y });
  return out;
}
function lay(r: House): HTMLCanvasElement {
  const w = r.x1 - r.x0, h = r.y1 - r.y0, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil(w); c.height = Math.ceil(h); if (!g) return c;
  const seed = Math.round(r.x0) % 9973; let k = (seed * 7919 + 71) % 233280; const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
  const stones = wallStones(w, h, seed), tops = [...new Set(stones.map((s) => s.y))].sort((a, b) => a - b), last = tops.length - 1;
  for (const s of stones) {
    const j = tops.indexOf(s.y), up = last - j, gone = j === 0 ? 0.6 : j === 1 ? 0.25 : r.worn ? (up === 0 ? 0.55 : up === 1 ? 0.2 : 0) : 0; if (rnd() < gone) continue;
    const p = ASK_PARTS[s.n], b = askPart(s.n), kx = s.w / (p[6] - 6), ky = s.h / 46; if (!b) continue;
    g.fillStyle = '#211d1b'; g.fillRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2); g.drawImage(b, s.x + p[4] * kx, s.y + p[5] * ky, p[6] * kx, p[7] * ky);
  }
  const W = HOUSE.window, arch = (x: number, y: number, o: number) => { g.beginPath(); g.moveTo(x - o, y + W.h + o); g.lineTo(x - o, y + W.w / 2); g.arc(x + W.w / 2, y + W.w / 2, W.w / 2 + o, Math.PI, 0); g.lineTo(x + W.w + o, y + W.h + o); g.closePath(); };
  // (a rim of its own round each window, the wall's thickness seen inside it at its right and its sill, and the sky)
  for (const { x, y } of windowsOf(r)) {
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#2a2521'; arch(x, y, 11); g.fill(); g.fillStyle = '#8f8878'; arch(x, y, 8); g.fill(); g.fillStyle = '#3b352f'; arch(x, y, 1.5); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.save(); g.translate(-7, -6); arch(x, y, 0); g.clip(); g.translate(7, 6); arch(x, y, 0); g.fill(); g.restore();
  }
  // (the hour, and the air between him and it)
  const hour = skyHour(); if (hour) layHour(g, hour.earth, 0, 0, c.width, c.height, hour.pale);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214, 198, 170, 0.42)'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'destination-out';
  if (r.worn) { const f = g.createLinearGradient(0, h - HOUSE.fade, 0, h); f.addColorStop(0, 'rgba(0, 0, 0, 0)'); f.addColorStop(1, 'rgba(0, 0, 0, 0.8)'); g.fillStyle = f; g.fillRect(0, h - HOUSE.fade, w, HOUSE.fade); }
  g.globalCompositeOperation = 'source-over'; return c;
}
/** false while the stones are not in */
export function drawHouse(g: CanvasRenderingContext2D, r: House): boolean {
  if (!loadAsks()) return false;
  if (!r.c || r.hour !== skyHourKey() || canvasLost(r.c, 'oldHouse')) { r.c = lay(r); r.hour = skyHourKey(); }
  g.drawImage(r.c, r.x0, r.y0); return true;
}
