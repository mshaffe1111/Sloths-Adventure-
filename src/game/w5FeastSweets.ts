/**
 * w5FeastSweets — THE COOKIE AND THE JELLY (ENG-W5D; the lead, 12-22 evening: the cookies were doily stools standing on nothing, the jellies read as mushroom
 * caps). Baked once by w5FeastArt.ts, over the game's own paint: the cookie's crumb is the painted cake's sponge, the jelly's body the kit's glossy cap.
 * Stand-ins: both are on the list to be painted.
 */
type G = CanvasRenderingContext2D;
interface Cut { x: number; y: number; w: number; h: number }
const OUT = '#5f3518';
const spin = (x: number) => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };

/** a dark chip, `r` wide, `flat` of that high */
function drawChip(g: G, x: number, y: number, r: number, flat: number): void {
  g.beginPath(); g.ellipse(x, y, r, r * flat, 0.1, 0, 2 * Math.PI); g.fillStyle = '#5a2c1a'; g.fill();
  g.beginPath(); g.ellipse(x - r * 0.25, y - r * flat * 0.28, r * 0.42, r * flat * 0.28, 0.1, 0, 2 * Math.PI); g.fillStyle = 'rgba(214, 150, 112, 0.85)'; g.fill();
}
export const bakeChip = (g: G, w: number, h: number): void => drawChip(g, w / 2, h / 2, w * 0.36, 0.8);

