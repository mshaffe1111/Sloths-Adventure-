/**
 * whosHigherArt — 4-10 anew (whosHigher.ts; ENG-W5G): the top of her spire, PAINTED out of what World 4 owns (tools/art/w4-410/hall.py): the cloud sea of the old lair, cooled so that he and she stand out from it, 4-9's stones, 4-6's wind,
 * the chimes. She, her nest and the egg: whosHigherHer.ts. By code: her shadow, the air round a wind, the rings of a chime's sound.
 */
import { fillAlong, fillAt, keptGradient } from './artKit.ts';
import { SKY, type Sky } from './whosHigher.ts';
import { HALL } from './whosHigherHall.ts';
import { drawEgg, drawNest } from './whosHigherHer.ts';
type G = CanvasRenderingContext2D; type View = { x: number; y: number; w: number; h: number };
const URL_HALL = new URL('../assets/w4-410/hall.webp', import.meta.url).href;
let pic: HTMLImageElement | null = null;
function hall(): HTMLImageElement | null { if (!pic && typeof Image !== 'undefined') { pic = new Image(); pic.src = URL_HALL; } return pic?.complete && pic.naturalWidth ? pic : null; }
const put = (c: G, im: HTMLImageElement, n: keyof typeof HALL, x: number, y: number, w: number, h: number) => { const p = HALL[n]; c.drawImage(im, p.x, p.y, p.w, p.h, x, y, w, h); };
/** (a gradient is made once, on a line one long, and laid: none per frame) */
const OWN = {}, STOPS: Record<number, ReadonlyArray<readonly [number, string]>> = {
  0: [[0, 'rgba(200,214,240,.34)'], [0.16, 'rgba(30,34,60,.12)'], [1, 'rgba(30,34,60,.5)']], 1: [[0, 'rgba(26,30,54,.3)'], [1, 'rgba(26,30,54,.78)']], 2: [[0, 'rgba(120,214,206,0)'], [0.2, 'rgba(120,214,206,.36)'], [0.8, 'rgba(120,214,206,.36)'], [1, 'rgba(120,214,206,0)']],
  3: [[0, 'rgba(14,16,34,1)'], [0.62, 'rgba(14,16,34,.96)'], [1, 'rgba(14,16,34,.3)']], 4: [[0, 'rgba(14,16,34,1)'], [0.62, 'rgba(14,16,34,.96)'], [1, 'rgba(14,16,34,.8)']],
};
const kept = (c: G, k: number, round = false) => keptGradient(OWN, k, () => { const g = round ? c.createRadialGradient(0, 0, 0.13, 0, 0, 1) : c.createLinearGradient(0, 0, 0, 1); for (const [u, col] of STOPS[k]) g.addColorStop(u, col); return g; });
const wash = (c: G, k: number, x: number, y: number, w: number, h: number, x0: number, y0: number, x1: number, y1: number) => { c.beginPath(); c.rect(x, y, w, h); fillAlong(c, kept(c, k), x0, y0, x1, y1); };
/** a piece laid again and again over a box, only where it is seen */
function tiles(c: G, im: HTMLImageElement, n: keyof typeof HALL, w: number, h: number, x0: number, y0: number, x1: number, y1: number, v: View, ox = 0, oy = 0) {
  const a = Math.max(x0, v.x), b = Math.min(x1, v.x + v.w), p = Math.max(y0, v.y), q = Math.min(y1, v.y + v.h); if (a >= b || p >= q) return;
  c.save(); c.beginPath(); c.rect(a, p, b - a, q - p); c.clip(); for (let x = ox + Math.floor((a - ox) / w) * w; x < b; x += w) for (let y = oy + Math.floor((p - oy) / h) * h; y < q; y += h) put(c, im, n, x, y, w + 0.5, h + 0.5); c.restore();
}

