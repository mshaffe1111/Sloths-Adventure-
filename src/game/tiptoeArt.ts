/** tiptoeArt — the look of grandmother's footsteps (tiptoe.ts, ENG-W6LIGHTS): NAMED STAND-INS, in gray, in the night tree's own colours */
import { NEST } from './cradle.ts';
import { TIP, type Tiptoe } from './tiptoe.ts';
import { G, eyes, FUR, line, oval, zed, type C } from './nightTreeArt.ts';

/** a little one's head, looking so (-1 to 1); cheeks puffed 0 to 1 */
function babe(c: C, x: number, y: number, r: number, open: boolean, puff: number, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  for (const s of [-1, 1]) oval(c, s * r * 0.92, -r * 0.35, r * 0.34, r * 0.4, '#6d5a49');
  oval(c, 0, 0, r, r * 0.92, '#b39c82'); oval(c, 0, r * 0.16, r * (0.72 + 0.2 * puff), r * 0.62, '#efe2cb');
  for (const s of [-1, 1]) { const X = s * r * 0.34; if (open) { oval(c, X, 0, r * 0.27, r * 0.3, G.edge); oval(c, X + 0.8, -1, r * 0.1, r * 0.1, G.cream); } else line(c, [[X - r * 0.2, 0], [X, r * 0.15], [X + r * 0.2, 0]], 2, G.edge); }
  if (puff > 0.1) for (const s of [-1, 1]) { oval(c, s * r * 0.72, r * 0.36, r * 0.46 * puff, r * 0.42 * puff, '#efe2cb'); oval(c, s * r * 0.76, r * 0.38, r * 0.27 * puff, r * 0.24 * puff, '#e8ab93'); };
  oval(c, 0, r * 0.46, r * 0.12, r * (puff ? 0.08 : 0.1), G.edge);
  c.restore();
}
export function drawTiptoe(c: C, t: Tiptoe, v: { x: number; y: number; w: number; h: number; zoom: number }, time: number, him: { x: number; y: number }) {
  const r = t.row, vw = v.w, vh = v.h, F = r.y, a = r.x0, b = r.x1;
  c.fillStyle = G.night; c.fillRect(v.x - 40, v.y - 40, vw + 80, vh + 80);
  c.fillStyle = G.star; c.beginPath(); for (let i = 0; i < 40; i++) { const x = a - 300 + ((i * 397) % (b - a + 600)), y = F - 640 + ((i * 263) % 620), q = 1.6 + (i % 3); c.rect(x, y, q, q); } c.fill();
  oval(c, b - 40, F - 330, 40, 40, G.moon); oval(c, b - 24, F - 338, 35, 35, G.night);
  // the trunk behind each door, the bough, what hangs under it
  for (const d of r.doors) { c.fillStyle = G.bark; c.beginPath(); c.moveTo(d.x - 92, F + 40); c.quadraticCurveTo(d.x - 78, F - 200, d.x - 96, v.y - 40); c.lineTo(d.x + 96, v.y - 40); c.quadraticCurveTo(d.x + 78, F - 200, d.x + 92, F + 40); c.fill(); for (const k of [-60, -38, 44, 66]) line(c, [[d.x + k, F - 190], [d.x + k * 0.92, F - 60]], 4, G.barkDark); }
  c.fillStyle = G.ground; c.fillRect(v.x - 40, F + 22, vw + 80, vh); c.fillStyle = G.boughUnder; c.fillRect(v.x - 40, F + 10, vw + 80, 14); c.fillStyle = G.bough; c.fillRect(v.x - 40, F, vw + 80, 13); c.fillStyle = G.boughTop; c.fillRect(v.x - 40, F, vw + 80, 4);
  // who sleeps in them
  r.doors.forEach((d, i) => {
    const s = t.sleepers[i], f = FUR[d.kind], up = s.up >= 0 ? Math.min(1, s.up / 0.16, Math.max(0, (TIP.sits - s.up) / 0.3)) : 0, br = Math.sin(time * 1.9) * (s.ear > 0.5 || up ? 0.2 : 1), look = Math.max(-1, Math.min(1, (him.x - d.x) / 70)), joke = s.up >= 0 ? Math.min(2, s.times - 1) : -1;
    c.fillStyle = G.bark2; c.beginPath(); c.roundRect(d.x - 47, F - 122, 94, 122, [47, 47, 0, 0]); c.fill(); c.fillStyle = G.hole; c.beginPath(); c.roundRect(d.x - 39, F - 114, 78, 114, [39, 39, 0, 0]); c.fill();
    c.save(); c.beginPath(); c.roundRect(d.x - 39, F - 150, 78, 150, [39, 39, 0, 0]); c.clip(); c.translate(d.x, F);
    const H = -38 - br - up * 38; oval(c, 0, -20 - up * 20, 32, 24 + up * 18, f.body);
    // (the ear says how much it has heard: flat, up, and turned to him)
    for (const q of [-1, 1]) { const e = q === (look < 0 ? -1 : 1) ? s.ear : s.ear * 0.35, k = Math.max(e, up); oval(c, q * (16 + k * 2) + look * 3 * k, H - 11 - 15 * k, 6 + k, 5 + 13 * k, f.dark, q * (0.9 - 0.75 * k)); oval(c, q * (16 + k * 2) + look * 3 * k, H - 11 - 15 * k, 2.6, 2 + 9 * k, f.pale, q * (0.9 - 0.75 * k)); }
    oval(c, 0, H, 23, 18, f.pale);
    if (up > 0.5) { const drop = joke === 1 ? Math.max(0.05, 1 - Math.max(0, s.up - 0.5) / 1.2) : 1; const yawn = joke === 1 ? 0 : Math.max(0, Math.sin(Math.min(1, Math.max(0, (s.up - TIP.held) / 0.5)) * Math.PI)); eyes(c, look * 4, H - 2, 18, 7, yawn > 0.1 || s.up > TIP.held + 0.45 ? 0.05 : drop, look); oval(c, look * 5, H + 9 + yawn, 3 + yawn * 5, 2.2 + yawn * 6, G.edge);
      if (joke === 2 && s.up > 0.4) { line(c, [[20, -14], [16 + look * 3, H + 20], [look * 5 + 2, H + 7]], 8, f.dark); } }
    else { const one = s.eye >= 0; for (const q of [-1, 1]) if (one && q === (look < 0 ? -1 : 1)) { oval(c, q * 9, H - 1, 7.4, 6.6, G.edge); oval(c, q * 9, H - 1, 6, 5.2, G.eye); oval(c, q * 9 + look * 2, H, 2.4, 3, G.edge); } else line(c, [[q * 9 - 5, H - 1], [q * 9, H + 2], [q * 9 + 5, H - 1]], 2.6, G.edge); oval(c, 0, H + 7, 2.8, 2, G.edge); }
    c.fillStyle = G.blanket; c.beginPath(); c.moveTo(-40, 2); c.quadraticCurveTo(-36, -26 - br, 0, -26 - br); c.quadraticCurveTo(36, -26 - br, 40, 2); c.fill(); line(c, [[0, -25 - br], [0, 0]], 2.4, G.blanket2); line(c, [[-34, -4], [0, -22 - br], [34, -4]], 2, G.blanket2);
    c.restore();
    // (asleep: z's, fewer the more it hears; the ground between its ears and his feet goes quiet)
    if (s.up < 0 && s.eye < 0) for (const k of [0, 0.5]) { c.save(); c.globalAlpha = 1 - s.ear; if (s.ear < 0.6) zed(c, d.x + 30, F - 92, 8, (time * 0.45 + k) % 1); c.restore(); }
    if (joke === 2 && s.up > 0.45 && s.up < 1.9) bubble(c, d.x + (look < 0 ? 78 : -78), F - 150, 'Shh!', look < 0 ? -1 : 1);
  });
  // her nest, low on its liana, six in it, a place free; and in it, seven
  const nx = r.nest, ny = F - 34, sway = t.babe === 'nest' ? Math.sin(t.since * 3.3) * 0.16 * Math.exp(-t.since / 2.2) : 0; line(c, [[nx, Math.min(v.y - 40, F - 420)], [nx + Math.sin(sway) * 40, ny - 34]], 6, '#7f8a86'); c.save(); c.translate(nx, ny); c.rotate(-sway); for (const s of [-1, 1]) line(c, [[0, -40], [s * NEST.wide * 0.94, -2]], 4, '#7f8a86');
  [-27, -9, 9, 27].forEach((x, k) => babe(c, x, -13 + Math.sin(time * 1.7 + k) * 0.8, 11.5, false, 0)); [-19, 19].forEach((x, k) => babe(c, x, -3 + Math.sin(time * 1.7 + k + 4) * 0.8, 12, false, 0)); if (t.babe === 'nest') babe(c, 0, -3 - 20 * Math.max(0, 1 - t.since * 3), 12, false, 0);
  c.fillStyle = '#8d7a5f'; c.beginPath(); c.moveTo(-44, 2); c.quadraticCurveTo(-36, 31, 0, 32); c.quadraticCurveTo(36, 31, 44, 2); c.quadraticCurveTo(0, 13, -44, 2); c.fill(); line(c, [[-44, 2], [0, 10], [44, 2]], 5, '#a8926f'); c.restore();
  // the little one, where she lies: on a leaf, a z of her own
  if (t.babe === 'lies') { oval(c, r.babe, F - 4, 34, 7, G.blanket); oval(c, r.babe + 9, F - 13, 15, 10, '#a08a72'); babe(c, r.babe - 7, F - 18 + Math.sin(time * 1.7) * 0.8, 13, false, 0, -0.25); zed(c, r.babe + 4, F - 40, 6, (time * 0.4) % 1); }
}
function bubble(c: C, x: number, y: number, say: string, to: -1 | 1) { c.fillStyle = '#fffbe8'; c.beginPath(); c.roundRect(x - 34, y - 18, 68, 36, 12); c.fill(); c.beginPath(); c.moveTo(x + to * 14, y + 14); c.lineTo(x + to * 34, y + 30); c.lineTo(x + to * 28, y + 6); c.fill(); c.fillStyle = G.edge; c.font = "700 21px 'Outfit', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(say, x, y + 1); }
/** the little one on his back; `puff` of her breath held */
function onBack(c: C, t: Tiptoe, time: number, him: { x: number; y: number; facing: number }, bob: number, puff: number) {
  const f = him.facing < 0 ? -1 : 1, x = him.x - f * 17, y = him.y - 58 - bob;
  oval(c, x - f * 4, y + 13, 11, 13, '#a08a72', f * 0.3); line(c, [[x, y + 9], [x + f * 13, y + 6]], 6, '#a08a72'); babe(c, x, y - 4, 12.5, t.held > 0, puff, f * 0.22 * (1 - puff));
}
/** caught: he sways on the one leg he stands on */
export const tipSway = (time: number) => Math.sin(time * 5.2) * 0.045 + Math.sin(time * 47) * 0.006;
/** seen: both with their cheeks full, drawn in his sway */
export function drawTipHeld(c: C, t: Tiptoe, time: number, him: { x: number; y: number; facing: number }) {
  const f = him.facing < 0 ? -1 : 1, q = Math.min(1, (TIP.held - t.held) / 0.14, t.held / 0.1), puff = q * (1 + 0.06 * Math.sin(time * 9));
  onBack(c, t, time, him, 0, q);
  // (his cheeks: two balls low on his face, and his mouth pressed shut between them)
  const X = him.x + f * 9, Y = him.y - 57; oval(c, X + f * 13.5, Y + 2.5, 5.6 * puff, 5.4 * puff, '#c98f52'); oval(c, X + f * 13.5, Y + 2.5, 4.6 * puff, 4.4 * puff, '#f3d9a8'); oval(c, X, Y, 10 * puff, 9 * puff, '#c98f52'); oval(c, X, Y, 9 * puff, 8 * puff, '#f7e0b4'); oval(c, X - f * 1, Y + 1, 5 * puff, 4 * puff, '#eeb394');
  line(c, [[X + f * 9.4, Y + 2], [X + f * 11, Y + 3.4], [X + f * 9.6, Y + 5]], 1.8, G.edge);
}
/** over him: the little one on his back; and when nobody looks any more, they let it go */
export function drawTipFront(c: C, t: Tiptoe, time: number, him: { x: number; y: number; facing: number; vx: number }) {
  if (t.babe !== 'back' || t.held > 0) return;
  onBack(c, t, time, him, Math.abs(him.vx) > TIP.moves ? Math.abs(Math.sin(time * 13)) * 3 : Math.sin(time * 1.7) * 0.6, 0);
  const s = t.sleepers.find((q) => q.up >= TIP.held && q.up < TIP.held + 0.5), f = him.facing < 0 ? -1 : 1; if (s) { const k = (s.up - TIP.held) / 0.5; c.save(); c.globalAlpha = 0.8 * (1 - k); for (const j of [0, 1, 2]) { oval(c, him.x + f * (30 + j * 9 + k * 16), him.y - 58 - j * 3, 5 - j, 4 - j * 0.7, '#eceef4'); oval(c, him.x - f * 34 - f * (j * 7 + k * 12), him.y - 62 - j * 3, 3.6 - j * 0.8, 3 - j * 0.6, '#eceef4'); } c.restore(); }
}