/** a big round biscuit seen from a little above: its pinched rim, its baked side, sugar and dark chips on it (`sponge`: a bare piece of the painted cake) */
export function bakeCookie(g: G, w: number, h: number, img: HTMLImageElement, sponge: Cut): void {
  const cx = w / 2, cy = 14, rx = w / 2 - 3, ry = 11.5, D = h - cy - ry - 3, N = 22;
  // (its rim pinched all round: N small rounds)
  const rim = (dy: number, from: number, to: number) => { for (let k = 0; k <= 160; k++) { const a = from + ((to - from) * k) / 160, r = 1 + 0.022 * Math.abs(Math.sin((a * N) / 2)); g.lineTo(cx + Math.cos(a) * rx * r, cy + dy + Math.sin(a) * ry * r); } };
  const body = () => { g.beginPath(); rim(0, Math.PI, 2 * Math.PI); rim(D, 0, Math.PI); g.closePath(); };
  const paint = (x: number, y: number, ww: number, hh: number) => g.drawImage(img, sponge.x, sponge.y, sponge.w, sponge.h, x, y, ww, hh);
  g.save();
  body(); g.clip();
  paint(0, 0, w, h);
  const side = g.createLinearGradient(0, cy, 0, h);
  side.addColorStop(0, 'rgba(176, 96, 34, 0.55)'); side.addColorStop(0.55, 'rgba(158, 82, 30, 0.72)'); side.addColorStop(1, 'rgba(104, 50, 20, 0.85)');
  g.fillStyle = side; g.fillRect(0, 0, w, h);
  // (the pinches down its side)
  g.lineWidth = 1.5;
  for (let k = 1; k < N / 2; k++) {
    const a = (k * 2 * Math.PI) / N, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    g.strokeStyle = 'rgba(84, 40, 16, 0.5)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + D); g.stroke();
    g.strokeStyle = 'rgba(255, 214, 150, 0.35)'; g.beginPath(); g.moveTo(x + 2.4, y + 1); g.lineTo(x + 2.4, y + D - 3); g.stroke();
  }
  g.restore();
  // its face
  g.save();
  g.beginPath(); rim(0, 0, 2 * Math.PI); g.closePath(); g.clip();
  paint(0, 0, w, cy + ry + 4);
  g.translate(cx, cy);
  g.scale(1, ry / rx);
  const face = g.createRadialGradient(-14, -18, 4, 0, 0, rx);
  face.addColorStop(0, 'rgba(255, 226, 164, 0.75)'); face.addColorStop(0.62, 'rgba(236, 172, 92, 0.5)'); face.addColorStop(1, 'rgba(178, 98, 36, 0.8)');
  g.fillStyle = face; g.fillRect(-cx, -rx - 4, w, 2 * rx + 8);
  g.restore();
  for (let k = 0; k < 40; k++) {
    // (sugar: small, light, all over)
    const a = k * 2.39996, r = Math.sqrt((k + 0.5) / 40) * 0.88;
    g.fillStyle = k % 3 ? 'rgba(255, 246, 222, 0.75)' : 'rgba(150, 82, 34, 0.35)';
    g.beginPath(); g.ellipse(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, 1.2, 0.7, a, 0, 2 * Math.PI); g.fill();
  }
  for (const [u, v, r] of [[-0.68, 0.05, 5], [-0.4, -0.5, 4], [-0.3, 0.42, 5.6], [0.02, -0.1, 5], [0.3, 0.5, 4.6], [0.38, -0.42, 5.2], [0.7, 0.12, 5]] as const) {
    drawChip(g, cx + u * rx, cy + v * ry, r, 0.5);
  }
  g.beginPath(); rim(0, 0, Math.PI); g.strokeStyle = 'rgba(255, 222, 160, 0.7)'; g.lineWidth = 1.6; g.stroke();
  body(); g.strokeStyle = OUT; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke();
  // IT WILL NOT LAST, and he sees it before the first step (the lead, 12-31: whole to look at, it broke under him): one crack across it, and somebody has had a bite
  for (const [col, lw, dx] of [['rgba(255, 232, 184, 0.85)', 1.8, 1.9], ['#4f2a14', 2.4, 0]] as const) {
    g.beginPath();
    JAG.forEach((j, i) => g.lineTo(w * COOKIE_CRACK + j + dx, cy - ry + 1 + (i * (D + 2 * ry - 3)) / (JAG.length - 1)));
    g.strokeStyle = col; g.lineWidth = lw; g.stroke();
  }
  // (the bite: a hole in its outline, out of the near lower edge and right through: what is behind it shows. Three round teeth, a narrow dark crumb rim, nothing in it: the lead)
  const b0 = w * 0.57, b1 = w * 0.87, foot = (x: number) => cy + D + Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) * ry, r = (b1 - b0) / 5.2, mid = (b0 + b1) / 2, high = cy + 9;
  const bite = () => { g.arc(b0 + r, high + 7, r, Math.PI, 1.72 * Math.PI); g.arc(mid, high + 1, r * 1.12, 1.15 * Math.PI, 1.85 * Math.PI); g.arc(b1 - r, high + 7, r, 1.28 * Math.PI, 2 * Math.PI); };
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.beginPath(); g.moveTo(b0, h + 3); bite(); g.lineTo(b1, h + 3); g.closePath(); g.fill();
  g.restore();
  g.lineJoin = 'round'; g.lineCap = 'butt';
  g.beginPath(); g.moveTo(b0, foot(b0)); bite(); g.lineTo(b1, foot(b1)); g.strokeStyle = '#4a2612'; g.lineWidth = 2.8; g.stroke();
}
/** where its crack lies, from its left end (a share of it): its crumbs fall from there */
export const COOKIE_CRACK = 0.33;
/** the jagged edge a cookie breaks along: how far over (px) at each step down it, the same for both halves */
export const JAG: readonly number[] = [0, 5, -4, 3, -5, 4, -2, 1];
/** a small broken piece of it */
export function bakeCookieCrumb(g: G, w: number, h: number, i: number): void {
  g.beginPath();
  for (let k = 0; k < 7; k++) { const a = (k * 2 * Math.PI) / 7, r = 0.3 + 0.17 * spin(k * 3 + i * 11 + 1); g.lineTo(w / 2 + Math.cos(a) * w * r, h / 2 + Math.sin(a) * h * r); }
  g.closePath();
  g.fillStyle = ['#d9964a', '#e9b468', '#c07a36'][i % 3]; g.fill();
  g.strokeStyle = OUT; g.lineWidth = 1.2; g.lineJoin = 'round'; g.stroke();
}

