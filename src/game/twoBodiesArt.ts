/** twoBodiesArt — the two waiting friends and their heads, code-drawn and gray, the toy's look until their paint (ART-W6). One is round all over, one three-cornered, down to the dish at its neck and
 *  the hollow of its hand: whose head is whose is seen. Plain and cheerful; nothing of the Golem's carving. Their sizes and the way their arms bend are ART-W6's
 *  (reference/art/w7-heads twoHeadsArt.ts keeperAt, drawKeeper), so its drawing goes in under the same poses. The vine alone is green: only a green vine is climbed. */
import { ease, fistUp, headLook, palmUp, shoulderAt, side, TWO, vineEnd, type Pair, type TwoBodiesLaid } from './twoBodies.ts';
type G = CanvasRenderingContext2D;
type P = readonly [number, number];
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a2a2aa', LIGHT = '#c9c9cf', DARK = '#83838c', EYE = '#fffbe8', STEM = '#4d7a34', VEIN = '#2c4720', LEAF = '#6fa648', SUN = '#9ccb6c';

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
  const f = look.x * (n ? 8 : 12), v = look.y * 5 + (n ? 14 : 0), blink = open > 0.9 && (t + n * 1.7) % 4.1 < 0.13 ? 0 : open, glad = Math.max(open, tip ? 0.6 : 0), w = n ? 0.82 : 1;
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

