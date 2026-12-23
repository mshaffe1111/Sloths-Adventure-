/**
 * theVArt — THE V drawn (theV.ts, ENG-W6A). He is never seen: a wake on the water, a hump, bubbles, bones, the bark he can reach. Every picture is a
 * NAMED STAND-IN (V_FRAMES), baked once and stamped: no gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2).
 * Read by SHAPE and MOTION: the wake is an arrowhead that points where he goes and closes up when he stops, never round as the warning's rings are;
 * wet bark has clumps of barnacles that drip, dry bark has tufts of grass; the mud is a brown bank that stands out of the water.
 */
type G = CanvasRenderingContext2D;
export const V_FRAMES = {
  wake: { w: 112, h: 56, n: 1, what: 'the V: ripples like arrowheads one behind another, pointing where he goes, wider and thinner the further back; a light line in a dark one' },
  nose: { w: 46, h: 20, n: 1, what: 'the water pushed up over his head, a light rim' },
  bubble: { w: 14, h: 14, n: 1, what: 'one bubble on the water' },
  bones: { w: 44, h: 26, n: 1, what: 'a picked fish skeleton, thrown out of the water' },
  burp: { w: 74, h: 66, n: 1, what: 'one great round bubble with a light on it, about to pop' },
  pop: { w: 96, h: 70, n: 1, what: 'the bubble gone: short strokes all round where it was' },
  fruit: { w: 46, h: 58, n: 1, what: 'a ripe jackfruit, lumpy, yellow and green, on a short stalk' },
  stalk: { w: 40, h: 90, n: 1, what: 'the foot of the vine it hangs from, two leaves on it; the vine goes on up out of the picture' },
  wet: { w: 70, h: 38, n: 2, what: 'a clump of barnacles on wet, shining bark under his reach, a drip off it' },
  dry: { w: 40, h: 22, n: 2, what: 'a tuft of dry straw-coloured grass on bark over his reach' },
  mud: { w: 160, h: 132, n: 1, what: 'a bank of thick mud under the roots, standing a little out of the water, dull and wet on top, going down into the gray; repeats across' },
  mudEnd: { w: 70, h: 132, n: 1, what: 'the mud bank\'s right side, sloping down and away (mirrored for the left)' },
} as const;
export type VFrame = keyof typeof V_FRAMES;
/** how far down the wake's picture its point lies (px) */
const WAKE_MID = 18;
const DENSITY = 2, INK = '#232b2e', PALE = '#f3f8f6';
const baked = new Map<string, HTMLCanvasElement>();
function pic(name: VFrame, i = 0): HTMLCanvasElement | null {
  const key = `${name}${i}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = V_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY; c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h, i);
  baked.set(key, c);
  return c;
}
export function warmV(): void { for (const n of Object.keys(V_FRAMES) as VFrame[]) for (let i = 0; i < V_FRAMES[n].n; i++) pic(n, i); }
export function paintV(name: VFrame, i: number, g: G): void { PAINT[name](g, V_FRAMES[name].w, V_FRAMES[name].h, i); }

const barnacle = (g: G, x: number, y: number, r: number) => {
  // (a small volcano: a wide foot, ribs, a dark mouth)
  g.beginPath(); g.moveTo(x - r, y); g.bezierCurveTo(x - r * 0.9, y - r * 0.5, x - r * 0.62, y - r * 1.25, x - r * 0.42, y - r * 1.3); g.lineTo(x + r * 0.42, y - r * 1.3); g.bezierCurveTo(x + r * 0.62, y - r * 1.25, x + r * 0.9, y - r * 0.5, x + r, y); g.quadraticCurveTo(x, y + r * 0.34, x - r, y); g.closePath();
  g.fillStyle = '#e4e6da'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke();
  g.strokeStyle = 'rgba(96, 108, 106, 0.75)'; g.lineWidth = 1.1; g.beginPath(); for (const d of [-0.5, 0, 0.5]) { g.moveTo(x + d * r * 1.3, y); g.lineTo(x + d * r * 0.7, y - r * 1.05); } g.stroke();
  g.fillStyle = '#2f3b40'; g.beginPath(); g.ellipse(x, y - r * 1.28, r * 0.42, r * 0.2, 0, 0, 7); g.fill();
};
const mudTop = (x: number, w: number) => 9 + 3.5 * Math.sin((x / w) * Math.PI * 2) + 2 * Math.sin((x / w) * Math.PI * 6 + 1);
const mudFill = (g: G, h: number) => { const s = g.createLinearGradient(0, 4, 0, h); s.addColorStop(0, '#7a6147'); s.addColorStop(0.22, '#5e4936'); s.addColorStop(0.6, 'rgba(78, 66, 56, 0.85)'); s.addColorStop(1, 'rgba(90, 92, 92, 0)'); return s; };
const PAINT: Record<VFrame, (g: G, w: number, h: number, i: number) => void> = {
  // (its point at the right: four ripples like arrowheads one behind another, each wider and thinner than the one before it, the near arm the longer)
  wake(g, w) {
    const m = WAKE_MID, heads = [0, 1, 2, 3].map((k) => ({ x: w - 9 - k * 25, back: 17 + 7 * k, up: 6 + 3 * k, down: 11 + 6.5 * k, thick: 4.4 - 0.7 * k }));
    const line = (q: (typeof heads)[number]) => { g.beginPath(); g.moveTo(q.x - q.back, m - q.up); g.quadraticCurveTo(q.x - 4, m - q.up * 0.55, q.x, m); g.quadraticCurveTo(q.x - 5, m + q.down * 0.45, q.x - q.back - 4, m + q.down); };
    g.lineCap = g.lineJoin = 'round';
    for (const q of heads) { line(q); g.strokeStyle = 'rgba(28, 36, 40, 0.9)'; g.lineWidth = q.thick + 3.6; g.stroke(); line(q); g.strokeStyle = PALE; g.lineWidth = q.thick; g.stroke(); }
  },
  nose(g, w, h) {
    const top = () => { g.beginPath(); g.moveTo(1, h - 1); g.bezierCurveTo(w * 0.24, h - 2, w * 0.24, 3, w / 2, 3); g.bezierCurveTo(w * 0.76, 3, w * 0.76, h - 2, w - 1, h - 1); };
    top(); g.closePath(); g.fillStyle = '#7f8c8e'; g.fill();
    top(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); top(); g.strokeStyle = PALE; g.lineWidth = 2.4; g.stroke();
  },
  bubble(g, w, h) {
    g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 1.6, 0, 7); g.fillStyle = 'rgba(226, 238, 238, 0.55)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
    g.strokeStyle = PALE; g.lineWidth = 1.4; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 3.4, 3.4, 5.2); g.stroke();
  },
  bones(g, w, h) {
    const m = h / 2;
    const all = () => {
      g.beginPath(); g.moveTo(12, m); g.lineTo(w - 9, m);
      for (const [x, l] of [[17, 7], [22, 8], [27, 7], [31, 5]]) { g.moveTo(x, m - l); g.quadraticCurveTo(x + 3, m, x, m + l); }
      g.moveTo(w - 9, m); g.lineTo(w - 2, m - 7); g.moveTo(w - 9, m); g.lineTo(w - 2, m + 7); g.stroke();
      g.beginPath(); g.ellipse(9, m, 7, 6, 0, 0, 7);
    };
    g.lineCap = 'round';
    g.strokeStyle = INK; g.lineWidth = 5.5; all(); g.stroke();
    g.strokeStyle = PALE; g.lineWidth = 2.6; all(); g.fillStyle = PALE; g.fill();
    g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(5.5, m - 3); g.lineTo(9, m); g.moveTo(9, m - 3); g.lineTo(5.5, m); g.stroke();
  },
  burp(g, w, h) {
    const x = w / 2, y = h / 2, r = Math.min(w, h) / 2 - 3;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(214, 232, 230, 0.62)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 4.5; g.stroke();
    g.strokeStyle = PALE; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r - 6, 3.4, 4.9); g.stroke(); g.beginPath(); g.arc(x, y, r - 6, 0.5, 0.9); g.stroke();
  },
  pop(g, w, h) {
    g.lineCap = 'round';
    for (const [col, lw] of [[INK, 6], [PALE, 3]] as const) {
      g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
      for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI, r = k % 2 ? 0.66 : 0.76; g.moveTo(w / 2 + Math.cos(a) * w * 0.3, h * 0.94 + Math.sin(a) * h * 0.5); g.lineTo(w / 2 + Math.cos(a) * w * (r - 0.31), h * 0.94 + Math.sin(a) * h * (r + 0.1)); }
      g.stroke();
    }
  },
  fruit(g, w, h) {
    const m = w / 2;
    g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(m, 2); g.lineTo(m, 12); g.stroke();
    g.strokeStyle = '#6c7a3a'; g.lineWidth = 3.6; g.stroke();
    const body = () => { g.beginPath(); g.moveTo(m, 9); g.bezierCurveTo(w + 1, 8, w + 1, h - 8, m, h - 2); g.bezierCurveTo(-1, h - 8, -1, 8, m, 9); g.closePath(); };
    body(); g.fillStyle = '#d9b23c'; g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = 'rgba(120, 140, 50, 0.55)'; g.beginPath(); g.ellipse(m + 13, h * 0.6, 13, 30, 0.2, 0, 7); g.fill();
    for (let y = 14; y < h; y += 7) for (let x = (y / 7) % 2 ? 4 : 8; x < w; x += 8) { g.fillStyle = 'rgba(255, 240, 160, 0.8)'; g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill(); g.strokeStyle = 'rgba(96, 82, 26, 0.7)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y + 0.6, 2.9, 0.3, 2.8); g.stroke(); }
    g.restore();
    body(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  },
  stalk(g, w, h) {
    const m = w / 2;
    for (const [c, lw] of [[INK, 6.5], ['#5f7a3c', 3]] as const) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(m, -4); g.lineTo(m, h * 0.3); g.quadraticCurveTo(m + 5, h * 0.65, m, h); g.stroke(); }
    for (const d of [-1, 1]) { g.save(); g.translate(m, h - 12); g.scale(d, 1); g.rotate(0.35); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(9, -10, 19, -1); g.quadraticCurveTo(9, 7, 0, 0); g.fillStyle = '#4f7d3f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); g.restore(); }
  },
  wet(g, _w, _h, i) {
    g.fillStyle = 'rgba(14, 24, 30, 0.34)'; g.beginPath(); g.ellipse(35, 19, 31, 9, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(214, 232, 236, 0.85)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(i ? 14 : 38, 10); g.quadraticCurveTo(i ? 22 : 46, 7.5, i ? 30 : 55, 10); g.stroke();
    for (const [x, y, r] of i ? [[14, 20, 5], [50, 17, 5.4], [26, 24, 7.4], [41, 25, 8.4], [57, 24, 5.6]] : [[24, 17, 5], [46, 18, 5], [13, 23, 6], [31, 25, 8.8], [49, 25, 7]]) barnacle(g, x, y, r);
    const x = i ? 41 : 31;
    g.beginPath(); g.moveTo(x, 27); g.quadraticCurveTo(x + 4, 33, x, 36.6); g.quadraticCurveTo(x - 4, 33, x, 27); g.fillStyle = PALE; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
  },
  dry(g, w, h, i) {
    g.lineCap = 'round';
    const n = 7, blade = (k: number) => { const a = (k - 3 + (i ? 0.5 : -0.3)) * 0.27, l = (h - 4) * (1 - Math.abs(k - 3) * 0.13), x = w / 2 + (k - 3) * 2.6; g.beginPath(); g.moveTo(x, h - 1); g.quadraticCurveTo(x + Math.sin(a) * l * 0.4, h - l * 0.6, x + Math.sin(a) * l * 1.2, h - Math.cos(a) * l); };
    for (let k = 0; k < n; k++) { blade(k); g.strokeStyle = INK; g.lineWidth = 4.2; g.stroke(); }
    for (let k = 0; k < n; k++) { blade(k); g.strokeStyle = k % 2 ? '#e8d18c' : '#cfae62'; g.lineWidth = 2.2; g.stroke(); }
  },
  mud(g, w, h) {
    const path = () => { g.beginPath(); for (let x = 0; x <= w; x += 4) g.lineTo(x, mudTop(x, w)); };
    path(); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fillStyle = mudFill(g, h); g.fill();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(224, 206, 172, 0.8)'; g.lineWidth = 2.6; g.beginPath(); for (const [x, y, l] of [[16, 19, 20], [70, 15, 30], [122, 20, 18]]) { g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); } g.stroke();
    g.strokeStyle = 'rgba(42, 32, 24, 0.55)'; g.lineWidth = 2.4; g.beginPath(); for (const [x, y, l] of [[8, 36, 34], [58, 31, 26], [100, 42, 40], [34, 54, 40]]) { g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + 6, x + l, y); } g.stroke();
    path(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  },
  mudEnd(g, w, h) {
    const y0 = mudTop(0, 1), path = () => { g.beginPath(); g.moveTo(-3, y0); g.bezierCurveTo(w * 0.34, y0 + 1, w * 0.42, 30, w * 0.62, 58); g.quadraticCurveTo(w * 0.8, 86, w - 2, h); };
    path(); g.lineTo(-3, h); g.closePath(); g.fillStyle = mudFill(g, h); g.fill();
    // (its line thins out as it goes down into the gray)
    const l = g.createLinearGradient(0, 0, 0, h * 0.75); l.addColorStop(0, INK); l.addColorStop(0.3, INK); l.addColorStop(1, 'rgba(35, 43, 46, 0)');
    path(); g.strokeStyle = l; g.lineWidth = 3; g.stroke();
  },
};

const put = (ctx: G, name: VFrame, x: number, y: number, sx = 1, sy = Math.abs(sx), a = 1, i = 0) => {
  const c = pic(name, i);
  if (!c || a <= 0) return;
  const f = V_FRAMES[name], was = ctx.globalAlpha;
  ctx.globalAlpha = was * a;
  if (sx < 0) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(c, (-f.w * -sx) / 2, y - f.h * sy, f.w * -sx, f.h * sy); ctx.restore(); }
  else ctx.drawImage(c, x - (f.w * sx) / 2, y - f.h * sy, f.w * sx, f.h * sy);
  ctx.globalAlpha = was;
};
/** a picture that repeats across, from a to b, laid from `from` so it never swims with the view, its top at y */
const strip = (ctx: G, name: VFrame, a: number, b: number, from: number, y: number) => {
  const c = pic(name), f = V_FRAMES[name];
  if (!c || b <= a) return;
  for (let x = from + Math.floor((a - from) / f.w) * f.w; x < b; x += f.w) { const l = Math.max(a, x), q = Math.min(b, x + f.w); if (q > l) ctx.drawImage(c, (l - x) * DENSITY, 0, (q - l) * DENSITY, c.height, l, y, q - l, f.h); }
};

/** what the bark of a root says, from its end x0 to its end x1, its top at y (only what lies from a to b is drawn): clumps of barnacles down its face
 *  where his spear can reach, tufts of dry grass on it where it cannot */
export function drawBark(ctx: G, is: 'wet' | 'dry', a: number, b: number, x0: number, x1: number, y: number): void {
  const w = x1 - x0, inset = is === 'wet' ? 42 : 24, n = Math.max(2, Math.round((w - 2 * inset) / (is === 'wet' ? 92 : 74)) + 1);
  for (let k = 0; k < n; k++) {
    const x = x0 + inset + ((w - 2 * inset) * k) / (n - 1) + (k > 0 && k < n - 1 ? ((k * 37) % 23) - 11 : 0);
    if (x < a - 50 || x > b + 50) continue;
    if (is === 'wet') put(ctx, 'wet', x, y + 35 + ((k * 5) % 4), 1, 1, 1, k & 1);
    else put(ctx, 'dry', x, y + 5, k & 1 ? -1 : 1, 0.9 + ((k * 3) % 4) * 0.08, 1, k % 3 === 1 ? 1 : 0);
  }
}
/** thick mud under the water, standing a little out of it, from x0 to x1 */
export function drawMudBank(ctx: G, x0: number, x1: number, water: number): void {
  const f = V_FRAMES.mudEnd, y = water - 17, c = pic('mudEnd'), slope = f.w * 0.42;
  if (!c) return;
  strip(ctx, 'mud', x0 + slope, x1 - slope, x0, y);
  ctx.drawImage(c, x1 - slope, y, f.w, f.h);
  ctx.save(); ctx.translate(x0 + slope, y); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0, f.w, f.h); ctx.restore();
}
/** the V at x, going `v` px/s, facing `dir`, `there` of him to be seen (0..1): long at a stroll, closed up over his head where he stands */
export function drawWake(ctx: G, x: number, y: number, v: number, dir: 1 | -1, there: number, t: number): void {
  const go = Math.min(1, Math.abs(v) / 120), f = V_FRAMES.wake, len = 0.6 + 0.4 * go;
  put(ctx, 'wake', x - dir * (f.w * len * 0.5 - 12), y + (f.h - WAKE_MID) * (0.6 + 0.4 * go), dir * len, 0.6 + 0.4 * go, there * Math.min(1, go * 2.5));
  put(ctx, 'nose', x, y + 5, 1.12 - 0.1 * go, 0.92 - 0.12 * go + 0.12 * Math.sin(t * 3.1), there);
  // (standing, a bubble or two: somebody is breathing down there)
  if (go < 0.3) for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k * 0.5) % 1; put(ctx, 'bubble', x + (k ? 19 : -17), y + 4 - 12 * u, 0.6 + 0.5 * u, undefined, there * (u < 0.85 ? 1 : 0)); }
}
/** he eats: bubbles over the place, and now and then bones thrown out */
export function drawMeal(ctx: G, x: number, y: number, s: number, t: number): void {
  put(ctx, 'nose', x, y + 5, 1.1 + 0.12 * Math.sin(t * 11), 0.9 + 0.2 * Math.sin(t * 13));
  for (let k = 0; k < 5; k++) { const u = (t * 1.5 + k * 0.23) % 1; put(ctx, 'bubble', x + (k - 2) * 13 + 3 * Math.sin(t * 6 + k), y + 5 - 16 * u, 0.55 + 0.6 * u); }
  const c = pic('bones'), f = V_FRAMES.bones, u = (s % 1.9) / 0.9;
  if (!c || u >= 1) return;
  const side = Math.floor(s / 1.9) % 2 ? -1 : 1;
  ctx.save(); ctx.translate(x + side * 46 * u, y - 4 * 58 * u * (1 - u)); ctx.rotate(side * 5 * u); ctx.drawImage(c, -f.w / 2, -f.h / 2, f.w, f.h); ctx.restore();
}
/** the burp, `u` through (0..1): one great bubble, and it pops */
export function drawBurp(ctx: G, x: number, y: number, u: number): void {
  if (u < 0.6) { const s = 0.3 + 0.7 * Math.sin((u / 0.6) * (Math.PI / 2)); put(ctx, 'burp', x, y + 10 - 8 * u, s, s); }
  else put(ctx, 'pop', x, y + 2, 0.8 + 0.5 * (u - 0.6), undefined, 1 - (u - 0.6) / 0.4);
}
/** a fruit: hanging (swaying a little), falling, or just gone under; `sky`: the top of the view, where its vine comes from */
export function drawFruit(ctx: G, x: number, y: number, up: number, water: number, state: 'hang' | 'fall' | 'in' | 'eaten', t: number, sky: number): void {
  const f = V_FRAMES.fruit, hang = water - up, sway = Math.sin(t * 1.3 + x) * 2;
  const foot = hang - f.h / 2 + 4, top = foot - V_FRAMES.stalk.h, c = pic('stalk');
  put(ctx, 'stalk', x, foot);
  // (its plain top rows, pulled up to the top of the view)
  if (c && top > sky) ctx.drawImage(c, 0, 0, c.width, 16, x - V_FRAMES.stalk.w / 2, sky, V_FRAMES.stalk.w, top - sky + 1);
  if (state === 'eaten') return;
  if (state === 'in') { put(ctx, 'bubble', x, water + 2, 0.9); return; }
  put(ctx, 'fruit', x + (state === 'hang' ? sway : 0), y + f.h / 2);
}
