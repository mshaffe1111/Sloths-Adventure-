/**
 * thornbarkArt — S-1 IN GRAY (thornbarkRoom.ts; W8-PITCH-2): the hedge, the old roots, Thornbark, his arm, the thorns that go for Pokey, and Pokey at his bites. All of it code-drawn STAND-INS for ART-W6
 * (the list: reference/design/v2/s1-hedge.md). It reads the room and changes nothing.
 */
import { drawHeroSprite } from './heroSprite.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, type Arm } from './thornHedge.ts';
import { LASH } from './thornLash.ts';
import { ROOM, type ThornbarkRoom } from './thornbarkRoom.ts';

type Ctx = CanvasRenderingContext2D;
const C = { leaf: '#5f7d58', dark: '#3f5740', rim: '#2c3b30', thorn: '#2f3a31', wound: '#c9d6a8', bark: '#7b6652', bark2: '#5f4e40', ring: '#a48a6d', body: '#565a63', body2: '#6b7079', face: '#8b909a', ink: '#33363d', red: '#ff4a32', claw: '#e6e0d0', white: '#f3f1e6', iris: '#6f9a5c', warm: '255, 206, 120' };
/** leaves that are tired of him: from their green towards straw */
const mix = (a: string, b: string, k: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const some = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
const oval = (c: Ctx, x: number, y: number, a: number, b: number, turn = 0) => { c.beginPath(); c.ellipse(x, y, a, b, turn, 0, 7); };

/** how red his eyes are, 0 to 1 */
export function redOf(H: ThornbarkRoom): number { const it = H.it; if (H.round === 2 || H.came >= 0) return 0; if (H.round === 1) { const w = H.way; return w.mood === 'red' ? Math.min(1, w.t / 0.25) : w.mood === 'out' ? 1 : w.mood === 'back' ? 1 - Math.min(1, w.t / 0.45) : 0; } return it.mood === 'red' ? Math.min(1, it.t / 0.25) : it.mood === 'out' ? 1 : it.mood === 'back' ? 1 - Math.min(1, it.t / HEDGE.back) : 0; }
/** how wide awake he is, himself: he looks at Pokey as he comes through, all of round three, and at the end */
export function awakeOf(H: ThornbarkRoom): number { if (H.end >= 0) return 1; if (H.came >= 0) return Math.min(1, H.came / 0.35); return H.round === 2 || H.fallen > 0 ? 1 : 0; }

export function drawBack(c: Ctx, H: ThornbarkRoom, host: PieceHost) {
  const red = redOf(H), it = H.it;
  roots(c, H, host.t); him(c, H, red, host); hedge(c, H, host.t, red);
  if (H.round === 0 && H.came < 0 && (it.mood === 'red' || it.mood === 'out')) light(c, it.sweep(), red, it.mood === 'red' ? it.t / it.redFor : 1);
  if (H.round === 1 && H.came < 0) { const w = H.way; root(c, H, host.t); if (w.mood === 'red' || w.mood === 'out') light(c, w.sweep(), red, w.mood === 'red' ? w.t / w.redFor : 1); }
  if (H.lash.mood === 'paw' || H.end >= 0) paw(c, H, host.t);
  // (his arm behind Pokey, never over him: his bites are what is to be seen)
  if (H.round === 2 && H.end < 0) { lashLight(c, H); if (H.lash.arm > 0) shield(c, H, H.lash.arm, H.lash.at); }
}
export function drawFront(c: Ctx, H: ThornbarkRoom, host: PieceHost) {
  const a = H.came >= 0 ? null : H.round === 0 ? H.it.arm() : H.round === 1 ? H.way.arm() : null, F = H.row.hedge.floor; if (a) arm(c, H, a);
  thicket(c, H, host.t); if (H.round === 2 && H.end < 0) lash(c, H, host.t);
  if (H.lash.mood === 'paw' || H.end >= 0) fingers(c, H, host.t);
  for (const b of H.bits) { c.save(); c.globalAlpha = Math.min(1, (0.8 - b.t) * 4); c.translate(b.x, Math.min(b.y, F - 3)); c.rotate(b.w); c.fillStyle = b.r > 7 ? C.leaf : C.dark; oval(c, 0, 0, b.r, b.r * 0.45); c.fill(); c.restore(); }
  // (struck: stars round his head till he is down)
  if (H.hurt < 0.8) { const p = host.player; for (let i = 0; i < 4; i++) { const w = H.hurt * 9 + i * 1.57; c.fillStyle = '#ffd35a'; star(c, p.x + Math.cos(w) * 26, p.y - 66 + Math.sin(w) * 9, 6 * Math.min(1, (0.8 - H.hurt) * 5)); } }
  for (const n of H.notes) if (n.t < 1.5) { c.save(); c.globalAlpha = Math.min(1, (1.5 - n.t) * 2, n.t * 8); c.fillStyle = C.ink; c.strokeStyle = '#fffbe8'; c.lineWidth = 5; c.lineJoin = 'round'; c.font = "800 34px 'Outfit', sans-serif"; const x = H.row.sits - 96 - n.t * 34 - n.i * 22, y = F - 262 - n.t * 36 - n.i * 12; c.strokeText('\u266A', x, y); c.fillText('\u266A', x, y); c.restore(); }
}
const star = (c: Ctx, x: number, y: number, r: number) => { c.beginPath(); for (let i = 0; i < 10; i++) { const w = i * 0.628 - 1.57, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(w) * q, y + Math.sin(w) * q); } c.fill(); };