const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], part = (a: number, b: number, u: number) => ease((u - a) / (b - a));
const UPPER = 100, FORE = 100;
/** an arm in two stones, shoulder to wrist; its elbow out and down, the way elbows hang; a near hand has it come toward us, and it looks shorter; `d` the side it is on, `free` it holds something */
function arm(g: G, s: P, w: P, d: number, free: number, sq: boolean) {
  const dx = w[0] - s[0], dy = w[1] - s[1], L = Math.max(1, Math.hypot(dx, dy)), k = Math.max(0.66, Math.min(1, (L / (UPPER + FORE)) * 1.3)), U = Math.max(UPPER * k, L / 2 + 0.5), way = Math.atan2(dy, dx), bend = Math.acos(Math.min(1, L / 2 / U));
  let a = 0, best = -Infinity;
  for (const b of [-bend, bend]) { const v = (-0.4 + 1.4 * free) * Math.sin(way + b) + 0.9 * d * Math.cos(way + b); if (v > best) { best = v; a = way + b; } }
  const e: P = [s[0] + Math.cos(a) * U, s[1] + Math.sin(a) * U];
  g.lineJoin = 'round'; g.lineCap = sq ? 'butt' : 'round';
  for (const [c, wide] of [[EDGE, 42], [BODY, 34]] as const) { g.strokeStyle = c; g.lineWidth = wide; g.beginPath(); g.moveTo(...s); g.lineTo(...e); g.lineTo(...w); g.stroke(); }
  if (sq) for (const [c, q] of [[EDGE, 22], [BODY, 18]] as const) { g.fillStyle = c; g.beginPath(); g.roundRect(s[0] - q, s[1] - q, 2 * q, 2 * q, 6); g.fill(); }
  for (const [c, r] of [[EDGE, 22], [LIGHT, 16]] as const) { g.fillStyle = c; g.beginPath(); if (sq) g.roundRect(e[0] - r, e[1] - r, 2 * r, 2 * r, 5); else g.arc(e[0], e[1], r, 0, 7); g.fill(); }
}
/** a hand, its top at y: `flat` 0 a fist (on a knee, round the vine), 1 a level palm; `half` its width then */
function hand(g: G, x: number, y: number, flat: number, half: number, sq: boolean) {
  const hw = 24 + (half - 24) * flat, h = 30 - 10 * flat;
  g.fillStyle = EDGE; g.beginPath(); g.roundRect(x - hw, y, hw * 2, h, sq ? 5 : 11); g.fill();
  g.fillStyle = BODY; g.beginPath(); g.roundRect(x - hw + 3, y + 3, hw * 2 - 6, h - 6, sq ? 3 : 8); g.fill();
  if (flat > 0.02) { const a = g.globalAlpha; g.fillStyle = LIGHT; g.globalAlpha = a * flat; g.fillRect(x - hw + 5, y + 1, hw * 2 - 10, 5); g.globalAlpha = a; }
  g.strokeStyle = EDGE; g.lineWidth = 2.5; for (const k of [-0.45, 0, 0.45]) { g.beginPath(); g.moveTo(x + k * hw, y + h * 0.42); g.lineTo(x + k * hw, y + h - 3); g.stroke(); }
}
/** the vine: over the edge's lip, down to its end; what is not drawn down yet is curled up there; it hangs a little loose till they have it */
function vine(g: G, r: TwoBodiesLaid, p: Pair, t: number) {
  const x = r.x + TWO.vine, y0 = r.sky, end = r.floor - vineEnd(p), taut = ease(p.vine), curl = 34 * (1 - taut), foot = end + 34 * taut, loose = (1 - taut) * 5, long = foot - y0;
  const at = (y: number): number => x + Math.sin(t * 1.1 + (y - y0) / 120) * loose * Math.min(1, (y - y0) / 160);
  const stem = () => {
    g.beginPath(); g.moveTo(x + r.lip * 62, y0 - 3); g.quadraticCurveTo(x + r.lip * 4, y0 - 12, x, y0 + 30);
    for (let y = y0 + 60; y < foot - curl; y += 30) g.lineTo(at(y), y);
    const ex = at(foot - curl); g.lineTo(ex, foot - curl);
    if (curl > 2) for (let a = 0; a < 9.4; a += 0.35) { const q = curl * (1 - a / 11); g.lineTo(ex - r.lip * (curl - Math.cos(a) * q), foot - curl + Math.sin(a) * q); }
  };
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = VEIN; g.lineWidth = 13; stem(); g.stroke(); g.strokeStyle = STEM; g.lineWidth = 8; stem(); g.stroke();
  // (its leaves, one side and the other, all the way down: they keep their place on it as it comes)
  const leaf = (big: number) => {
    g.beginPath();
    for (let k = 0; ; k++) {
      const y = foot - curl - 10 - k * 27; if (y < y0 + 14) break;
      const d = k % 2 ? 1 : -1, l = (22 + ((k * 7) % 5) * 2) * big, w = 8 * big, cx = at(y) + d * 4, tip = Math.sin(t * 1.7 + k) * 1.5;
      g.moveTo(cx, y); g.quadraticCurveTo(cx + d * l * 0.45, y - w + tip, cx + d * l, y + l * 0.42 + tip); g.quadraticCurveTo(cx + d * l * 0.35, y + w * 1.5, cx, y);
    }
    for (const [dx, dy, d] of [[50, -8, 1], [34, -12, -1], [18, -6, 1], [60, 2, -1]] as const) { const cx = x + r.lip * dx, cy = y0 + dy; g.moveTo(cx, cy); g.quadraticCurveTo(cx + d * 9, cy - 13 * big, cx + d * 25 * big, cy - 2); g.quadraticCurveTo(cx + d * 10, cy + 8 * big, cx, cy); }
  };
  if (long > 0) { g.strokeStyle = VEIN; g.lineWidth = 3; leaf(1); g.stroke(); g.fillStyle = LEAF; g.fill(); g.fillStyle = SUN; leaf(0.55); g.fill(); }
}

