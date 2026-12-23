/**
 * theVArt — THE V drawn (theV.ts, ENG-W6A). He is never seen out of the water: a wake, a hump, a dark shape under the skin of it with two eyes, his arm
 * up with the spear, bubbles, bones, the bark he can reach. Every picture is a
 * NAMED STAND-IN (V_FRAMES), baked once and stamped: no gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2).
 * Read by SHAPE and MOTION: the wake is one soft V that points where he goes and closes up when he stops, never round as the warning's rings are;
 * a root to hang from has barnacles and drips under it where he can reach, straw where he cannot; high bark has tufts of dry grass; the mud is a brown bank that stands out of the water.
 */
type G = CanvasRenderingContext2D;
export const V_FRAMES = {
  wake: { w: 112, h: 56, n: 1, what: 'the V: two soft bent lines from one point, spreading and fading behind him, pointing where he goes' },
  nose: { w: 46, h: 20, n: 1, what: 'the water pushed up over his head, a light rim' },
  lurk: { w: 172, h: 104, n: 3, what: 'the Marsh Reaver under the water: a great dark otter\'s flat wide head and shoulders, tiny ears low at its sides, a pale muzzle and whiskers, two green eyes looking up; the same, blinking; and with his arm up beside his head, the spear\'s shaft in his paw at the picture\'s middle' },
  peep: { w: 58, h: 46, n: 2, what: 'the Marsh Reaver at night: the dark crown of his head, two round ears, two green eyes half under heavy lids, looking the way he faces, cut by the water under them; the same, blinking' },
  peepRing: { w: 80, h: 16, n: 1, what: 'the ring he makes on the water where it cuts him, open at its back' },
  under: { w: 58, h: 28, n: 2, what: 'the Marsh Reaver under a root at night: his two half shut green eyes alone, glimmering through the water; the same, blinking' },
  bubble: { w: 14, h: 14, n: 1, what: 'one bubble on the water' },
  bones: { w: 44, h: 26, n: 1, what: 'a picked fish skeleton, thrown out of the water' },
  burp: { w: 74, h: 66, n: 1, what: 'one great round bubble with a light on it, about to pop' },
  pop: { w: 96, h: 70, n: 1, what: 'the bubble gone: short strokes all round where it was' },
  fruit: { w: 46, h: 58, n: 1, what: 'a ripe jackfruit, lumpy, yellow and green, on a short stalk' },
  stalk: { w: 40, h: 90, n: 1, what: 'the foot of the vine it hangs from, two leaves on it; the vine goes on up out of the picture' },
  wetUnder: { w: 104, h: 46, n: 3, what: 'the underside of a root he can reach: a dark wet shine, bone-gray barnacles hanging from it mouth down, big and small in uneven clumps, its drips the brightest of it' },
  dryUnder: { w: 46, h: 40, n: 2, what: 'the underside of a root clear of him: a wisp of dry straw-coloured moss hanging' },
  dry: { w: 40, h: 22, n: 2, what: 'a tuft of dry straw-coloured grass on bark over his reach' },
  mudBank: { w: 286, h: 158, n: 1, what: 'a low heap of thick wet mud (as wide as its row, 80 to 230 px), about 18 px out of the water in its middle, sloping into it both ways, its top uneven and shining wet; under the water a broad foot sloping out, no edge to it, lost in the gray 120 px down' },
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
  g.fillStyle = '#a7a798'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke();
  g.strokeStyle = 'rgba(58, 66, 64, 0.7)'; g.lineWidth = 1.1; g.beginPath(); for (const d of [-0.5, 0, 0.5]) { g.moveTo(x + d * r * 1.3, y); g.lineTo(x + d * r * 0.7, y - r * 1.05); } g.stroke();
  g.fillStyle = '#2f3b40'; g.beginPath(); g.ellipse(x, y - r * 1.28, r * 0.42, r * 0.2, 0, 0, 7); g.fill();
};
/** a heap of mud, w px wide at the water: out of it low and uneven, running out thin to both sides; under it a broad soft foot, a little wider, lost in the gray (ENG-W6MUD) */
const MUD = { line: 36, deep: 122, side: 58, night: '#56667c' } as const;
const heap = (u: number, w: number): number => {
  const e = Math.max(0, Math.min(1, Math.min(u, 1 - u) / 0.42)), rise = e * e * (3 - 2 * e), H = Math.max(13, Math.min(20, w * 0.12));
  return MUD.line + 5 - (H + 5) * rise * (1 + 0.1 * Math.sin(u * 11 + w * 0.05) + 0.06 * Math.sin(u * 23 + 1));
};
const paintHeap = (g: G, w: number, h: number): void => {
  const L = MUD.line, top = (x0: number, x1: number, d: number) => { for (let k = 0; k <= 48; k++) { const u = x0 + ((x1 - x0) * k) / 48; g.lineTo(w * u, heap(u, w) + d); } };
  // under the water: soft clods laid over one another, five rows down, each row reaching further out and thinner than the one over it: a slope with no edge anywhere
  for (let v = 0; v < 5; v++) {
    const out = 4 + 7.5 * v, n = Math.max(4, Math.round((w + 2 * out) / 21)), r = 23 + 3.2 * v, a = [0.72, 0.62, 0.46, 0.3, 0.16][v];
    for (let k = 0; k <= n; k++) {
      const z = (k * 53 + v * 31) % 17, x = -out + 16 + ((w + 2 * out - 32) * k) / n + (z % 5) - 2, y = L + 13 + 15.5 * v + (z % 7) - 3, c = (k + v) % 3 ? '90, 69, 50' : '112, 88, 64', q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${c}, ${a})`); q.addColorStop(0.55, `rgba(${c}, ${a * 0.55})`); q.addColorStop(1, `rgba(${c}, 0)`);
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  }
  // its clods: rounded lumps heaped on one another, dark-edged as all that is hard here, each row further out, their edges thinning away as it goes down
  for (let v = 3; v >= 0; v--) {
    const out = 2 + 10 * v, n = Math.max(3, Math.round((w + 2 * out) / 40)), fade = [0.95, 0.8, 0.5, 0.24][v];
    for (let k = 0; k < n; k++) {
      const z = (k * 37 + v * 23) % 13, r = 20 + (z % 6) * 1.6, x = -out + r * 0.7 + ((w + 2 * out - r * 1.4) * (k + (v % 2 ? 0.5 : 0) * (n > 3 ? 0.6 : 0))) / Math.max(1, n - 1), y = L + 22 + 17 * v + (z % 5) - 2;
      if (x > w + out - r * 0.5) continue;
      const q = g.createLinearGradient(0, y - r, 0, y + r * 0.9);
      q.addColorStop(0, `rgba(114, 95, 73, ${fade})`); q.addColorStop(0.5, `rgba(85, 69, 53, ${fade})`); q.addColorStop(1, 'rgba(84, 66, 50, 0)');
      g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r * 1.25, r * 0.9, 0, 0, 7); g.fill();
      g.lineCap = 'round'; g.strokeStyle = `rgba(35, 32, 30, ${0.62 * fade})`; g.lineWidth = 2.4; g.beginPath(); g.ellipse(x, y, r * 1.25, r * 0.9, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke();
      g.strokeStyle = `rgba(214, 198, 166, ${0.5 * fade})`; g.lineWidth = 2.2; g.beginPath(); g.ellipse(x, y + 4.5, r * 1.02, r * 0.78, 0, Math.PI * 1.2, Math.PI * 1.48); g.stroke();
    }
  }
  // out of the water: solid
  g.beginPath(); top(0, 1, 0); g.quadraticCurveTo(w / 2, L + 16, 0, heap(0, w)); g.closePath();
  const s = g.createLinearGradient(0, 6, 0, L + 10);
  s.addColorStop(0, '#80664a'); s.addColorStop(0.8, '#5d4835'); s.addColorStop(1, '#58442f');
  g.fillStyle = s; g.fill();
  // its folds, and the wet on it: a broad dull sheen along the crest, a few bright licks on that
  g.strokeStyle = 'rgba(40, 29, 21, 0.4)'; g.lineWidth = 2.2;
  for (const [a, b, d] of [[0.27, 0.4, 13], [0.46, 0.58, 17], [0.63, 0.74, 12]]) { g.beginPath(); g.moveTo(w * a, heap(a, w) + d - 3); g.quadraticCurveTo(w * (a + b) * 0.5, heap((a + b) / 2, w) + d + 3, w * b, heap(b, w) + d - 2); g.stroke(); }
  const lick = (a: number, b: number, d: number, lw: number, c: string) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); top(a, b, d); g.stroke(); };
  lick(0.24, 0.76, 7, 5.5, 'rgba(206, 196, 174, 0.28)');
  lick(0.3, 0.43, 5.6, 2.4, 'rgba(244, 236, 214, 0.85)'); lick(0.475, 0.5, 6, 2.2, 'rgba(244, 236, 214, 0.7)'); lick(0.6, 0.7, 6.6, 2.2, 'rgba(244, 236, 214, 0.75)');
  // its outline, thick over the top and thinning out to nothing where it meets the water
  for (let k = 0; k < 48; k++) { const u = (k + 0.5) / 48, e = Math.min(1, Math.min(u, 1 - u) / 0.16); g.strokeStyle = INK; g.globalAlpha = 0.2 + 0.8 * e; g.lineWidth = 0.8 + 2 * e; g.beginPath(); g.moveTo((w * k) / 48, heap(k / 48, w)); g.lineTo((w * (k + 1)) / 48, heap((k + 1) / 48, w)); g.stroke(); }
  g.globalAlpha = 1;
};
/** his two eyes at night, half under heavy lids, or shut */
const sleepy = (g: G, m: number, y: number, shut: boolean) => {
  g.lineCap = 'round';
  for (const d of [-1, 1]) {
    const x = m + d * 9;
    if (shut) { g.strokeStyle = '#a9cf63'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - 5, y + 1); g.quadraticCurveTo(x, y + 3.6, x + 5, y + 1); g.stroke(); continue; }
    g.fillStyle = 'rgba(190, 242, 100, 0.2)'; g.beginPath(); g.ellipse(x, y + 1.5, 8.6, 6.4, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x - 6, y - 0.6 + d * 0.6); g.lineTo(x + 6, y - 0.6 - d * 0.6); g.bezierCurveTo(x + 5.8, y + 6.4, x - 5.8, y + 6.4, x - 6, y - 0.6 + d * 0.6); g.closePath(); g.fillStyle = '#d9f78e'; g.fill();
    g.fillStyle = '#1a2225'; g.beginPath(); g.ellipse(x + 2, y + 1.3, 1.9, 2.1, 0, 0, 7); g.fill();
  }
};
const PAINT: Record<VFrame, (g: G, w: number, h: number, i: number) => void> = {
  // (its point at the right: four ripples like arrowheads one behind another, each wider and thinner than the one before it, the near arm the longer)
  wake(g, w) {
    // (ONE soft V: two bent lines from the point he moves with, wider apart and fainter the further behind. Four arrowheads in a row read as a road sign: the lead)
    const m = WAKE_MID, x0 = w - 9, far = w - 14, n = 30;
    g.lineCap = 'butt';
    for (const [dark, more] of [[true, 3], [false, 0]] as const) for (const [side, wide] of [[-1, 13], [1, 27]] as const) for (let k = 0; k < n; k++) {
      const at = (u: number) => [x0 - far * u, m + side * wide * Math.pow(u, 0.62)] as const, [a, b] = at(k / n), [c, d] = at((k + 1) / n), u = (k + 0.5) / n;
      g.strokeStyle = dark ? `rgba(28, 36, 40, ${(0.6 * (1 - u)).toFixed(3)})` : `rgba(243, 248, 246, ${(1 - 0.92 * u * u).toFixed(3)})`;
      g.lineWidth = 5 - 3 * u + more;
      g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
    }
  },
  nose(g, w, h) {
    const top = () => { g.beginPath(); g.moveTo(1, h - 1); g.bezierCurveTo(w * 0.24, h - 2, w * 0.24, 3, w / 2, 3); g.bezierCurveTo(w * 0.76, 3, w * 0.76, h - 2, w - 1, h - 1); };
    top(); g.closePath(); g.fillStyle = '#7f8c8e'; g.fill();
    top(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); top(); g.strokeStyle = PALE; g.lineWidth = 2.4; g.stroke();
  },
  // (the spear's line is the picture's middle; his head stands left of it)
  lurk(g, w, h, i) {
    const s = g.createLinearGradient(0, 6, 0, h); s.addColorStop(0, 'rgba(22, 31, 34, 0.94)'); s.addColorStop(0.5, 'rgba(24, 34, 37, 0.86)'); s.addColorStop(1, 'rgba(30, 42, 45, 0)');
    const m = 50, eye = 33;
    // ears, head, shoulders: one shape. An otter's: the head flat on top and wide, the ears tiny and low at its sides (the lead, 12-23)
    g.fillStyle = s;
    g.beginPath(); for (const d of [-1, 1]) { g.moveTo(m + d * 41.5 + 4.6, 31); g.ellipse(m + d * 41.5, 31, 4.6, 5.4, d * 0.4, 0, 7); } g.fill();
    g.beginPath(); g.moveTo(m, 13); g.bezierCurveTo(m + 27, 11.5, m + 43, 21, m + 44, 38); g.bezierCurveTo(m + 44.5, 50, m + 37, 58, m + 37, 65); g.bezierCurveTo(m + 43, 74, m + 55, 84, m + 60, h);
    g.lineTo(m - 50, h); g.bezierCurveTo(m - 48, 84, m - 42, 74, m - 37, 65); g.bezierCurveTo(m - 37, 58, m - 44.5, 50, m - 44, 38); g.bezierCurveTo(m - 43, 21, m - 27, 11.5, m, 13); g.closePath(); g.fill();
    // the light along the top of him, as the water lets it down
    g.lineCap = 'round'; g.strokeStyle = 'rgba(200, 222, 222, 0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(m - 30, 17.5); g.quadraticCurveTo(m, 9.5, m + 30, 17.5); g.stroke();
    // his muzzle, pale and broad under the eyes: two soft pads, the nose over them, the mouth's short line, and his whiskers
    g.fillStyle = 'rgba(190, 200, 188, 0.5)';
    g.beginPath(); g.ellipse(m - 11, 54, 16, 9.4, 0.16, 0, 7); g.ellipse(m + 11, 54, 16, 9.4, -0.16, 0, 7); g.fill();
    g.fillStyle = '#141b1e'; g.beginPath(); g.moveTo(m - 8.5, 45.5); g.quadraticCurveTo(m, 42, m + 8.5, 45.5); g.quadraticCurveTo(m + 6.5, 51.5, m, 52); g.quadraticCurveTo(m - 6.5, 51.5, m - 8.5, 45.5); g.fill();
    g.strokeStyle = 'rgba(20, 27, 30, 0.75)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(m, 51.5); g.lineTo(m, 55.5); g.moveTo(m - 10, 57.5); g.quadraticCurveTo(m - 3.5, 60.5, m, 55.5); g.quadraticCurveTo(m + 3.5, 60.5, m + 10, 57.5); g.stroke();
    g.strokeStyle = 'rgba(222, 232, 226, 0.62)'; g.lineWidth = 1.2; g.beginPath();
    for (const d of [-1, 1]) for (const [y0, x1, y1] of [[52, 38, 57], [55, 37, 63.5], [58, 31, 69]] as const) { g.moveTo(m + d * 17, y0); g.quadraticCurveTo(m + d * 29, y0 + 0.5, m + d * x1, y1); }
    g.stroke();
    if (i === 2) {
      // (his arm up, the shaft in his paw)
      g.strokeStyle = 'rgba(24, 33, 36, 0.94)'; g.lineWidth = 19; g.beginPath(); g.moveTo(m + 34, 82); g.quadraticCurveTo(w / 2 + 22, 66, w / 2, 40); g.stroke();
      g.strokeStyle = '#1c2528'; g.lineWidth = 9.5; g.beginPath(); g.moveTo(w / 2, -4); g.lineTo(w / 2, 74); g.stroke();
      g.strokeStyle = '#6f5238'; g.lineWidth = 5; g.beginPath(); g.moveTo(w / 2, -4); g.lineTo(w / 2, 72); g.stroke();
      g.fillStyle = '#28373a'; g.beginPath(); g.ellipse(w / 2, 37, 13, 10.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(200, 222, 222, 0.55)'; g.lineWidth = 1.8; g.beginPath(); for (const d of [-5, 0, 5]) { g.moveTo(w / 2 + d, 30); g.lineTo(w / 2 + d * 1.1, 36); } g.stroke();
    }
    for (const d of [-1, 1]) {
      const x = m + d * 14;
      if (i === 1) { g.strokeStyle = '#a9cf63'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 7, eye); g.quadraticCurveTo(x, eye + 4, x + 7, eye); g.stroke(); continue; }
      g.fillStyle = 'rgba(190, 242, 100, 0.28)'; g.beginPath(); g.ellipse(x, eye, 13.5, 11, 0, 0, 7); g.fill();
      g.fillStyle = '#d9f78e'; g.beginPath(); g.ellipse(x, eye, 8.6, i === 2 ? 7.6 : 6.4, 0, 0, 7); g.fill(); g.strokeStyle = '#1a2225'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#1a2225'; g.beginPath(); g.arc(x + 1.5, eye - 2, 3.1, 0, 7); g.fill();
    }
  },
  // (small and sleepy: heavy lids over two low half moons. The dark crown of his head is behind them: two eyes with dark rings alone read as spectacles.
  //  It goes on straight down past its eyes, and the water cuts it: drawPeep)
  peep(g, w, h, i) {
    const m = w / 2, y = 24;
    g.fillStyle = '#1b2628';
    g.beginPath(); g.arc(m - 15, 10, 5, 0, 7); g.arc(m + 15, 10, 5, 0, 7); g.fill();
    g.beginPath(); g.moveTo(m - 24, h); g.bezierCurveTo(m - 25, 14, m - 15, 5, m, 5); g.bezierCurveTo(m + 15, 5, m + 25, 14, m + 24, h); g.closePath(); g.fill();
    // (the light on the top of him)
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(200, 222, 222, 0.42)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(m - 11, 7.8); g.quadraticCurveTo(m, 4.4, m + 11, 7.8); g.stroke();
    sleepy(g, m, y, i === 1);
  },
  under(g, w, h, i) {
    const m = w / 2, y = h / 2 - 2, l = g.createRadialGradient(m, y + 2, 4, m, y + 2, m);
    l.addColorStop(0, 'rgba(18, 27, 29, 0.75)'); l.addColorStop(0.6, 'rgba(18, 27, 29, 0.45)'); l.addColorStop(1, 'rgba(18, 27, 29, 0)');
    g.save(); g.translate(0, y + 2); g.scale(1, h / w); g.translate(0, -(y + 2)); g.fillStyle = l; g.fillRect(0, y + 2 - m, w, w); g.restore();
    sleepy(g, m, y, i === 1);
  },
  peepRing(g, w, h) {
    // (flat on the water: open at its back, where his head stands in it)
    const m = w / 2, y = h / 2;
    g.lineCap = 'round';
    for (const [col, lw] of [['rgba(28, 36, 40, 0.55)', 3.6], ['rgba(243, 248, 246, 0.85)', 1.8]] as const) {
      g.strokeStyle = col; g.lineWidth = lw;
      g.beginPath(); g.ellipse(m, y, 28, 3.4, 0, -0.12, Math.PI + 0.12); g.stroke();
    }
    g.strokeStyle = 'rgba(243, 248, 246, 0.4)'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(m, y + 0.5, 37, 5.4, 0, 0.35, 1.2); g.stroke(); g.beginPath(); g.ellipse(m, y + 0.5, 37, 5.4, 0, Math.PI - 1.2, Math.PI - 0.35); g.stroke();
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
  wetUnder(g, w, _h, i) {
    g.fillStyle = 'rgba(12, 22, 28, 0.55)'; g.beginPath(); g.ellipse(w / 2, 3, 50, 9, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(196, 214, 218, 0.5)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(36, 2.5); g.quadraticCurveTo(w / 2, 5, w - 40, 2.5); g.stroke();
    // (big ones and small, crowded to one side, no two clumps alike: even rows of three looked like teeth)
    const [clump, drips] = [
      [[[22, -2, 5.5], [58, -3, 6], [34, -4, 11.5], [47, -3, 7]], [[35, 22, 1], [72, 9, 0.8]]],
      [[[70, -3, 6], [83, -2, 5]], [[24, 9, 0.9], [71, 14, 0.7]]],
      [[[40, -2, 5], [88, -2, 5.5], [64, -4, 12], [78, -3, 8], [51, -3, 6.5]], [[64, 23, 1], [30, 9, 0.7]]],
    ][i];
    g.save(); g.scale(1, -1);
    for (const [x, y, r] of clump) barnacle(g, x, y, r * 1.12);
    g.restore();
    for (const [x, y, k] of drips) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5 * k, y + 12 * k, x, y + 17 * k); g.quadraticCurveTo(x - 5 * k, y + 12 * k, x, y); g.fillStyle = PALE; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke(); }
  },
  dryUnder(g, w, _h, i) {
    g.lineCap = 'round';
    const wisp = (k: number) => { const x = w / 2 + (k - 3) * 5, l = [15, 24, 31, 35, 28, 21, 13][(k + i * 2) % 7]; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + (k % 2 ? 4 : -4), l * 0.55, x + (k - 3) * 1.2, l); };
    for (let k = 0; k < 7; k++) { wisp(k); g.strokeStyle = INK; g.lineWidth = 4.4; g.stroke(); }
    for (let k = 0; k < 7; k++) { wisp(k); g.strokeStyle = k % 2 ? '#e8d18c' : '#cfae62'; g.lineWidth = 2.4; g.stroke(); }
  },
  dry(g, w, h, i) {
    g.lineCap = 'round';
    const n = 7, blade = (k: number) => { const a = (k - 3 + (i ? 0.5 : -0.3)) * 0.27, l = (h - 4) * (1 - Math.abs(k - 3) * 0.13), x = w / 2 + (k - 3) * 2.6; g.beginPath(); g.moveTo(x, h - 1); g.quadraticCurveTo(x + Math.sin(a) * l * 0.4, h - l * 0.6, x + Math.sin(a) * l * 1.2, h - Math.cos(a) * l); };
    for (let k = 0; k < n; k++) { blade(k); g.strokeStyle = INK; g.lineWidth = 4.2; g.stroke(); }
    for (let k = 0; k < n; k++) { blade(k); g.strokeStyle = k % 2 ? '#e8d18c' : '#cfae62'; g.lineWidth = 2.2; g.stroke(); }
  },
  mudBank(g, w, h) { g.save(); g.translate(MUD.side, 0); paintHeap(g, w - 2 * MUD.side, h); g.restore(); },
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

/** dry bark, over his reach, from the root's end x0 to its end x1, its top at y (only what lies from a to b is drawn): tufts of dry grass on it */
export function drawBark(ctx: G, a: number, b: number, x0: number, x1: number, y: number): void {
  const inset = 24, room = x1 - x0 - 2 * inset, n = Math.max(2, Math.round(room / 74) + 1);
  for (let k = 0; k < n; k++) {
    const x = x0 + inset + (room * k) / (n - 1) + (k > 0 && k < n - 1 ? ((k * 37) % 23) - 11 : 0);
    if (x > a - 50 && x < b + 50) put(ctx, 'dry', x, y + 5, k & 1 ? -1 : 1, 0.9 + ((k * 3) % 4) * 0.08, 1, k % 3 === 1 ? 1 : 0);
  }
}
/** what the underside of a root he can hang from says, at y: barnacles that drip where his spear reaches him there, dry straw where it is clear of him */
export function drawBelly(ctx: G, is: 'wet' | 'dry', a: number, b: number, x0: number, x1: number, y: number): void {
  const wet = is === 'wet', f = V_FRAMES[wet ? 'wetUnder' : 'dryUnder'], inset = wet ? 84 : 36, room = x1 - x0 - 2 * inset, n = Math.max(1, Math.round(room / (wet ? 128 : 96)) + 1);
  for (let k = 0; k < n; k++) {
    // (wet: uneven gaps between the clumps, a third of a step either way)
    const x = x0 + inset + (n > 1 ? (room * k) / (n - 1) : room / 2) + (k > 0 && k < n - 1 ? (wet ? [34, -30, 12][k % 3] : ((k * 37) % 23) - 11) : 0);
    if (x > a - 60 && x < b + 60) put(ctx, wet ? 'wetUnder' : 'dryUnder', x, y - 2 + f.h, wet && k % 4 === 2 ? -1 : 1, 1, 1, wet ? [2, 1, 0][k % 3] : k & 1);
  }
}
/** the fruit on the point of his spear, held out: the point's top `top` px over the water at y */
export function drawGiven(ctx: G, x: number, y: number, top: number): void {
  const f = V_FRAMES.fruit, foot = y - top + 12 + f.h, show = Math.min(f.h, y - (foot - f.h));
  const c = pic('fruit');
  if (c && show > 0) ctx.drawImage(c, 0, 0, f.w * DENSITY, show * DENSITY, x - f.w / 2, foot - f.h, f.w, show);
}
/** a low heap of wet mud, standing a little out of the water, from x0 to x1 (the rule's own: where he cannot get in); `night` 0 to 1: brown by day, by night the
 *  blue-gray of the roots and the water round it. One picture a width by day and one by night, each baked once */
export function drawMudBank(ctx: G, x0: number, x1: number, water: number, night = 0): void {
  if (night > 0 && night < 1) { const was = ctx.globalAlpha; ctx.globalAlpha = was * (1 - night); drawMudBank(ctx, x0, x1, water); ctx.globalAlpha = was * night; drawMudBank(ctx, x0, x1, water, 1); ctx.globalAlpha = was; return; }
  const w = Math.round(x1 - x0), W = w + 2 * MUD.side, h = MUD.line + MUD.deep, key = `mudBank/${w}${night ? '/night' : ''}`;
  let c = baked.get(key);
  if (!c) {
    if (typeof document === 'undefined') return;
    c = document.createElement('canvas'); c.width = W * DENSITY; c.height = h * DENSITY;
    const g = c.getContext('2d');
    if (!g) return;
    g.scale(DENSITY, DENSITY); g.translate(MUD.side, 0); paintHeap(g, w, h);
    if (night) {
      // (its own light and dark kept, only its colour changed: painted over, then cut back to the heap)
      const day = document.createElement('canvas'), d = day.getContext('2d');
      day.width = c.width; day.height = c.height;
      if (d) { d.drawImage(c, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color'; g.fillStyle = MUD.night; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(day, 0, 0); }
    }
    baked.set(key, c);
  }
  ctx.drawImage(c, x0 - MUD.side, water - MUD.line, W, h);
}
/** how far his wake reaches behind him at its longest (px) */
export const WAKE_LONG = V_FRAMES.wake.w - 9;
/** the V at x, going `v` px/s, facing `dir`, `there` of him to be seen (0..1): long at a stroll, closed up over his head where he stands; `tail`: how much of
 *  its length there is room for (0..1, a light behind him), the whole of it drawn that much shorter, so it thins out as ever and is never cut; `hump`: how much of the hump and its bubbles show (0: his head is there in their place, drawPeep) */
export function drawWake(ctx: G, x: number, y: number, v: number, dir: 1 | -1, there: number, t: number, tail = 1, hump = 1): void {
  const go = Math.min(1, Math.abs(v) / 120), f = V_FRAMES.wake, len = (0.6 + 0.4 * go) * tail, tall = (0.6 + 0.4 * go) * (0.4 + 0.6 * tail);
  if (tail > 0.08) put(ctx, 'wake', x - dir * (f.w * len * 0.5 - 12 * tail), y + (f.h - WAKE_MID) * tall, dir * len, tall, there * Math.min(1, go * 2.5, tail * 3));
  put(ctx, 'nose', x, y + 5, 1.12 - 0.1 * go, 0.92 - 0.12 * go + 0.12 * Math.sin(t * 3.1), there * hump);
  // (standing, a bubble or two: somebody is breathing down there)
  if (go < 0.3) for (let k = 0; k < 2; k++) { const u = (t * 0.7 + k * 0.5) % 1; put(ctx, 'bubble', x + (k ? 19 : -17), y + 4 - 12 * u, 0.6 + 0.5 * u, undefined, there * hump * (u < 0.85 ? 1 : 0)); }
}
/** himself under the water, the spear's line at x: `there` of him (0..1), his head on the side `side` of it, `top` how far the spear is out (px):
 *  he looks up, he blinks, his arm goes up */
export function drawLurk(ctx: G, x: number, y: number, side: 1 | -1, there: number, top: number, t: number): void {
  if (there <= 0) return;
  const f = V_FRAMES.lurk, i = top > 0 ? 2 : (t * 0.9) % 1 > 0.9 ? 1 : 0;
  put(ctx, 'lurk', x, y + 4 + f.h + 26 * (1 - there), side < 0 ? 1 : -1, 1, there, i);
}
/** how much of his head stands out of the water at night (px) */
const PEEP_UP = 33;
/** and how far under the water his eyes are where a root is over him (px) */
const UNDER_AT = 50;
/** him at night, over the dark, the water's own line at y (view px): it cuts him, his ears, brow and eyes over it, the ring he makes lying on it. So he can
 *  be found where he rests. He looks the way he faces, breathes a little up and down, and blinks. `under`: how far he is under the wood of a low root (0..1): he sinks as he
 *  comes to it, and there it is his eyes alone, glimmering under it */
export function drawPeep(ctx: G, x: number, y: number, dir: 1 | -1, there: number, under: number, t: number): void {
  const shut = (t * 0.23) % 1 > 0.96 ? 1 : 0, c = pic('peep', shut), f = V_FRAMES.peep;
  if (under > 0) put(ctx, 'under', x, y + UNDER_AT + V_FRAMES.under.h / 2, dir, 1, there * under, shut);
  if (!c || (there *= 1 - under) <= 0) return;
  // (going under or coming up he sinks through the line, never fades on top of it)
  const up = (PEEP_UP + 1.2 * Math.sin(t * 2.1)) * there, was = ctx.globalAlpha;
  ctx.globalAlpha = was * Math.min(1, there * 2);
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.drawImage(c, 0, 0, c.width, up * DENSITY, -f.w / 2, -up, f.w, up); ctx.restore();
  ctx.globalAlpha = was;
  const w = 1 + 0.05 * Math.sin(t * 2.1 + 1);
  put(ctx, 'peepRing', x, y + V_FRAMES.peepRing.h / 2, w, 1, Math.min(1, there * 2));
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