/** old brown wood, round and worn, a little light on it; and when it is time to run, a warm glow: here */
function roots(c: Ctx, H: ThornbarkRoom, t: number) {
  const [x0, x1] = H.row.hedge.roots, y = H.row.hedge.floor, w = x1 - x0, it = H.it, m = H.round === 1 ? H.way : it, call = H.round < 2 && H.came < 0 && !H.fallen ? (m.mood === 'red' ? Math.min(1, m.t / 0.2) : m.mood === 'out' ? 1 : 0) : 0, gone = H.risen;
  c.save(); c.globalAlpha = 1 - gone; c.fillStyle = `rgba(255, 238, 190, ${0.5 + 0.3 * call})`; c.beginPath(); c.moveTo(x0, y - 250); c.lineTo(x0 + w * 0.7, y - 250); c.lineTo(x1, y); c.lineTo(x0, y); c.fill();
  if (call) { const g = c.createRadialGradient(x0 + w * 0.5, y - 50, 8, x0 + w * 0.5, y - 50, 150), k = call * (0.8 + 0.2 * Math.sin(t * 9)); g.addColorStop(0, `rgba(${C.warm}, ${(0.95 * k).toFixed(3)})`); g.addColorStop(0.55, `rgba(${C.warm}, ${(0.5 * k).toFixed(3)})`); g.addColorStop(1, `rgba(${C.warm}, 0)`); c.fillStyle = g; c.fillRect(x0 - 60, y - 200, 270, 200); }
  c.restore(); c.lineCap = 'round';
  for (const [a, b, h, q] of [[0, 0.95, 74, 20], [0, 0.72, 128, 17], [0, 0.45, 190, 15]] as const) for (const [col, d] of [[C.bark2, q + 5], [C.bark, q]] as const) { c.strokeStyle = col; c.lineWidth = d; c.beginPath(); c.moveTo(x0 - 10 + a, y - h); c.quadraticCurveTo(x0 + w * b, y - h * 0.9, x0 + w * b, y + 4); c.stroke(); }
  c.fillStyle = C.bark2; c.fillRect(x0, y - 2, w, 12); c.fillStyle = C.bark; c.fillRect(x0, y - 2, w, 7);
  for (let i = 0; i < 4; i++) { c.fillStyle = C.ring; oval(c, x0 + 16 + i * 26, y + 1, 8, 2); c.fill(); }
  // (old scratches in the floor: they all end before the roots)
  c.strokeStyle = 'rgba(51, 54, 61, 0.55)'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x1 + 12 + i * 5, y + 4 + i * 5); c.lineTo(x1 + 78 - i * 9, y + 4 + i * 5); c.stroke(); }
}

