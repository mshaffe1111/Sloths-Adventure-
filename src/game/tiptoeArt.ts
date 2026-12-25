/** tiptoeArt — the look of grandmother's footsteps (tiptoe.ts, ENG-W6LIGHTS): NAMED STAND-INS, in gray, in the night tree's own colours */
import { NEST } from './cradle.ts';
import { TIP, tipDir, tipX, tipY, type Sleeper, type Tiptoe } from './tiptoe.ts';
import { bareHole, cap, eyes, FUR, G, line, oval, zed, type C } from './nightTreeArt.ts';

const CAP = ['#58b39b', '#ffe9c9'] as const, WARM = '#e8ab93', clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** a little one's head; cheeks puffed 0 and up */
function babe(c: C, x: number, y: number, r: number, open: boolean, puff: number, tilt = 0) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  for (const s of [-1, 1]) oval(c, s * r * 0.92, -r * 0.35, r * 0.34, r * 0.4, '#6d5a49');
  oval(c, 0, 0, r, r * 0.92, '#b39c82'); oval(c, 0, r * 0.16, r * (0.72 + 0.2 * Math.min(1, puff)), r * 0.62, '#efe2cb');
  for (const s of [-1, 1]) { const X = s * r * 0.34; if (open) { oval(c, X, 0, r * 0.27, r * 0.3, G.edge); oval(c, X + 0.8, -1, r * 0.1, r * 0.1, G.cream); } else line(c, [[X - r * 0.2, 0], [X, r * 0.15], [X + r * 0.2, 0]], 2, G.edge); }
  if (puff > 0.1) for (const s of [-1, 1]) { oval(c, s * r * 0.72, r * 0.36, r * 0.46 * puff, r * 0.42 * puff, '#efe2cb'); oval(c, s * r * 0.76, r * 0.38, r * 0.27 * puff, r * 0.24 * puff, WARM); }
  oval(c, 0, r * 0.46, r * 0.12, r * 0.09, G.edge); c.restore();
}
function bubble(c: C, x: number, y: number, say: string, to: -1 | 1) { c.fillStyle = '#fffbe8'; c.beginPath(); c.roundRect(x - 34, y - 18, 68, 36, 12); c.fill(); c.beginPath(); c.moveTo(x + to * 14, y + 14); c.lineTo(x + to * 34, y + 30); c.lineTo(x + to * 28, y + 6); c.fill(); c.fillStyle = G.edge; c.font = "700 21px 'Outfit', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(say, x, y + 1); }
/** how far it sits up; how wide it yawns as it lies down */
const upOf = (s: Sleeper, wait = 0) => (s.up >= 0 ? clamp((s.up - wait) / 0.16) : s.lies >= 0 ? 1 - clamp((s.lies - 0.35) / 0.3) : 0), yawnOf = (s: Sleeper) => (s.lies >= 0 ? Math.sin(Math.PI * clamp(s.lies / 0.55)) : 0);
/** shut, or the one eye open, on the side he is on */
function lids(c: C, x: number, y: number, look: number, one: boolean) { for (const q of [-1, 1]) if (one && q === (look < 0 ? -1 : 1)) { oval(c, x + q * 9, y, 7.4, 6.6, G.edge); oval(c, x + q * 9, y, 6, 5.2, G.eye); oval(c, x + q * 9 + look * 2, y + 1, 2.4, 3, G.edge); } else line(c, [[x + q * 9 - 5, y], [x + q * 9, y + 3], [x + q * 9 + 5, y]], 2.6, G.edge); }

/** one who sleeps on the floor of its door, `x` from the door's middle */
function sleeper(c: C, s: Sleeper, x: number, time: number, look: number, wait: number, hat: boolean, back: number) {
  const f = FUR[s.kind], up = upOf(s, wait), yawn = yawnOf(s), br = Math.sin(time * 1.9 + x) * (s.ear > 0.5 || up ? 0.2 : 1), joke = s.up >= 0 && !hat ? Math.min(2, s.times - 1) : -1, H = -38 - back - br - up * 38, cat = s.kind === 'ocelot';
  oval(c, x, -20 - back - up * 20, hat ? 25 : 32, 24 + up * 18, f.body);
  for (const q of [-1, 1]) { const e = q === (look < 0 ? -1 : 1) ? s.ear : s.ear * 0.35, k = Math.max(e, up), X = x + q * (16 + k * 2) + look * 3 * k; if (cat) { c.fillStyle = G.edge; c.beginPath(); c.moveTo(X - 9, H - 7); c.lineTo(X + q * (10 - 8 * k), H - 13 - 26 * k); c.lineTo(X + 9, H - 5); c.fill(); c.fillStyle = f.body; c.beginPath(); c.moveTo(X - 6.5, H - 8); c.lineTo(X + q * (9 - 8 * k), H - 11 - 22 * k); c.lineTo(X + 6.5, H - 7); c.fill(); } else { oval(c, X, H - 11 - 15 * k, 6 + k, 5 + 13 * k, f.dark, q * (0.9 - 0.75 * k)); oval(c, X, H - 11 - 15 * k, 2.6, 2 + 9 * k, f.pale, q * (0.9 - 0.75 * k)); } }
  oval(c, x, H, hat ? 20 : 23, hat ? 16 : 18, f.pale); if (cat) for (const q of [-4, 0, 4]) line(c, [[x + q, H - 14], [x + q * 1.2, H - 9]], 2, f.dark);
  if (up > 0.5 && s.up >= 0) { eyes(c, x + look * 4, H - 2, hat ? 16 : 18, hat ? 6.2 : 7, joke === 1 ? Math.max(0.05, 1 - Math.max(0, s.up - 0.5) / 1.2) : 1, look); oval(c, x + look * 5, H + 9, 3, 2.2, G.edge); if (joke === 2 && s.up > 0.4) line(c, [[x + 20, -14], [x + 16 + look * 3, H + 20], [x + look * 5 + 2, H + 7]], 8, f.dark); }
  else { lids(c, x, H - 1, look, s.eye >= 0); oval(c, x, H + 7 + yawn * 2, 2.8 + yawn * 5, 2 + yawn * 6, G.edge); }
  if (hat) cap(c, x, H - 12 - 6 * up, 13, CAP, time * (s.ear > 0.5 ? 2 : 0.3), 0.12 * up * (x < 0 ? -1 : 1));
}
/** she sleeps half out of her door, over the rim, her wings hanging down over the way; caught, her head swings down and looks at him the wrong way up */
function bird(c: C, s: Sleeper, time: number, look: number) {
  const f = FUR.harpy, up = upOf(s), yawn = yawnOf(s), br = Math.sin(time * 1.9) * (s.ear > 0.5 || up ? 0.2 : 1.4), wing = Math.sin(time * 1.3) * 0.08 + (s.ear > 0.3 ? Math.sin(time * 30) * 0.03 * s.ear : 0);
  oval(c, 0, -122 - br, 29, 19, f.body); for (const q of [-1, 1]) { c.save(); c.translate(q * 27, -112); c.rotate(q * (0.1 - 0.5 * up) + wing); oval(c, 0, 13, 9.5, 24, G.edge); oval(c, 0, 13, 7.5, 22, f.dark); for (const k of [-3, 1, 5]) line(c, [[k - 1, 12], [k - 1, 28]], 1.6, f.body); c.restore(); }
  const hx = look * 7 * up, hy = -103 - br * 0.6 + up * 35 + (up > 0.9 && s.up >= 0 ? Math.sin(s.up * 9) * 5 * Math.exp(-s.up * 2.2) : 0);
  if (up > 0.05) { line(c, [[0, -112], [hx * 0.6, hy - 14], [hx, hy - 4]], 17, G.edge); line(c, [[0, -112], [hx * 0.6, hy - 14], [hx, hy - 4]], 13, f.body); }
  // (her crest is her ears: it goes up)
  c.save(); c.translate(hx, hy); c.rotate(up * Math.PI);
  for (const a of [-1, 0, 1]) { const k = Math.max(s.ear, up), A = a * (0.5 + 0.1 * k) + (1 - k) * (a < 0 ? -0.9 : 0.9), L = 13 + 13 * k; line(c, [[a * 5, -9], [a * 5 + Math.sin(A) * L, -9 - Math.cos(A) * L]], 7, G.edge); line(c, [[a * 5, -9], [a * 5 + Math.sin(A) * L, -9 - Math.cos(A) * L]], 4.6, f.dark); }
  oval(c, 0, 0, 20, 16.5, G.edge); oval(c, 0, 0, 18.5, 15, f.pale);
  if (up > 0.5 && s.up >= 0) eyes(c, -look * 3, -2, 17, 7.4, 1, -look); else lids(c, 0, -2, look, s.eye >= 0);
  c.fillStyle = f.dark; c.beginPath(); c.moveTo(-6, 5); c.lineTo(6, 5); c.lineTo(0, 15 + yawn * 5); c.fill(); if (yawn > 0.1) oval(c, 0, 9, 4.5 * yawn, 5 * yawn, G.edge); c.restore();
}

export function drawTiptoe(c: C, t: Tiptoe, v: { x: number; y: number; w: number; h: number }, time: number, him: { x: number; y: number }) {
  const r = t.row, vw = v.w, vh = v.h, F = r.y, a = r.x0, b = r.x1, top = tipY(r, r.doors.length), n = r.doors.length;
  c.fillStyle = G.night; c.fillRect(v.x - 40, v.y - 40, vw + 80, vh + 80);
  c.fillStyle = G.star; c.beginPath(); for (let i = 0; i < 40; i++) { const x = a - 700 + ((i * 397) % (b - a + 1400)), y = F - 900 + ((i * 263) % 880), q = 1.6 + (i % 3); c.rect(x, y, q, q); } c.fill();
  oval(c, b + 210, top + 90, 46, 46, G.moon); oval(c, b + 228, top + 80, 40, 40, G.night);
  // the tree cut open, its two sides, its leaves; the ground
  const y0 = Math.min(v.y - 40, top - 60); c.fillStyle = G.inside; c.fillRect(a, y0, b - a, F - y0); c.strokeStyle = G.grain; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 7; i++) { const x = a + 30 + i * (b - a - 60) / 6, k = i % 2 ? 8 : -8; c.moveTo(x, top); c.bezierCurveTo(x + k, top + 160, x - k, F - 160, x + k, F); } c.stroke();
  for (const e of [-1, 1]) { const x = e < 0 ? a - 62 : b; c.fillStyle = G.bark; c.fillRect(x, y0, 62, F - y0); c.fillStyle = G.barkDark; c.fillRect(e < 0 ? a - 5 : b, y0, 5, F - y0); c.strokeStyle = G.barkDark; c.lineWidth = 4; c.beginPath(); for (let k = 0; k * 74 + top < F - 20; k++) { const y = top + k * 74, X = x + 14 + (k * 29 % 34); c.moveTo(X, y); c.lineTo(X + (k % 2 ? 5 : -5), y + 44); } c.stroke(); }
  c.fillStyle = G.leaf2; c.beginPath(); for (let i = 0; i < 10; i++) { const x = a - 120 + i * (b - a + 240) / 9, y = top - 62 - (i * 37 % 30); c.moveTo(x + 76, y); c.arc(x, y, 76, 0, Math.PI * 2); } c.fill(); c.fillRect(a - 196, y0, b - a + 392, Math.max(0, top - 66 - y0));
  c.fillStyle = G.ground; c.fillRect(v.x - 40, F, vw + 80, v.y + vh + 80 - F); c.fillStyle = G.groundTop; c.fillRect(v.x - 40, F, vw + 80, 6);
  c.strokeStyle = G.root; c.lineCap = 'round'; c.lineWidth = 13; c.beginPath(); for (const [q, dx, dy] of [[-10, -90, 150], [90, -40, 230], [230, 20, 190], [350, 40, 250], [b - a + 10, 90, 160]]) { c.moveTo(a + q, F + 14); c.quadraticCurveTo(a + q + dx * 0.2, F + dy * 0.6, a + q + dx, F + dy); } c.stroke();
  for (let k = 1; k <= n; k++) { const y = tipY(r, k); c.fillStyle = G.boughUnder; c.fillRect(a, y, b - a, TIP.thick); c.fillStyle = G.bough; c.fillRect(a, y, b - a, TIP.thick - 7); c.fillStyle = G.boughTop; c.fillRect(a, y, b - a, 5); }
  // the ways up: where he goes in, where he came out
  for (let k = 0; k < n; k++) { const y = tipY(r, k); if (k < n - 1) bareHole(c, tipX(r, k, b - a - 34), y, t.open(k) && t.at === k ? '#c9ccd6' : G.bark2, t.open(k) && t.at <= k); if (k) bareHole(c, tipX(r, k, 34), y, G.bark2, false); }
  // who sleeps behind the doors
  r.doors.forEach((d, k) => {
    const x = t.doorX(k), y = tipY(r, k), who = t.sleepers.filter((s) => s.door === k), here = t.at === k, D = tipDir(k), look = here ? clamp((him.x - x) / 55, -1, 1) : tipDir(k) * -0.6, g = t.gifts[k];
    c.save(); c.translate(x, y);
    if (d.over) { c.fillStyle = G.bark2; c.beginPath(); c.roundRect(-46, -153, 92, 63, [30, 30, 12, 12]); c.fill(); c.fillStyle = G.hole; c.beginPath(); c.roundRect(-38, -148, 76, 48, [26, 26, 6, 6]); c.fill(); bird(c, who[0], time, look); }
    else {
      c.fillStyle = G.bark2; c.beginPath(); c.roundRect(-49, -124, 98, 124, [49, 49, 0, 0]); c.fill(); c.fillStyle = G.hole; c.beginPath(); c.roundRect(-41, -116, 82, 116, [41, 41, 0, 0]); c.fill();
      const two = who.length > 1, tug = two && g >= 0 && g < TIP.gift ? Math.sin(g * 6.2) * 15 * Math.min(1, (TIP.gift - g) * 3) : 0; c.save(); c.beginPath(); c.roundRect(-41, -150, 82, 150, [41, 41, 0, 0]); c.clip();
      // (the second one sits up later, and looks the wrong way first)
      if (two) { const s = who[1], turn = s.up >= 0 ? clamp((s.up - 1.5) / 0.35) * 2 - 1 : 1; sleeper(c, s, D * 16 + tug * 0.25, time, look * turn, 0.3, true, 9); }
      sleeper(c, who[0], two ? -D * 15 + tug * 0.25 : 0, time, look, 0, two, 0);
      const bl = tug, br = Math.sin(time * 1.9); c.fillStyle = G.blanket; c.beginPath(); c.moveTo(-42 + bl, 2); c.quadraticCurveTo(-38 + bl, -26 - br, bl, -26 - br); c.quadraticCurveTo(38 + bl, -26 - br, 42 + bl, 2); c.fill(); line(c, [[bl, -25 - br], [bl, 0]], 2.4, G.blanket2); line(c, [[-34 + bl, -4], [bl, -22 - br], [34 + bl, -4]], 2, G.blanket2); c.restore();
      if (tug) for (const q of [-1, 1]) { line(c, [[q * 30, -12], [q * 27 + tug, -20]], 8.5, G.edge); line(c, [[q * 30, -12], [q * 27 + tug, -20]], 5.5, FUR[who[0].kind].body); }
    }
    c.restore();
    who.forEach((s, i) => { if (s.up < 0 && s.eye < 0 && s.lies < 0 && s.ear < 0.6) for (const q of [0, 0.5]) { c.save(); zed(c, x + (d.over ? 34 : 30) - i * 62, y - (d.over ? 112 : 92), 7, (time * 0.45 + q + i * 0.3) % 1); c.restore(); } });
    if (here && who[0].up > 0.45 && who[0].up < 1.9 && who[0].times === 3 && who.length < 2 && !d.over) bubble(c, x + (look < 0 ? 78 : -78), y - 118, 'Shh!', look < 0 ? -1 : 1);
  });
  if (t.babe !== 'nest') nest(c, t, time);
  if (t.babe === 'lies') { const x = tipX(r, 0, r.babe); oval(c, x, F - 4, 34, 7, G.blanket); oval(c, x + 9, F - 13, 15, 10, '#a08a72'); babe(c, x - 7, F - 18 + Math.sin(time * 1.7) * 0.8, 13, false, 0, -0.25); zed(c, x + 4, F - 40, 6, (time * 0.4) % 1); }
}
/** HER NEST. With her in it, it hangs before him: he had stood in front of what he had just done */
function nest(c: C, t: Tiptoe, time: number) {
  const r = t.row, n = r.doors.length;
  // (low on its liana, low on its liana, six in it, a place free; and in it, seven)
  const nx = t.nestX, ny = tipY(r, n - 1) - 34, sway = t.babe === 'nest' ? Math.sin(t.since * 3.3) * 0.12 * Math.exp(-t.since / 2.2) : 0; line(c, [[nx, tipY(r, n) + TIP.thick], [nx + Math.sin(sway) * 30, ny - 34]], 6, '#7f8a86'); c.save(); c.translate(nx, ny); c.rotate(-sway); for (const s of [-1, 1]) line(c, [[0, -40], [s * NEST.wide * 0.94, -2]], 4, '#7f8a86');
  [-27, -9, 9, 27].forEach((x, k) => babe(c, x, -13 + Math.sin(time * 1.7 + k) * 0.8, 11.5, false, 0)); [-19, 19].forEach((x, k) => babe(c, x, -3 + Math.sin(time * 1.7 + k + 4) * 0.8, 12, false, 0)); if (t.babe === 'nest') { const y = -3 - 20 * Math.max(0, 1 - t.since * 3); babe(c, 0, y, 12, false, 0); if (t.feather) feather(c, 3, y - 12, -0.35); }
  c.fillStyle = '#8d7a5f'; c.beginPath(); c.moveTo(-44, 2); c.quadraticCurveTo(-36, 31, 0, 32); c.quadraticCurveTo(36, 31, 44, 2); c.quadraticCurveTo(0, 13, -44, 2); c.fill(); line(c, [[-44, 2], [0, 10], [44, 2]], 5, '#a8926f'); c.restore();
}
/** it is so long in the air (s) */
const FALLS = 0.7;
/** a feather, its quill at (x, y) */
function feather(c: C, x: number, y: number, turn: number) { c.save(); c.translate(x, y); c.rotate(turn); oval(c, 0, -13, 6.6, 14.6, G.edge); oval(c, 0, -13, 5, 13, G.cream); line(c, [[0, 1], [0, -23]], 1.8, FUR.harpy.dark); for (const k of [-8, -14]) line(c, [[0, k], [4, k - 4]], 1.4, FUR.harpy.dark); c.restore(); }
const headAt = (him: { x: number; y: number; facing: number }, bob: number) => ({ x: him.x - (him.facing < 0 ? -1 : 1) * 17, y: him.y - 62 - bob });
function onBack(c: C, t: Tiptoe, time: number, him: { x: number; y: number; facing: number }, bob: number, puff: number) {
  const f = him.facing < 0 ? -1 : 1, { x, y } = headAt(him, bob), g = t.gifts[t.row.doors.length - 1], a = t.stare ? t.stare.t - TIP.pats : -1, pats = a >= 0 && a < 1.5;
  oval(c, x - f * 4, y + 17, 11, 13, '#a08a72', f * 0.3); line(c, [[x, y + 13], [x + f * 13, y + 10]], 6, '#a08a72'); babe(c, x, y, 12.5, !!t.stare, puff, f * 0.22 * (1 - Math.min(1, puff)));
  if (t.feather && g >= FALLS) feather(c, x - f * 2, y - 10, -f * 0.35 + Math.sin(time * 3) * 0.05);
  // (thumb still on: she pats his head)
  if (pats) { const k = Math.abs(Math.sin(a * 9)) * 9; line(c, [[x + f * 6, y + 9], [x + f * 15, y - 14 - k], [x + f * 22, y - 25 - k * 0.6]], 8, G.edge); line(c, [[x + f * 6, y + 9], [x + f * 15, y - 14 - k], [x + f * 22, y - 25 - k * 0.6]], 5.4, '#b39c82'); bubble(c, x - f * 50, y - 44, 'Shh!', f); }
}
/** caught: he sways on the one leg he stands on */
export const tipSway = (time: number) => Math.sin(time * 5.2) * 0.045 + Math.sin(time * 47) * 0.006;
/** how full their cheeks are: fuller the longer she looks */
const cheeks = (t: number) => clamp(t / 0.14) * (1 + 0.6 * clamp((t - 0.9) / 4));
/** seen: both with their cheeks full, drawn in his sway; `low`: he stands under her, ducked */
export function drawTipHeld(c: C, t: Tiptoe, time: number, him: { x: number; y: number; facing: number }, low: number) {
  const f = him.facing < 0 ? -1 : 1, q = cheeks(t.stare?.t ?? 0), puff = q * (1 + 0.05 * Math.sin(time * 9)); onBack(c, t, time, { ...him, y: him.y + low }, 0, q);
  const X = him.x + f * 9, Y = him.y + low - 57; oval(c, X + f * 13.5, Y + 2.5, 5.6 * puff, 5.4 * puff, '#c98f52'); oval(c, X + f * 13.5, Y + 2.5, 4.6 * puff, 4.4 * puff, '#f3d9a8'); oval(c, X, Y, 10 * puff, 9 * puff, '#c98f52'); oval(c, X, Y, 9 * puff, 8 * puff, '#f7e0b4'); oval(c, X - f * 1, Y + 1, 5 * puff, 4 * puff, '#eeb394');
  line(c, [[X + f * 9.4, Y + 2], [X + f * 11, Y + 3.4], [X + f * 9.6, Y + 5]], 1.8, G.edge);
}
/** over him: the little one on his back; what who creeps is given; and when nobody looks any more, they let it go */
export function drawTipFront(c: C, t: Tiptoe, time: number, him: { x: number; y: number; facing: number; vx: number }) {
  if (t.babe === 'nest') nest(c, t, time);
  if (t.babe !== 'back' || t.via > 0) return;
  const f = him.facing < 0 ? -1 : 1, bob = Math.abs(him.vx) > TIP.moves ? Math.abs(Math.sin(time * 13)) * 3 : Math.sin(time * 1.7) * 0.6, g = t.gifts[t.at], d = t.row.doors[t.at], h = headAt(him, bob), dx = t.doorX(t.at), y = tipY(t.row, t.at); if (!t.stare) onBack(c, t, time, him, bob, 0);
  if (t.babe === 'back' && g >= 0 && g < TIP.gift && !t.stare) {
    // (her paw comes out, asleep, and pats the little one's head)
    if (!d.over && d.who.length < 2 && Math.abs(h.x - dx) < 190) { const u = clamp(g * 4) * clamp((TIP.gift - g) * 3), s = h.x < dx ? -1 : 1, k = Math.abs(Math.sin(g * 5)) * 9, X = dx + s * 28 + (h.x - dx - s * 28) * u, Y = y - 24 + (h.y - 13 - k - y + 24) * u, arm = (o: number, f1: string) => { c.strokeStyle = f1; c.lineWidth = o; c.lineCap = 'round'; c.beginPath(); c.moveTo(dx + s * 22, y - 30); c.bezierCurveTo(dx + s * 34, y - 30 - 92 * u, X - s * 30 * u, Y - 40 * u, X, Y); c.stroke(); }; arm(14, G.edge); arm(10, FUR[d.who[0]].body); oval(c, X, Y, 9.5, 7.5, G.edge); oval(c, X, Y, 8, 6, FUR[d.who[0]].pale); }
    if (d.over && g < FALLS) { const u = g / FALLS, e = u * u * (3 - 2 * u); feather(c, dx + (h.x - f * 2 - dx) * e + Math.sin(u * 9) * 16 * (1 - u), y - 96 + (h.y - 10 - y + 96) * e, Math.sin(u * 9) * 0.9 * (1 - u) - f * 0.35 * u); }
  }
  const s = t.sleepers.find((q) => q.lies >= 0 && q.door === t.at); if (s && s.lies < 0.55) { const k = s.lies / 0.55; c.save(); c.globalAlpha = 0.85 * (1 - k); for (const j of [0, 1, 2]) { oval(c, him.x + f * (30 + j * 10 + k * 18), him.y - 56 - j * 3, 6 - j, 5 - j * 0.8, G.cream); oval(c, him.x - f * 34 - f * (j * 7 + k * 12), him.y - 60 - j * 3, 3.8 - j * 0.8, 3.2 - j * 0.6, G.cream); } c.restore(); }
}
