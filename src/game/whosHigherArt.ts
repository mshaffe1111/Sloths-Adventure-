/** whosHigherArt — 4-10 anew, GRAY (whosHigher.ts; ENG-W5G): the eagle, the winds she leaves, the three chimes, the nest and the egg, all by code, for the toy alone. That he is above her shows on HER: she looks up, her crest lies flat, and she gets smaller for shame. */
import { SKY, type Sky } from './whosHigher.ts';
type G = CanvasRenderingContext2D;
const INK = '#26262b', C = { body: '#6f7480', dark: '#4d525e', pale: '#d9dbe2', beak: '#b9a36a', wood: '#5a5a62', stone: '#7b7f88', straw: '#a89a78', egg: '#efe9d8' };
const line = (c: G, w = 3.5) => { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = 'round'; c.lineCap = 'round'; };

export function drawSky(c: G, S: Sky, t: number, view: { x: number; y: number; w: number; h: number }) {
  const F = S.R.floor;
  // (far stacks in the mist, that height can be read off)
  for (let i = -1; i < 7; i++) { const x = S.R.x0 + i * 190 + 60, h = 220 + ((i * 137 + 500) % 260); c.fillStyle = i % 2 ? 'rgba(120,126,140,.32)' : 'rgba(104,110,126,.32)'; c.beginPath(); c.moveTo(x - 60, F); c.lineTo(x - 40, F - h); c.lineTo(x - 8, F - h - 26); c.lineTo(x + 34, F - h + 8); c.lineTo(x + 58, F); c.closePath(); c.fill(); }
  void view;
  for (const w of S.winds) wind(c, w.x, F, w.top, w.t, w.lasts, t, SKY.lane + S.n.reach);
  if (S.round === 1) S.R.lanes.forEach((x, k) => chime(c, x, F, S.rings?.lane === k || (S.storeys > 0 && !!S.rings && (S.rings.lane + 2) % 3 === k) ? S.rings!.t : -1, t));
  // the nest, on its pole
  const n = S.R.nest, tip = S.round === 2 ? (S.egg.mode === 'rolls' ? Math.sin(S.egg.t * 7) * 0.09 : 0) : 0; c.save(); line(c); c.fillStyle = C.stone; c.beginPath(); c.moveTo(n.x - 46, F); c.lineTo(n.x - 30, F - n.h + 24); c.lineTo(n.x + 32, F - n.h + 24); c.lineTo(n.x + 52, F); c.closePath(); c.fill(); c.stroke();
  c.translate(n.x, F - n.h + 20); c.rotate(tip); if (S.egg.mode === 'nest') egg(c, 0, -22, 0); c.fillStyle = C.straw; c.beginPath(); c.moveTo(-84, -20); c.quadraticCurveTo(0, 34, 84, -20); c.quadraticCurveTo(70, 26, 0, 30); c.quadraticCurveTo(-70, 26, -84, -20); c.closePath(); c.fill(); c.stroke(); for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(i * 22 - 14, 2); c.lineTo(i * 22 + 12, 16 - Math.abs(i) * 3); c.stroke(); } c.restore();
  // her shadow: it follows, then it stays
  const m = S.mark; if (m) { const u = m.fixed ? 1 : Math.min(1, S.t / S.n.locks); c.save(); c.fillStyle = `rgba(20,20,30,${0.25 + 0.4 * u})`; c.beginPath(); c.ellipse(m.x, F + 4, SKY.shadow * (0.6 + 0.4 * u), 13, 0, 0, 7); c.fill(); if (m.fixed) { line(c, 4); c.strokeStyle = 'rgba(255,251,232,.85)'; c.beginPath(); c.ellipse(m.x, F + 4, SKY.shadow, 14, 0, 0, 7); c.stroke(); } c.beginPath(); c.fillStyle = `rgba(20,20,30,${0.2 + 0.3 * u})`; const s = SKY.shadow * u; c.moveTo(m.x - s * 1.5, F - 1); c.quadraticCurveTo(m.x - s * 0.6, F - 14, m.x, F + 2); c.quadraticCurveTo(m.x + s * 0.6, F - 14, m.x + s * 1.5, F - 1); c.lineTo(m.x, F + 12); c.fill(); c.restore(); }
  if (S.egg.mode !== 'nest' && S.egg.mode !== 'his') egg(c, S.egg.x, F - S.egg.h, S.egg.mode === 'falls' ? S.egg.t * 3 : Math.sin(S.egg.t * 6) * 0.5);
}
function egg(c: G, x: number, y: number, a: number) { c.save(); line(c); c.translate(x, y); c.rotate(a); c.fillStyle = C.egg; c.beginPath(); c.ellipse(0, 0, 21, 27, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = C.straw; for (const [u, v] of [[-6, -9], [7, 2], [-3, 11]]) { c.beginPath(); c.arc(u, v, 3, 0, 7); c.fill(); } c.restore(); }
export function drawEgg(c: G, x: number, y: number, crack: number) { egg(c, x, y, crack > 0 && crack < 1 ? Math.sin(crack * 40) * 0.14 : 0); if (crack >= 1) { c.save(); line(c, 3); c.fillStyle = C.body; c.beginPath(); c.arc(x, y - 22, 15, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fffbe8'; for (const d of [-6, 6]) { c.beginPath(); c.arc(x + d, y - 25, 5, 0, 7); c.fill(); c.stroke(); } c.fillStyle = INK; for (const d of [-6, 6]) { c.beginPath(); c.arc(x + d, y - 24, 2.2, 0, 7); c.fill(); } c.fillStyle = C.beak; c.beginPath(); c.moveTo(x - 5, y - 19); c.lineTo(x + 5, y - 19); c.lineTo(x, y - 11); c.closePath(); c.fill(); c.stroke(); c.fillStyle = C.egg; c.beginPath(); c.moveTo(x - 20, y - 6); for (let i = 0; i < 6; i++) c.lineTo(x - 20 + (i + 0.5) * 6.7, y - (i % 2 ? 4 : 13)); c.lineTo(x + 20, y - 6); c.quadraticCurveTo(x + 21, y + 27, x, y + 27); c.quadraticCurveTo(x - 21, y + 27, x - 20, y - 6); c.fill(); c.stroke(); c.restore(); } }
function wind(c: G, x: number, F: number, top: number, t: number, lasts: number, clock: number, half: number) {
  const k = Math.min(1, t * 4) * Math.max(0, Math.min(1, (lasts + 0.4 - t) * 2)); if (k <= 0) return; c.save(); const g = c.createLinearGradient(0, F, 0, F - top); g.addColorStop(0, `rgba(235,240,250,${0.34 * k})`); g.addColorStop(0.8, `rgba(235,240,250,${0.2 * k})`); g.addColorStop(1, 'rgba(235,240,250,0)'); c.fillStyle = g; c.fillRect(x - half, F - top, half * 2, top);
  c.lineCap = 'round'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const u = (clock * 0.62 + i * 0.618) % 1, y = F - u * top, dx = (((i * 53) % 100) / 100 - 0.5) * half * 1.6; c.strokeStyle = `rgba(255,255,255,${(0.75 * k * Math.sin(Math.PI * u)).toFixed(3)})`; c.beginPath(); c.moveTo(x + dx, y + 46); c.quadraticCurveTo(x + dx + 10 * Math.sin(clock * 5 + i), y + 20, x + dx, y); c.stroke(); } c.restore();
}
function chime(c: G, x: number, F: number, rings: number, t: number) {
  c.save(); line(c); c.fillStyle = C.wood; for (const d of [-58, 50]) { c.beginPath(); c.rect(x + d, F - 74, 8, 74); c.fill(); c.stroke(); } c.beginPath(); c.rect(x - 66, F - 82, 132, 10); c.fill(); c.stroke(); const on = rings >= 0, a = on ? Math.sin(t * 17) * 0.42 : Math.sin(t * 1.3 + x) * 0.04;
  for (const d of [-34, -12, 12, 34]) { c.save(); c.translate(x + d, F - 72); c.rotate(a * (1 + d / 120)); c.fillStyle = on ? '#fffbe8' : C.pale; c.beginPath(); c.rect(-4, 0, 8, 30 + ((d + 34) % 23)); c.fill(); c.stroke(); c.restore(); }
  if (on) { c.strokeStyle = 'rgba(255,251,232,.9)'; c.lineWidth = 4; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const r = 84 + i * 16 + ((t * 40) % 16); c.globalAlpha = 1 - i * 0.4; c.beginPath(); c.arc(x, F - 52, r, s > 0 ? -0.35 : Math.PI - 0.35, s > 0 ? 0.35 : Math.PI + 0.35); c.stroke(); } } c.restore();
}
/** her: `h` is her back. Wings by what she does; her face by who is higher */
export function drawEagle(c: G, S: Sky, t: number, asleep = 0) {
  const x = S.x, y = S.R.floor - S.h, d = S.d, dive = S.mode === 'dives', rid = !!S.rider, up = Math.max(S.over, rid ? 1 : 0), low = S.mode === 'down', flap = dive ? -1.1 : low ? 0.9 : rid ? 0.25 + 0.5 * Math.sin(t * 15) : S.mode === 'marks' ? -0.5 + 0.25 * Math.sin(t * 13) : 0.32 * Math.sin(t * 4.2), W = SKY.wing;
  c.save(); c.translate(x, y); if (dive) c.rotate(d * 0.12); line(c);
  // (tail, wings behind, body, head: her back is the flat of it, at 0)
  c.fillStyle = C.dark; c.beginPath(); c.moveTo(-d * 46, 14); c.lineTo(-d * 104, 8 + (dive ? -50 : 18)); c.lineTo(-d * 96, 40 + (dive ? -50 : 10)); c.lineTo(-d * 40, 40); c.closePath(); c.fill(); c.stroke();
  for (const s of [-1, 1]) { const tipY = 20 - flap * 86 * -1 * (dive ? 1.1 : 1), tx = s * (dive ? 58 : low ? 78 : W); c.fillStyle = s === d ? C.body : C.dark; c.beginPath(); c.moveTo(s * 20, 4); c.quadraticCurveTo(s * 70, 2 + (tipY - 20) * 0.35, tx, tipY - 6); for (let i = 1; i < 5; i++) c.lineTo(tx - s * i * ((Math.abs(tx) - 26) / 5), tipY + 22 + (i % 2 ? 12 : 0) + (40 - tipY) * (i / 5)); c.lineTo(s * 18, 52); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = C.body; c.beginPath(); c.ellipse(0, 36, 50, 36, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = C.pale; c.beginPath(); c.ellipse(d * 16, 46, 27, 22, 0, 0, 7); c.fill();
  // (feet, when she is not flying on)
  if (low || dive || S.mode === 'pulls') { c.fillStyle = C.beak; for (const s of [-14, 14]) { c.beginPath(); c.moveTo(s - 5, 68); c.lineTo(s - 11, 92); c.lineTo(s + 11, 92); c.lineTo(s + 5, 68); c.closePath(); c.fill(); c.stroke(); } }
  // her head: level, or up at him, and the crest flat
  c.save(); c.translate(d * 58, 18 + 5 * up); c.rotate(-d * 0.75 * up * (rid ? 0.6 : 1)); c.scale(d, 1); const crest = 1 - up; c.fillStyle = C.dark; for (let i = 0; i < 4; i++) { const a = -2.0 - i * 0.28 - 0.75 * up; c.beginPath(); c.moveTo(-6, -14); c.lineTo(Math.cos(a) * (30 + 16 * crest), Math.sin(a) * (30 + 16 * crest)); c.lineTo(-16, -8 + i * 2); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = C.pale; c.beginPath(); c.ellipse(0, 0, 25, 23, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = C.beak; c.beginPath(); c.moveTo(18, -8); c.quadraticCurveTo(44, -6, 36, 16); c.quadraticCurveTo(30, 6, 17, 8); c.closePath(); c.fill(); c.stroke();
  if (asleep > 0.5) { c.beginPath(); c.arc(6, -4, 7, 0.3, Math.PI - 0.3); c.stroke(); } else { const r = 7 + 4 * up; c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(6, -5, r, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(7 + 2 * (1 - up), -5 - 3 * up, 3, 0, 7); c.fill(); if (up < 0.6 && !low) { c.lineWidth = 5; c.beginPath(); c.moveTo(-6, -18); c.lineTo(17, -9); c.stroke(); } }
  if (up > 0.6) { c.fillStyle = 'rgba(214,120,120,.55)'; c.beginPath(); c.ellipse(-4, 7, 8, 5, 0, 0, 7); c.fill(); } c.restore(); c.restore();
}
