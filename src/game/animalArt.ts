/**
 * animalArt — TEN ANIMALS A CHILD CAN NAME, IN GRAY (7-3; ENG-W6LIGHTS): the small ones he carries in the carving (pictures/crossArt.ts) and the same ones on the chairs' backs outside
 * (chairArt.ts). Each is told by ONE big thing of its own, in its outline, so it is still itself at thirty pixels: jaws, long ears, two great round eyes, a pale muzzle, pointed ears; eyes on
 * top of the head, a trunk, a hooked beak and a crest, ears at the sides, a snout. NAMED STAND-INS, code-drawn flat, till their paint. A head fills a box one unit wide, its middle at 0, 0.
 */
import { stoneHead } from './friendStone.ts';
export const ANIMALS = ['crocodile', 'hare', 'owl', 'bear', 'cat', 'frog', 'elephant', 'toucan', 'monkey', 'pig'] as const;
/** these two are seen from the side, looking to the right */
export const FROM_THE_SIDE: ReadonlySet<number> = new Set([0, 7]);
export interface AnimalInk { /** out of carved stone (friendStone.ts): awake in its own colours, asleep in the wall, the flat one of the carving; unset, drawn here in these inks */ how?: 'awake' | 'wall' | 'flat'; /** the animal */ fur: string; /** its pale parts: a muzzle, a beak, teeth */ pale: string; /** eyes lit */ light: string; ink: string }
export interface AnimalLook { /** eyes open, 0 to 1 */ open: number; /** where they look, -1 to 1 */ x?: number; y?: number; /** one eye only: the other stays shut */ one?: true }
const TAU = Math.PI * 2;
type C = CanvasRenderingContext2D;
const dot = (c: C, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const oval = (c: C, x: number, y: number, a: number, b: number, f: string, turn = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, turn, 0, TAU); c.fill(); };
const poly = (c: C, f: string, ...p: number[]) => { c.fillStyle = f; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
const line = (c: C, s: string, w: number, ...p: number[]) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
/** an eye: shut it is a line, open a round light with a pupil that looks at him */
function eye(c: C, x: number, y: number, r: number, k: AnimalInk, l: AnimalLook) {
  if (l.open < 0.12 || (l.one && x > 0)) { c.strokeStyle = k.ink; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath(); c.arc(x, y - r * 0.3, r * 0.85, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); return; }
  oval(c, x, y, r + 0.022, (r + 0.022) * (0.4 + 0.6 * l.open), k.ink);
  oval(c, x, y, r, r * l.open, k.light);
  dot(c, x + (l.x ?? 0) * r * 0.4, y + (l.y ?? 0) * r * 0.4 * l.open, r * 0.5 * Math.min(1, 0.5 + l.open), k.ink);
}
const HEADS: Array<(c: C, k: AnimalInk, l: AnimalLook) => void> = [
  // crocodile: from the side, jaws wide open, teeth all along
  (c, k, l) => {
    poly(c, k.fur, -0.48, 0.02, -0.4, -0.22, -0.16, -0.24, 0.0, -0.14, 0.4, -0.2, 0.49, -0.12, 0.48, -0.02, 0.0, 0.06, -0.05, 0.12, 0.44, 0.24, 0.42, 0.34, -0.1, 0.36, -0.42, 0.28);
    dot(c, -0.24, -0.24, 0.13, k.fur); dot(c, 0.42, -0.19, 0.055, k.fur);
    for (let i = 0; i < 5; i++) { const x = 0.06 + i * 0.085; poly(c, k.pale, x, 0.035 - i * 0.012, x + 0.08, 0.025 - i * 0.012, x + 0.04, 0.12 - i * 0.012); poly(c, k.pale, x - 0.01, 0.15 + i * 0.022, x + 0.07, 0.17 + i * 0.022, x + 0.03, 0.08 + i * 0.022); }
    for (const x of [-0.44, -0.36]) poly(c, k.fur, x - 0.04, -0.1, x + 0.02, -0.3, x + 0.07, -0.12);
    eye(c, -0.22, -0.24, 0.075, k, l);
  },
  // hare: ears as long as its head
  (c, k, l) => {
    for (const d of [-1, 1]) { oval(c, 0.12 * d, -0.29, 0.085, 0.23, k.fur, 0.12 * d); oval(c, 0.12 * d, -0.27, 0.04, 0.16, k.pale, 0.12 * d); }
    oval(c, 0, 0.17, 0.27, 0.27, k.fur);
    for (const d of [-1, 1]) oval(c, 0.07 * d, 0.27, 0.085, 0.07, k.pale);
    poly(c, k.ink, -0.035, 0.19, 0.035, 0.19, 0, 0.235);
    c.fillStyle = k.pale; c.fillRect(-0.05, 0.31, 0.045, 0.11); c.fillRect(0.005, 0.31, 0.045, 0.11);
    for (const d of [-1, 1]) eye(c, 0.13 * d, 0.09, 0.055, k, l);
  },
  // owl: two great round eyes in pale rings, tufts, a beak between
  (c, k, l) => {
    oval(c, 0, 0.06, 0.4, 0.4, k.fur);
    for (const d of [-1, 1]) poly(c, k.fur, 0.38 * d, -0.46, 0.06 * d, -0.26, 0.38 * d, -0.04);
    for (const d of [-1, 1]) { dot(c, 0.18 * d, -0.03, 0.19, k.pale); eye(c, 0.18 * d, -0.03, 0.115, k, l); }
    poly(c, k.ink, -0.06, 0.09, 0.06, 0.09, 0, 0.24);
    for (const [x, y] of [[-0.14, 0.3], [0, 0.33], [0.14, 0.3]]) line(c, k.pale, 0.03, x - 0.045, y - 0.03, x, y, x + 0.045, y - 0.03);
  },
  // bear: round ears, a pale muzzle with a big nose
  (c, k, l) => {
    for (const d of [-1, 1]) { dot(c, 0.29 * d, -0.29, 0.15, k.fur); dot(c, 0.29 * d, -0.29, 0.075, k.pale); }
    oval(c, 0, 0.04, 0.42, 0.38, k.fur);
    oval(c, 0, 0.19, 0.21, 0.17, k.pale); oval(c, 0, 0.1, 0.09, 0.06, k.ink); line(c, k.ink, 0.03, 0, 0.15, 0, 0.23); line(c, k.ink, 0.03, -0.09, 0.24, 0, 0.23, 0.09, 0.24);
    for (const d of [-1, 1]) eye(c, 0.19 * d, -0.07, 0.055, k, l);
  },
  // cat: pointed ears, whiskers far out
  (c, k, l) => {
    for (const d of [-1, 1]) { poly(c, k.fur, 0.36 * d, -0.46, 0.05 * d, -0.22, 0.38 * d, 0.02); poly(c, k.pale, 0.31 * d, -0.35, 0.16 * d, -0.22, 0.31 * d, -0.1); }
    oval(c, 0, 0.08, 0.38, 0.32, k.fur);
    for (const d of [-1, 1]) for (const [y, e] of [[0.13, 0.07], [0.19, 0.19], [0.25, 0.31]]) line(c, k.pale, 0.025, 0.16 * d, y, 0.48 * d, e);
    poly(c, k.pale, -0.05, 0.13, 0.05, 0.13, 0, 0.19); line(c, k.pale, 0.03, -0.09, 0.27, -0.04, 0.26, 0, 0.2, 0.04, 0.26, 0.09, 0.27);
    for (const d of [-1, 1]) eye(c, 0.17 * d, 0.0, 0.075, k, l);
  },
  // frog: its eyes stand on top of its head; one wide mouth
  (c, k, l) => {
    for (const d of [-1, 1]) dot(c, 0.23 * d, -0.22, 0.17, k.fur);
    oval(c, 0, 0.1, 0.48, 0.28, k.fur); oval(c, 0, 0.24, 0.32, 0.13, k.pale);
    c.strokeStyle = k.ink; c.lineWidth = 0.04; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.38, 0.06); c.quadraticCurveTo(0, 0.24, 0.38, 0.06); c.stroke();
    for (const d of [-1, 1]) eye(c, 0.23 * d, -0.23, 0.105, k, l);
  },
  // elephant: ears like two sails, a trunk down past its chin
  (c, k, l) => {
    for (const d of [-1, 1]) { oval(c, 0.33 * d, -0.05, 0.17, 0.3, k.fur, -0.15 * d); oval(c, 0.34 * d, -0.04, 0.1, 0.21, k.pale, -0.15 * d); }
    oval(c, 0, -0.1, 0.25, 0.28, k.fur);
    for (const d of [-1, 1]) line(c, k.pale, 0.06, 0.12 * d, 0.14, 0.19 * d, 0.3);
    line(c, k.fur, 0.16, 0, 0.0, 0, 0.32, 0.12, 0.42); for (const y of [0.1, 0.19, 0.28]) line(c, k.ink, 0.02, -0.05, y, 0.05, y);
    for (const d of [-1, 1]) eye(c, 0.12 * d, -0.13, 0.05, k, l);
  },
  // toucan (the lead, 12-23: a toucan everywhere): from the side, a great hooked beak and a crest thrown up
  (c, k, l) => {
    for (const [x, y] of [[-0.42, -0.36], [-0.26, -0.47], [-0.06, -0.49]]) line(c, k.fur, 0.1, -0.08, -0.16, x, y);
    oval(c, -0.08, 0.06, 0.3, 0.34, k.fur);
    c.fillStyle = k.pale; c.beginPath(); c.moveTo(0.1, -0.16); c.quadraticCurveTo(0.5, -0.16, 0.38, 0.3); c.quadraticCurveTo(0.3, 0.12, 0.12, 0.14); c.closePath(); c.fill();
    poly(c, k.pale, 0.12, 0.17, 0.28, 0.2, 0.18, 0.31); line(c, k.ink, 0.025, 0.12, 0.15, 0.32, 0.16);
    dot(c, -0.04, -0.04, 0.13, k.pale); eye(c, -0.04, -0.04, 0.08, k, l);
  },
  // monkey: ears out at the sides, a pale face like a heart
  (c, k, l) => {
    for (const d of [-1, 1]) { dot(c, 0.37 * d, 0, 0.13, k.fur); dot(c, 0.37 * d, 0, 0.07, k.pale); }
    oval(c, 0, -0.02, 0.32, 0.36, k.fur); poly(c, k.fur, -0.08, -0.34, 0.02, -0.48, 0.1, -0.33);
    for (const d of [-1, 1]) dot(c, 0.11 * d, -0.06, 0.14, k.pale); oval(c, 0, 0.18, 0.23, 0.17, k.pale);
    for (const d of [-1, 1]) dot(c, 0.035 * d, 0.1, 0.018, k.ink);
    c.strokeStyle = k.ink; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.13, 0.19); c.quadraticCurveTo(0, 0.32, 0.13, 0.19); c.stroke();
    for (const d of [-1, 1]) eye(c, 0.11 * d, -0.06, 0.06, k, l);
  },
  // pig: a round snout with two holes, ears that fold
  (c, k, l) => {
    oval(c, 0, 0.04, 0.42, 0.37, k.fur);
    for (const d of [-1, 1]) { poly(c, k.fur, 0.42 * d, -0.42, 0.06 * d, -0.28, 0.36 * d, -0.04); poly(c, k.pale, 0.4 * d, -0.38, 0.22 * d, -0.26, 0.42 * d, -0.12); }
    oval(c, 0, 0.13, 0.21, 0.155, k.pale); for (const d of [-1, 1]) oval(c, 0.075 * d, 0.13, 0.035, 0.065, k.ink);
    line(c, k.ink, 0.03, -0.09, 0.33, 0, 0.35, 0.09, 0.33);
    for (const d of [-1, 1]) eye(c, 0.21 * d, -0.09, 0.055, k, l);
  },
];
/** one animal's head, `size` wide, its middle at (x, y) */
export function drawAnimal(c: CanvasRenderingContext2D, animal: number, x: number, y: number, size: number, ink: AnimalInk, look: AnimalLook): void {
  if (ink.how && stoneHead(c, animal, x, y, size, ink.how, look)) return;
  c.save(); c.translate(x, y); c.scale(size, size);
  HEADS[animal % HEADS.length](c, ink, look);
  c.restore();
}