/** Thornbark: a great old sloth who sits, the thorns over his feet and shoulders till they let go of him */
function him(c: Ctx, H: ThornbarkRoom, red: number, host: PieceHost) {
  const y = H.row.hedge.floor, x = H.row.sits, t = host.t, b = Math.sin(t * 1.3) * 3, awake = awakeOf(H), bow = H.end >= 0 ? 10 + 14 * H.hand.shut : H.came >= 0 || H.lash.mood === 'paw' ? 10 * awake : 0, free = H.fallen, p = host.player;
  c.fillStyle = C.body; c.strokeStyle = C.ink; c.lineWidth = 5; oval(c, x + 30, y - 108 + b, 116, 122); c.fill(); c.stroke();
  c.fillStyle = C.body2; oval(c, x + 16, y - 84 + b, 62, 74); c.fill();
  c.fillStyle = C.body; for (const d of [-40, 70]) { oval(c, x + d, y - 14, 46, 20); c.fill(); c.stroke(); }
  const hx = x - 8 - bow, hy = y - 236 + b + bow;
  c.fillStyle = C.body2; oval(c, hx, hy, 74, 62); c.fill(); c.stroke(); c.fillStyle = C.face; oval(c, hx - 16, hy + 6, 50, 42); c.fill();
  c.fillStyle = C.ink; oval(c, hx - 36, hy + 14, 11, 8); c.fill();
  // (himself: a small mouth that is not sure yet, and at the end it is)
  if (awake > 0.5 && red === 0) { const s = H.end >= 0 ? 1 : 0.35; c.strokeStyle = C.ink; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - 52, hy + 29); c.quadraticCurveTo(hx - 34, hy + 29 + 14 * s, hx - 12, hy + 27); c.stroke(); }
  const blink = awake > 0.9 && t % 3.7 < 0.12 ? 0.1 : 1, happy = H.end > ROOM.end.closes, T = H.hand, look = H.looksAtThorn ? { x: T.x, y: T.y } : { x: p.x, y: p.y - 44 };
  for (const d of [-44, 2]) {
    const ex = hx + d, ey = hy - 8; c.fillStyle = C.ink; oval(c, ex, ey, 19, 13 + 3 * awake, d < -20 ? 0.4 : -0.4); c.fill();
    if (red > 0) { c.save(); c.shadowColor = C.red; c.shadowBlur = 24 * red; c.fillStyle = C.red; c.globalAlpha = red; c.beginPath(); c.arc(ex, ey, 8 + 2 * red, 0, 7); c.fill(); c.restore(); }
    else if (awake > 0.4 && !happy) {
      // (other eyes: open, white, and they look at Pokey)
      const w = Math.atan2(look.y - ey, look.x - ex); c.fillStyle = C.white; oval(c, ex, ey, 11, 11 * awake * blink); c.fill(); c.fillStyle = C.iris; oval(c, ex + Math.cos(w) * 4.5, ey + Math.sin(w) * 4.5 * blink, 6, 6 * blink); c.fill(); c.fillStyle = C.ink; oval(c, ex + Math.cos(w) * 5.5, ey + Math.sin(w) * 5.5 * blink, 3, 3 * blink); c.fill();
    } else { c.strokeStyle = '#d7d9de'; c.lineWidth = 3; c.beginPath(); if (happy) c.arc(ex, ey + 5, 9, Math.PI + 0.4, -0.4); else c.arc(ex, ey - 4, 8, 0.4, Math.PI - 0.4); c.stroke(); }
  }
  if (free < 1) { c.save(); c.globalAlpha = 1 - free; c.translate(-60 * free, 30 * free); c.strokeStyle = C.dark; c.lineWidth = 9; c.beginPath(); c.moveTo(x - 70, y - 20); c.quadraticCurveTo(x + 20, y - 200, x + 130, y - 90); c.stroke(); c.beginPath(); c.moveTo(x - 84, y - 150); c.quadraticCurveTo(x + 10, y - 60, x + 110, y - 180); c.stroke(); c.restore(); }
  if (red > 0.4 && (H.round === 0 ? H.it : H.way).mood === 'red') says(c, 'Run.', x - 30, y - 322, 30);
}
export function says(c: Ctx, line: string, x: number, y: number, size: number) { c.fillStyle = '#fffbe8'; c.font = `800 ${size}px 'Outfit', sans-serif`; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = C.ink; c.strokeText(line, x, y); c.fillText(line, x, y); c.textAlign = 'start'; }

