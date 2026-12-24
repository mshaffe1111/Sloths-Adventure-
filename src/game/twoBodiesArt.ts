/** twoBodiesArt — the two waiting friends and their heads, code-drawn and gray, the toy's look until their paint (ART-W6). One is round all over, one three-cornered, down to the dish at its neck and
 *  the hollow of its hand: whose head is whose is seen. Plain and cheerful; nothing of the Golem's carving. */
import { ease, headLook, palmUp, side, TWO, type Pair, type TwoBodiesRow } from './twoBodies.ts';
type G = CanvasRenderingContext2D;
type P = readonly [number, number];
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a2a2aa', LIGHT = '#c9c9cf', DARK = '#83838c', EYE = '#fffbe8';

/** a head's outline: the round one, or the three-cornered one (a rice ball, point up); both 128 high */
function outline(g: G, n: 0 | 1, r: number) {
  g.beginPath();
  if (!n) { g.arc(0, 0, r, 0, 7); return; }
  g.moveTo(-r * 0.16, -r * 0.95); g.quadraticCurveTo(0, -r * 1.06, r * 0.16, -r * 0.95); g.quadraticCurveTo(r * 0.86, -r * 0.3, r * 1.0, r * 0.62); g.quadraticCurveTo(r * 1.02, r * 0.86, r * 0.8, r * 0.92);
  g.quadraticCurveTo(0, r * 1.09, -r * 0.8, r * 0.92); g.quadraticCurveTo(-r * 1.02, r * 0.86, -r * 1.0, r * 0.62); g.quadraticCurveTo(-r * 0.86, -r * 0.3, -r * 0.16, -r * 0.95); g.closePath();
}
/** a head, its middle at (x, y), its stone turned `turn` (its face stays upright, tipped by `tip`); `open` its eyes; `look` where, a direction 0..1 long */
export function drawHomeHead(g: G, n: 0 | 1, x: number, y: number, turn: number, tip: number, open: number, look: { x: number; y: number }, press: number, t: number) {
  const R = TWO.head / 2;
  g.save(); g.translate(x, y + R); g.scale(1 + 0.08 * press, 1 - 0.1 * press); g.translate(0, -R); g.rotate(tip);
  g.save(); g.rotate(turn); g.fillStyle = EDGE; outline(g, n, R); g.fill(); g.fillStyle = BODY; outline(g, n, R - 4); g.fill();
  g.strokeStyle = EDGE; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + (n ? 0.4 : 0), q = n ? 0.6 : 0.74; g.beginPath(); g.moveTo(Math.cos(a) * R * q, Math.sin(a) * R * q); g.lineTo(Math.cos(a + 0.26) * R * (q + 0.14), Math.sin(a + 0.26) * R * (q + 0.14)); g.stroke(); }
  if (!n) { g.fillStyle = DARK; g.beginPath(); g.arc(0, 0, R - 5, -0.5, 0.5); g.arc(0, 0, R * 0.7, 0.4, -0.4, true); g.fill(); }
  g.restore();
  const f = look.x * (n ? 8 : 12), v = look.y * 5 + (n ? 14 : 0), blink = open > 0.9 && (t + n * 1.7) % 4.1 < 0.13 ? 0 : open, glad = open, w = n ? 0.82 : 1;
  g.fillStyle = LIGHT;
  if (!n) { g.beginPath(); g.roundRect(-38 + f, -32 + v - 4 * glad, 76, 9, 4); g.fill(); }
  g.beginPath(); g.moveTo(-6 + f * 1.2, -20 + v); g.lineTo(6 + f * 1.2, -20 + v); g.lineTo((n ? 9 : 11) + f * 1.4, (n ? 18 : 10) + v); g.lineTo((n ? -9 : -11) + f * 1.4, (n ? 18 : 10) + v); g.fill();
  // (its mouth: a plain line asleep, the ends up as it wakes)
  g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const my = (n ? 32 : 27) + v; g.moveTo(-17 + f, my - 4 * glad); g.quadraticCurveTo(f, my + 1 + 11 * glad, 17 + f, my - 4 * glad); g.stroke();
  for (const d of [-1, 1]) {
    const ex = d * 23 * w + f, ey = -8 + v;
    if (blink < 0.06) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(ex - 12 * w, ey); g.quadraticCurveTo(ex, ey + 7, ex + 12 * w, ey); g.stroke(); continue; }
    const e = 15 * w;
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, e, e * blink, 0, 0, 7); g.fill(); g.fillStyle = EYE; g.beginPath(); g.ellipse(ex, ey, e - 3.5, (e - 3.5) * blink, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex + look.x * 5.5, ey + look.y * 5.5 * blink, 5, 5 * blink, 0, 0, 7); g.fill();
  }
  g.restore();
}

