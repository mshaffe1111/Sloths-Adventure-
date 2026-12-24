/**
 * hullArt — a wreck's wood drawn (hull.ts, ENG-W6TIDE), in the game's ink; a stand-in till it is painted. Each ship is two pictures, baked once as the stage starts: its side
 * (planks, holes, rails), and the ribs that stand up behind him. In a frame: two drawImage a ship.
 */
import { HULL, onEnd, topsOf, woodAt, type Hull, type HullPart } from './hull.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

type G = CanvasRenderingContext2D;
const INK = '#1d1510', PLANKS = ['#8a6546', '#7c5a3e', '#93704f', '#815e42', '#8c6848'], DARK = '#2a1b15', RIB = '#a07c57', DENSITY = 1.5, EDGE = 24, MOST = 4000;
const rnd = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/** how far a plank's line bends at x: a ship's side sags between its ends */
const bend = (h: Hull, x: number) => { const u = (x - h.x0) / Math.max(1, h.x1 - h.x0); return Math.min(16, (h.x1 - h.x0) * 0.045) * Math.sin(Math.PI * u) - Math.min(8, (h.x1 - h.x0) * 0.02); };

/** a rib: a bent timber from its foot (x, y), `tall` high, leaning `lean` px over at its head; sawn square, or snapped short. Never a point: a point here means thorns */
function rib(g: G, x: number, y: number, tall: number, lean: number, thick: number, snapped: boolean) {
  const at = (u: number): [number, number] => [x - lean * 0.5 * Math.sin(u * 2.2) + lean * 1.3 * u * u, y - tall * u];
  const L: Array<[number, number]> = [], R: Array<[number, number]> = [];
  for (let k = 0; k <= 12; k++) { const u = k / 12, [px, py] = at(u), t = thick * (1 - 0.16 * u) / 2; L.push([px - t, py]); R.push([px + t, py]); }
  const [tx, ty] = at(1), top: Array<[number, number]> = snapped ? [[tx - thick * 0.22, ty - 6], [tx - thick * 0.02, ty + 4], [tx + thick * 0.2, ty - 3]] : [];
  const pts = [...L, ...top, ...[...R].reverse()], path = () => { g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); };
  path(); g.fillStyle = '#8f6d4d'; g.fill();
  g.save(); path(); g.clip();
  const along = (s2: number, w: number, c: string) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let k = 0; k <= 12; k++) { const [a, b] = at(k / 12); if (k) g.lineTo(a + thick * s2, b); else g.moveTo(a + thick * s2, b); } g.stroke(); };
  along(-0.3, thick * 0.26, 'rgba(236, 202, 156, 0.4)'); along(0.4, thick * 0.3, 'rgba(24, 14, 8, 0.3)'); along(0.05, 1.4, 'rgba(29, 21, 16, 0.45)');
  g.restore();
  path(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
}
/** a plank still nailed across two ribs, broken at its far end */
function strake(g: G, x0: number, x1: number, y: number, over: number) {
  const P = 22, pts: Array<[number, number]> = [[x0 - 15, y], [x1 + over, y - 5], [x1 + over - 9, y + P * 0.4], [x1 + over + 4, y + P * 0.7], [x1 + over - 6, y + P - 4], [x0 - 15, y + P]];
  g.beginPath(); pts.forEach(([a, b], k) => (k ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath();
  g.fillStyle = '#86644a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(236, 202, 156, 0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 - 12, y + 4); g.lineTo(x1 + over - 6, y); g.stroke();
  g.fillStyle = INK; for (const x of [x0, x1]) for (const u of [0.32, 0.7]) { g.beginPath(); g.arc(x, y + P * u, 2, 0, 7); g.fill(); }
}
/** a round window with an iron ring: what a child knows a ship by */
function porthole(g: G, x: number, y: number, R: number) {
  const disc = (q: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); };
  disc(R + 2.5, INK); disc(R, '#5a5a5e'); g.strokeStyle = 'rgba(214, 220, 222, 0.5)'; g.lineWidth = 2.6; g.beginPath(); g.arc(x, y, R - 2.5, 3.4, 5.2); g.stroke();
  disc(R * 0.68, INK); disc(R * 0.68 - 2.2, '#1d2c33');
  g.save(); g.beginPath(); g.arc(x, y, R * 0.68 - 2.2, 0, 7); g.clip(); g.fillStyle = 'rgba(150, 196, 204, 0.3)'; g.beginPath(); g.moveTo(x - R, y + R * 0.1); g.lineTo(x + R * 0.1, y - R); g.lineTo(x + R * 0.4, y - R); g.lineTo(x - R, y + R * 0.4); g.fill();
  g.strokeStyle = 'rgba(214, 232, 236, 0.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 2, y - R); g.lineTo(x - 3, y - 2); g.lineTo(x + R, y + 6); g.moveTo(x - 3, y - 2); g.lineTo(x - 8, y + R); g.stroke(); g.restore();
  g.fillStyle = INK; for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + 0.5; g.beginPath(); g.arc(x + Math.cos(a) * R * 0.84, y + Math.sin(a) * R * 0.84, 1.9, 0, 7); g.fill(); }
}

