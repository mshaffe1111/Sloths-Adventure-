/** whosHigherArt — 4-10 anew, GRAY (whosHigher.ts; ENG-W5G): the winds she leaves, the three chimes, her shadow and the hall, all by code still. She, her nest and the egg are painted: whosHigherHer.ts. */
import { SKY, type Sky } from './whosHigher.ts';
import { drawEgg, drawNest } from './whosHigherHer.ts';
type G = CanvasRenderingContext2D;
const INK = '#26262b', C = { pale: '#d9dbe2', wood: '#5a5a62', stone: '#7b7f88' };
const line = (c: G, w = 3.5) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; };

export function drawSky(c: G, S: Sky, t: number, view: { x: number; y: number; w: number; h: number }) {
  const F = S.R.floor;
  // (far stacks in the mist, that height can be read off)
  for (let i = -1; i < 7; i++) { const x = S.R.x0 + i * 190 + 60, h = 220 + ((i * 137 + 500) % 260); c.fillStyle = i % 2 ? 'rgba(120,126,140,.32)' : 'rgba(104,110,126,.32)'; c.beginPath(); c.moveTo(x - 60, F); c.lineTo(x - 40, F - h); c.lineTo(x - 8, F - h - 26); c.lineTo(x + 34, F - h + 8); c.lineTo(x + 58, F); c.closePath(); c.fill(); }
  void view;
  for (const w of S.winds) wind(c, w.x, F, S.topOf(w), w.t, w.lasts, t, SKY.lane + S.n.reach);
  if (S.round === 1) S.R.lanes.forEach((x, k) => chime(c, x, F, S.rings && (S.rings.lane === k || S.rings.other === k) ? S.rings.t : -1, t));
  // the nest, on a ledge out of the wall: the floor under it is free (her shadow and her wind lay behind a pillar there)
  const n = S.R.nest, tip = S.rider?.how === 'stares' && S.rider.t > 1.5 ? Math.sin(t * 30) * 0.07 : S.round === 2 ? (S.egg.mode === 'rolls' ? Math.sin(S.egg.t * 7) * 0.09 : 0) : 0; c.save(); line(c); c.fillStyle = C.stone; const wall = S.R.x1 + 4; c.beginPath(); c.moveTo(wall, F - n.h + 14); c.lineTo(n.x - 62, F - n.h + 24); c.lineTo(n.x - 20, F - n.h + 52); c.lineTo(wall, F - n.h + 108); c.closePath(); c.fill(); c.stroke();
  c.restore(); drawNest(c, n.x, F - n.h + 2, tip, () => { if (S.egg.mode === 'nest') drawEgg(c, 0, -14, 0.12); });
  // her shadow: it follows, then it stays
  const m = S.mark; if (m) { const u = m.fixed ? 1 : Math.min(1, S.t / S.n.locks); c.save(); c.fillStyle = `rgba(20,20,30,${0.25 + 0.4 * u})`; c.beginPath(); c.ellipse(m.x, F + 4, SKY.shadow * (0.6 + 0.4 * u), 13, 0, 0, 7); c.fill(); if (m.fixed) { line(c, 4); c.strokeStyle = 'rgba(255,251,232,.85)'; c.beginPath(); c.ellipse(m.x, F + 4, SKY.shadow, 14, 0, 0, 7); c.stroke(); } c.beginPath(); c.fillStyle = `rgba(20,20,30,${0.2 + 0.3 * u})`; const s = SKY.shadow * u; c.moveTo(m.x - s * 1.5, F - 1); c.quadraticCurveTo(m.x - s * 0.6, F - 14, m.x, F + 2); c.quadraticCurveTo(m.x + s * 0.6, F - 14, m.x + s * 1.5, F - 1); c.lineTo(m.x, F + 12); c.fill(); c.restore(); }
  if (S.egg.mode !== 'nest' && S.egg.mode !== 'his') drawEgg(c, S.egg.x, F - S.egg.h, S.egg.mode === 'falls' ? S.egg.t * 3 : Math.sin(S.egg.t * 6) * 0.5);
}
function wind(c: G, x: number, F: number, top: number, t: number, lasts: number, clock: number, half: number) {
  const k = Math.min(1, t * 4) * Math.max(0, Math.min(1, (lasts + 0.4 - t) * 2)); if (k <= 0) return; c.save(); const g = c.createLinearGradient(0, F, 0, F - top); g.addColorStop(0, `rgba(235,240,250,${0.34 * k})`); g.addColorStop(0.8, `rgba(235,240,250,${0.2 * k})`); g.addColorStop(1, 'rgba(235,240,250,0)'); c.fillStyle = g; c.fillRect(x - half, F - top, half * 2, top);
  c.lineCap = 'round'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const u = (clock * 0.62 + i * 0.618) % 1, y = F - u * top, dx = (((i * 53) % 100) / 100 - 0.5) * half * 1.6; c.strokeStyle = `rgba(255,255,255,${(0.75 * k * Math.sin(Math.PI * u)).toFixed(3)})`; c.beginPath(); c.moveTo(x + dx, y + 46); c.quadraticCurveTo(x + dx + 10 * Math.sin(clock * 5 + i), y + 20, x + dx, y); c.stroke(); } c.restore();
}
function chime(c: G, x: number, F: number, rings: number, t: number) {
  c.save(); line(c); c.fillStyle = C.wood; for (const d of [-58, 50]) { c.beginPath(); c.rect(x + d, F - 74, 8, 74); c.fill(); c.stroke(); } c.beginPath(); c.rect(x - 66, F - 82, 132, 10); c.fill(); c.stroke(); const on = rings >= 0, a = on ? Math.sin(t * 17) * 0.42 : Math.sin(t * 1.3 + x) * 0.04;
  for (const d of [-34, -12, 12, 34]) { c.save(); c.translate(x + d, F - 72); c.rotate(a * (1 + d / 120)); c.fillStyle = on ? '#fffbe8' : C.pale; c.beginPath(); c.rect(-4, 0, 8, 30 + ((d + 34) % 23)); c.fill(); c.stroke(); c.restore(); }
  if (on) { c.strokeStyle = 'rgba(255,251,232,.9)'; c.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 84 + i * 16 + ((t * 40) % 16); c.globalAlpha = 1 - i * 0.4; c.beginPath(); c.arc(x, F - 52, r, s > 0 ? -0.35 : Math.PI - 0.35, s > 0 ? 0.35 : Math.PI + 0.35); c.stroke(); } } c.restore();
}