function hedge(c: Ctx, H: ThornbarkRoom, t: number, red: number) {
  const it = H.it, R = H.row.hedge, [w, h] = R.bite, gone = H.fallen; if (gone >= 1) { straw(c, H); return; }
  const pale = Math.max(H.round === 1 ? 0.28 * H.way.done : 0, gone > 0 ? 0.95 : 0), dark = mix(C.dark, '#8d8763', pale), leaf = mix(C.leaf, '#c3bb8b', pale), leaf2 = mix('#547050', '#b3aa78', pale), sink = 1 - gone * gone;
  const sway = (y: number) => Math.sin(t * 1.7 + y * 0.03) * 1.5 + (H.shook > 0 ? Math.sin(t * 70) * 5 * H.shook * Math.max(0, 1 - Math.abs(y - H.at.y) / 110) : 0) + (red ? Math.sin(t * 46 + y) * 2.2 * red : 0);
  c.save(); if (gone) { c.translate(0, R.floor); c.scale(1, sink); c.translate(0, -R.floor); straw(c, H, gone); }
  for (let r = R.high - 1; r >= 0; r--) {
    const x0 = R.x + H.shown[r] * w, x1 = R.x + R.deep * w, y = R.floor - (r + 1) * h, s = sway(y); if (x0 >= x1) continue;
    c.fillStyle = dark; c.fillRect(x0 + s, y, x1 - x0, h + 1);
    for (let i = 0; i < R.deep * 2; i++) { const n = r * 40 + i, x = R.x + (i + 0.5) * (w / 2); if (x < x0 + 5) continue; c.fillStyle = some(n) > 0.45 ? leaf : leaf2; oval(c, x + s, y + 6 + some(n + 0.2) * (h - 12), 13, 7, some(n + 0.5) * 3); c.fill(); }
    for (let i = 0; i < 4; i++) { const n = r * 9 + i + 300, x = R.x + some(n) * (x1 - R.x); if (x < x0 + 8) continue; const yy = y + some(n + 0.4) * h, d = some(n + 0.7) * 6; c.fillStyle = C.thorn; c.beginPath(); c.moveTo(x + s, yy); c.lineTo(x + s + Math.cos(d) * 17, yy + Math.sin(d) * 17); c.lineTo(x + s + Math.cos(d + 1.3) * 7, yy + Math.sin(d + 1.3) * 7); c.fill(); }
    // (its near side: thorns where it is whole, the marks of his teeth where it is not. One corner has been nibbled before him: so one sees that it can be)
    const deep = H.round === 1 ? H.way.depth(r) : it.depth[r], taste = r === 1 && deep === 0 && H.round === 0;
    if (deep === 0) { c.fillStyle = C.thorn; for (let i = 0; i < 3; i++) { if (taste && i) continue; const yy = y + 8 + i * 14; c.beginPath(); c.moveTo(x0 + s + 2, yy - 6); c.lineTo(x0 + s - 15, yy - 2); c.lineTo(x0 + s + 2, yy + 5); c.fill(); } }
    if ((deep > 0 && x1 - x0 > 4) || taste) {
      c.fillStyle = C.wound; for (let i = 0; i < 3; i++) { if (taste && !i) continue; c.beginPath(); c.arc(x0 + s + 1, y + 8 + i * 14, 8, -Math.PI / 2, Math.PI / 2); c.fill(); }
      // (red eyes: thorns stand up out of the bitten place, and nobody bites there now)
      const up = H.round === 0 && it.barred(r) && !taste ? 21 * Math.min(1, red * 1.6) : 0; if (up > 1) { c.fillStyle = C.thorn; for (let i = 0; i < 3; i++) { const yy = y + 8 + i * 14; c.beginPath(); c.moveTo(x0 + s + 7, yy - 7); c.lineTo(x0 + s - up, yy - 2 + (i % 2) * 4); c.lineTo(x0 + s + 7, yy + 7); c.fill(); } }
    }
  }
  c.restore();
}
/** what is left of the hedge: straw on the floor */
function straw(c: Ctx, H: ThornbarkRoom, k = 1) { const R = H.row.hedge; c.save(); c.globalAlpha = k; c.strokeStyle = '#b3aa78'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = R.x - 10 + some(i + 900) * (R.deep * R.bite[0] + 20), d = (some(i + 930) - 0.5) * 1.6; c.beginPath(); c.moveTo(x, R.floor - 2); c.lineTo(x + Math.sin(d) * 20, R.floor - 3 - Math.cos(d) * 9 * some(i + 960)); c.stroke(); } c.restore(); }
/** the red of his eyes, through the hole: just what the arm will take, no more and no less; the nearer it is, the quicker it beats */
function light(c: Ctx, s: Arm, red: number, k: number) {
  const g = c.createLinearGradient(s.x1, 0, s.x0, 0); g.addColorStop(0, 'rgba(255, 74, 50, 0.85)'); g.addColorStop(1, 'rgba(255, 74, 50, 0.4)');
  c.save(); c.globalAlpha = red * (k < 1 ? 0.72 + 0.28 * Math.sin(k * k * 44) : 0.5); c.fillStyle = g; c.beginPath(); c.roundRect(s.x0, s.y0, s.x1 - s.x0 + 30, s.y1 - s.y0, 14); c.fill(); c.restore();
}
function arm(c: Ctx, H: ThornbarkRoom, a: Arm) {
  const y = (a.y0 + a.y1) / 2, h = a.y1 - a.y0, R = H.row.hedge, end = R.x + R.deep * R.bite[0], tip = a.x0 + Math.min(34, h * 0.55); if (a.x1 - a.x0 < 4) return; c.lineCap = 'round';
  for (const [col, d] of [[C.ink, h], [C.body2, h - 8]] as const) { c.strokeStyle = col; c.lineWidth = d; c.beginPath(); c.moveTo(end + 20, y - 6); c.lineTo(tip + h / 2, y); c.stroke(); }
  c.fillStyle = C.claw; c.strokeStyle = C.ink; c.lineWidth = 2.5; const n = h > 40 ? 3 : 1;
  for (let i = 0; i < n; i++) { const yy = y + (i - (n - 1) / 2) * h * 0.3; c.beginPath(); c.moveTo(tip + 8, yy - h * 0.13); c.quadraticCurveTo(a.x0 + 4, yy - h * 0.1, a.x0, yy + h * 0.12); c.quadraticCurveTo(tip - 4, yy + h * 0.08, tip + 8, yy + h * 0.12); c.fill(); c.stroke(); }
  // (it is the thorns that throw it: they are wound round it)
  c.strokeStyle = C.dark; c.lineWidth = 6; for (let x = tip + 30; x < end; x += 34) { c.beginPath(); c.moveTo(x, y - h / 2); c.lineTo(x + 16, y + h / 2); c.stroke(); }
}