export function drawSky(c: G, S: Sky, t: number, view: View) {
  const F = S.R.floor, { x0, x1 } = S.R, im = hall(), v = { x: view.x - 20, y: view.y - 20, w: view.w + 40, h: view.h + 40 }; if (!im) { c.fillStyle = '#9aa0c8'; c.fillRect(v.x, v.y, v.w, v.h); return; }
  // the sky, far away: it goes a little with him; over it only its own highest blue
  const sw = 1100, sh = 898, top = F + 22 - sh, sx = (x0 + x1) / 2 - sw / 2 + (view.x + view.w / 2 - (x0 + x1) / 2) * 0.16; put(c, im, 'sky', sx, top, sw, sh); /* (higher up the same sky once more, turned over: its clouds go on, there is no edge. A flat band of blue stood there, upright, when the view went back: the lead, 12-30) */ if (v.y < top + 1) { c.save(); c.translate(0, 2 * top + 1); c.scale(1, -1); put(c, im, 'sky', sx, top, sw, sh); c.restore(); }
  // the winds stand behind the stones' edge
  for (const w of S.winds) wind(c, im, w.x, F, S.topOf(w), w.t, w.lasts, t, SKY.lane + S.n.reach, S.covers(w.x));
  const dies = S.gone.left / SKY.opens.dies; if (dies > 0) for (const q of S.gone.winds) wind(c, im, q.w.x, F, q.top, q.w.t, q.w.lasts, t, SKY.lane + S.n.reach, q.cut, dies);
  // the nest, on its slab out of the wall: the floor under it is free
  const n = S.R.nest, tip = S.rider?.how === 'stares' && S.rider.t > 1.5 ? Math.sin(t * 30) * 0.05 : S.round === 2 && S.egg.mode === 'rolls' ? Math.sin(S.egg.t * 7) * 0.09 : 0; put(c, im, 'slab', n.x - 74, F - n.h + 28, 182, (182 * HALL.slab.h) / HALL.slab.w);
  drawNest(c, n.x, F - n.h + 2, tip, () => { if (S.egg.mode === 'nest') drawEgg(c, 0, -14, 0.12); });
  // the walls on both sides, and the floor: in shade, so that nothing there asks for a look
  for (const [a, b] of [[v.x, x0], [x1, v.x + v.w]]) if (b > a) { tiles(c, im, 'wall', 359, 720, a, v.y, b, F + 30, v, a < x0 ? x0 - 359 : x1, F); const e = a < x0 ? b : a, d = a < x0 ? -1 : 1; wash(c, 0, a, v.y, b - a, F + 30 - v.y, e, 0, e + d * 46, 0); c.fillStyle = '#141826'; c.fillRect(e - 1.5, v.y, 3, F - v.y); }
  tiles(c, im, 'wall', 359, 720, v.x, F + 30, v.x + v.w, v.y + v.h, v, 90, F + 30); wash(c, 1, v.x, F + 30, v.w, Math.max(0, v.y + v.h - F - 30), 0, F + 30, 0, F + 300);
  tiles(c, im, 'lip', 240, 46, v.x, F - 6, v.x + v.w, F + 40, v, 0, F - 6);
  const quiet = S.mode === 'down' ? Math.max(0, 1 - S.t) : 1; /* (at the end nothing stands behind the two of them) */ if (S.round > 0 && quiet > 0) S.R.lanes.forEach((x, k) => chime(c, im, x, F, S.rings && (S.rings.lane === k || S.rings.other === k) ? S.rings.t : -1, t, quiet, S.mode === 'down' ? 1 : S.posts));
  shadow(c, S, F); lowShadow(c, S, F, t);
}
/** the egg on its way: before her wings, he has to see it all the time */
export function drawLoose(c: G, S: Sky) { const E = S.egg; if (S.round === 2 && E.mode !== 'nest' && E.mode !== 'his') drawEgg(c, E.x, S.R.floor - E.h, E.mode === 'falls' ? E.t * 3 : E.mode === 'sits' || E.mode === 'brings' ? Math.sin(E.t * 4) * 0.08 : Math.sin(E.t * (E.mode === 'dances' ? 3 : 6)) * 0.5); }
/** she comes in low: her shadow lies along the whole floor she will come over, and gets darker; what she has been over is free again; and the grass flies behind her */
function lowShadow(c: G, S: Sky, F: number, t: number) {
  const L = S.low; if (!L) return; const k = S.mode === 'lows' ? Math.min(1, S.t / SKY.low.comes) : 1, from = S.mode === 'skims' ? S.x : L.from, a = Math.min(from, L.to) - 60, b = Math.max(from, L.to) + 60, end = S.mode === 'baulks' ? 0 : 1; if (b - a > 130 && end) {
    c.save(); c.globalAlpha = 0.24 + 0.36 * k; c.fillStyle = '#0e1022'; c.beginPath(); c.moveTo(a, F + 4); c.quadraticCurveTo((a + b) / 2, F - 14, b, F + 4); c.quadraticCurveTo((a + b) / 2, F + 34, a, F + 4); c.fill(); c.restore();
  }
  if (S.mode !== 'skims' && S.mode !== 'baulks') return; const n = S.mode === 'skims' ? 9 : 5; c.save(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const u = (t * 2.6 + i / n) % 1, x = S.x + L.s * (30 + 130 * u), y = F - 4 - Math.sin(u * Math.PI) * (16 + ((i * 7) % 5) * 5); c.globalAlpha = 0.9 * (1 - u); c.strokeStyle = i % 3 ? '#8fb24a' : '#5f8436'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L.s * 7, y - 5 + ((i * 3) % 7)); c.stroke(); } c.restore();
}
/** her shadow, wings and all: it follows him, pale and wide; then it stops, small and dark, and gets bigger as she comes */
function shadow(c: G, S: Sky, F: number) {
  const old = S.mark || S.gone.left <= 0 ? null : S.gone.mark /* (the last round's: it dies away) */, m = S.mark ?? old; if (!m) return; const N = S.n, u = m.fixed || old ? 1 : Math.min(1, S.t / N.locks), near = old ? 0 : S.mode === 'dives' ? 1 : m.fixed ? Math.max(0, Math.min(1, (S.t - N.locks) / N.tell)) : 0, k = (m.fixed ? 0.92 + 0.16 * near : 1.25 - 0.33 * u) * SKY.shadow, snap = m.fixed && S.mode === 'marks' ? Math.max(0, 1 - (S.t - N.locks) * 5) : 0;
  c.save(); c.translate(m.x, F + 3); c.scale(1 + 0.12 * snap, 1); c.globalAlpha = (0.34 + 0.4 * u) * (old ? S.gone.left / SKY.opens.dies : 1);
  // (a bird from above, lying on the ground: body, two wings with fingers, a tail)
  c.beginPath(); c.moveTo(0, -11); for (const s of [1, -1]) { if (s < 0) c.lineTo(0, 12); c.moveTo(0, -11); c.quadraticCurveTo(s * k * 0.8, -15, s * k * 1.5, -5); c.lineTo(s * k * 1.24, -2); c.lineTo(s * k * 1.4, 3); c.lineTo(s * k * 1.12, 3); c.lineTo(s * k * 1.2, 9); c.quadraticCurveTo(s * k * 0.7, 7, 0, 12); c.closePath(); } fillAt(c, kept(c, m.fixed ? 4 : 3, true), 0, 0, k * 1.5); c.restore();
}
/** from a to b, out of a picture h high that repeats from `zero` on: each piece's place, its height, and where in the picture it begins. (A seam that fell on the edge of a slice, but for the last digit of a number, left a step of nothing, again and
 *  again: the page stood still for good. The draw check found it, 12-29. Nothing here is shorter than a hundredth of a px) */
