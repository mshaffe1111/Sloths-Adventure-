/**
 * A THIN CRUST OF EARTH OVER A HOLLOW (7-6, dugHallPiece.ts; the lead's ruling, 12-23; ENG-W7DIG): what he left between two of his own tunnels. It holds longer than a cracked tile (2.0 s, a
 * tile 1.1), so it must never look like one: brown earth, not stone; no zigzag; it sags under him, and light comes through it, more and more, until it goes. A NAMED STAND-IN, code-drawn.
 */
const EARTH = { crust: '#8a6b4d', top: '#ab8862', rim: '#4e3b2b', crumb: '#6b5139', loose: '#4b3d33', clod: '#5e4b3b', light: '#ffe6a3' } as const;
/** the crust itself is this thick (px); what is under it, down to the foot of the square, is loose dark earth (his head stops at it, so it is seen) */
const THICK = 40;
/** where the light finds a way through: along it (0..1), and how wide (px); the first four can be seen before he comes */
const HOLES: ReadonlyArray<readonly [number, number]> = [[0.11, 5], [0.34, 3.5], [0.67, 6], [0.77, 3.5], [0.23, 7], [0.47, 9], [0.57, 4], [0.89, 7], [0.4, 4]];

/** the crust, its left and top at (x, y), `w` by `h`. `u`: how much of its time is gone since he trod on it (0: not yet, 1: it goes). `under`: how far the light falls below it (px) */
export function drawCrust(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, u: number, t: number, under = 0) {
  const dip = 2 + 6 * u, belly = 4 + 22 * u, shiver = u ? Math.sin(t * 55) * 1.5 * u : 0, was = ctx.globalAlpha;
  /** its top and its belly at `a` along it: both bend most in the middle */
  const bend = (a: number) => 4 * a * (1 - a), low = (a: number) => THICK + belly * bend(a) + 3 * Math.sin(a * 23);
  ctx.save();
  ctx.translate(x + shiver, y);
  ctx.lineCap = ctx.lineJoin = 'round';
  // the loose earth in the hollow under it, ragged at its foot
  ctx.fillStyle = EARTH.loose; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(w, 8); ctx.lineTo(w, h);
  for (let k = 7; k >= 0; k--) ctx.quadraticCurveTo(w * (k / 8 + 0.0625), h + (k % 2 ? 9 : 4), w * (k / 8), h - (k ? k % 3 : 0));
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = EARTH.clod;
  for (let k = 0; k < 14; k++) { const a = ((k * 37 + 9) % 100) / 100, b = ((k * 53) % 100) / 100; ctx.beginPath(); ctx.ellipse(10 + (w - 20) * a, THICK + 34 + (h - THICK - 42) * b, 6 + (k % 3) * 3, 4 + (k % 2) * 2, k, 0, 7); ctx.fill(); }
  // the crust: it bends as he treads on it
  const path = (from: number, to: (a: number) => number) => { ctx.beginPath(); ctx.moveTo(0, from); for (let k = 0; k <= 16; k++) ctx.lineTo((w * k) / 16, dip * bend(k / 16)); for (let k = 16; k >= 0; k--) ctx.lineTo((w * k) / 16, to(k / 16)); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = EARTH.crust; path(0, low);
  ctx.fillStyle = EARTH.top; path(0, (a) => 13 + dip * bend(a));
  ctx.strokeStyle = EARTH.rim; ctx.lineWidth = 4; ctx.beginPath(); for (let k = 0; k <= 16; k++) ctx.lineTo((w * k) / 16, dip * bend(k / 16)); ctx.stroke();
  ctx.fillStyle = EARTH.crumb; for (let k = 0; k < 11; k++) { const a = ((k * 43 + 5) % 100) / 100; ctx.beginPath(); ctx.ellipse(6 + (w - 12) * a, 21 + (k % 3) * 5 + dip * bend(a), 4 + (k % 2) * 2, 2.5, k, 0, 7); ctx.fill(); }
  // THE LIGHT: thin threads of it before he comes; under him more, and wider, till there is more light than earth
  ctx.fillStyle = EARTH.light;
  HOLES.forEach(([a, r], k) => {
    const v = k < 4 ? 0.12 + 0.88 * u : Math.max(0, (u - 0.12 * (k - 3)) / (1 - 0.12 * (k - 3)));
    if (v <= 0) return;
    const X = w * a, Y = 17 + dip * bend(a), s = r * (0.35 + 1.15 * v), tip = (k % 3 - 1) * s * 0.7, foot = h + under, wide = s * (1.5 + 1.2 * v);
    // (it falls from the hole through the hollow and into the tunnel, fainter as it goes)
    for (const [to, dim] of [[foot, 0.5], [low(a) + (foot - low(a)) * 0.62, 0.7]] as const) { const m = (to - Y) / (foot - Y), e = s + (wide - s) * m; ctx.globalAlpha = was * dim * (0.1 + 0.42 * v); ctx.beginPath(); ctx.moveTo(X - s * 0.6, Y + 8); ctx.lineTo(X + s * 0.6, Y + 8); ctx.lineTo(X + e, to); ctx.lineTo(X - e, to); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = was * (0.55 + 0.45 * v);
    // (a rent: narrow at the top, its sides torn, open below)
    ctx.beginPath(); ctx.moveTo(X + tip, Y - 5 * v); ctx.lineTo(X + s * 0.55, Y + 9); ctx.lineTo(X + s * 0.4, Y + 15); ctx.lineTo(X + s * 1.1, low(a) + 1); ctx.lineTo(X - s * 1.1, low(a) + 1); ctx.lineTo(X - s * 0.75, Y + 12); ctx.lineTo(X - s * 0.25, Y + 7); ctx.closePath(); ctx.fill();
  });
  ctx.globalAlpha = was;
  // and it crumbles away underneath while he stands on it
  if (u > 0 && under > 0) { ctx.fillStyle = EARTH.crust; for (let k = 0; k < 9; k++) { const q = (t * 1.3 + k * 0.37) % 1; if (q > u * 1.4) continue; ctx.beginPath(); ctx.arc(w * (0.08 + ((k * 29) % 84) / 100), h + 6 + under * q * q, 3 + (k % 3), 0, 7); ctx.fill(); } }
  ctx.restore();
}