// ROUND THREE
/** a thick thorn from here to there, with its spikes */
function vine(c: Ctx, pts: ReadonlyArray<readonly [number, number]>, w: number, col: string = C.dark) {
  c.lineCap = 'round'; c.lineJoin = 'round'; for (const [q, d] of [[C.rim, w + 6], [col, w]] as const) { c.strokeStyle = q; c.lineWidth = d; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
  c.fillStyle = C.thorn; for (let i = 1; i < pts.length; i += 2) { const [x, y] = pts[i], [u, v] = pts[i - 1], a = Math.atan2(y - v, x - u), s = i % 4 === 1 ? 1 : -1, nx = -Math.sin(a) * s, ny = Math.cos(a) * s; c.beginPath(); c.moveTo(x + nx * w * 0.4 - Math.cos(a) * 6, y + ny * w * 0.4 - Math.sin(a) * 6); c.lineTo(x + nx * (w * 0.5 + 15), y + ny * (w * 0.5 + 15)); c.lineTo(x + nx * w * 0.4 + Math.cos(a) * 6, y + ny * w * 0.4 + Math.sin(a) * 6); c.fill(); }
}
/** the thorns that stand over the old roots now */
function thicket(c: Ctx, H: ThornbarkRoom, t: number) {
  if (H.risen <= 0) return; const [x0] = H.row.hedge.roots, y = H.row.hedge.floor, end = H.end >= 0 ? Math.min(1, H.end / 1.4) : 0, k = H.risen * (1 - 0.8 * end), L = H.lash, angry = L.mood === 'red' ? 1 : 0, col = mix(C.dark, '#a59d74', Math.min(1, end + L.n * 0.14)); if (k <= 0.02) return;
  for (let i = 0; i < 6; i++) { const h = (90 + 150 * some(i + 50)) * k * (1 - 0.08 * Math.min(6, L.n)) * (L.mood === 'last' ? 0.62 - 0.14 * L.bites : L.mood === 'paw' || L.mood === 'done' ? 0.25 : 1), b = x0 - 20 + i * 22, pts: Array<[number, number]> = []; for (let j = 0; j <= 9; j++) { const u = j / 9; pts.push([b + Math.sin(u * 3 + i) * 16 + Math.sin(t * (angry ? 9 : 1.6) + i + u * 3) * (angry ? 7 : 4) * u + u * u * (L.mood === 'last' ? -30 - 18 * L.bites : 26), y - h * Math.sin(u * 2.2)]); } vine(c, pts, 15, col); }
}
function lashLight(c: Ctx, H: ThornbarkRoom) {
  const L = H.lash, second = L.two === 'light'; if (L.mood !== 'red' && L.mood !== 'out' && !second) return; const y = L.row.floor - LASH.high - (second ? 16 : 0), h = LASH.thick + (second ? 24 : 0), k = second ? L.t2 / L.secondFor : L.t / L.redFor;
  c.save(); c.globalAlpha = L.mood === 'red' || second ? Math.min(1, (second ? L.t2 : L.t) / 0.2) * (0.72 + 0.28 * Math.sin(k * k * 44)) : 0.5; const g = c.createLinearGradient(L.row.from, 0, L.row.to, 0); g.addColorStop(0, 'rgba(255, 74, 50, 0.85)'); g.addColorStop(1, 'rgba(255, 74, 50, 0.45)'); c.fillStyle = g; c.beginPath(); c.roundRect(L.row.from - 20, y - h / 2, (L.mood === 'red' ? L.tip : L.at) - L.row.from + 20, h, 12); c.fill(); c.restore();
  // (behind his arm it is warm: here)
  if (L.arm > 0.9) { const x = L.at + 62, g2 = c.createRadialGradient(x, y - 14, 6, x, y - 14, 96); g2.addColorStop(0, `rgba(${C.warm}, 0.9)`); g2.addColorStop(1, `rgba(${C.warm}, 0)`); c.fillStyle = g2; c.fillRect(L.at + 6, y - 110, 160, 110 + LASH.high); }
}
function lash(c: Ctx, H: ThornbarkRoom, t: number) {
  const L = H.lash, from = L.row.from - 24, y = L.row.floor - LASH.high, tip = L.tip; if (L.mood === 'calm' || L.mood === 'red' || L.mood === 'done' || tip < from + 12) return;
  const pull = L.mood === 'stuck', n = Math.max(3, Math.round((tip - from) / 16)), pts: Array<[number, number]> = [], bitten = L.mood === 'stuck' ? Math.min(2, L.bites) : 0, k2 = L.two === 'there' ? 1 : L.two === 'light' ? Math.max(0, Math.min(1, (L.t2 - L.secondFor) / LASH.out)) : 0;
  // (the second of a pair, over the first)
  if (k2 > 0) { const q: Array<[number, number]> = [], m = Math.max(2, Math.round(((tip - from) * k2) / 16)), b = Math.max(0, L.bites - 2); for (let i = 0; i <= m; i++) { const u = i / m; q.push([from + (tip - from) * k2 * u, y - 30 + Math.sin(u * 6 + 2 + t * 24) * 6 * Math.sin(u * Math.PI)]); } vine(c, q, 28 * (1 - 0.22 * b), '#4f6d49'); }
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([from + (tip - from) * u, y + Math.sin(u * 7 + t * (pull ? 26 : 8)) * (pull ? 7 : 4) * Math.sin(u * Math.PI)]); } vine(c, pts, LASH.thick * (1 - 0.22 * bitten), pull ? '#5b7a52' : C.dark);
  if (pull) { c.fillStyle = C.wound; for (let i = 0; i < bitten; i++) { oval(c, H.at.x + i * 18, y - 10, 11, 9); c.fill(); } }
}
/** his arm comes down between them: from his shoulder to his hand on the floor. No thorns on it now */
function shield(c: Ctx, H: ThornbarkRoom, k: number, at: number) {
  const F = H.row.hedge.floor, sx = H.row.sits - 56, sy = F - 150, hx = sx + (at + 8 - sx) * k, hy = sy - 90 * Math.sin(Math.PI * k) * (1 - k) + (F - 16 - sy) * k, mx = (sx + hx) / 2, my = Math.min(sy, hy) - 62 * k; c.lineCap = 'round';
  for (const [col, d] of [[C.ink, 50], [C.body2, 42]] as const) { c.strokeStyle = col; c.lineWidth = d; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, hx, hy - 24); c.stroke(); }
  c.fillStyle = C.body2; c.strokeStyle = C.ink; c.lineWidth = 4; oval(c, hx, hy - 24, 25, 42); c.fill(); c.stroke();
  c.fillStyle = C.claw; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(hx - 18 + i * 14, hy); c.quadraticCurveTo(hx - 20 + i * 14, hy + 15, hx - 14 + i * 14, hy + 16); c.quadraticCurveTo(hx - 6 + i * 14, hy + 13, hx - 6 + i * 14, hy); c.fill(); c.stroke(); }
}
/** ROUND TWO: the root at the end of the way: thick, old, pale where he has bitten it, and it glows while the way is open */
function root(c: Ctx, H: ThornbarkRoom, t: number) {
  const w = H.way, F = H.row.hedge.floor, x = w.rootX; if (!w.way && w.mood !== 'out') return; const k = w.way ? 0.75 + 0.25 * Math.sin(t * 8) : 0.4;
  c.save(); const g = c.createRadialGradient(x, F - 44, 6, x, F - 44, 74); g.addColorStop(0, `rgba(${C.warm}, ${(0.95 * k).toFixed(3)})`); g.addColorStop(1, `rgba(${C.warm}, 0)`); c.fillStyle = g; c.fillRect(x - 80, F - 88, 110, 88);
  c.lineCap = 'round'; for (let i = 0; i < 3 - w.done; i++) { const u = x + 6 + i * 9; for (const [col, d] of [[C.bark2, 15], [C.bark, 10]] as const) { c.strokeStyle = col; c.lineWidth = d; c.beginPath(); c.moveTo(u - 5, F + 2); c.quadraticCurveTo(u + 9 * (i % 2 ? 1 : -1), F - 44, u, F - 90); c.stroke(); } }
  if (w.bitten) { c.fillStyle = C.wound; for (let i = 0; i < w.bitten; i++) { oval(c, x - 2, F - 38 - i * 14, 9, 8); c.fill(); } }
  c.restore();
}
/** the end: his paw, open, and the last thorn in it; and then Pokey */
function paw(c: Ctx, H: ThornbarkRoom, t: number) {
  const F = H.row.hedge.floor, h = H.hand, k = h.down, sx = H.row.sits - 56, sy = F - 130, hx = sx + (h.x - sx) * k, hy = sy + (h.y - sy) * k, pulls = H.pull >= 0 && H.end < 0, shake = pulls ? Math.sin(t * 40) * 2 : 0; c.lineCap = 'round';
  for (const [col, d] of [[C.ink, 50], [C.body2, 42]] as const) { c.strokeStyle = col; c.lineWidth = d; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo((sx + hx) / 2 + 20, Math.min(sy, hy) - 26 + 60 * (F - 26 - h.y) / 74, hx + 26, hy); c.stroke(); }
  c.fillStyle = C.body2; c.strokeStyle = C.ink; c.lineWidth = 4; oval(c, hx, hy, 42, 20); c.fill(); c.stroke(); c.fillStyle = C.face; oval(c, hx - 4, hy - 6, 28, 9); c.fill();
  if (k < 1) return; const out = H.end; if (out < 0 && H.lash.mood === 'paw' && !pulls) { const g = c.createRadialGradient(hx - 6, hy - 26, 4, hx - 6, hy - 26, 60), q = 0.6 + 0.3 * Math.sin(t * 4); g.addColorStop(0, `rgba(${C.warm}, ${q.toFixed(3)})`); g.addColorStop(1, `rgba(${C.warm}, 0)`); c.fillStyle = g; c.fillRect(hx - 70, hy - 90, 130, 90); }
  const x0 = H.paw + 28, y0 = F - 36, tx = out < 0 ? x0 + shake - (pulls ? 5 : 0) : x0 - 120 * out, ty = out < 0 ? y0 : y0 - 330 * out + 520 * out * out; if (out > 1.2 && ty > F) return;
  c.save(); c.translate(tx, Math.min(ty, F - 4)); c.rotate(-0.55 - (pulls ? 0.12 : 0) - Math.max(0, out) * 9); c.fillStyle = C.thorn; c.strokeStyle = C.rim; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, 6); c.lineTo(0, -46); c.lineTo(9, 6); c.closePath(); c.fill(); c.stroke(); c.restore();
}
/** his fingers, before Pokey: open, and then they close round him, carefully */
function fingers(c: Ctx, H: ThornbarkRoom, t: number) {
  const h = H.hand; if (h.down < 1) return; const q = h.shut * h.shut * (3 - 2 * h.shut), breath = q * Math.sin(t * 1.6) * 1.2; c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const x = h.x - 32 + i * 17, y = h.y + 6 - i * 1.5, tipX = x - 22 + q * (30 + i * 3), tipY = y - 4 + i * 6 * (1 - q) - q * (30 - i * 2) + breath, midX = x - 14 - q * 6, midY = y - q * 20;
    if (q > 0.02) for (const [col, d] of [[C.ink, 17], [C.body2, 12]] as const) { c.strokeStyle = col; c.lineWidth = d * Math.min(1, 0.5 + q); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(midX, midY, tipX - 8 * q, tipY + 4 * q); c.stroke(); }
    c.fillStyle = C.claw; c.strokeStyle = C.ink; c.lineWidth = 2.5; const a = Math.atan2(tipY - midY, tipX - midX), l = 15; c.beginPath(); c.moveTo(tipX - 8 * q - Math.sin(a) * 4, tipY + 4 * q + Math.cos(a) * 4); c.quadraticCurveTo(tipX + Math.cos(a) * l * 0.7, tipY + Math.sin(a) * l * 0.7 + 4, tipX + Math.cos(a) * l, tipY + Math.sin(a) * l + 3); c.quadraticCurveTo(tipX + Math.cos(a) * l * 0.5, tipY + Math.sin(a) * l * 0.5 - 4, tipX - 8 * q + Math.sin(a) * 4, tipY + 4 * q - Math.cos(a) * 4); c.closePath(); c.fill(); c.stroke();
  }
}