const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
/** an arm in two stones, shoulder, elbow, wrist */
function arm(g: G, s: P, e: P, h: P, sq: boolean) {
  g.lineJoin = 'round'; g.lineCap = sq ? 'butt' : 'round';
  for (const [c, w] of [[EDGE, 32], [BODY, 24]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...s); g.lineTo(...e); g.lineTo(...h); g.stroke(); }
  for (const [c, r] of [[EDGE, 17], [LIGHT, 12]] as const) { g.fillStyle = c; g.beginPath(); if (sq) g.roundRect(e[0] - r, e[1] - r, 2 * r, 2 * r, 5); else g.arc(e[0], e[1], r, 0, 7); g.fill(); }
}
/** a hand, its top at y: `flat` 0 folded in the lap, 1 a level palm; `half` its width then */
function hand(g: G, x: number, y: number, flat: number, half: number, sq: boolean) {
  const hw = 20 + (half - 20) * flat, h = 24 - 6 * flat;
  g.fillStyle = EDGE; g.beginPath(); g.roundRect(x - hw, y, hw * 2, h, sq ? 5 : 11); g.fill();
  g.fillStyle = BODY; g.beginPath(); g.roundRect(x - hw + 3, y + 3, hw * 2 - 6, h - 6, sq ? 3 : 8); g.fill();
  if (flat > 0.02) { const a = g.globalAlpha; g.fillStyle = LIGHT; g.globalAlpha = a * flat; g.fillRect(x - hw + 5, y + 1, hw * 2 - 10, 5); g.globalAlpha = a; }
  g.strokeStyle = EDGE; g.lineWidth = 2.5; for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(x + k * hw, y + h * 0.42); g.lineTo(x + k * hw, y + h - 3); g.stroke(); }
}

