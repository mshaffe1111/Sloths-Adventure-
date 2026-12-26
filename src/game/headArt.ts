/** headArt — the rolling stone head, gray and code-drawn (headRoll.ts): the stone turns, the face stays upright, so that he can read it (DIRECT-52); lamps, bars, the light of its breath. Flat fills only. */
import { houseSpy } from './houseStone.ts';
import { HEAD } from './headRoll.ts';
import { FONT_DISPLAY } from './fonts.ts';
type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a2a2aa', LIGHT = '#c9c9cf', DARK = '#83838c', BODY2 = '#b09a90', DARK2 = '#8f7a70', EYE = '#fffbe8', LAMP = '#ffcf6b';

/** the three-cornered one: its corners from its middle, rounded by `EASE` px (px), so that it is 2 R across every way */
const EASE = 20, ACROSS = 2 * HEAD.r - 2 * EASE, FAR = ACROSS / Math.sqrt(3);
/** lying flat it has a corner up */
const corner = (turn: number, i: number) => turn + (i * 2 * Math.PI) / 3 - Math.PI / 2;
/** how far under the middle of its 128 px its own middle lies, turned so far (px): it stands on the floor whatever is down, a corner or the arc between two */
function middleOf(turn: number): number {
  let high = 0, low = 0; for (let i = 0; i < 3; i++) { const a = corner(turn, i), y = Math.sin(a); if (y > Math.sin(Math.PI / 3)) low = y * FAR; high = Math.min(high, y * FAR); }
  return HEAD.r - EASE - (low || ACROSS + high);
}
function corners(g: G, turn: number, r: number) {
  const ease = EASE - (HEAD.r - r), T = Math.PI / 6; g.beginPath();
  for (let i = 0; i < 3; i++) { const a = corner(turn, i), o = corner(turn, i + 2); g.arc(Math.cos(a) * FAR, Math.sin(a) * FAR, ease, a - T, a + T); g.arc(Math.cos(o) * FAR, Math.sin(o) * FAR, ACROSS + ease, a + T, a + 3 * T); }
  g.closePath();
}
/** its middle at (x, y), turned `turn`; `open` 0..1 each eye; `look` -1..1 the way it means to go; `press` 0..1 how flat a landing has it; `oh`: its mouth */
export function drawHead(g: G, x: number, y: number, turn: number, open: readonly [number, number], look: number, press: number, oh: number, n: 0 | 1 = 0) {
  const R = HEAD.r;
  g.save(); g.translate(x, y + R); g.scale(1 + 0.1 * press, 1 - 0.13 * press); g.translate(0, -R);
  if (n) {
    // THE THREE-CORNERED ONE: three arcs, each round the corner across from it, so that it is 128 high however it lies. Its middle goes up and down as it rolls; its face goes with it
    g.translate(0, middleOf(turn)); corners(g, turn, R); g.fillStyle = EDGE; g.fill(); corners(g, turn, R - 4); g.fillStyle = BODY2; g.fill();
    g.save(); g.rotate(turn); g.strokeStyle = EDGE; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = i * 2.0944 - 0.5236; for (const o of [-0.34, 0.34]) { g.beginPath(); g.moveTo(Math.cos(a + o) * 43, Math.sin(a + o) * 43); g.lineTo(Math.cos(a + o * 0.45) * 46, Math.sin(a + o * 0.45) * 46); g.stroke(); } }
    g.fillStyle = DARK2; g.beginPath(); g.arc(0, -53, 9, 0, 7); g.fill(); g.restore();
  } else {
    g.fillStyle = EDGE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = BODY; g.beginPath(); g.arc(0, 0, R - 4, 0, 7); g.fill();
    // the stone goes round: cuts along its rim, and moss on one side of it
    g.save(); g.rotate(turn); g.strokeStyle = EDGE; g.lineWidth = 5; g.lineCap = 'round';
    for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74); g.lineTo(Math.cos(a + 0.26) * R * 0.88, Math.sin(a + 0.26) * R * 0.88); g.stroke(); }
    g.fillStyle = DARK; g.beginPath(); g.arc(0, 0, R - 5, -0.5, 0.5); g.arc(0, 0, R * 0.7, 0.4, -0.4, true); g.fill(); g.restore();
  }
  // the face stays upright, and slides over to the side it looks
  const f = look * 12;
  if (n) {
    // (a long nose, a small mouth, two short brows)
    g.fillStyle = LIGHT; for (const i of [-1, 1]) { g.beginPath(); g.roundRect(i * 23 - 14 + f, -33 - 6 * oh, 28, 8, 4); g.fill(); } g.beginPath(); g.moveTo(-5 + f * 1.2, -20); g.lineTo(5 + f * 1.2, -20); g.lineTo(10 + f * 1.6, 23); g.quadraticCurveTo(f * 1.6, 30, -10 + f * 1.6, 23); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(f, 36, 8, 2.6 + 6 * oh, 0, 0, 7); g.fill();
  } else {
    g.fillStyle = LIGHT; g.beginPath(); g.roundRect(-38 + f, -32 - 6 * oh, 76, 9, 4); g.fill(); g.beginPath(); g.moveTo(-6 + f * 1.2, -20); g.lineTo(6 + f * 1.2, -20); g.lineTo(11 + f * 1.4, 10); g.lineTo(-11 + f * 1.4, 10); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(f, 28, 16 - 6 * oh, 2.8 + 8 * oh, 0, 0, 7); g.fill();
  }
  for (const i of [0, 1]) {
    const ex = (i ? 23 : -23) + f, ey = -8, k = open[i];
    if (k < 0.06) { g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 12, ey); g.quadraticCurveTo(ex, ey + 7, ex + 12, ey); g.stroke(); continue; }
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, 15, 15 * k, 0, 0, 7); g.fill(); g.fillStyle = EYE; g.beginPath(); g.ellipse(ex, ey, 11.5, 11.5 * k, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex + look * 6, ey, 5.2, 5.2 * k, 0, 0, 7); g.fill();
  }
  g.restore();
}
/** its breath: a light creeps round the side it will go to; full, it goes as it lands */
export function drawBreath(g: G, x: number, y: number, out: number, way: 1 | -1) {
  g.lineCap = 'round'; for (const [c, w] of [[INK, 9], [LAMP, 5]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, HEAD.r + 9, -Math.PI / 2 + way * 0.75, -Math.PI / 2 + way * (0.75 + 1.5 * out), way < 0); g.stroke(); }
}
/** lamps along a floor's open way, each a little brighter than the last: `off` floors from here (the one under him and the next burn bright) */
export function drawLamps(g: G, x: number, y: number, way: 1 | -1, off: number, t: number) {
  for (let i = 0; i < 4; i++) {
    const lx = x + way * (30 + i * 76), ly = y - 2 * HEAD.r - 66, a = (off < 0 ? 0.2 : off < 2 ? 0.55 + 0.15 * i : 0.35 + 0.1 * i) * (1 + 0.05 * Math.sin(t * 5 + i));
    g.globalAlpha = Math.min(1, a) * 0.5; g.fillStyle = LAMP; g.beginPath(); g.arc(lx, ly, 15 + 4 * i, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = INK; g.fillRect(lx - 2, ly - 24, 4, 14); g.beginPath(); g.ellipse(lx, ly, 9, 11, 0, 0, 7); g.fill(); g.globalAlpha = Math.min(1, a + 0.15); g.fillStyle = LAMP; g.beginPath(); g.ellipse(lx, ly, 6.5, 8.5, 0, 0, 7); g.fill(); g.globalAlpha = 1;
  }
}
/** the closed end: a post from floor to floor */
export function drawPost(g: G, x: number, y: number, up: number) { g.fillStyle = EDGE; g.fillRect(x - 14, y - up, 28, up); g.fillStyle = '#74747c'; g.fillRect(x - 10, y - up, 20, up); }
/** the stopper in the first floor's open end: loose stones, one on another */
export function drawPlug(g: G, x: number, y: number, w: number, h: number) { for (let k = 0; k * 60 < h; k++) { const o = k % 2 ? 2 : -2; g.fillStyle = INK; g.fillRect(x + o, y + k * 60, w, 60); g.fillStyle = k % 2 ? '#a4a4ac' : '#96969e'; g.fillRect(x + o + 3, y + k * 60 + 3, w - 6, 54); } }
/** a bar: it hangs from the floor over it, just higher than the head goes */
export function drawBar(g: G, x: number, y: number, from: number) {
  g.fillStyle = '#7a5c3c'; g.fillRect(x - 3, from, 6, y - from); g.fillStyle = INK; g.beginPath(); g.roundRect(x - 13, y - 3, 26, 22, 6); g.fill(); g.fillStyle = '#d08a3c'; g.beginPath(); g.roundRect(x - 10, y, 20, 16, 4); g.fill();
}
/** an empty bed, or one waiting: a hollow in a low stone, in its head's own shape. Drawn before what lies in it is; `glow` 0..1, it is wanted */
export function drawBed(g: G, x: number, y: number, n: 0 | 1, glow: number, /** only the stone in front of it: over the head that lies in it */ front = false) {
  const cut = () => { if (n) { g.moveTo(x - 58, y - 30); g.lineTo(x + 58, y - 30); g.lineTo(x + 9, y - 3); g.quadraticCurveTo(x, y + 1, x - 9, y - 3); g.closePath(); } else { g.moveTo(x + Math.cos(0.541) * (HEAD.r + 2), y - 30); g.arc(x, y - HEAD.r, HEAD.r + 2, 0.541, Math.PI - 0.541); g.closePath(); } };
  if (front) { g.fillStyle = '#7b7b84'; g.beginPath(); g.roundRect(x - 82, y - 30, 164, 30, 7); cut(); g.fill('evenodd'); return; }
  const w = 82, h = 30; g.fillStyle = INK; g.beginPath(); g.roundRect(x - w - 3, y - h - 3, 2 * w + 6, h + 6, 9); g.fill(); g.fillStyle = '#7b7b84'; g.beginPath(); g.roundRect(x - w, y - h, 2 * w, h, 7); g.fill();
  g.fillStyle = '#3a3a42'; g.beginPath(); cut(); g.fill();
  if (glow > 0.02) { g.globalAlpha = 0.55 * glow; g.strokeStyle = LAMP; g.lineWidth = 4; g.stroke(); g.globalAlpha = 1; }
}
/** the stone that closes a landing's middle; `gone` 0..1: its two halves draw back into the floor */
export function drawTrap(g: G, x: number, y: number, wide: number, thick: number, gone: number) {
  if (gone >= 1) return; const h = (wide / 2) * (1 - gone); for (const s of [-1, 1]) { const x0 = s < 0 ? x - wide / 2 : x + wide / 2 - h; g.fillStyle = INK; g.fillRect(x0, y, h, thick); g.fillStyle = s < 0 ? '#96969e' : '#8b8b94'; g.fillRect(x0 + 2, y + 3, Math.max(0, h - 4), thick - 6); }
}
/** THE FACE BETWEEN THE BEDS: an eye for each, over its bed's side, and under them its mouth, which is the way down (x: its middle, y: the floor) */
export function drawWallFace(g: G, x: number, y: number, eyes: readonly [number, number], yawn: number, mouth: number, t: number) {
  const top = y - 300; g.fillStyle = '#5f5f69'; g.beginPath(); g.roundRect(x - 170, top, 340, 300, 60); g.fill(); g.fillStyle = '#84848e'; g.beginPath(); g.roundRect(x - 160, top + 10, 320, 290, 52); g.fill();
  g.fillStyle = '#9c9ca6'; g.beginPath(); g.moveTo(x - 14, top + 92); g.lineTo(x + 14, top + 92); g.lineTo(x + 25, top + 158); g.lineTo(x - 25, top + 158); g.fill();
  for (const i of [0, 1]) {
    const ex = x + (i ? 88 : -88), ey = top + 92, k = Math.max(eyes[i], 0); g.fillStyle = '#6c6c76'; g.beginPath(); g.roundRect(ex - 52, ey - 62 - 10 * k, 104, 15, 7); g.fill();
    if (k < 0.06) { g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 40, ey); g.quadraticCurveTo(ex, ey + 18, ex + 40, ey); g.stroke(); continue; }
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, 46, 34 * k, 0, 0, 7); g.fill(); g.fillStyle = LAMP; g.beginPath(); g.ellipse(ex, ey, 40, 29 * k, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(ex + 8 * Math.sin(t * 1.3), ey + 7, 12, 14 * k, 0, 0, 7); g.fill();
  }
  const open = Math.max(yawn * 0.8, mouth); g.fillStyle = INK; g.beginPath(); g.ellipse(x, top + 212, 74 - 26 * yawn, 6 + 54 * open, 0, 0, 7); g.fill();
}
/** a head out of the picture: a round window at that edge, an arrow out of it; its face in it, open or shut; `size` 1 over the zoom, so that it is as big whatever the view */
export function drawHeadWindow(g: G, x: number, y: number, size: number, side: -1 | 1, head: () => void, asleep: boolean, t: number) {
  // (its breath, light with a dark rim: the house's stones are nearly as dark as ink)
  const snore = () => { if (!asleep) return; const u = (t * 0.5) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.font = `17px ${FONT_DISPLAY}`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = INK; g.strokeText('z', -side * (22 + 6 * u), -24 - 12 * u); g.fillStyle = '#e9e4cf'; g.fillText('z', -side * (22 + 6 * u), -24 - 12 * u); g.globalAlpha = 1; };
  const r = 27; g.save(); g.translate(x, y); g.scale(size, size);
  if (houseSpy(g, side, () => { g.scale(0.4, 0.4); g.translate(0, 4); head(); })) { snore(); g.restore(); return; }
  g.fillStyle = INK; g.beginPath(); g.moveTo(side * (r + 10), 0); g.lineTo(side * (r - 5), -11); g.lineTo(side * (r - 5), 11); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.beginPath(); g.arc(0, 0, r - 3, 0, 7); g.fillStyle = '#fffbe8'; g.fill(); g.save(); g.clip(); g.scale(0.4, 0.4); g.translate(0, 4); head(); g.restore();
  snore(); g.restore();
}