/** how far in from its edge a piece on end's great timber stands, `u` of the way down: hanging, wide at the top; standing, wide at the foot */
const inward = (w: number, stands: boolean, u: number) => 17 + w * 0.2 * Math.pow(stands ? 1 - u : u, 1.5);
/** a piece on end: outside her timbers only the dark of her far side; then the two timbers, bent, bolted */
function timbers(g: G, p: HullPart, stands: boolean, r: () => number) {
  const w = p.x1 - p.x0, t = p.y1 - p.y0, at = (d: 1 | -1, u: number): [number, number] => [(d > 0 ? p.x0 : p.x1) + d * inward(w, stands, u), p.y0 + t * u];
  const run = (d: 1 | -1, off = 0) => { for (let k = 0; k <= 24; k++) { const [x, y] = at(d, k / 24); if (k) g.lineTo(x + off, y); else g.moveTo(x + off, y); } };
  g.save(); g.beginPath(); g.rect(p.x0, p.y0, w, t + 1); g.clip();
  for (const d of [1, -1] as const) {
    const edge = d > 0 ? p.x0 - 4 : p.x1 + 4;
    g.beginPath(); run(d); g.lineTo(edge, p.y1 + 2); g.lineTo(edge, p.y0); g.closePath();
    g.fillStyle = 'rgba(30, 18, 13, 0.62)'; g.fill();
  }
  for (const d of [1, -1] as const) {
    g.lineCap = 'butt';
    for (const [c, wide, off] of [[INK, 40, 0], ['#a47e58', 34, 0], ['rgba(24, 14, 8, 0.3)', 10, 11], ['rgba(244, 214, 168, 0.42)', 7, -11], ['rgba(29, 21, 16, 0.45)', 1.6, -3], ['rgba(29, 21, 16, 0.4)', 1.4, 5]] as const) { g.beginPath(); run(d, off); g.strokeStyle = c; g.lineWidth = wide; g.stroke(); }
    for (let y = p.y0 + 50 + r() * 30; y < p.y1 - 30; y += 84 + r() * 26) { const [x] = at(d, (y - p.y0) / t); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 5.6, 0, 7); g.fill(); g.fillStyle = '#6a6a6e'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.fillStyle = 'rgba(226, 230, 232, 0.6)'; g.beginPath(); g.arc(x - 1.2, y - 1.4, 1.3, 0, 7); g.fill(); }
    // (a crack in it, once)
    const u = 0.25 + r() * 0.5, [cx, cy] = at(d, u); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx - 15, cy - 8); g.lineTo(cx - 3, cy); g.lineTo(cx - 6, cy + 7); g.lineTo(cx + 5, cy + 12); g.stroke();
  }
  g.restore();
}
/** the sea's mark: the wood under it wet, a line of weed hanging along it, shells thick just under it */
function seaMark(g: G, h: Hull, r: () => number) {
  const y = h.mark!, tuft = (x: number, a: number, long: number, c: string) => { g.beginPath(); g.moveTo(x - 5, a); g.quadraticCurveTo(x - 7 + r() * 6, a + long * 0.6, x - 2 + r() * 8, a + long); g.quadraticCurveTo(x + 5, a + long * 0.5, x + 6, a); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(29, 21, 16, 0.8)'; g.lineWidth = 1.6; g.stroke(); };
  g.fillStyle = 'rgba(26, 44, 38, 0.24)'; g.fillRect(h.x0 - 6, y, h.x1 - h.x0 + 12, h.y1 - y + 4);
  for (const [a, b] of woodAt(h, y + 4)) {
    for (let k = 0; k < (b - a) / 9; k++) { const x = a + r() * (b - a), q = y + 14 + Math.pow(r(), 1.6) * 60, t = 2.6 + r() * 2.8; g.fillStyle = INK; g.beginPath(); g.arc(x, q, t + 1.2, 0, 7); g.fill(); g.fillStyle = '#dccfb4'; g.beginPath(); g.arc(x, q, t, 0, 7); g.fill(); g.fillStyle = '#6b5a48'; g.beginPath(); g.arc(x, q + 0.4, t * 0.4, 0, 7); g.fill(); }
    for (let x = a + 4; x < b - 2; x += 6 + r() * 9) tuft(x, y - 4 + r() * 8, 12 + r() * 26, r() < 0.5 ? '#5f7440' : '#738a4a');
  }
}

function paintSide(g: G, h: Hull) {
  const r = rnd(Math.round(h.x0) * 7 + Math.round(h.y0)), P = HULL.plank, rows = Math.ceil((h.y1 - h.y0) / P) + 3, tops = topsOf(h);
  g.lineJoin = g.lineCap = 'round';
  // its outline: every piece a little larger in ink, then the wood over it
  g.fillStyle = INK;
  for (const p of h.parts) g.fillRect(p.x0 - 3, p.y0 - 1, p.x1 - p.x0 + 6, p.y1 - p.y0 + 4);
  g.save();
  g.beginPath();
  for (const p of h.parts) g.rect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0 + 0.5);
  g.clip();
  // the planks, bent; each run of them in lengths, no two joints over one another
  const line = (y: number, x0: number, x1: number, first: boolean) => { for (let k = 0; k <= 16; k++) { const x = x0 + ((x1 - x0) * k) / 16, q = y + bend(h, x); if (k || !first) g.lineTo(x, q); else g.moveTo(x, q); } };
  const X0 = h.x0 - 6, X1 = h.x1 + 6;
  // (the stripe she was painted with, worn: on the plank a third of the way down)
  const red = Math.max(2, Math.round(((h.y1 - h.y0) * 0.4) / P));
  for (let i = -1; i < rows; i++) {
    const y = h.y0 + i * P;
    for (let x = X0 - r() * 90; x < X1; ) {
      const w = 110 + r() * 130, a = Math.max(X0, x), b = Math.min(X1, x + w);
      if (b > a) {
        g.beginPath(); line(y, a, b, true); line(y + P, b, a, false); g.closePath();
        g.fillStyle = PLANKS[Math.floor(r() * PLANKS.length)]; g.fill();
        g.save(); g.clip();
        if (i === red || i === red + 1) {
          g.fillStyle = i === red ? 'rgba(222, 206, 172, 0.86)' : 'rgba(150, 52, 42, 0.86)'; g.fillRect(a, y - 20, b - a, P + 40);
          g.fillStyle = PLANKS[1]; for (let k = 0; k < (b - a) / 13; k++) { const w2 = 5 + r() * 22; g.globalAlpha = 0.5 + r() * 0.5; g.fillRect(a + r() * (b - a), y + bend(h, a) + r() * P, w2, 1.5 + r() * 3.5); } g.globalAlpha = 1;
        }
        // (light along its upper edge, shade along its foot, its grain)
        g.lineWidth = 5; g.strokeStyle = 'rgba(230, 196, 150, 0.26)'; g.beginPath(); line(y + 4, a, b, true); g.stroke();
        g.lineWidth = 7; g.strokeStyle = 'rgba(24, 14, 8, 0.26)'; g.beginPath(); line(y + P - 3, a, b, true); g.stroke();
        g.lineWidth = 1.2; g.strokeStyle = 'rgba(40, 24, 14, 0.4)';
        for (let k = 0; k < 2; k++) { const q = y + 8 + r() * (P - 14), l = a + r() * (b - a) * 0.5; g.beginPath(); line(q, l, Math.min(b, l + 40 + r() * 60), true); g.stroke(); }
        g.restore();
        g.strokeStyle = 'rgba(29, 21, 16, 0.9)'; g.lineWidth = 2.2; g.beginPath(); line(y + P, a, b, true); g.stroke();
        if (x > X0) { g.beginPath(); g.moveTo(a, y + bend(h, a)); g.lineTo(a, y + P + bend(h, a)); g.stroke(); }
        // (two nails at each end)
        g.fillStyle = 'rgba(29, 21, 16, 0.8)';
        for (const e of [a + 8, b - 8]) for (const u of [0.3, 0.7]) { g.beginPath(); g.arc(e, y + P * u + bend(h, e), 1.9, 0, 7); g.fill(); }
      }
      x += w;
    }
  }
  // holes: planks gone, the dark inside, a rib or two across it; never under a rail he stands on, nor at a piece's rim
  const area = h.parts.reduce((s, p) => s + (p.x1 - p.x0) * (p.y1 - p.y0), 0), holes: Array<[number, number, number, number]> = [];
  // (her windows first, over the stripe or under it, in every piece wide enough: the holes keep off them)
  const round: Array<[number, number, number]> = [];
  for (const p of [...h.parts].sort((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0))) {
    const w = p.x1 - p.x0, t = p.y1 - p.y0, R = 23;
    if (w < 84 || t < 96) continue;
    for (let y = p.y0 + 62; y < p.y1 - 34; y += 290) for (let q = 0; q < Math.max(1, Math.floor(w / 170)); q++) {
      const x = p.x0 + (w * (q + (w > 200 ? 0.3 : 0.5))) / Math.max(1, Math.floor(w / 170));
      if (round.every(([a, b]) => Math.hypot(a - x, b - y) > 100) && round.length < 7) { round.push([x, y, R]); holes.push([x - R - 6, y - R - 6, R * 2 + 12, R * 2 + 12]); }
    }
  }
  for (let k = 0, tries = 0; k < Math.max(1, Math.round(area / 30000)) && tries < 60; tries++) {
    const p = h.parts[Math.floor(r() * h.parts.length)], W = Math.min(p.x1 - p.x0 - 44, 78 + r() * 70), n = 2 + Math.floor(r() * 2), i0 = Math.ceil((p.y0 + 26 - h.y0) / P), i1 = Math.floor((p.y1 - 18 - h.y0) / P) - n;
    if (W < 46 || i1 < i0) continue;
    const i = i0 + Math.floor(r() * (i1 - i0 + 1)), x = p.x0 + 22 + r() * (p.x1 - p.x0 - 44 - W), y = h.y0 + i * P;
    if (holes.some(([a, b, c, d]) => x < a + c + 30 && x + W > a - 30 && y < b + d + 20 && y + n * P > b - 20)) continue;
    holes.push([x, y, W, n * P]); k++;
    // (each plank broken off at its own length, splintered)
    const L: Array<[number, number]> = [], R: Array<[number, number]> = [];
    for (let j = 0; j < n; j++) {
      const a = x + r() * 24, b = x + W - r() * 24, t = y + j * P, z = t + P;
      L.push([a, t], [a + 10 + r() * 8, t + P * 0.35], [a + 2, t + P * 0.6], [a + 7, z]); R.push([b, t], [b - 9 - r() * 8, t + P * 0.45], [b - 1, t + P * 0.7], [b - 6, z]);
    }
    const path = () => { g.beginPath(); [...L, ...[...R].reverse()].forEach(([a, b], q) => (q ? g.lineTo(a, b + bend(h, a)) : g.moveTo(a, b + bend(h, a)))); g.closePath(); };
    path(); g.fillStyle = DARK; g.fill();
    g.save(); path(); g.clip();
    for (let q = x + 20 + r() * 14; q < x + W - 8; q += 44) { g.lineWidth = 17; g.strokeStyle = INK; g.beginPath(); g.moveTo(q + 5, y - 20); g.quadraticCurveTo(q - 9, y + n * P * 0.5, q + 5, y + n * P + 30); g.stroke(); g.lineWidth = 11; g.strokeStyle = RIB; g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(240, 210, 166, 0.4)'; g.stroke(); }
    g.fillStyle = 'rgba(12, 6, 4, 0.4)'; g.fillRect(x - 20, y - 6, W + 40, 16);
    g.restore();
    path(); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke();
  }
  for (const p of h.parts) if (onEnd(p)) timbers(g, p, !!h.stands, r);
  for (const [x, y, R] of round) porthole(g, x, y, R);
  // darker down its side, and what grows on it low down
  const s = g.createLinearGradient(0, h.y0, 0, h.y1); s.addColorStop(0, 'rgba(24, 14, 10, 0)'); s.addColorStop(1, 'rgba(24, 14, 10, 0.34)');
  g.fillStyle = s; g.fillRect(X0, h.y0, X1 - X0, h.y1 - h.y0 + 4);
  for (let k = 0; k < area / 5200; k++) {
    const x = h.x0 + r() * (h.x1 - h.x0), y = h.y1 - Math.pow(r(), 1.7) * (h.y1 - h.y0) * 0.6;
    if (holes.some(([a, b, c, d]) => x > a - 20 && x < a + c + 20 && y > b - 14 && y < b + d + 18)) continue;
    for (let q = 0; q < 3 + r() * 4; q++) { const a = x + (r() - 0.5) * 26, b = y + (r() - 0.5) * 16, t = 2.2 + r() * 2.4; g.fillStyle = INK; g.beginPath(); g.arc(a, b, t + 1.1, 0, 7); g.fill(); g.fillStyle = '#d8cbb0'; g.beginPath(); g.arc(a, b, t, 0, 7); g.fill(); g.fillStyle = '#6b5a48'; g.beginPath(); g.arc(a, b + 0.4, t * 0.4, 0, 7); g.fill(); }
  }
  g.restore();
  if (h.mark !== undefined) { g.save(); g.beginPath(); for (const p of h.parts) g.rect(p.x0, p.y0, p.x1 - p.x0, p.y1 - p.y0); g.clip(); seaMark(g, h, r); g.restore(); }
  // its open ends, broken: some planks whole to the edge, the rest off at a length of their own, none like the next (never the top one: he walks to its end)
  g.save();
  const hangs: Array<[number, number, 1 | -1]> = [];
  for (let i = 0; i < rows; i++) {
    const y = h.y0 + i * P, mid = y + P / 2;
    for (const [a, b] of woodAt(h, mid)) for (const [x, d] of [[a, 1], [b, -1]] as const) {
      if (tops.some((t) => t.y > y - 8 && t.y < y + P + 4 && (d > 0 ? t.x0 : t.x1) === x)) continue;
      const z0 = Math.max(y, h.y0), z1 = y + P;
      if (!h.parts.some((p) => mid >= p.y0 && mid < p.y1 && z0 >= p.y0 - 1 && z1 <= p.y1 + 1 && (d > 0 ? p.x0 : p.x1) === x)) continue;
      const how = r();
      if (how < 0.4) { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(x, z0); g.lineTo(x, z1); g.stroke(); continue; }
      if (how > 0.9 && hangs.length < 3 && hangs.every(([, b2]) => Math.abs(b2 - z0) > 120)) hangs.push([x, z0, d]);
      // (snapped short and blunt, torn long, or split in two)
      const deep = how < 0.62 ? 3 + r() * 4 : how < 0.82 ? 9 + r() * 7 : 6 + r() * 6, m = 0.3 + r() * 0.4;
      const shape: Array<[number, number]> = how < 0.62 ? [[deep, 0], [deep * 0.6, 0.45], [deep * 1.1, 0.7], [deep * 0.8, 1]] : how < 0.82 ? [[deep * 0.4, 0], [deep, m * 0.7], [deep * 0.7, m], [deep * 1.1, m + 0.2], [deep * 0.3, 1]] : [[deep, 0], [deep * 0.9, m - 0.12], [deep * 0.1, m], [deep * 0.7, m + 0.1], [deep * 0.5, 1]];
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.moveTo(x - d * 6, z0); for (const [a2, u] of shape) g.lineTo(x + d * a2, z0 + (z1 - z0) * u); g.lineTo(x - d * 6, z1); g.closePath(); g.fill();
      g.globalCompositeOperation = 'source-over'; g.strokeStyle = INK; g.lineWidth = 2.8;
      g.beginPath(); shape.forEach(([a2, u], k) => (k ? g.lineTo(x + d * a2, z0 + (z1 - z0) * u) : g.moveTo(x + d * a2, z0))); g.stroke();
    }
  }
  g.restore();
  // (a plank hanging by one nail, here and there, close along her side)
  for (const [x, y, d] of hangs) {
    g.save(); g.translate(x + d * 4, y + 12); g.rotate(d * (0.1 + r() * 0.08));
    g.beginPath(); g.moveTo(-9, -8); g.lineTo(9, -8); g.lineTo(9, 70); g.lineTo(3, 64); g.lineTo(-1, 76); g.lineTo(-9, 66); g.closePath(); g.fillStyle = '#86644a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke();
    g.strokeStyle = 'rgba(236, 202, 156, 0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-5, -4); g.lineTo(-5, 58); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 2.4, 0, 7); g.fill(); g.restore();
  }
  // (hanging, her foot is broken off: ends of planks and ribs a little lower than the rest)
  if (!h.stands) for (const p of h.parts) if (Math.abs(p.y1 - h.y1) < 40) for (let x = p.x0 + 6 + r() * 14; x < p.x1 - 26; ) {
    const w = 18 + r() * 38, low = r() < 0.35 ? 0 : 4 + r() * (HULL.out - 4);
    if (low && x + w < p.x1 - 2 && !h.parts.some((q) => q !== p && q.y0 <= p.y1 + 2 && q.y1 > p.y1 + 2 && q.x0 < x + w && q.x1 > x)) {
      g.beginPath(); g.moveTo(x, p.y1 - 2); g.lineTo(x + 1, p.y1 + low * 0.7); g.lineTo(x + w * 0.35, p.y1 + low); g.lineTo(x + w * 0.5, p.y1 + low * 0.5); g.lineTo(x + w * 0.8, p.y1 + low * 0.9); g.lineTo(x + w, p.y1 - 2);
      g.fillStyle = '#5c4230'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.8; g.stroke();
    }
    x += w + 6 + r() * 30;
  }
  // the rail along each top: the board he walks on
  for (const t of tops) {
    const a = t.x0 - 4, w = t.x1 - t.x0 + 8;
    g.fillStyle = INK; g.fillRect(a - 2, t.y - 1.5, w + 4, 17);
    g.fillStyle = '#a5805a'; g.fillRect(a, t.y + 0.5, w, 12.5);
    g.fillStyle = 'rgba(248, 220, 174, 0.5)'; g.fillRect(a, t.y + 1, w, 3);
    g.fillStyle = 'rgba(40, 24, 14, 0.4)'; for (let x = a + 30 + r() * 30; x < a + w - 10; x += 70 + r() * 60) g.fillRect(x, t.y + 1, 2, 12);
    g.fillStyle = 'rgba(40, 24, 14, 0.35)'; g.fillRect(a, t.y + 10, w, 3);
  }
}
/** the ribs that stand behind him: a row of them along its widest top, tallest at its broken end */
function paintRibs(g: G, h: Hull) {
  const r = rnd(Math.round(h.x0) * 3 + 11);
  g.lineJoin = 'round';
  for (const t of topsOf(h)) {
    const w = t.x1 - t.x0;
    if (w < 130) continue;
    const n = Math.max(2, Math.floor(w / 92)), mid = (h.x0 + h.x1) / 2, at: Array<[number, number, number]> = [];
    for (let k = 0; k < n; k++) {
      const x = t.x0 + 30 + ((w - 60) * k) / (n - 1), side = (x - mid) / ((h.x1 - h.x0) / 2), tall = 70 + 52 * Math.abs(side) + r() * 18;
      at.push([x, Math.min(HULL.ribs - 20, tall), 26 * (side >= 0 ? 1 : -1) * (0.35 + Math.abs(side) * 0.65)]);
    }
    at.forEach(([x, tall, lean], k) => rib(g, x, t.y + 14, tall, lean, 23, k % 2 === 1));
    if (at.length > 1) strake(g, at[0][0], at[1][0], t.y - Math.min(at[0][1], at[1][1]) * 0.62, 24);
  }
}

interface Pics { side: HTMLCanvasElement | null; ribs: HTMLCanvasElement | null; k: number }
const baked = new Map<Hull, Pics>();
let madeIn = '';
function picsOf(h: Hull): Pics | null {
  if (madeIn !== skyHourKey()) { madeIn = skyHourKey(); baked.clear(); }
  const had = baked.get(h);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const w = h.x1 - h.x0 + EDGE * 2, k = Math.min(DENSITY, MOST / Math.max(w, h.y1 - h.y0 + EDGE * 2 + HULL.ribs));
  const make = (tall: number, up: number, paint: (g: G, h: Hull) => void, dim: number): HTMLCanvasElement | null => {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * k); c.height = Math.ceil(tall * k);
    const g = c.getContext('2d');
    if (!g) return null;
    g.setTransform(k, 0, 0, k, (EDGE - h.x0) * k, (up - h.y0) * k);
    paint(g, h);
    const hour = skyHour();
    if (hour) { g.setTransform(1, 0, 0, 1, 0, 0); layHour(g, hour.wood, 0, 0, c.width, c.height, 0.06); }
    // (what stands behind him is a step darker than what holds him)
    if (dim) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(46, 26, 20, ${dim})`; g.fillRect(0, 0, c.width, c.height); }
    return c;
  };
  const out: Pics = { side: make(h.y1 - h.y0 + EDGE * 2, EDGE, paintSide, 0), ribs: make(Math.max(...topsOf(h).map((t) => t.y)) - h.y0 + HULL.ribs + EDGE, HULL.ribs, paintRibs, 0.3), k };
  baked.set(h, out);
  return out;
}
export const warmHulls = (hulls: readonly Hull[]): void => { baked.clear(); for (const h of hulls) picsOf(h); };
export function drawHull(ctx: G, h: Hull, layer: 'back' | 'world', v: { x0: number; x1: number; y0: number; y1: number }): void {
  if (h.x1 + 40 < v.x0 || h.x0 - 40 > v.x1 || h.y1 + 30 < v.y0 || h.y0 - HULL.ribs > v.y1) return;
  const p = picsOf(h), c = p && (layer === 'back' ? p.ribs : p.side);
  if (c) ctx.drawImage(c, h.x0 - EDGE, h.y0 - (layer === 'back' ? HULL.ribs : EDGE), c.width / p!.k, c.height / p!.k);
}
