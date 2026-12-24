/** headArt — the rolling stone head, gray and code-drawn (headRoll.ts): the stone turns, the face stays upright, so that he can read it (DIRECT-52); lamps, bars, the light of its breath. Flat fills only. */
import { HEAD } from './headRoll.ts';
type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a2a2aa', LIGHT = '#c9c9cf', DARK = '#83838c', EYE = '#fffbe8', LAMP = '#ffcf6b';

/** its middle at (x, y), turned `turn`; `open` 0..1 each eye; `look` -1..1 the way it means to go; `press` 0..1 how flat a landing has it; `oh`: its mouth */
export function drawHead(g: G, x: number, y: number, turn: number, open: readonly [number, number], look: number, press: number, oh: number) {
  const R = HEAD.r;
  g.save(); g.translate(x, y + R); g.scale(1 + 0.1 * press, 1 - 0.13 * press); g.translate(0, -R);
  g.fillStyle = EDGE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.fillStyle = BODY; g.beginPath(); g.arc(0, 0, R - 4, 0, 7); g.fill();
  // the stone goes round: cuts along its rim, and moss on one side of it
  g.save(); g.rotate(turn); g.strokeStyle = EDGE; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74); g.lineTo(Math.cos(a + 0.26) * R * 0.88, Math.sin(a + 0.26) * R * 0.88); g.stroke(); }
  g.fillStyle = DARK; g.beginPath(); g.arc(0, 0, R - 5, -0.5, 0.5); g.arc(0, 0, R * 0.7, 0.4, -0.4, true); g.fill(); g.restore();
  // the face stays upright, and slides over to the side it looks
  const f = look * 12;
  g.fillStyle = LIGHT; g.beginPath(); g.roundRect(-38 + f, -32 - 6 * oh, 76, 9, 4); g.fill(); g.beginPath(); g.moveTo(-6 + f * 1.2, -20); g.lineTo(6 + f * 1.2, -20); g.lineTo(11 + f * 1.4, 10); g.lineTo(-11 + f * 1.4, 10); g.fill();
  g.fillStyle = INK; g.beginPath(); g.ellipse(f, 28, 16 - 6 * oh, 2.8 + 8 * oh, 0, 0, 7); g.fill();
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