/** the two of them, whole or not, sitting, standing, holding out their palms, holding the vine, asleep; `came`: how each head lay in its hand; `eyes`: where each looks */
export function drawTwo(g: G, r: TwoBodiesLaid, p: Pair, came: ReadonlyArray<{ turn: number; off: number }>, eyes: ReadonlyArray<{ x: number; y: number }>, t: number) {
  const G0 = r.floor, near = ease(p.close), offer = ease(p.out), looks = [headLook(p, 0), headLook(p, 1)] as const, over: Array<() => void> = [], fists: Array<() => void> = [];
  g.save(); g.lineCap = 'round';
  const body = (n: 0 | 1) => {
    const d: -1 | 1 = n ? 1 : -1, x = r.x + d * (TWO.neck + (TWO.close - TWO.neck) * near), sq = n === 1, rise = (TWO.stands - TWO.sits) * ease(p.up[n]), box = (x0: number, y0: number, w: number, h: number, k: number) => { g.beginPath(); g.roundRect(x0, y0, w, h, sq ? Math.min(9, k) : k); g.fill(); };
    const breath = Math.sin(t * 1.3 + n * 1.9) * 1.6, top = G0 - TWO.sits - rise - breath, base = G0 - 40 - rise, alone = !p.home(n), q = looks[n], busy = p.home(n) ? 1 - q.climb : 1;
    // its two arms. The outer one lies open on the floor till its head has come up it, then on its knee. The inner one: on its knee; on its friend's empty shoulders; its palm; the vine
    const arms = ([[d > 0 ? -1 : 1, true], [d, false]] as ReadonlyArray<readonly [-1 | 1, boolean]>).map(([sd, inner]) => {
      const S0 = shoulderAt(p, n, sd), sh: P = [r.x + S0.x, G0 - S0.up - breath], knee: P = [x + sd * 54, G0 - TWO.lap - 12];
      let h = knee, flat = 0, free = 0, w: P = [knee[0], knee[1] + 8];
      const go = (to: P, u: number, f: number, wrist: P = [to[0], to[1] + 26], out = 0) => { const v = Math.sin(u * Math.PI) * out; h = mix(h, to, u); h = [h[0] + v * sd, h[1]]; w = mix(w, wrist, u); w = [w[0] + v * sd, w[1]]; flat += (f - flat) * u; free += (1 - free) * u; };
      if (!inner) { const u = ease(busy * 1.5); go([r.x + d * TWO.home, G0 - 18], u, 1, [r.x + d * (TWO.home - 34), G0 - 14]); return { inner, sh, h, w, flat, free, sd, half: TWO.half + 12 * u, grip: 0, pat: 0 }; }
      if (q.pat > 0) go([r.x - d * TWO.neck + d * 66, G0 - TWO.sits - 14 - 26 * (1 - q.pat)], Math.min(1, q.pat * 1.6), 0.4);
      const y = G0 - palmUp(p, n), px = r.x + side(n) * TWO.col, low = Math.max(0, 1 - (G0 - y) / 60);
      go([px, y], offer, 1, [px + d * 34 * low, Math.min(y + 22, G0 - 14)], 30);
      const grip = ease(p.grip[n]), shut = n ? part(0.7, 1, p.grip[n]) : Math.min(grip, part(0.66, 0.8, p.vine)), fy = G0 - fistUp(p, n) - 13;
      if (grip > 0) go([r.x + TWO.vine - (1 - shut) * 6, fy], grip, 1 - shut, [r.x + TWO.vine + d * 9, fy + 28], 34);
      // (asleep: the round one's arm lies behind its friend, round its shoulders; the friend's own hand is in its lap, the elbow hanging)
      if (near > 0) { if (n) go([x - 12, G0 - TWO.lap - 14], near, 0, [x - 20, G0 - TWO.lap - 4]); else go([r.x + TWO.close + TWO.shoulder + 4, G0 - TWO.sits - 6], near, 0, [r.x + TWO.close + TWO.shoulder - 12, G0 - TWO.sits + 12]); }
      return { inner, sh, h, w, flat, free, sd, half: TWO.half - 14 * grip, grip, pat: q.pat };
    });
    const reach = (a: (typeof arms)[number]) => arm(g, a.sh, a.w, a.sd, a.free, sq), palm = (a: (typeof arms)[number]) => hand(g, a.h[0], a.h[1], a.flat, a.half, sq), [inn, outer] = arms;
    // its legs: two thighs as it stands, two knees, two feet that never quite stop
    if (rise > 4) for (const k of [-1, 1]) { const lx = x + k * 54; g.fillStyle = EDGE; box(lx - 29, base - 24, 58, G0 - TWO.lap + 40 - base, 10); g.fillStyle = DARK; box(lx - 25, base - 24, 50, G0 - TWO.lap + 36 - base, 8); }
    // the trunk of it, from its shoulders down
    g.fillStyle = EDGE; box(x - 114, top + 4, 228, base - top, 62); g.fillStyle = BODY; box(x - 110, top + 8, 220, base - top - 8, 58);
    // the dish its head belongs in: round, or with corners
    g.fillStyle = EDGE; g.beginPath(); if (sq) g.roundRect(x - 56, top - 4, 112, 20, 4); else g.ellipse(x, top + 6, 54, 14, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); if (sq) { g.moveTo(x - 46, top); g.lineTo(x + 46, top); g.lineTo(x, top + 15); } else g.ellipse(x, top + 5, 42, 8.5, 0, 0, 7); g.fill();
    // a plain belly: a round button, or a three-cornered one, and two cuts for its collar
    g.fillStyle = DARK; g.beginPath(); if (sq) { g.moveTo(x, top + 74); g.lineTo(x + 13, top + 97); g.lineTo(x - 13, top + 97); } else g.arc(x, top + 86, 12, 0, 7); g.fill(); g.fillStyle = LIGHT; box(x - 76, top + 38, 50, 8, 4); box(x + 26, top + 38, 50, 8, 4);
    for (const k of [-1, 1]) {
      const lx = x + k * 54, tap = k === d && rise < 4 && p.phase !== 'sleeps' ? Math.max(0, Math.sin(t * 2.1 + n)) ** 8 * 5 : 0;
      g.fillStyle = EDGE; box(lx - 34, G0 - TWO.lap, 68, TWO.lap - 8, 26); g.fillStyle = BODY; box(lx - 30, G0 - TWO.lap + 4, 60, TWO.lap - 16, 22); g.fillStyle = LIGHT; box(lx - 22, G0 - TWO.lap + 3, 44, 6, 3);
      g.fillStyle = EDGE; box(lx - 40 + k * 4, G0 - 24 - tap, 80, 24, 11); g.fillStyle = DARK; box(lx - 36 + k * 4, G0 - 20 - tap, 72, 17, 8);
    }
    reach(outer); palm(outer);
    if (p.home(n)) {
      const from: P = [r.x + d * TWO.home + came[n].off * (1 - q.climb), G0 - TWO.head / 2 - 18 * Math.min(1, q.climb * 6)], to: P = [x - d * 13 * near, top + breath - TWO.head / 2 + TWO.sinks * q.sunk], c = q.climb, way: P = [r.x + d * (TWO.neck + 148), G0 - TWO.sits + 10 - TWO.head / 2];
      const at = mix(mix(from, way, c), mix(way, to, c), c), full = Math.round((came[n].turn - d * 3) / (2 * Math.PI)) * 2 * Math.PI;
      drawHomeHead(g, n, at[0], at[1], (came[n].turn - full) * (1 - c) + (c > 0 ? q.off * c : 0), -d * 0.17 * near, q.open, eyes[n], q.press, t);
    }
    // (alone, a finger of the hand on its knee goes round and round)
    if (alone && !inn.pat) { const a = t * 2.4 + n * 2; g.fillStyle = LIGHT; g.beginPath(); g.arc(x - d * 54 + Math.cos(a) * 5, G0 - TWO.lap - 24 + Math.sin(a) * 4, 5, 0, 7); g.fill(); }
    if (near > 0.5) { if (!n) { reach(inn); over.push(() => palm(inn)); } else { reach(inn); palm(inn); } }
    else if (inn.pat > 0 || inn.free > 0) { over.push(() => reach(inn)); (inn.grip > 0 ? fists : over).push(() => palm(inn)); } else { reach(inn); palm(inn); }
  };
  body(0); body(1);
  for (const f of over) f();
  vine(g, r, p, t);
  for (const f of fists) f();
  g.restore();
}