/** a jelly turned out of a fluted mould, `n` flutes across: two tiers, its edge lighter and seen through, light down each flute (`cap`: the glossy paint) */
export function bakeJelly(g: G, w: number, h: number, img: HTMLImageElement, cap: Cut, n: number): void {
  const cx = w / 2, P = 2, H = h - P, TOP = P + 1, MID = H * 0.44, FOOT = H - 5;
  const A = w / 2 - P - 1, B = A * 0.8;
  // (a flute's edge line i of n: where it is across, -1..1, seen round the mould)
  const at = (i: number) => Math.sin(((i / n) * 2 - 1) * (Math.PI / 2) * 0.98);
  const bumps = (R: number, y: number, dip: number, drop: number, back: boolean) => {
    for (let q = 0; q < n; q++) {
      const i = back ? n - q : q, j = back ? i - 1 : i + 1, x0 = cx + R * at(i), x1 = cx + R * at(j), arc = (u: number) => y + dip * Math.sqrt(Math.max(0, 1 - u * u));
      g.quadraticCurveTo((x0 + x1) / 2, arc((at(i) + at(j)) / 2) + drop, x1, arc(at(j)));
    }
  };
  const shape = () => {
    g.beginPath();
    g.moveTo(cx - B * 0.9, TOP + H * 0.13);
    g.bezierCurveTo(cx - B * 0.72, TOP - H * 0.03, cx + B * 0.72, TOP - H * 0.03, cx + B * 0.9, TOP + H * 0.13);
    g.bezierCurveTo(cx + B * 1.06, TOP + H * 0.24, cx + B * 1.04, MID - 3, cx + B * 0.97, MID);
    g.bezierCurveTo(cx + A * 0.97, MID + H * 0.03, cx + A * 1.01, FOOT - H * 0.24, cx + A * at(n), FOOT - 6);
    bumps(A, FOOT - 6, 6, 5, true);
    g.bezierCurveTo(cx - A * 1.01, FOOT - H * 0.24, cx - A * 0.97, MID + H * 0.03, cx - B * 0.97, MID);
    g.bezierCurveTo(cx - B * 1.04, MID - 3, cx - B * 1.06, TOP + H * 0.24, cx - B * 0.9, TOP + H * 0.13);
    g.closePath();
  };
  g.save();
  shape(); g.clip();
  // (the body lets a little of what is behind it through, its edge more)
  g.globalAlpha = 0.86;
  g.drawImage(img, cap.x + cap.w * 0.12, cap.y + cap.h * 0.14, cap.w * 0.76, cap.h * 0.7, 0, 0, w, h);
  g.globalAlpha = 1;
  // each flute: a dark valley, a bright belly
  for (const [R0, R1, y0, y1, dip] of [[B * 0.62, B, TOP + H * 0.04, MID, 5], [B * 1.02, A, MID, H, 7]] as const) for (let i = 0; i < n; i++) {
    const a = at(i), b = at(i + 1), m = (a + b) / 2, d0 = dip * Math.sqrt(1 - m * m) * 0.7;
    const c = g.createLinearGradient(cx + R1 * a, 0, cx + R1 * b, 0);
    c.addColorStop(0, 'rgba(14, 104, 122, 0.5)'); c.addColorStop(0.22, 'rgba(60, 176, 184, 0.06)'); c.addColorStop(0.42, 'rgba(232, 255, 252, 0.42)'); c.addColorStop(0.66, 'rgba(120, 226, 222, 0.05)'); c.addColorStop(1, 'rgba(14, 104, 122, 0.42)');
    g.beginPath(); g.moveTo(cx + R0 * a, y0 + d0); g.lineTo(cx + R0 * b, y0 + d0); g.lineTo(cx + R1 * b, y1 + d0); g.lineTo(cx + R1 * a, y1 + d0); g.closePath();
    g.fillStyle = c; g.fill();
  }
  // the ledge between its two tiers, and the light and shade on the whole
  g.beginPath(); g.ellipse(cx, MID + 1, B * 1.01, 7, 0, 0, Math.PI); g.strokeStyle = 'rgba(10, 92, 112, 0.5)'; g.lineWidth = 3; g.stroke();
  g.beginPath(); g.ellipse(cx, MID + 4.5, B * 1.05, 7.5, 0, 0.12, Math.PI - 0.12); g.strokeStyle = 'rgba(232, 255, 252, 0.6)'; g.lineWidth = 2; g.stroke();
  const low = g.createLinearGradient(0, H * 0.55, 0, H);
  low.addColorStop(0, 'rgba(8, 84, 108, 0)'); low.addColorStop(1, 'rgba(8, 84, 108, 0.42)');
  g.fillStyle = low; g.fillRect(0, 0, w, h);
  g.beginPath(); g.ellipse(cx, TOP + H * 0.09, B * 0.72, H * 0.055, 0, 0, 2 * Math.PI); g.fillStyle = 'rgba(214, 255, 250, 0.4)'; g.fill();
  g.beginPath(); g.ellipse(cx - B * 0.4, TOP + H * 0.1, B * 0.2, H * 0.032, -0.08, 0, 2 * Math.PI); g.fillStyle = 'rgba(255, 255, 255, 0.92)'; g.fill();
  // (its see-through edge: the paint thinned, then a light line inside it)
  g.globalCompositeOperation = 'destination-out';
  for (const [lw, al] of [[20, 0.14], [12, 0.16], [6, 0.18]] as const) { shape(); g.lineWidth = lw; g.strokeStyle = `rgba(0, 0, 0, ${al})`; g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  shape(); g.lineWidth = 7; g.strokeStyle = 'rgba(206, 255, 250, 0.42)'; g.stroke();
  g.restore();
  shape(); g.lineWidth = 2.2; g.lineJoin = 'round'; g.strokeStyle = 'rgba(12, 86, 104, 0.92)'; g.stroke();
}