export function slices(a: number, b: number, zero: number, h: number): Array<[y: number, d: number, from: number]> {
  const out: Array<[number, number, number]> = []; for (let y = a; y < b - 0.01; ) { let q = (((y - zero) % h) + h) % h; if (h - q < 0.01) q = 0; const d = Math.min(b - y, h - q); out.push([y, d, q]); y += d; } return out;
}
/** a wind: 4-6's, running up. Its top runs out into the crown, in thin slices: no edge there */
function wind(c: G, im: HTMLImageElement, x: number, F: number, top: number, t: number, lasts: number, clock: number, half: number, cut: boolean, /** it dies as the next round opens: so much of it is left */ dies = 1) {
  /* (its last second is seen: it gets thinner and paler, and when it no longer carries it is gone. It stood there whole and dropped him, the cold read of 12-30) */ const ends = Math.max(0, Math.min(1, lasts - t)), k = Math.min(1, t * 4) * (ends > 0 ? 0.4 + 0.6 * ends : 0) * dies; if (k <= 0 || top < 20) return; half *= 0.4 + 0.6 * ends; const w = half * 2, h = 2 * w, crown = Math.min(top * 0.5, w * 0.6), off = (clock * 330) % h, W = HALL.wake, head = F - top + (cut ? 0 : crown * 0.45), soft = Math.min(top * 0.4, cut ? 26 : 88); c.save();
  // (the air in it is brighter than the air beside it)
  const band = (a: number, b: number, alpha: number) => { c.globalAlpha = alpha * k; wash(c, 2, x - half, a, w, b - a, x - half, 0, x + half, 0); for (const [y, d, q] of slices(a, b, F - off, h)) c.drawImage(im, W.x, W.y + (q / h) * W.h, W.w, (d / h) * W.h, x - half, y, w, d); };
  const N = 11; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; band(head + (soft * i) / N, head + (soft * (i + 1)) / N, 0.92 * u * u * (3 - 2 * u)); } band(head + soft, F, 0.92);
  c.globalAlpha = 0.92 * k; if (!cut) put(c, im, 'crown', x - half * 1.1, F - top - crown * 0.35, w * 1.1, crown * 1.2); c.restore();
}
function chime(c: G, im: HTMLImageElement, x: number, F: number, rings: number, t: number, alpha: number, /** how far it is up out of the floor */ up = 1) {
  if (up <= 0) return; if (up < 1) { const u = 1 - (1 - up) ** 2; c.save(); c.beginPath(); c.rect(x - 90, F - 160, 180, 162); c.clip(); c.translate(0, (1 - u) * 118); chime(c, im, x, F, rings, t, alpha); c.restore(); return; }
  const on = rings >= 0, n = on && Math.sin(t * 17) > 0 ? 'swing' : 'still', a = on ? Math.sin(t * 17) * 0.05 : 0; c.save(); c.globalAlpha *= alpha; c.translate(x - 26, F + 2); c.rotate(a); put(c, im, n, -13, -112, 78, 112); c.restore();
  if (!on) return; c.save(); c.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const u = (rings * 1.6 + i * 0.5) % 1, r = 44 + u * 46; c.globalAlpha = Math.min(1, 1.6 * (1 - u)); c.beginPath(); c.arc(x + 4, F - 62, r, s > 0 ? -0.4 : Math.PI - 0.4, s > 0 ? 0.4 : Math.PI + 0.4); c.strokeStyle = '#2a2c48'; c.lineWidth = 8; c.stroke(); c.strokeStyle = '#fff6d2'; c.lineWidth = 4.5; c.stroke(); } c.restore();
}
