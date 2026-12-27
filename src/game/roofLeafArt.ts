/**
 * roofLeafArt — THE ROOF LEAF and who sits in the dark, drawn (roofLeaf.ts, ENG-W6LEAF). Every picture is a NAMED STAND-IN (ROOF_FRAMES), at its true size
 * against Pokey (89 px), through the ONE lookup `pic`: a painted frame of the same name drops in there. Baked once as the stage starts and stamped: no
 * gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2). The lit water and its shaft are waterLightArt.ts's and openWaterArt.ts's.
 * The vine is the lightest thing in the picture: pale bark worn by claws. Its leaf hinges on the side AWAY from his way on, so open it never hides it.
 */
import { filterFor } from './plainDraw.ts';
import type { Who } from './roofLeaf.ts';
import { putOtter, warmBaskets } from './basketArt.ts'; // (ENG-W6BASKET's otters, as they stand)
import { drawFriend, wearFriends } from './friendsPaint.ts';
import { layHour, skyHour, skyHourKey, thin } from './skyHours.ts'; // (ENG-W6A)

export const ROOF_FRAMES = {
  canopy: { w: 640, h: 420, n: 1, what: 'the shut roof: leaf over leaf, dark, ragged underneath; it runs on up out of the picture and repeats across' },
  bigLeaf: { w: 460, h: 176, n: 1, what: 'one leaf as big as a house, from under, its stalk (the hinge) at the left' },
  bigHole: { w: 560, h: 300, n: 1, what: 'the gaps in the roof with noon behind: the leaves themselves cut the light, thin ones lit through, green; below it only fades' },
  lip: { w: 280, h: 340, n: 1, what: 'a clump of the same dark leaves, hung over the step where one roof ends lower than the next: they point out to its right and down' },
  dark: { w: 8, h: 8, n: 1, what: 'the plain dark over the shut roof, up out of the picture' },
  shutRoof: { w: 520, h: 120, n: 1, what: 'the same place shut: overlapped dark leaves, one thread of light between two' },
  stays: { w: 760, h: 560, n: 1, what: 'the piece of the roof that never opens: dark leaf over leaf, ragged at its sides and its foot; repeated up out of the picture' },
  shade: { w: 128, h: 128, n: 1, what: 'the dark still under it when all the rest is noon, behind its leaves: soft at both sides, coming in from nothing at its top and gone at its foot' },
  deep: { w: 96, h: 96, n: 1, what: 'and its water: the darkest on the screen, darker the deeper; soft at both sides, where the bank\'s ragged edge is' },
  earth: { w: 96, h: 200, n: 1, what: 'noon on the ground: a warm edge of light along its top, then brown, less the deeper; soft at both sides, where a bank is ragged' },
  tie: { w: 112, h: 46, n: 1, what: 'the big leaf\'s own stalk, wound three times round the vine and knotted: what pulls the leaf open' },
  vine: { w: 30, h: 640, n: 1, what: 'the vine, pale worn bark, claw marks low on it, a curled foot; as long as it hangs, taken from its foot up' },
  beam: { w: 150, h: 256, n: 1, what: 'one beam of noon, slanting, soft at both sides and gone to nothing at its foot: it may fall on ground of any height' },
  bit: { w: 16, h: 10, n: 1, what: 'a scrap of leaf coming down in the light as a heavy leaf starts to go' },
  eyes: { w: 34, h: 16, n: 3, what: 'two sleepy eyes in the dark: open, half shut, shut' },
  turtle: { w: 96, h: 60, n: 2, what: 'a big old turtle sitting, blinking in the light: eyes open, eyes shut' },
  heron: { w: 92, h: 150, n: 1, what: 'a heron standing' },
  heronPull: { w: 150, h: 104, n: 1, what: 'the heron hauling: feet dug in, leaning right back, neck out straight and low, the vine in its bill' },
  turtlePull: { w: 104, h: 66, n: 1, what: 'the turtle hauling: neck right out, somebody\'s tail in its beak, back feet dug in' },
  calf: { w: 136, h: 104, n: 2, what: 'the manatee\'s calf at the top of the water: looking up; hauling, eyes shut tight' },
  manatee: { w: 250, h: 160, n: 2, what: 'the old manatee\'s head and shoulders out of the water: chewing; the vine\'s end in her mouth' },
  cheek: { w: 18, h: 14, n: 1, what: 'an otter\'s cheek blown out round: he holds his breath' },
  firefly: { w: 44, h: 44, n: 1, what: 'Flicker: a firefly and his small glow' },
} as const;
export type RoofFrame = keyof typeof ROOF_FRAMES;
const DENSITY = 2;
const baked = new Map<string, HTMLCanvasElement>();
/** the hour they were made in (skyHours.ts): the leaves go its way, as everything in front of the sky does, and what falls through a hole is its light */
let madeIn = '';
const inHour = (g: CanvasRenderingContext2D, w: number, h: number) => { const hour = skyHour(); if (hour) layHour(g, hour.wood, 0, 0, w, h); };
/** THE ONE LOOKUP: the picture of this name, its i-th state */
export function pic(name: RoofFrame, i = 0): HTMLCanvasElement | null {
  if (madeIn !== skyHourKey()) { madeIn = skyHourKey(); baked.clear(); }
  const key = `${name}${i}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = ROOF_FRAMES[name], c = document.createElement('canvas'), d = f.w > 200 ? 1.5 : DENSITY;
  c.width = Math.round(f.w * d);
  c.height = Math.round(f.h * d);
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(d, d);
  if (!drawFriend(g, name, i, f.w, f.h)) PAINT[name](g, f.w, f.h, i);
  baked.set(key, c);
  return c;
}
/** the friends in paint: asked for as a stage with them in it starts, never with the game; baked anew, once, as the picture comes in */
let painted = false;
/** bake what a stage needs as it starts, never in play */
export function warmRoof(who: Iterable<Who>, pull = false, stays = false): void {
  who = [...who];
  if (!painted) wearFriends(() => { if (!painted) { painted = true; baked.clear(); warmRoof(who, pull, stays); } });
  if ([...who].some((n) => !(n in ROOF_FRAMES))) { warmBaskets(); pic('cheek'); }
  for (const n of ['canopy', 'bigLeaf', 'bigHole', 'dark', 'lip', 'shutRoof', 'vine', 'tie', ...(pull ? ['earth'] : []), ...(stays ? ['stays', 'shade', 'deep'] : []), 'beam', 'bit', 'eyes', ...new Set([...who].filter((n) => n in ROOF_FRAMES)), ...(pull ? ['heronPull', 'turtlePull'] : [])] as RoofFrame[]) for (let i = 0; i < ROOF_FRAMES[n].n; i++) pic(n, i);
}
export function paintRoof(name: RoofFrame, i: number, g: CanvasRenderingContext2D): void { PAINT[name](g, ROOF_FRAMES[name].w, ROOF_FRAMES[name].h, i); }

type G = CanvasRenderingContext2D;
const INK = '#16241a';
const leaf = (g: G, x: number, y: number, w: number, h: number, a: number, col: string, vein: string, line = 3) => {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * 0.18, -h * 0.8, w * 0.7, -h * 0.66, w, 0); g.bezierCurveTo(w * 0.7, h * 0.66, w * 0.18, h * 0.8, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = line; g.stroke();
  g.clip(); // (as it is baked: its veins end at its own edge)
  g.strokeStyle = vein; g.lineWidth = line * 0.8; g.beginPath(); g.moveTo(3, 0); g.lineTo(w * 0.94, 0);
  for (let k = 1; k < 8; k++) { const u = (k / 8) * w, t = h * 0.42 * Math.sin((k / 8) * Math.PI); g.moveTo(u, 0); g.quadraticCurveTo(u + w * 0.05, -t * 0.7, u + w * 0.11, -t); g.moveTo(u, 0); g.quadraticCurveTo(u + w * 0.05, t * 0.7, u + w * 0.11, t); }
  g.stroke(); g.restore();
};
/** a thin leaf with the sun behind it: green lit through, paler toward its tip, its rib the lightest thing in it, no ink round it */
const glow = (g: G, x: number, y: number, w: number, h: number, a: number, col: string, sun: string) => {
  g.save(); g.translate(x, y); g.rotate(a);
  const shape = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * 0.18, -h * 0.8, w * 0.7, -h * 0.66, w, 0); g.bezierCurveTo(w * 0.7, h * 0.66, w * 0.18, h * 0.8, 0, 0); g.closePath(); };
  const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, '#2f5a34'); s.addColorStop(0.35, col); s.addColorStop(1, '#c6e487');
  shape(); g.fillStyle = s; g.fill(); g.strokeStyle = 'rgba(38, 74, 40, 0.75)'; g.lineWidth = 2; g.stroke();
  g.strokeStyle = thin(sun, 0.7); g.lineWidth = 1.8; g.beginPath(); g.moveTo(4, 0); g.lineTo(w * 0.93, 0);
  for (let k = 2; k < 7; k++) { const u = (k / 8) * w, t = h * 0.38 * Math.sin((k / 8) * Math.PI); for (const d of [-1, 1]) { g.moveTo(u, 0); g.quadraticCurveTo(u + w * 0.05, d * t * 0.7, u + w * 0.11, d * t); } }
  g.stroke(); g.restore();
};
const blob = (g: G, col: string, path: () => void, lw = 2.6) => { g.beginPath(); path(); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
const eye = (g: G, x: number, y: number, r: number, open: boolean) => {
  if (!open) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 1, r, 0.25, Math.PI - 0.25); g.stroke(); return; }
  g.fillStyle = '#fbf7e6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(x + r * 0.2, y + r * 0.1, r * 0.55, 0, 7); g.fill();
  // (a sleepy lid over the top third)
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r, y - r * 0.4); g.lineTo(x + r, y - r * 0.4); g.stroke();
};
/** the gap's middle, from its picture's top (px) */
const HOLE_Y = 130;
/** the vine's twist and bend come round again after this much of it (px, 8 turns of its twist), so it can be as long as it must; and where on the stalk's picture the vine goes through */
const VINE_LAP = 152, TIE_AT = 80;
const PAINT: Record<RoofFrame, (g: G, w: number, h: number, i: number) => void> = {
  bigLeaf(g, w, h) { leaf(g, 6, h / 2, w - 12, h * 0.8, 0, '#3b6b3c', '#86ac62', 4); inHour(g, w, h); },
  dark(g, w, h) { g.fillStyle = '#12241a'; g.fillRect(0, 0, w, h); inHour(g, w, h); },
  canopy(g, w, h) {
    g.fillStyle = '#12241a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, h - 126); // (no sky between the leaves; its foot in soft bumps, the same at both sides)
    for (let k = 0; k < 10; k++) g.quadraticCurveTo(((k + 0.5) / 10) * w, h - (k % 2 ? 66 : 84), ((k + 1) / 10) * w, h - 126);
    g.lineTo(w, 0); g.closePath(); g.fill();
    // (leaf over leaf, each drawn again one width to either side so that it repeats with no join; the lowest hang ragged)
    const cols = ['#15291d', '#1a3222', '#1f3b28', '#183021', '#234430'];
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 7; row++) for (let k = 0; k < 8; k++) {
      const x = ((k + (row % 2) * 0.5) / 8) * w + (rnd() - 0.5) * 34, y = 6 + row * 48 + rnd() * 22, l = 120 + rnd() * 70, a = (rnd() < 0.5 ? 0.35 : Math.PI - 0.35) + (rnd() - 0.5) * 0.5, c = cols[(row + k * 2) % 5];
      for (const dx of [-w, 0, w]) leaf(g, x + dx, y, l, 58, a, c, '#2d5236', 2.6);
    }
    // (its underside: leaves hanging down off it, no two alike, over any straight edge)
    for (let k = 0; k < 13; k++) {
      const x = ((k + 0.5) / 13) * w + (rnd() - 0.5) * 22, y = h - 186 + rnd() * 34, l = 96 + rnd() * 52, a = (k % 2 ? 0.85 : Math.PI - 0.85) + (rnd() - 0.5) * 0.7, c = cols[k % 5];
      for (const dx of [-w, 0, w]) leaf(g, x + dx, y, l, 50, a, c, '#2d5236', 2.6);
    }
    inHour(g, w, h);
  },
  lip(g, w, h) {
    const cols = ['#15291d', '#1a3222', '#1f3b28', '#183021', '#234430'];
    let r = 23; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    // (from the top down, each over the last: one in over the lower roof, one out past its end, no two begun in a line; the lowest hang, whole inside the picture)
    for (let k = 0; k < 10; k++) {
      const y = 30 + k * 21.5 + rnd() * 8;
      leaf(g, w / 2 + 62 - rnd() * 56, y, 100 + rnd() * 36, 50, Math.PI - 0.2 - rnd() * 0.75, cols[(k * 2 + 1) % 5], '#2d5236', 2.6);
      leaf(g, w / 2 - 66 + rnd() * 56, y + 6, 112 + rnd() * 34, 52, 0.15 + rnd() * 0.75, cols[(k * 3) % 5], '#2d5236', 2.6);
    }
    inHour(g, w, h);
  },
  bigHole(g, w, h) {
    const m = w / 2, y = HOLE_Y, sun = skyHour()?.sun ?? '#fbefb4';
    // (the roof round it: long dark leaves reaching in from every side but below, each a different way, so no gap is like another; each whole inside the picture: begun past its side one was cut flat)
    for (const [x, dy, l, th, a, c] of [[6, -62, 240, 74, 0.3, '#1a3522'], [w - 6, -58, 236, 72, Math.PI - 0.34, '#1c3825'], [120, -122, 190, 62, 0.62, '#1f3f28'], [w - 104, -124, 186, 60, Math.PI - 0.7, '#234630'], [m - 12, -128, 150, 54, 1.32, '#1a3522'], [6, 6, 202, 66, 0.04, '#1f3f28'], [w - 6, 10, 194, 64, Math.PI + 0.02, '#234630']] as const) leaf(g, x, y + dy, l, th, a, c, '#3f6b41');
    inHour(g, w, h);
    // (behind them the hour's own light: brightest high up, and at every side gone to nothing before the picture ends)
    g.globalCompositeOperation = 'destination-over';
    for (const [dx, dy, rx, ry, a] of [[0, -14, 176, 92, 1], [-16, -8, 226, 118, 0.9], [14, 8, 262, 136, 0.55]] as const) {
      const s = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      s.addColorStop(0, a === 1 ? '#fffdf0' : thin(sun, a)); s.addColorStop(0.4, a === 1 ? thin('#fffdf0', 0.86) : thin(sun, a * 0.76)); s.addColorStop(0.75, thin(sun, a * 0.24)); s.addColorStop(1, thin(sun, 0));
      g.save(); g.translate(m + dx, y + dy); g.scale(rx, ry); g.fillStyle = s; g.fillRect(-1, -1, 2, 2); g.restore();
    }
    g.globalCompositeOperation = 'source-over';
    // (the thin ones across it, the sun coming through them; they hang over its foot, so the light has no edge of its own there)
    for (const [dx, dy, l, th, a, c] of [[-206, -34, 138, 46, 0.44, '#5d9440'], [212, -40, 132, 44, Math.PI - 0.5, '#66a045'], [-128, -96, 104, 38, 0.92, '#74ad4a'], [118, -98, 108, 38, Math.PI - 0.98, '#6aa545'], [-176, 18, 128, 42, 0.3, '#7fb650'], [178, 20, 124, 42, Math.PI - 0.34, '#76ae4b'], [-70, -30, 78, 30, 1.1, '#9ccc62'], [66, -36, 82, 30, Math.PI - 1.2, '#a6d36a'], [-104, 26, 74, 28, 0.86, '#93c65c'], [96, 28, 70, 28, Math.PI - 0.9, '#8cc057']] as const) glow(g, m + dx, y + dy, l, th, a, c, sun);
  },
  shutRoof(g, w, h) {
    for (const [x, y, l, a, c] of [[4, h * 0.3, 260, 0.1, '#1a3522'], [w - 4, h * 0.28, 260, Math.PI - 0.12, '#1c3825'], [90, h * 0.62, 240, -0.08, '#234630'], [w - 60, h * 0.64, 250, Math.PI + 0.06, '#1f3f28']] as const) leaf(g, x, y, l, 74, a, c, '#355c39');
    inHour(g, w, h);
    g.strokeStyle = 'rgba(255, 246, 200, 0.75)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.42, h * 0.52); g.quadraticCurveTo(w * 0.52, h * 0.44, w * 0.63, h * 0.5); g.stroke();
  },
  stays(g, w, h) {
    const cols = ['#15291d', '#1a3222', '#1f3b28', '#183021', '#234430'];
    let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#12241a'; g.beginPath(); g.moveTo(120, 0); g.lineTo(w - 120, 0); g.quadraticCurveTo(w - 70, h * 0.4, w - 150, h - 120); g.quadraticCurveTo(w / 2, h - 70, 150, h - 120); g.quadraticCurveTo(70, h * 0.4, 120, 0); g.fill();
    // (its sides and its foot: leaves pointing out and down; then leaf over leaf across it)
    for (let k = 0; k < 13; k++) for (const d of [-1, 1]) leaf(g, w / 2 + d * (w / 2 - 176 + rnd() * 26), 6 + k * 34 + rnd() * 14, 126 + rnd() * 34, 52, d > 0 ? 0.35 + rnd() * 0.5 : Math.PI - 0.35 - rnd() * 0.5, cols[(k + (d > 0 ? 2 : 0)) % 5], '#2d5236', 2.6);
    for (let k = 0; k < 11; k++) leaf(g, 160 + ((k + 0.5) / 11) * (w - 320), h - 170 + rnd() * 30, 104 + rnd() * 34, 50, k % 2 ? 0.95 : Math.PI - 0.95, cols[k % 5], '#2d5236', 2.6);
    for (let row = 0; row < 8; row++) for (let k = 0; k < 5; k++) { const right = rnd() < 0.5; leaf(g, w / 2 + (right ? -1 : 1) * 90 + (k - 2) * 78 + (rnd() - 0.5) * 30, 10 + row * 50 + rnd() * 18, 130 + rnd() * 50, 58, (right ? 0.35 : Math.PI - 0.35) + (rnd() - 0.5) * 0.4, cols[(row + k * 2) % 5], '#2d5236', 2.6); }
    inHour(g, w, h);
  },
  shade(g, w, h) {
    for (let y = 0; y < h; y += 1) { const a = 0.72 * Math.min(1, y / h / 0.34) * Math.min(1, (1 - y / h) / 0.2), s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(8, 20, 16, 0)'); s.addColorStop(0.3, `rgba(8, 20, 16, ${a.toFixed(3)})`); s.addColorStop(0.7, `rgba(8, 20, 16, ${a.toFixed(3)})`); s.addColorStop(1, 'rgba(8, 20, 16, 0)'); g.fillStyle = s; g.fillRect(0, y, w, 1); }
  },
  deep(g, w, h) { for (let x = 0; x < w; x += 1) { const a = Math.min(1, (x + 0.5) / 32, (w - x - 0.5) / 32), s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, `rgba(8, 16, 18, ${(0.62 * a).toFixed(3)})`); s.addColorStop(1, `rgba(6, 12, 14, ${(0.8 * a).toFixed(3)})`); g.fillStyle = s; g.fillRect(x, 0, 1, h); } },
  earth(g, w, h) { for (let x = 0; x < w; x += 1) { const a = Math.min(1, (x + 0.5) / 32, (w - x - 0.5) / 32), s = g.createLinearGradient(0, 0, 0, h), c = (q: string, v: number) => `rgba(${q}, ${(v * a).toFixed(3)})`; s.addColorStop(0, c('255, 220, 140', 0.3)); s.addColorStop(0.05, c('236, 170, 96', 0.36)); s.addColorStop(0.12, c('178, 104, 56', 0.4)); s.addColorStop(0.5, c('140, 80, 44', 0.36)); s.addColorStop(1, c('112, 64, 38', 0.28)); g.fillStyle = s; g.fillRect(x, 0, 1, h); } },
  tie(g, w, h) {
    // (the stalk comes from the left; the vine goes down through it at TIE_AT)
    const y = h / 2, at = TIE_AT, line = (col: string, lw: number, path: () => void) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); path(); g.stroke(); };
    const stalk = () => { g.moveTo(5, y); g.quadraticCurveTo(at * 0.5, y - 7, at - 7, y + 1); };
    line(INK, 13, stalk); line('#4d8047', 8.5, stalk); line('#86ac62', 2.6, () => { g.moveTo(8, y - 2); g.quadraticCurveTo(at * 0.5, y - 9, at - 8, y - 1); });
    for (const d of [-9, 0, 9]) { const wrap = () => { g.moveTo(at - 9, y + d + 3); g.quadraticCurveTo(at, y + d + 6, at + 9, y + d - 3); }; line(INK, 10.5, wrap); line(d ? '#4d8047' : '#5c9450', 6.6, wrap); }
    // (its loose end, and a small new leaf on it)
    const end = () => { g.moveTo(at + 8, y + 7); g.quadraticCurveTo(at + 17, y + 8, at + 18, y + 14); };
    line(INK, 7, end); line('#4d8047', 3.8, end); leaf(g, at + 9, y - 10, 22, 14, -0.45, '#7fae57', '#b9d68a', 1.6);
  },
  vine(g, w, h) {
    const m = w / 2, foot = h - 26;
    const run = (col: string, lw: number, dx = 0) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(m + dx, -8); for (let y = -8; y <= foot; y += 8) g.lineTo(m + dx + Math.sin((y / VINE_LAP) * Math.PI * 2) * 1.6, y); g.quadraticCurveTo(m + dx, h - 6, m + 9 + dx * 0.4, h - 10); g.stroke(); };
    run('#33291c', 15); run('#d9c7a0', 11); run('#f4e8c9', 4, -2.4);
    // the twist, and claws' marks where hands go
    g.strokeStyle = '#a58f66'; g.lineWidth = 1.8; for (let y = -13; y < foot; y += 19) { g.beginPath(); g.moveTo(m - 5, y + 7); g.quadraticCurveTo(m, y + 5, m + 5, y); g.stroke(); }
    g.strokeStyle = '#6d5637'; g.lineWidth = 1.6; for (const y of [foot - 150, foot - 118, foot - 84, foot - 52]) for (const d of [-3, 0, 3]) { g.beginPath(); g.moveTo(m + d + 1.5, y); g.lineTo(m + d - 1.5, y + 11); g.stroke(); }
    // a pair of small leaves at the foot
    leaf(g, m + 2, foot - 8, 13, 9, 0.5, '#7fae57', '#b9d68a', 1.4);
  },
  cheek(g, w, h) { g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 1.2, h / 2 - 1.2, 0, 0, 7); g.fillStyle = '#c9b9ae'; g.fill(); g.strokeStyle = '#33231f'; g.lineWidth = 1.3; g.stroke(); g.fillStyle = 'rgba(255, 246, 238, 0.6)'; g.beginPath(); g.ellipse(w * 0.42, h * 0.36, 3.6, 2, -0.3, 0, 7); g.fill(); },
  beam(g, w, h) {
    for (let y = 0; y < h; y += 2) { const u = y / h, m = w * (0.34 + 0.24 * u), q = w * (0.2 + 0.2 * u), a = 0.8 * Math.min(1, u / 0.12) * (1 - 0.6 * u) * Math.min(1, (1 - u) / 0.24), s = g.createLinearGradient(m - q, 0, m + q, 0); s.addColorStop(0, 'rgba(255, 240, 180, 0)'); s.addColorStop(0.5, `rgba(255, 246, 206, ${a.toFixed(3)})`); s.addColorStop(1, 'rgba(255, 240, 180, 0)'); g.fillStyle = s; g.fillRect(m - q, y, q * 2, 2); }
  },
  bit(g, w, h) { leaf(g, 1, h / 2, w - 2, h * 0.8, 0, '#8db35f', '#c3da92', 1.4); },
  eyes(g, w, h, i) {
    for (const x of [w * 0.27, w * 0.73]) {
      if (i === 2) { g.strokeStyle = 'rgba(236, 226, 176, 0.5)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 5, h * 0.55); g.quadraticCurveTo(x, h * 0.72, x + 5, h * 0.55); g.stroke(); continue; }
      g.fillStyle = '#efe5ad'; g.beginPath(); g.ellipse(x, h / 2, 6, i ? 2.8 : 4.8, 0, 0, 7); g.fill();
      g.fillStyle = '#2a2a20'; g.beginPath(); g.ellipse(x + 0.8, h / 2 + (i ? 0.4 : 0.8), 2.4, i ? 2 : 2.9, 0, 0, 7); g.fill();
    }
  },
  turtle(g, w, h, i) {
    for (const x of [18, 58]) blob(g, '#6f8f58', () => g.ellipse(x + 6, h - 7, 13, 6.5, 0, 0, 7), 2);
    blob(g, '#7c9c62', () => { g.moveTo(66, h - 20); g.bezierCurveTo(74, h - 26, 74, h - 40, 84, h - 42); g.bezierCurveTo(97, h - 42, 97, h - 24, 86, h - 22); g.bezierCurveTo(80, h - 20, 78, h - 12, 68, h - 10); });
    blob(g, '#6b5a35', () => { g.moveTo(4, h - 12); g.bezierCurveTo(4, 4, 70, -4, 74, h - 12); });
    g.strokeStyle = '#94804d'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, h - 14); g.lineTo(28, 18); g.moveTo(44, h - 14); g.lineTo(44, 12); g.moveTo(60, h - 14); g.lineTo(58, 20); g.moveTo(12, h - 28); g.quadraticCurveTo(40, h - 40, 69, h - 28); g.stroke();
    eye(g, 86, h - 33, 3.8, i === 0);
  },
  heron(g, _w, h) {
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(34, h - 44); g.lineTo(32, h - 2); g.moveTo(46, h - 44); g.lineTo(50, h - 2); g.stroke();
    g.strokeStyle = '#c4a25a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(34, h - 44); g.lineTo(32, h - 2); g.moveTo(46, h - 44); g.lineTo(50, h - 2); g.stroke();
    blob(g, '#8fa3b4', () => { g.moveTo(8, h - 46); g.bezierCurveTo(12, h - 82, 44, h - 88, 58, h - 70); g.bezierCurveTo(60, h - 50, 40, h - 36, 8, h - 46); });
    blob(g, '#e8ecea', () => { g.moveTo(44, h - 74); g.bezierCurveTo(66, h - 92, 40, 44, 56, 24); g.bezierCurveTo(64, 14, 74, 22, 68, 34); g.bezierCurveTo(56, 52, 74, h - 84, 58, h - 62); });
    blob(g, '#e0a63e', () => { g.moveTo(68, 23); g.lineTo(91, 30); g.lineTo(67, 31); }, 1.8);
    g.strokeStyle = '#2b3340'; g.lineWidth = 3; g.beginPath(); g.moveTo(62, 20); g.quadraticCurveTo(46, 14, 36, 20); g.stroke();
    eye(g, 63, 25, 3.2, true);
  },
  heronPull(g, w, h) {
    for (const [c, lw] of [[INK, 5], ['#c4a25a', 2.4]] as const) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, h - 46); g.lineTo(72, h - 3); g.moveTo(54, h - 44); g.lineTo(88, h - 3); g.stroke(); }
    blob(g, '#8fa3b4', () => { g.moveTo(4, h - 40); g.bezierCurveTo(4, h - 78, 40, h - 96, 62, h - 78); g.bezierCurveTo(70, h - 56, 44, h - 36, 4, h - 40); });
    blob(g, '#e8ecea', () => { g.moveTo(50, h - 80); g.bezierCurveTo(72, h - 78, 92, h - 58, 112, h - 47); g.bezierCurveTo(124, h - 44, 124, h - 30, 112, h - 31); g.bezierCurveTo(88, h - 38, 70, h - 56, 54, h - 58); });
    blob(g, '#e0a63e', () => { g.moveTo(118, h - 44); g.lineTo(w - 2, h - 34); g.lineTo(117, h - 33); }, 1.8);
    g.strokeStyle = '#2b3340'; g.lineWidth = 3; g.beginPath(); g.moveTo(108, h - 46); g.quadraticCurveTo(92, h - 62, 80, h - 60); g.stroke();
    // (its eye shut tight)
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(107, h - 42); g.lineTo(113, h - 39); g.lineTo(107, h - 37); g.stroke();
  },
  turtlePull(g, w, h) {
    blob(g, '#6f8f58', () => { g.moveTo(14, h - 16); g.lineTo(30, h - 1); g.lineTo(42, h - 3); g.lineTo(32, h - 20); }, 2);
    blob(g, '#6f8f58', () => { g.moveTo(50, h - 18); g.lineTo(70, h - 1); g.lineTo(82, h - 4); g.lineTo(66, h - 22); }, 2);
    blob(g, '#7c9c62', () => { g.moveTo(62, h - 34); g.bezierCurveTo(74, h - 40, 84, h - 46, 92, h - 48); g.bezierCurveTo(104, h - 48, 104, h - 32, 94, h - 32); g.bezierCurveTo(84, h - 30, 76, h - 22, 64, h - 20); });
    blob(g, '#6b5a35', () => { g.moveTo(3, h - 22); g.bezierCurveTo(-2, 8, 60, -8, 71, h - 28); g.bezierCurveTo(54, h - 14, 24, h - 10, 3, h - 22); });
    g.strokeStyle = '#94804d'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, h - 18); g.lineTo(22, 22); g.moveTo(40, h - 18); g.lineTo(38, 13); g.moveTo(56, h - 22); g.lineTo(52, 20); g.moveTo(8, h - 34); g.quadraticCurveTo(36, h - 44, 66, h - 38); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(88, h - 44); g.lineTo(94, h - 41); g.lineTo(88, h - 39); g.stroke();
  },
  // (the two in the water are drawn whole: what is under its top is seen through it. Their waterline: 42 px over the calf's foot, 52 over hers)
  calf(g, w, h, i) {
    blob(g, '#93a3a6', () => { g.moveTo(6, h - 34); g.bezierCurveTo(20, h - 66, 58, h - 74, 82, h - 78 - i * 6); g.bezierCurveTo(108, h - 98, 134, h - 84, 132, h - 58); g.bezierCurveTo(130, h - 34, 104, h - 30, 88, h - 18); g.bezierCurveTo(60, h - 2, 24, h - 4, 6, h - 34); });
    blob(g, '#84959a', () => { g.moveTo(74, h - 26); g.quadraticCurveTo(66, h - 2, 52, h - 2); g.quadraticCurveTo(50, h - 18, 60, h - 32); }, 2);
    blob(g, '#b6c2c2', () => g.ellipse(119, h - 58, 13, 11, 0.2, 0, 7), 1.8);
    for (const x of [115, 123]) { g.fillStyle = INK; g.beginPath(); g.arc(x, h - 62, 1.8, 0, 7); g.fill(); }
    if (i) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(94, h - 78); g.lineTo(101, h - 74); g.lineTo(94, h - 71); g.stroke(); } else eye(g, 98, h - 71, 4, true);
  },
  manatee(g, w, h, i) {
    blob(g, '#7f8f92', () => { g.moveTo(4, h - 46); g.bezierCurveTo(20, h - 96, 92, h - 112, 140, h - 122); g.bezierCurveTo(182, h - 156, 246, h - 134, 246, h - 92); g.bezierCurveTo(246, h - 62, 214, h - 56, 192, h - 34); g.bezierCurveTo(150, h - 2, 50, h + 2, 4, h - 46); }, 3.2);
    blob(g, '#718184', () => { g.moveTo(158, h - 44); g.quadraticCurveTo(150, h - 6, 126, h - 4); g.quadraticCurveTo(118, h - 26, 134, h - 52); }, 2.6);
    g.strokeStyle = '#6a797c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(152, h - 66); g.quadraticCurveTo(168, h - 80, 162, h - 98); g.moveTo(136, h - 60); g.quadraticCurveTo(150, h - 74, 144, h - 90); g.stroke();
    blob(g, '#a9b6b6', () => g.ellipse(222, h - 90, 25, 21, 0.2, 0, 7), 2.4);
    for (const x of [216, 230]) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, h - 100, 3, 2.2, 0, 0, 7); g.fill(); }
    g.fillStyle = INK; for (const [x, y] of [[210, 82], [216, 77], [232, 78], [238, 84]] as const) { g.beginPath(); g.arc(x, h - y, 1.1, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(202, h - 76); g.quadraticCurveTo(224, h - (i ? 66 : 62), 244, h - 78); g.stroke();
    if (i) { g.fillStyle = '#d9c7a0'; g.fillRect(216, h - 78, 11, 11); }
    eye(g, 178, h - 112, 5, true);
  },
  firefly(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, m, 1, m, m, m);
    s.addColorStop(0, 'rgba(250, 255, 190, 0.95)'); s.addColorStop(0.3, 'rgba(222, 244, 120, 0.55)'); s.addColorStop(1, 'rgba(200, 230, 90, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(240, 248, 236, 0.9)'; g.strokeStyle = '#2a3320'; g.lineWidth = 1.2; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(m + d * 6, m - 7, 7, 3.6, d * -0.5, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#4b3a24'; g.beginPath(); g.ellipse(m, m - 2, 3.6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#f7ff9c'; g.beginPath(); g.ellipse(m, m + 5, 3.8, 4.8, 0, 0, 7); g.fill(); g.stroke();
  },
};

/** stamp a picture, its middle at x and its foot at y */
export function stampRoof(ctx: G, name: RoofFrame, i: number, x: number, y: number, dir: 1 | -1 = 1): void {
  const c = pic(name, i), f = ROOF_FRAMES[name];
  if (!c) return;
  if (dir > 0) { ctx.drawImage(c, x - f.w / 2, y - f.h, f.w, f.h); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(c, -f.w / 2, -f.h, f.w, f.h); ctx.restore();
}
/** somebody who sits in the dark, lit `u` s ago: his picture, his feet at (x, y) */
export function stampWho(ctx: G, who: Who, blink: boolean, x: number, y: number, dir: 1 | -1, u: number): void {
  if (who === 'otter') { putOtter(ctx, 'blush', x, y + 2, dir); return; }
  if (who === 'otterBasket') { const c = pic('cheek'), k = u < 0.25 ? u / 0.25 : 1 + 0.05 * Math.sin(u * 9); putOtter(ctx, 'ears', x, y + 2, dir);
    if (c) for (const [dx, up, n] of [[21, 70, 0.62], [12.5, 68, 1]] as const) ctx.drawImage(c, x + dir * dx - 9 * k * n, y - up - 7 * k * n, 18 * k * n, 14 * k * n);
    return; }
  stampRoof(ctx, who, who === 'turtle' && blink ? 1 : 0, x, y, dir);
}
/** a picture turned by `a` (rad) about its foot, `ax` along it from its middle: somebody leaning back, or tumbling. `cy`: turned about a point this far up instead */
export function stampLean(ctx: G, name: RoofFrame, i: number, x: number, y: number, dir: 1 | -1, a: number, ax = 0, cy = 0): void {
  const c = pic(name, i), f = ROOF_FRAMES[name];
  if (!c) return;
  ctx.save(); ctx.translate(x + ax * dir, y - cy); ctx.scale(dir, 1); ctx.rotate(a); ctx.drawImage(c, -f.w / 2 - ax, -f.h + cy, f.w, f.h); ctx.restore();
}
/** the shut roof is solid down to this far over its line (px): 126 over its picture's foot, which hangs 34 under the line (`canopy`), and two to spare */
export const ROOF_SOLID = 94;
/** the shut roof from `a` to `b`, its ragged underside at `y`, on up to `up` (the picture's top): one tile across, and plain dark over it */
export function drawCanopy(ctx: G, a: number, b: number, y: number, up: number): void {
  const c = pic('canopy'), f = ROOF_FRAMES.canopy;
  if (!c || b <= a) return;
  const q0 = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = filterFor(c.width, f.w);
  const d = c.width / f.w, top = y + 34 - f.h, from = Math.max(top, up), sy = (from - top) * d;
  if (from < y + 34) for (let k = Math.floor(a / f.w); k * f.w < b; k++) {
    const x0 = Math.max(a, k * f.w), x1 = Math.min(b, (k + 1) * f.w);
    ctx.drawImage(c, (x0 - k * f.w) * d, sy, (x1 - x0) * d, c.height - sy, x0, from, x1 - x0, y + 34 - from);
  }
  const dark = up < top ? pic('dark') : null;
  // (one plain colour: smoothed, it was 2 ms of the frame for the same px)
  if (dark) { const was = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.drawImage(dark, a, up, b - a, top - up + 1); ctx.imageSmoothingEnabled = was; }
  ctx.imageSmoothingQuality = q0;
}
/** where two roofs of different heights meet, at `x`: leaves hanging over the step, `y` the lower one's underside, `dir` the side the higher one is on */
export function drawLip(ctx: G, x: number, y: number, dir: 1 | -1): void { for (const up of [230, 0]) stampRoof(ctx, 'lip', 0, x, y + 44 - up, up ? (-dir as 1 | -1) : dir); } // (one over the other, as tall as the roof's own picture)
/** the vine's end pulled tight, from his hold's foot to the mouth that has it */
export function drawTail(ctx: G, x: number, y: number, tx: number, ty: number): void {
  const c = pic('vine'), f = ROOF_FRAMES.vine, len = Math.hypot(tx - x, ty - y);
  if (!c || len < 4) return;
  const d = c.width / f.w;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.atan2(tx - x, ty - y)); ctx.drawImage(c, 0, 40 * d, c.width, len * d, -f.w / 2, 0, f.w, len); ctx.restore();
}
/** the big leaf's hinge, this far from the vine on the side away from his way on (px) */
const HINGE = 74;
/** the roof over one light: the gap and its leaf. `x` the light's middle, `y` the roof, `vx` the vine's line, `k` how far open (over 1 as a tug jerks it), `gone`: how much of the whole roof is */
export function drawRoof(ctx: G, x: number, y: number, vx: number, k: number, t: number, gone = 0): void {
  const hole = pic('bigHole'), shut = pic('shutRoof'), big = pic('bigLeaf'), fh = ROOF_FRAMES.bigHole, fs = ROOF_FRAMES.shutRoof, fb = ROOF_FRAMES.bigLeaf, g = ctx.globalAlpha, q0 = ctx.imageSmoothingQuality;
  ctx.imageSmoothingQuality = filterFor(3, 2); // (these big ones are baked at 1.5)
  if (hole && k > 0.02 && gone < 1) { ctx.globalAlpha = g * Math.min(1, k * 2.4) * (1 - gone); ctx.drawImage(hole, x - fh.w / 2, y - HOLE_Y, fh.w, fh.h); ctx.globalAlpha = g; }
  if (shut && k < 0.4) { ctx.globalAlpha = g * (1 - k / 0.4); ctx.drawImage(shut, x - fs.w / 2, y - fs.h / 2, fs.w, fs.h); ctx.globalAlpha = g; }
  if (!big) { ctx.imageSmoothingQuality = q0; return; }
  // (hinged on the side behind him, over the vine's far side; it folds as it goes down, so open it hangs short and never before the way on)
  const dir = x >= vx ? 1 : -1, fold = 1 - 0.52 * Math.min(1, k);
  ctx.save();
  ctx.translate(vx - dir * HINGE, y - 4);
  ctx.scale(dir, 1);
  ctx.rotate(k * 1.42 + Math.sin(t * 1.1 + x) * 0.02 * (0.3 + k));
  ctx.drawImage(big, 0, -fb.h / 2, fb.w * fold, fb.h);
  ctx.restore();
  ctx.imageSmoothingQuality = q0;
}
/** the whole roof open: beams of noon down through all of it, about `x`, from `y` to the water; `k` how far it has come */
export function drawNoon(ctx: G, x: number, y: number, foot: number, k: number, x0: number, x1: number): void {
  const beam = pic('beam'), g = ctx.globalAlpha;
  if (!beam || k <= 0) return;
  ctx.globalAlpha = g * k * 0.85;
  // (in slices, each only as wide as the beam is there: it leans, and nearly half of its picture is nothing)
  for (const [dx, w] of NOON_BEAMS) {
    const l = x + dx - w * 0.4, h = foot + BEAM_IN - y;
    for (let i = 0; i < BEAM_CUTS; i++) {
      const a = Math.max(x0, l + w * beamLeft(i / BEAM_CUTS)), b = Math.min(x1, l + w * beamRight((i + 1) / BEAM_CUTS));
      if (b > a) ctx.drawImage(beam, ((a - l) / w) * beam.width, (i / BEAM_CUTS) * beam.height, ((b - a) / w) * beam.width, beam.height / BEAM_CUTS, a, y + (h * i) / BEAM_CUTS, b - a, h / BEAM_CUTS);
    }
  }
  ctx.globalAlpha = g;
}
/** where they fall: from the light's middle, and how wide (px) */
const NOON_BEAMS = [[-520, 260], [-230, 210], [70, 280], [380, 230], [680, 240]] as const;
const BEAM_CUTS = 3;
/** the beam's two sides `u` of the way down its picture, a share of its width (PAINT.beam) */
export const beamLeft = (u: number) => 0.14 + 0.04 * u, beamRight = (u: number) => 0.54 + 0.44 * u;
/** a beam goes this far past the water's top, fading (px) */
const BEAM_IN = 70;
/** noon's warmth over the whole picture, `k` how far it has come: one plain fill that only ever adds light */
export function drawWarmth(ctx: G, x: number, y: number, w: number, h: number, k: number): void {
  const g = ctx.globalAlpha, o = ctx.globalCompositeOperation;
  ctx.globalAlpha = g * k;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgb(50, 42, 18)';
  ctx.fillRect(x, y, w, h);
  ctx.globalCompositeOperation = o;
  ctx.globalAlpha = g;
}
/** the pieces of its picture that make a roof vine from its foot up to `up`, one on another with no gap: [from the picture's top, how long, where its top goes] (px). NEVER A CUT END: it is always asked for as far as the picture's own top */
export function vineCuts(foot: number, up: number): Array<[number, number, number]> {
  const h: number = ROOF_FRAMES.vine.h, plain = VINE_LAP * 3, out: Array<[number, number, number]> = [];
  for (let to = foot + 14, whole = h; to > up; to -= whole, whole = plain) { const len = Math.min(whole, to - up); out.push([whole - len, len, to - len]); }
  return out;
}
/** the vine as it hangs now, its foot at `foot`: up through the roof and out of the picture, whose top is at `up` or under it */
export function drawRoofVine(ctx: G, x: number, foot: number, up: number): void {
  const c = pic('vine'), f = ROOF_FRAMES.vine;
  if (!c) return;
  const d = c.width / f.w;
  for (const [sy, len, y] of vineCuts(foot, up)) ctx.drawImage(c, 0, sy * d, c.width, len * d, x - f.w / 2, y, f.w, len);
}
/** the big leaf's stalk, from its hinge to the vine it is wound round, `down` how far the vine has pulled it (px) */
export function drawTie(ctx: G, x: number, y: number, vx: number, down: number): void {
  const c = pic('tie'), f = ROOF_FRAMES.tie, dir = x >= vx ? 1 : -1;
  if (!c) return;
  ctx.save(); ctx.translate(vx - dir * HINGE, y - 4); ctx.scale(dir, 1); ctx.transform(1, down / HINGE, 0, 1, 0, 0); ctx.drawImage(c, HINGE - TIE_AT, -f.h / 2, f.w, f.h); ctx.restore();
}
/** the piece of the roof that never opens, its underside at `y`, up out of the picture (`up`); and the dark still under it, `k` how much of noon is all round it */
export function drawStays(ctx: G, x: number, y: number, up: number): void {
  const c = pic('stays'), f = ROOF_FRAMES.stays;
  if (!c) return;
  const tops: number[] = [];
  for (let top = y + 64 - f.h; ; top -= 380) { tops.push(top); if (top <= up) break; }
  for (const top of tops.reverse()) ctx.drawImage(c, x - f.w / 2, top, f.w, f.h);
}
/** noon on the ground, from `x0` to `x1`, its top at `y`, down to `foot`; soft at an end that is a bank's, not where more ground goes on */
export function drawEarth(ctx: G, x0: number, x1: number, y: number, foot: number, k: number, left = true, right = true): void {
  const c = pic('earth'), g = ctx.globalAlpha;
  if (!c || k <= 0 || x1 - x0 < 40) return;
  const d = c.width / 96, e = Math.min(28, (x1 - x0) / 3), h = Math.max(200, foot - y);
  const fine = ctx.imageSmoothingQuality;
  ctx.globalAlpha = g * k;
  ctx.imageSmoothingQuality = 'low'; // (soft light and soft dark, enlarged: plain)
  for (const [sx, x, w] of [[left ? 0 : 32, x0, e], [32, x0 + e, x1 - x0 - 2 * e], [right ? 64 : 32, x1 - e, e]] as const) ctx.drawImage(c, sx * d, 0, 32 * d, c.height, x, y, w, h);
  ctx.globalAlpha = g;
  ctx.imageSmoothingQuality = fine;
}
/** the water under it, from bank to bank, `k` how much of noon is all round it */
export function drawDeep(ctx: G, x0: number, x1: number, y: number, foot: number, k: number): void {
  const c = pic('deep'), g = ctx.globalAlpha;
  if (!c || k <= 0) return;
  const d = c.width / 96, h = foot - y;
  const fine = ctx.imageSmoothingQuality;
  ctx.globalAlpha = g * k;
  ctx.imageSmoothingQuality = 'low'; // (soft light and soft dark, enlarged: plain)
  for (const [sx, x, w] of [[0, x0 - 84, 70], [32, x0 - 14, x1 - x0 + 28], [64, x1 + 14, 70]] as const) ctx.drawImage(c, sx * d, 0, 32 * d, c.height, x, y, w, h);
  ctx.globalAlpha = g;
  ctx.imageSmoothingQuality = fine;
}
export function drawShade(ctx: G, x: number, y: number, r: number, foot: number, k: number): void {
  const c = pic('shade'), g = ctx.globalAlpha;
  if (!c || k <= 0) return;
  ctx.globalAlpha = g * k; ctx.drawImage(c, x - r, y, r * 2, foot - y); ctx.globalAlpha = g;
}