/** Pokey, where he is not as ever: carried off, at a bite, thorns in his nose, at the last thorn. False: as ever */
export function drawPokey(c: Ctx, H: ThornbarkRoom, host: PieceHost): boolean {
  const p = host.player, f = p.facing, still = { ...p, vx: 0, vy: 0, grounded: H.pull >= 0 && H.end < 0 }, turned = (a: number, dx = 0, dy = 0, q: typeof p = still as typeof p) => { c.save(); c.translate(p.x + dx, p.y - 34 + dy); c.rotate(a); c.translate(-p.x, -p.y + 34); const did = drawHeroSprite(c, q, host.t); c.restore(); return did; };
  if (H.carry) return turned((H.carry.to < H.carry.x ? -1 : 1) * Math.min(1, H.carry.t / ROOM.carries) * Math.PI * 2);
  if (H.pull >= 0 && H.end < 0) return turned(-0.34 + Math.sin(host.t * 40) * 0.03, -6, 2);
  if (H.end >= 0) { const k = H.end / ROOM.end.tumbles; return k < 1 ? turned(-Math.PI * 2 * k) : false; }
  if (H.no < 0.22 && p.grounded) { const k = Math.sin((H.no / 0.22) * Math.PI); c.save(); c.translate(p.x - f * 8 * k, p.y); c.rotate(-f * 0.16 * k); c.translate(-p.x, -p.y); const did = drawHeroSprite(c, p, host.t); c.restore(); return did; }
  if (H.bit > 0.62 || !p.grounded) return false;
  const k = H.bit < 0.05 ? H.bit / 0.05 : Math.max(0, 1 - (H.bit - 0.05) / 0.16);
  c.save(); c.translate(p.x + f * H.lunge * k, p.y); c.rotate(f * 0.2 * k); c.scale(1 + 0.05 * k, 1 - 0.05 * k); c.translate(-p.x, -p.y); const drew = drawHeroSprite(c, p, host.t);
  if (drew) {
    // (a leaf still sticks out of his mouth, and his cheek works)
    const q = Math.sin(H.bit * 34), x = p.x + f * 17, y = p.y - 62, l = 15 * (1 - H.bit / 0.62);
    c.fillStyle = '#b98050'; oval(c, x - f * 7, y + 2, 7 + 1.6 * q, 6 - 1.2 * q); c.fill(); c.fillStyle = C.leaf; c.strokeStyle = C.rim; c.lineWidth = 1.5; oval(c, x + f * (3 + l / 2), y + 3 + q, l / 2 + 1, 4, f * 0.35); c.fill(); c.stroke();
  }
  c.restore(); return drew;
}