/** the two of them, whole or not, sitting, standing, holding out their palms, asleep; `came`: how each head lay in its hand; `eyes`: where each looks */
export function drawTwo(g: G, r: TwoBodiesRow, p: Pair, came: ReadonlyArray<{ turn: number; off: number }>, eyes: ReadonlyArray<{ x: number; y: number }>, t: number) {
  const G0 = r.floor, u = ease(p.up), near = ease(p.close), looks = [headLook(p, 0), headLook(p, 1)] as const, over: Array<() => void> = [];
  g.save(); g.lineCap = 'round';
  // (as they hold their palms out the far arms lie behind them)
  const body = (n: 0 | 1) => {
    const d = n ? 1 : -1, x = r.x + d * (TWO.neck + (TWO.close - TWO.neck) * near), sq = n === 1, rise = (TWO.stands - TWO.sits) * u, box = (x0: number, y0: number, w: number, h: number, k: number) => { g.beginPath(); g.roundRect(x0, y0, w, h, sq ? Math.min(9, k) : k); g.fill(); };
    const breath = Math.sin(t * 1.3 + n * 1.9) * 1.6, top = G0 - TWO.sits - rise - breath, base = G0 - 44 - rise, alone = p.home(n) ? 0 : 1, q = looks[n], pat = looks[n].pat, busy = p.home(n) ? 1 - q.climb : 1;
    // its two arms: the outer one lies open on the floor till its head has come up it, then both are in the lap; standing, the inner one holds its lower palm, the outer one its upper
    const arms = ([[-d, true], [d, false]] as const).map(([sd, inner]) => {
      const k = inner ? n : n + 2, sh: P = [x + sd * 70, top + 32], lapH: P = [x + sd * 19, G0 - TWO.lap - 34], lapE: P = [x + sd * 100, G0 - TWO.lap - 62];
      const outH: P = [r.x + d * TWO.home, G0 - 18], outE: P = [r.x + d * (TWO.neck + 112), G0 - 118], open = inner ? 0 : ease(busy * 1.5);
      const f = r.x - d * TWO.neck, reach = inner && pat > 0 ? Math.min(1, pat * 1.6) : 0, patH: P = [f + d * 66, G0 - TWO.sits - 14 - 26 * (1 - pat)], patE: P = [r.x + d * 14, G0 - TWO.sits + 62];
      const palmY = G0 - palmUp(p, k), palm: P = [r.x + side(k) * TWO.col, palmY + 5], half: P = [(sh[0] + palm[0]) / 2, (sh[1] + palm[1]) / 2], upE: P = inner ? [half[0] + d * 6, half[1] + 34] : [Math.abs(sh[0] - r.x) * d + r.x + d * 34, half[1] + 10];
      const e = mix(mix(mix(lapE, outE, open), patE, reach), upE, u), h = mix(mix(mix(lapH, outH, open), patH, reach), palm, u), flat = Math.max(u, open, reach * 0.4);
      return { inner, draw: () => { arm(g, sh, e, h, sq); }, palm: () => { hand(g, h[0], h[1] - (flat > 0.5 ? 5 : 10), flat, TWO.half + 12 * open * (1 - u), sq); }, reach };
    });
    const outer = arms[1], inn = arms[0];
    if (u > 0.3) outer.draw();
    // the trunk of it, from its shoulders into its lap
    g.fillStyle = EDGE; box(x - 86, top + 4, 172, base - top, 46); g.fillStyle = BODY; box(x - 82, top + 8, 164, base - top - 8, 42);
    // the dish its head belongs in: round, or with corners
    g.fillStyle = EDGE; g.beginPath(); if (sq) g.roundRect(x - 50, top - 4, 100, 20, 4); else g.ellipse(x, top + 6, 47, 13, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); if (sq) { g.moveTo(x - 42, top); g.lineTo(x + 42, top); g.lineTo(x, top + 14); } else g.ellipse(x, top + 5, 36, 7.5, 0, 0, 7); g.fill();
    // a plain belly: a round button, or a three-cornered one, and two cuts for its collar
    g.fillStyle = DARK; g.beginPath(); if (sq) { g.moveTo(x, top + 88); g.lineTo(x + 12, top + 109); g.lineTo(x - 12, top + 109); } else g.arc(x, top + 100, 10, 0, 7); g.fill(); g.fillStyle = LIGHT; box(x - 60, top + 40, 44, 7, 3.5); box(x + 16, top + 40, 44, 7, 3.5);
    // its legs: two knees, two shins, two feet that never quite stop
    for (const k of [-1, 1]) {
      const lx = x + k * 40, tap = k === d && u < 0.05 && p.phase !== 'sleeps' ? Math.max(0, Math.sin(t * 2.1 + n)) ** 8 * 5 : 0, knee = G0 - TWO.lap - rise * 0.62;
      g.fillStyle = EDGE; box(lx - 24, base - 26, 48, G0 - base + 12, 12); g.fillStyle = BODY; box(lx - 20, base - 26, 40, G0 - base + 10, 10);
      g.fillStyle = EDGE; box(lx - 34 + 6 * u, knee - 1, 68 - 12 * u, 44, 22); g.fillStyle = BODY; box(lx - 30 + 6 * u, knee + 3, 60 - 12 * u, 36, 18); g.fillStyle = LIGHT; box(lx - 22, knee + 1, 44, 6, 3);
      g.fillStyle = EDGE; box(lx - 30 + k * 4, G0 - 20 - tap, 60, 20, 10); g.fillStyle = DARK; box(lx - 26 + k * 4, G0 - 16 - tap, 52, 14, 7);
    }
    if (u <= 0.3) { outer.draw(); outer.palm(); }
    if (p.home(n)) {
      const from: P = [r.x + d * TWO.home + came[n].off * (1 - q.climb), G0 - TWO.head / 2 - 18 * Math.min(1, q.climb * 6)], to: P = [x - d * 13 * near, top + breath - TWO.head / 2 + TWO.sinks * q.sunk], c = q.climb, way: P = [r.x + d * (TWO.neck + 128), G0 - TWO.sits + 10 - TWO.head / 2];
      const at = mix(mix(from, way, c), mix(way, to, c), c), full = Math.round((came[n].turn - d * 3) / (2 * Math.PI)) * 2 * Math.PI;
      drawHomeHead(g, n, at[0], at[1], (came[n].turn - full) * (1 - c) + (c > 0 ? q.off * c : 0), -d * 0.17 * near, q.open, eyes[n], q.press, t);
    }
    if (u < 0.05 && alone && !inn.reach) { const a = t * 2.4 + n * 2; g.fillStyle = LIGHT; g.beginPath(); g.arc(x - d * 19 + Math.cos(a) * 5, G0 - TWO.lap - 47 + Math.sin(a) * 4, 5, 0, 7); g.fill(); }
    if (inn.reach > 0 || u > 0.3) over.push(() => { inn.draw(); inn.palm(); }); else { inn.draw(); inn.palm(); }
    if (u > 0.3) over.push(outer.palm);
  };
  body(0); body(1);
  for (const f of over) f();
  g.restore();
}
