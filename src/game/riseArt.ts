/**
 * riseArt — the look of the rising heat (riseHeat.ts, ENG-W5G): NAMED STAND-INS in gray, till World 9's paint. Thin crust is pale, cracked and holds a dot of light; plain rock is dark and whole. The heat
 * is light that climbs: it fills a hole from below, then stands in it; out of a chimney it is a white rush.
 */
import { CEIL } from './ceilingStone.ts';
import { ASK, CHICK, dayFoot, FIRST, FLARE, HEAL, healsAt, RISE, fullOf, heatFoot, linesOf, openAt, warmed, type RiseRow, type RiseRun } from './riseHeat.ts';
import { inRise, knowShaft, paintBack, paintBit, paintBreath, paintCat, paintChick, paintCloud, paintCrusts, paintDay, paintDayOn, paintFire, paintGrown, paintHeat, paintLowWall, paintNest, paintNoon, paintPlume, paintSmoke, paintWorks, paintWarm } from './risePaint.ts';
type G = CanvasRenderingContext2D;
const C = { rock: '#55555f', rockTop: '#77777f', under: '#3a3a43', thin: '#a9a9b2', thinTop: '#c9c9d0', thinUnder: '#7d7d87', crack: '#6a6a74', joint: '#2c2c33', new: '#26262b', grown: '#8d7468', warm: '#ffc58f', last: '#8b8b95', back: '#43434c', back2: '#4b4b55', heat: '#fff6dc' } as const;
const DEEP = 12;
/** the treetops the ring sits down on: how far beside the shaft's middle, how far over its last floor (px) */
export const TREES = { /* (beside the door, not over it) */ x: -40, up: 226 } as const;
/** a bit that flies as a crust breaks */
export interface Bit { x: number; y: number; vx: number; vy: number; s: number; t: number }
export function drawCrusts(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, bump: ReadonlyMap<string, number>, y0: number, y1: number): void {
  if (inRise()) { paintCrusts(ctx, row, ys, run, bump, y0, y1); return; }
  for (let f = 1; f < ys.length; f++) {
    const Y = ys[f];
    if (Y > y1 + 40 || Y < y0 - 40) continue;
    [...row.floors[f - 1].cells].forEach((k, c) => {
      if (k === 'o') { broken(ctx, row.x + c * RISE.w, Y); return; }
      if (k === 'b') return;
      const x = row.x + c * RISE.w, hole = openAt(run, f, c), b = bump.get(`${f}:${c}`) ?? 0, y = Y - Math.sin(Math.min(1, b) * Math.PI) * 5, thin = k === 't' || (k === 'n' && run.free);
      const slab = (a: number, w: number) => {
        ctx.fillStyle = thin ? C.thinUnder : C.under; ctx.beginPath(); ctx.moveTo(a, y + RISE.thick); ctx.lineTo(a + w, y + RISE.thick); ctx.lineTo(a + w - 4, y + RISE.thick + DEEP); ctx.lineTo(a + 4, y + RISE.thick + DEEP); ctx.fill();
        ctx.fillStyle = k === 'k' || k === 'f' ? C.last : thin ? C.thin : C.rock; ctx.fillRect(a, y, w, RISE.thick);
        ctx.fillStyle = thin ? C.thinTop : C.rockTop; ctx.fillRect(a, y, w, 6);
      };
      const rim = (RISE.w - RISE.hole) / 2, shut = run.shuts.find((q) => q.f === f && q.c === c);
      if (hole) {
        slab(x, rim); slab(x + RISE.w - rim, rim);
        // (crusting over: it grows in from both sides, dark and new)
        if (shut) { const u = Math.min(1, shut.t / RISE.close), w = (RISE.hole / 2) * u, weak = run.weak[f] === c, tall = weak ? 15 : RISE.thick - 8, top = weak ? y : y + 3; ctx.fillStyle = weak ? C.grown : C.new; ctx.fillRect(x + rim, top, w, tall); ctx.fillRect(x + RISE.w - rim - w, top, w, tall); }
        return;
      }
      slab(x, RISE.w);
      if (shut) { ctx.fillStyle = C.new; ctx.globalAlpha *= 1 - shut.t / RISE.close; ctx.fillRect(x + rim, y + 3, RISE.hole, RISE.thick - 8); ctx.globalAlpha /= Math.max(0.001, 1 - shut.t / RISE.close); }
      if (thin) {
        ctx.strokeStyle = C.crack; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath();
        const m = x + RISE.w / 2; ctx.moveTo(m - 40, y + 9); ctx.lineTo(m - 16, y + 17); ctx.lineTo(m - 4, y + 10); ctx.lineTo(m + 15, y + 21); ctx.lineTo(m + 42, y + 13); ctx.moveTo(m - 4, y + 10); ctx.lineTo(m - 8, y + RISE.thick); ctx.moveTo(m + 15, y + 21); ctx.lineTo(m + 13, y + RISE.thick); ctx.stroke();
      }
      ctx.fillStyle = C.joint; ctx.fillRect(x - 1, y + 6, 2, RISE.thick - 6);
    });
  }
}
/** crust that breathes: thin and warm, in two halves; it shivers, then both draw back into the rock and it is gone; and they come again */
export function drawBreath(ctx: G, x: number, Y: number, open: boolean, b: { left: number; warns: number }, t: number): void {
  const out = open ? Math.max(0.16, 1 - Math.min(1, b.left / 0.35)) : 1, shake = b.warns > 0 ? 2.5 * Math.sin(t * 46) * b.warns : 0, w = (RISE.w / 2) * out;
  if (inRise()) { paintBreath(ctx, x, Y + shake, out); return; }
  ctx.save(); ctx.translate(0, shake); ctx.strokeStyle = C.warm; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
  for (const d of [-1, 1]) {
    const a = d < 0 ? x : x + RISE.w, e = a - d * w;
    ctx.fillStyle = C.grown; ctx.beginPath(); ctx.moveTo(a, Y); ctx.lineTo(e, Y); ctx.lineTo(e + d * 5, Y + 7); ctx.lineTo(e + d * 1, Y + 15); ctx.lineTo(a, Y + 19); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(e, Y); ctx.lineTo(e + d * 5, Y + 7); ctx.lineTo(e + d * 1, Y + 15); if (w > 40) { ctx.moveTo(a - d * 12, Y + 4); ctx.lineTo(a - d * 28, Y + 12); ctx.lineTo(a - d * 44, Y + 5); } ctx.stroke();
  }
  ctx.restore();
}
/** THE LAST CHIMNEY catches fire: first tongues at its foot and a red glow that climbs; then flames all the way up, pointed and quick. Steam is pale and has streaks: this has tongues */
export function drawFlare(ctx: G, q: { t: number; burns: boolean }, x: number, foot: number, head: number, t: number): void {
  const u = q.burns ? 1 : Math.min(1, q.t / FLARE.warns), fade = q.burns ? Math.min(1, (FLARE.burns - q.t) * 5) : 0.35 + 0.35 * u, tall = foot - head, top = q.burns ? head : foot - tall * (0.15 + 0.5 * u), W = RISE.half;
  if (inRise()) { paintFire(ctx, x, foot, head, q.burns, q.burns ? Math.min(1, q.t / 0.16) : u, q.burns ? Math.max(0, fade) : Math.min(1, u * 4), t); return; }
  ctx.save(); ctx.globalAlpha *= Math.max(0, fade);
  const g = ctx.createLinearGradient(0, foot, 0, top); g.addColorStop(0, q.burns ? '#ff7a2e' : 'rgba(255,122,46,.8)'); g.addColorStop(1, q.burns ? '#ffb24a' : 'rgba(255,122,46,0)'); ctx.fillStyle = g; ctx.fillRect(x - W, top, W * 2, foot - top);
  ctx.globalAlpha = Math.max(0, q.burns ? fade : u);
  const row = (n: number, y0: number, h: number, color: string, v: number) => { ctx.fillStyle = color; for (let i = 0; i < n; i++) { const a = x - W + (W * 2 * (i + 0.5)) / n, w = (W * 1.5) / n, k = h * (0.7 + 0.3 * Math.sin(t * v + i * 2.1)); ctx.beginPath(); ctx.moveTo(a - w, y0); ctx.quadraticCurveTo(a - w * 0.6, y0 - k * 0.5, a + 4 * Math.sin(t * v * 1.3 + i), y0 - k); ctx.quadraticCurveTo(a + w * 0.7, y0 - k * 0.45, a + w, y0); ctx.fill(); } };
  if (q.burns) for (let y = foot, i = 0; y > head + 60; y -= 74, i++) row(3, y, 118, i % 2 ? '#ffd35c' : '#ff5a1f', 17 + i); else row(4, foot, 26 + 60 * u, '#ff5a1f', 15);
  ctx.restore();
}
/** QUICK! crust that grows back: thin warm teeth come in from both rims of a hole, further and further, and shiver in its last second; what has grown shut is thin, cracked and warm from inside, and gives
 *  under him. Never flat black: black and flat holds, everywhere in World 9 (the lead, 12-26) */
export function drawGrown(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, easy: boolean, tread: number, at: number, t: number): void {
  if (inRise()) { paintGrown(ctx, row, ys, run, easy, tread, at, t); return; }
  const life = (easy ? HEAL.openEasy : HEAL.open) + run.grace;
  for (let f = 1; f < ys.length; f++) {
    const c = run.holes[f], w = run.weak[f], Y = ys[f];
    if (c >= 0) {
      if (!healsAt(row, f)) continue;
      const u = Math.max(0, Math.min(1, run.age[f] / life)), m = row.x + (c + 0.5) * RISE.w, late = run.age[f] > life - 1 ? 2 * Math.sin(t * 40) : 0, len = 6 + 40 * u;
      ctx.fillStyle = C.grown; ctx.strokeStyle = C.warm; ctx.lineWidth = 2;
      for (const d of [-1, 1]) { const a = m + (d * RISE.hole) / 2; ctx.beginPath(); ctx.moveTo(a, Y + 2); ctx.lineTo(a - d * len, Y + 7 + late); ctx.lineTo(a - d * len * 0.55, Y + 13); ctx.lineTo(a - d * len * 0.86, Y + 19 - late); ctx.lineTo(a - d * len * 0.4, Y + 24); ctx.lineTo(a, Y + 28); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    } else if (w >= 0) {
      const x = row.x + (w + 0.5) * RISE.w, sag = f === at ? tread * 7 : 0;
      ctx.fillStyle = C.back; ctx.fillRect(x - RISE.hole / 2, Y, RISE.hole, RISE.thick + DEEP); ctx.fillStyle = C.grown; ctx.fillRect(x - RISE.hole / 2, Y + sag, RISE.hole, 15); ctx.strokeStyle = C.warm; ctx.lineWidth = 2.5 + 2 * (f === at ? tread : 0); ctx.beginPath();
      for (const k of [-1, 1]) { ctx.moveTo(x + k * 54, Y + 3 + sag); ctx.lineTo(x + k * 40, Y + 11 + sag); ctx.lineTo(x + k * 24, Y + 4 + sag); ctx.lineTo(x + k * 10, Y + 12 + sag); ctx.lineTo(x, Y + 5 + sag); ctx.moveTo(x + k * 40, Y + 11 + sag); ctx.lineTo(x + k * 44, Y + 15 + sag); ctx.moveTo(x + k * 10, Y + 12 + sag); ctx.lineTo(x + k * 7, Y + 15 + sag); } ctx.stroke();
    }
  }
}
/** where the crust has always been missing: torn stumps at both sides, nothing round about it */
function broken(ctx: G, x: number, Y: number): void {
  ctx.fillStyle = C.rock;
  for (const [a, d] of [[x, 1], [x + RISE.w, -1]]) { ctx.beginPath(); ctx.moveTo(a, Y); ctx.lineTo(a + 13 * d, Y); ctx.lineTo(a + 5 * d, Y + 12); ctx.lineTo(a + 10 * d, Y + 20); ctx.lineTo(a, Y + RISE.thick + DEEP); ctx.fill(); }
}
/** a wall across one storey; and up through the gap beside it a little pale light, still, no heat (a lamp stood there: three readers waited for it to do something) */
export function drawWalls(ctx: G, row: RiseRow, ys: readonly number[], w: number): void {
  for (const q of row.walls ?? []) {
    const x = row.x + q.c * RISE.w, Y = ys[q.f], F = ys[q.f - 1], gap = row.floors[q.f - 1].cells.indexOf('o', q.c), m = row.x + (gap + 0.5) * RISE.w;
    if (inRise()) { paintLowWall(ctx, x, Y, F, m); continue; }
    const g = ctx.createLinearGradient(0, F, 0, Y - 90); g.addColorStop(0, 'rgba(238,240,250,.3)'); g.addColorStop(0.55, 'rgba(238,240,250,.16)'); g.addColorStop(1, 'rgba(238,240,250,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(m - 52, F); ctx.lineTo(m + 52, F); ctx.lineTo(m + 74, Y - 90); ctx.lineTo(m - 74, Y - 90); ctx.closePath(); ctx.fill();
    // (the shaft's own walls' gray, whole and smooth: with joints across it, it was a ladder)
    ctx.fillStyle = '#75757d'; ctx.fillRect(x, Y, w, F - Y); ctx.fillStyle = '#8b8b94'; ctx.fillRect(x, Y, w, 6);
  }
}
/** where the wall behind him changes (y, the upper one first): at the rest, and lower where the first roof begins that does not show its thin place; a shaft that has neither: by thirds */
function stretches(row: RiseRow, ys: readonly number[]): [number, number] {
  const n = ys.length - 1, h = row.floors.findIndex((f) => f.cells.includes('h')); let low = Math.round(n * 0.31); if (h > 0) for (low = h; low > 0 && row.floors[low - 1].up < RISE.high; low--);
  return [ys[Math.min(n, row.rest !== undefined && row.rest < n ? row.rest + 1 : Math.round(n * 0.57))], ys[low]];
}
/** the shaft's own back wall: dark, so that the heat, which is light, is what he sees */
export function drawBack(ctx: G, row: RiseRow, ys: readonly number[]): void {
  const w = row.floors[0].cells.length * RISE.w, top = ys[ys.length - 1];
  knowShaft(row, ys); if (paintBack(ctx, row.x, w, top + 4, ys[0], stretches(row, ys))) return;
  ctx.fillStyle = C.back; ctx.fillRect(row.x, top + 4, w, ys[0] - top - 4);
  ctx.fillStyle = C.back2; for (let c = 1; c < row.floors[0].cells.length; c++) ctx.fillRect(row.x + c * RISE.w - 1, top + RISE.thick, 2, ys[0] - top - RISE.thick);
}
/** A THIN PLACE LETS THE DAY IN: where a high roof is thin in one or two places only, a little light falls from there down through the cracks, and lies on every floor under it. So held sideways, with the roof out
 *  of the picture, he still sees where (SCOUT-W7 flew up and saw it too late). Dust sinks in it; heat climbs. A place that is hidden (h) lets none through */
export function drawDay(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, base: number, roof: number, t: number, /** the column somebody sits in: riseSeat.ts draws the light past him, and his shadow */ lid = -1): void {
  if (inRise()) paintNoon(ctx, row, ys, run, lid < 0 ? undefined : { f: roof, c: lid });
  const f = row.floors[roof - 1];
  if (!f || f.up !== RISE.high || !/[pm]/.test(f.cells)) return;
  [...f.cells].forEach((k, c) => {
    if (k !== 't' && k !== 'k' && k !== 'f' && !(k === 'm' && c !== lid && openAt(run, roof, c)) && !(k === 'n' && run.free)) return;
    const m = row.x + (c + 0.5) * RISE.w, Y = ys[roof] + RISE.thick, low = dayFoot(row, base, roof, c), F = ys[low], g = ctx.createLinearGradient(0, Y, 0, F);
    g.addColorStop(0, 'rgba(238,240,250,.34)'); g.addColorStop(1, 'rgba(238,240,250,.15)'); ctx.fillStyle = g;
    if (inRise()) paintDay(ctx, m, Y, F); else { ctx.beginPath(); ctx.moveTo(m - 20, Y); ctx.lineTo(m + 20, Y); ctx.lineTo(m + 38, F); ctx.lineTo(m - 38, F); ctx.closePath(); ctx.fill(); }
    ctx.save(); ctx.fillStyle = '#eef0fa';
    for (let i = 0; i < 9; i++) { const u = (t * 0.05 + i / 9) % 1; ctx.globalAlpha = 0.5 * Math.min(1, u * 8, (1 - u) * 8); ctx.beginPath(); ctx.arc(m + (((i * 41) % 60) - 30) * (inRise() ? 0.62 : 1) + 5 * Math.sin(t + i), Y + (F - Y) * u, inRise() ? 1.3 : 2.2, 0, Math.PI * 2); ctx.fill(); }
    for (let i = low; i < roof; i++) { if (i && (openAt(run, i, c) || row.floors[i - 1].cells[c] === 'o')) continue; if (inRise()) { ctx.globalAlpha = 1; paintDayOn(ctx, m, ys[i]); continue; } ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(m, ys[i] - 3, 36, 4.5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  });
}
/** the heat in every line of holes, behind him */
export function drawHeat(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, easy: boolean, t: number, cork: 'comes' | 'stuck' | null = null, /** the picture, top and bottom: a line above it or under it is not drawn (every room he has done keeps its line: at the top eight were painted, seven of them out of sight) */ y0 = -Infinity, y1 = Infinity): void {
  const full = cork === 'comes' ? 0 : fullOf(run, easy), a0 = ctx.globalAlpha;
  for (const q of linesOf(run)) {
    if (q.c === run.cold) continue;
    const x = row.x + (q.c + 0.5) * RISE.w, foot = heatFoot(ys, q), roof = ys[q.top + 1], high = roof === undefined || ys[q.top] - roof >= RISE.high;
    const head = cork && q.n > 1 ? ys[q.top] + 40 : q.n > 1 ? (roof === undefined ? ys[q.top] - 420 : roof + RISE.thick) : high ? ys[q.top] - RISE.hang - 70 : roof + RISE.thick;
    if (foot < y0 || head > y1) continue;
    if (inRise()) { if (full < 1) paintHeat(ctx, x, foot, foot - (foot - ys[q.top] + 6) * full, false, t, q.n > 1 ? 1 : 0, 0); else paintHeat(ctx, x, foot, head, q.n > 1, t, q.n > 1 ? 1 : 0, roof === undefined ? 0 : q.n > 1 || !high ? 0.5 : 0); continue; }
    if (full < 1) {
      // (on its way: a glow that climbs into the hole)
      const h = (foot - ys[q.top] + 6) * full;
      const g = ctx.createLinearGradient(0, foot, 0, foot - h); g.addColorStop(0, 'rgba(255,246,220,0.55)'); g.addColorStop(1, 'rgba(255,246,220,0)');
      ctx.fillStyle = g; ctx.fillRect(x - RISE.half, foot - h, RISE.half * 2, h);
      continue;
    }
    const strong = q.n > 1, tall = foot - head, g = ctx.createLinearGradient(0, foot, 0, head);
    g.addColorStop(0, `rgba(255,246,220,${strong ? 0.75 : 0})`); if (!strong) g.addColorStop(0.2, 'rgba(255,246,220,0.42)'); g.addColorStop(0.75, `rgba(255,246,220,${strong ? 0.6 : 0.26})`); g.addColorStop(1, `rgba(255,246,220,${strong || !high ? 0.35 : 0})`);
    ctx.fillStyle = g; ctx.fillRect(x - RISE.half, head, RISE.half * 2, tall);
    ctx.fillStyle = C.heat;
    // (what climbs in it: slow and round out of one hole, long and fast in a chimney)
    const n = strong ? 14 : 8, v = strong ? 900 : 190;
    for (let i = 0; i < n; i++) {
      const u = ((t * v) / tall + i / n + (i % 3) * 0.07) % 1, px = x + (((i * 47) % 97) / 97 - 0.5) * RISE.half * 1.7 + (strong ? 0 : 5 * Math.sin(t * 3 + i)), y = foot - u * tall, fade = Math.min(1, u * 6, (1 - u) * 5);
      ctx.globalAlpha = a0 * fade * (strong ? 0.95 : 0.8);
      if (strong) ctx.fillRect(px - 2.5, y, 5, 54); else { ctx.beginPath(); ctx.arc(px, y, 4 + (i % 3) * 1.5, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = a0;
  }
}
export function drawBits(ctx: G, bits: readonly Bit[]): void {
  for (const b of bits) { ctx.save(); ctx.globalAlpha *= Math.max(0, 1 - b.t / 0.7); ctx.translate(b.x, b.y); ctx.rotate(b.t * 9 + b.s); if (inRise()) { paintBit(ctx, b.s); ctx.restore(); continue; } ctx.fillStyle = C.thin; ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.7); ctx.restore(); }
}
/** the floor round a hole that blows: it glows, further and further out */
export function drawGlow(ctx: G, row: RiseRow, ys: readonly number[], run: RiseRun, reach: number, t: number, y0 = -Infinity, y1 = Infinity): void {
  if (reach <= 0) return;
  for (let f = 1; f < ys.length; f++) {
    const c = run.holes[f];
    if (c < 0 || c === run.cold || ys[f] < y0 - 20 || ys[f] > y1 + 90) continue;
    const m = row.x + (c + 0.5) * RISE.w, [a, b] = warmed(row, f, c, reach), Y = ys[f];
    for (const [x0, x1] of [[a, m - RISE.hole / 2], [m + RISE.hole / 2, b]]) {
      if (x1 <= x0) continue;
      if (inRise()) paintWarm(ctx, x0, x1, Y); else { ctx.fillStyle = '#ffd9a8'; ctx.fillRect(x0, Y, x1 - x0, 7); }
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = C.heat; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let x = Math.ceil(x0 / 34) * 34 + 8; x < x1 - 6; x += 34) { const u = (t * 0.9 + x * 0.013) % 1; ctx.globalAlpha = 0.55 * Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(x, Y - 6 - u * 16); ctx.quadraticCurveTo(x + 6, Y - 13 - u * 16, x, Y - 20 - u * 16); ctx.quadraticCurveTo(x - 6, Y - 27 - u * 16, x, Y - 34 - u * 16); ctx.stroke(); }
      ctx.restore();
    }
  }
}
/** the ocelot, round as a pillow, in gray. Stuck he is cross, and swells and shakes; popped free he is startled, then glad; on the roof he waves */
export function drawCat(ctx: G, q: { phase: string; t: number; x: number; y: number; vy: number }, sticks: number, t: number, /** he is somebody's friend, and his floor is open beside him: he looks in */ edge = false): void {
  if (q.phase === 'none') return;
  if (inRise()) { paintCat(ctx, q, sticks, t, edge); return; }
  const mood = q.phase === 'flies' || (q.phase === 'sits' && q.t < 0.9) ? 'wow' : q.phase === 'sits' || q.phase === 'home' || q.phase === 'waves' || q.phase === 'waits' || q.phase === 'friend' || q.phase === 'lid' ? 'glad' : 'cross';
  const u = q.phase === 'stuck' ? Math.min(1, q.t / sticks) : 0, big = 1 + 0.14 * u * u, shake = u > 0.3 ? Math.sin(t * 60) * 3 * u : 0, spin = q.phase === 'flies' ? q.t * 7 : q.phase === 'comes' ? 0.12 * Math.sin(t * 5) : 0;
  const hop = mood === 'glad' && q.phase === 'sits' ? Math.abs(Math.sin(t * 3)) * 3 : 0;
  ctx.save(); ctx.translate(q.x + shake, q.y - 34 - hop); ctx.rotate(spin); ctx.scale(big, big * (q.phase === 'flies' ? 1.15 : 1));
  ctx.fillStyle = '#d8d2c2'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  if (q.phase === 'waves') { const a = -0.5 + 0.5 * Math.sin(t * 7); ctx.save(); ctx.translate(46, -14); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(12, -24, 11, 25, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore(); }
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 40, -20); ctx.lineTo(d * 34, -50); ctx.lineTo(d * 12, -34); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.beginPath(); ctx.ellipse(0, 0, 56, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a39c8a'; for (const [x, y] of [[-38, 8], [40, 4], [-28, 22], [30, 22], [-46, -6], [46, -10]]) { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.lineWidth = 4;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    if (mood === 'cross') { ctx.moveTo(d * 24, -14); ctx.lineTo(d * 9, -7); ctx.stroke(); ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(d * 15, -2, 3.5 + 2 * u, 0, Math.PI * 2); ctx.fill(); }
    else if (mood === 'wow') { ctx.fillStyle = '#fffbe8'; ctx.arc(d * 17, -4, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(d * 17, -4, 3.5, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.arc(d * 17, 0, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  }
  ctx.beginPath();
  if (mood === 'cross') { ctx.moveTo(-9, 16); ctx.quadraticCurveTo(0, 8, 9, 16); ctx.stroke(); } else if (mood === 'wow') { ctx.fillStyle = '#26262b'; ctx.ellipse(0, 15, 6, 8, 0, 0, Math.PI * 2); ctx.fill(); }
  else { ctx.moveTo(-12, 9); ctx.quadraticCurveTo(0, 24, 12, 9); ctx.stroke(); }
  ctx.restore();
}
/** what still blows out of the last hole, over to where he stands; `shut` (s): since somebody sits in it, -1 not yet: it is cut off, and a last little breath goes out at either side of him */
export function drawPlume(ctx: G, x: number, Y: number, shut: number, d: number, t: number): void {
  if (inRise()) { paintPlume(ctx, x, Y, shut, d, t); return; }
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = C.heat; ctx.fillStyle = '#26262b'; ctx.fillRect(x - 58, Y - 1, 116, 32);
  if (shut < 0) {
    ctx.fillStyle = '#beb096'; ctx.fillRect(x - 54, Y - 1, 108, 32);
    const g = ctx.createLinearGradient(0, Y, 0, Y - 190); g.addColorStop(0, 'rgba(190,176,150,.75)'); g.addColorStop(1, 'rgba(190,176,150,0)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x - 54, Y); ctx.quadraticCurveTo(x - 50, Y - 110, x - 40 + 70 * d, Y - 190); ctx.lineTo(x + 60 + 90 * d, Y - 190); ctx.quadraticCurveTo(x + 58, Y - 100, x + 54, Y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8f8570'; ctx.lineWidth = 5;
    for (let k = 0; k < 6; k++) { const u = (t * 1.3 + k * 0.37) % 1, a = x - 42 + k * 17, y = Y - 6 - u * 150, w = 60 * d * u * u; ctx.globalAlpha = Math.sin(u * Math.PI); ctx.beginPath(); ctx.moveTo(a + w, y); ctx.quadraticCurveTo(a + w + 9, y - 12, a + w + 4 * d, y - 24); ctx.quadraticCurveTo(a + w - 7, y - 36, a + w + 10 * d, y - 48); ctx.stroke(); }
  } else if (shut < 0.7) { const u = shut / 0.7; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#beb096'; for (const k of [-1, 1]) for (const n of [0, 1]) { ctx.beginPath(); ctx.arc(x + k * (58 + 34 * u + 16 * n), Y - 8 - 22 * u * (n + 0.5), 9 - 4 * n + 6 * u, 0, Math.PI * 2); ctx.fill(); } }
  ctx.restore();
}
/** the little one (round, a beak, no tail yet) that looks up and calls; and the bag nest its mother sits in, hung in the thin place: it sways aside and is gone up over the roof once she has it */
export function drawChick(ctx: G, q: { phase: string; t: number; x: number; y: number }, nx: number, roof: number, free: boolean, him: { x: number; y: number }, t: number): void {
  const body = (x: number, y: number, r: number, look: number, call: number) => {
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#e9e4d2'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.arc(look * r * 0.35, -r * 0.25, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8b8b95'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(look * r * 0.8, -r * 0.1); ctx.lineTo(look * r * 1.65, -r * 0.35 + d * r * 0.34 * call); ctx.lineTo(look * r * 0.85, r * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  };
  const paint = inRise();
  if (!free) {
    const off = q.phase === 'home' ? Math.min(1, q.t / CHICK.off) : 0, sway = 4 * Math.sin(t * 1.6);
    ctx.save(); ctx.beginPath(); ctx.rect(nx - 400, roof - 30, 800, 600); ctx.clip(); ctx.translate(nx, roof - 190 * off * off); ctx.rotate((sway * Math.PI) / 360);
    if (paint) { paintNest(ctx, Math.sign(q.x - nx) || 1, q.phase === 'home'); ctx.restore(); } else {
    ctx.strokeStyle = '#6f6a5c'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 26); ctx.stroke();
    ctx.fillStyle = '#a49c86'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-14, 22); ctx.quadraticCurveTo(-58, 84, -40, 122); ctx.quadraticCurveTo(0, 152, 40, 122); ctx.quadraticCurveTo(58, 84, 14, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = '#6f6a5c'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(-34 + k * 4, 60 + k * 20); ctx.quadraticCurveTo(0, 72 + k * 20, 34 - k * 4, 60 + k * 20); ctx.stroke(); }
    ctx.fillStyle = '#26262b'; ctx.beginPath(); ctx.ellipse(0, 84, 27, 24, 0, 0, Math.PI * 2); ctx.fill();
    const look = Math.sign(q.x - nx) || 1; body(0, 84, 19, look, q.phase === 'home' ? 0 : Math.max(0, Math.sin(t * 5))); if (q.phase === 'home') body(-16 * look, 96, 11, look, 0);
    ctx.restore(); }
  }
  if (q.phase === 'home') return;
  const call = Math.max(0, Math.sin(t * 7)), hop = q.phase === 'sits' ? Math.abs(Math.sin(t * 5)) * 4 : 0, near = Math.abs(him.x - q.x) < 110 && Math.abs(him.y - q.y) < 60;
  if (paint) { const look = near ? Math.sign(him.x - q.x) || 1 : Math.sign(nx - q.x) || 1; ctx.save(); ctx.translate(q.x, q.y - 17 - hop); ctx.rotate(q.phase === 'flies' ? 0.12 * Math.sin(t * 9) : near ? 0 : -0.2 * look); paintChick(ctx, 0, 0, look, q.phase === 'flies', q.phase === 'in', t); ctx.restore(); return; }
  ctx.save(); ctx.translate(q.x, q.y - 17 - hop); if (q.phase !== 'flies') ctx.rotate(near ? 0 : -0.35 * (Math.sign(nx - q.x) || 1)); ctx.translate(-q.x, -q.y);
  if (q.phase === 'flies') { ctx.fillStyle = '#e9e4d2'; ctx.strokeStyle = '#26262b'; ctx.lineWidth = 3; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q.x + d * 20, q.y - 4 + 6 * Math.sin(t * 30), 13, 6, d * (0.5 + 0.6 * Math.sin(t * 30)), 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } }
  body(q.x, q.y, 17, near ? Math.sign(him.x - q.x) || 1 : Math.sign(nx - q.x) || 1, call); ctx.restore();
}
/** THE REST: the treetops far off, over his head, never before him, and on them what somebody has practiced: a sausage, a square, an egg, and one that is nearly round */
export function drawPractice(ctx: G, x: number, Y: number, t: number): void {
  ctx.save(); if (inRise()) { paintCloud(ctx, x + 24, Y + 14, false); paintCloud(ctx, x + 176, Y + 2, true); } else { ctx.globalAlpha *= 0.9; ctx.fillStyle = '#b4b4bd'; for (const [dx, dy, r] of [[0, 4, 34], [58, -10, 42], [124, 4, 36], [186, -6, 40]]) { ctx.beginPath(); ctx.arc(x + dx, Y + dy, r, 0, Math.PI * 2); ctx.fill(); } }
  for (const [k, dx, dy, a] of [['sausage', 0, -36, 0.2], ['square', 60, -64, -0.25], ['egg', 124, -40, 0.1], ['ring', 186, -52, 0.12]] as const) { ctx.save(); ctx.translate(x + dx, Y + dy + 2 * Math.sin(t * 1.5 + dx)); ctx.rotate(a); ctx.scale(0.44, 0.44); smoke(ctx, k, 1); ctx.restore(); }
  ctx.restore();
}
/** he has come out over a high roof: a burst of light about him */
export function drawCheer(ctx: G, p: { x: number; y: number }, s: number): void {
  ctx.save(); ctx.globalAlpha *= 1 - s; ctx.strokeStyle = C.heat; ctx.lineCap = 'round'; ctx.lineWidth = 6 * (1 - s * 0.6);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2 + 0.2, r0 = 54 + 90 * s, r1 = r0 + 30 * (1 - s); ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * r0, p.y - 44 + Math.sin(a) * r0); ctx.lineTo(p.x + Math.cos(a) * r1, p.y - 44 + Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();
}
/** THE FIRST ANSWER, in front of everything: his round puff goes up out of the picture; a sausage comes down and lies before his feet, as good as somebody can do it, and melts */
export function drawAnswer(ctx: G, q: { t: number; x: number; y: number; at: number; floor: number }, t: number): void {
  if (q.t < FIRST.gone) { const u = q.t / FIRST.gone; ctx.save(); ctx.translate(q.x, q.y - 40 * u - 860 * u * u); ctx.scale(0.62 + 0.3 * u, 0.62 + 0.3 * u); smoke(ctx, 'ring', 1); ctx.restore(); }
  if (q.t < FIRST.comes || q.t > FIRST.melts + 1) return;
  const u = Math.min(1, (q.t - FIRST.comes) / (FIRST.lands - FIRST.comes)), on = Math.max(0, q.t - FIRST.lands), y = q.floor - 24 - 760 * (1 - u) ** 1.5, sq = on > 0 && on < 0.35 ? 1 - 0.35 * Math.sin((on / 0.35) * Math.PI) : 1;
  ctx.save(); ctx.globalAlpha *= q.t > FIRST.melts ? 1 - (q.t - FIRST.melts) : 1; ctx.translate(q.at + 10 * Math.sin(q.t * 6) * (1 - u), y + (1 - sq) * 14); ctx.rotate(0.35 * Math.sin(q.t * 5) * (1 - u) + (on > 0 ? 0.05 * Math.sin(t * 3) : 0)); ctx.scale(1.15 / sq, 1.15 * sq); smoke(ctx, 'sausage', 1); ctx.restore();
}
/** HE STANDS THERE, AND IT WORKS IN THE STONE (k, 0..1): warm light in its underside, and cracks that run out from the middle, further and further */
const CRACKS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [[[0, 30], [-9, 20], [-22, 23], [-34, 12], [-52, 15]], [[0, 30], [8, 18], [20, 22], [35, 10], [54, 14]], [[0, 30], [-3, 14], [6, 5], [2, 1]], [[-22, 23], [-27, 30]], [[20, 22], [27, 30]]];
function drawWorks(ctx: G, x: number, Y: number, F: number, k: number, t: number): void {
  if (inRise()) { paintWorks(ctx, x, Y, F, k, t); return; }
  const beat = 0.85 + 0.15 * Math.sin(t * (5 + 9 * k)); ctx.save(); ctx.translate(x + (k > 0.6 ? 1.2 * Math.sin(t * 44) * (k - 0.6) * 2.5 : 0), Y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalAlpha *= Math.min(1, 0.25 + k) * beat; ctx.fillStyle = '#ffb765'; ctx.beginPath(); ctx.ellipse(0, RISE.thick + 2, 16 + 44 * k, 3 + 4 * k, 0, 0, Math.PI * 2); ctx.fill();
  for (const [w, c] of [[6.5, '#2a1a16'], [3, '#ffd9a0']] as const) { ctx.strokeStyle = c; ctx.lineWidth = w * (0.6 + 0.4 * k); ctx.beginPath(); for (const line of CRACKS) { let left = k * 1.15 * (line.length - 1); ctx.moveTo(line[0][0], line[0][1]); for (let i = 1; i < line.length && left > 0; i++, left--) { const u = Math.min(1, left), [a, b] = line[i - 1], [m, n] = line[i]; ctx.lineTo(a + (m - a) * u, b + (n - b) * u); } } ctx.stroke(); }
  ctx.restore();
}
/** THE ANSWER THAT SHOWS WHERE: down through the thin place of the roof, to the floor right under it; there it lies flat, and its shape stays in both, pale, a while */
export function drawAsk(ctx: G, q: { t: number; on?: number }, x: number, roof: number, floor: number, t: number, /** every floor over him that is still shut there, and the one under it */ shut: ReadonlyArray<readonly [number, number]> = []): void {
  if (q.t < ASK.comes) return;
  const k = Math.min(1, (q.on ?? 0) / ASK.opens); if (k > 0.08) for (const [Y, F] of shut) drawWorks(ctx, x, Y, F, k, t);
  const on = q.t - ASK.lands, u = Math.min(1, (q.t - ASK.comes) / (ASK.lands - ASK.comes)), left = Math.min(1, Math.max(0, (2 * ASK.fades - on) / ASK.fades));
  ctx.save(); ctx.globalAlpha *= left * (0.82 + 0.18 * Math.sin(t * 4)); ctx.translate(x, roof + RISE.thick / 2 + 4); ctx.scale(1.05, 0.62); smoke(ctx, 'egg', 1); ctx.restore();
  ctx.save(); ctx.globalAlpha *= left;
  if (on < 0) { ctx.translate(x + 7 * Math.sin(q.t * 7) * (1 - u), roof - 40 + (floor - 26 - roof + 40) * u ** 1.5); ctx.scale(0.9, 1.1); smoke(ctx, 'egg', 1); ctx.restore(); return; }
  // (it lies there, a little out of round, breathing)
  const sq = on < 0.35 ? 1 - 0.55 * Math.sin((on / 0.35) * (Math.PI / 2)) : 0.45; ctx.translate(x, floor - 9 - 12 * sq); ctx.scale(1.15 + 0.03 * Math.sin(t * 3), sq); smoke(ctx, 'egg', 1); ctx.restore();
}
/** what comes back from above, in its order: a sausage, a square, a ring that is nearly one */
export const SMOKES = ['sausage', 'square', 'egg'] as const;
export interface Smoke { kind: (typeof SMOKES)[number]; x: number; y: number; t: number }
/** one shape of smoke about (0, 0) */
function smoke(ctx: G, kind: Smoke['kind'] | 'ring', k: number): void {
  if (inRise()) { paintSmoke(ctx, kind, k); return; }
  ctx.strokeStyle = '#f1f0ea'; ctx.lineWidth = 15 * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  if (kind === 'sausage') { ctx.lineWidth = 24 * k; ctx.moveTo(-34 * k, 6 * k); ctx.quadraticCurveTo(0, -12 * k, 34 * k, 6 * k); } else if (kind === 'square') ctx.rect(-32 * k, -24 * k, 64 * k, 48 * k);
  else if (kind === 'egg') { ctx.moveTo(-36 * k, 6 * k); ctx.bezierCurveTo(-40 * k, -34 * k, 12 * k, -34 * k, 36 * k, -6 * k); ctx.bezierCurveTo(44 * k, 22 * k, -26 * k, 34 * k, -36 * k, 6 * k); } else ctx.ellipse(0, 0, 58 * k, 22 * k, 0, 0, Math.PI * 2);
  // (a dark edge under it: the last ones float over the pale sky)
  const w = ctx.lineWidth, light = ctx.strokeStyle; ctx.lineWidth = w + 7; ctx.strokeStyle = '#80808b'; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = light; ctx.stroke();
}
export function drawSmoke(ctx: G, all: readonly Smoke[], t: number): void {
  for (const q of all) { const u = q.t / 4; ctx.save(); ctx.globalAlpha *= 0.85 * Math.min(1, u * 5, (1 - u) * 3); ctx.translate(q.x + 8 * Math.sin(t * 1.3), q.y + 170 * u); ctx.rotate(0.08 * Math.sin(t * 1.7)); smoke(ctx, q.kind, 0.85 + 0.25 * u); ctx.restore(); }
}
/** the last floor's crack, round; the ring that comes down on it, just as round; and with him in it, up and away to sit down on the trees */
export function drawThick(ctx: G, row: RiseRow, ys: readonly number[], q: { c: number; t: number; phase: string } | null, him: { x: number; y: number }, t: number): void {
  const Y = ys[ys.length - 1];
  if (!/[kq]/.test(row.floors[row.floors.length - 1].cells)) return;
  // (the treetops it will sit down on, over the rim)
  const m = row.x + 0.5 * row.floors[0].cells.length * RISE.w + TREES.x;
  if (inRise()) paintCloud(ctx, m, Y - TREES.up + 6, false); else { ctx.fillStyle = '#b4b4bd'; for (const [dx, r] of [[-62, 46], [0, 62], [64, 48]]) { ctx.beginPath(); ctx.arc(m + dx, Y - TREES.up, r, 0, Math.PI * 2); ctx.fill(); } }
  if (!q) return;
  const x = row.x + (q.c + 0.5) * RISE.w;
  if (q.phase === 'crack' || q.phase === 'lies') { ctx.save(); ctx.strokeStyle = C.heat; ctx.globalAlpha *= q.phase === 'lies' ? 1 : 0.5 + 0.3 * Math.sin(t * 9); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 58, Y + 6); ctx.lineTo(x - 50, Y + RISE.thick); ctx.moveTo(x + 58, Y + 6); ctx.lineTo(x + 50, Y + RISE.thick); ctx.moveTo(x - 20, Y + RISE.thick); ctx.lineTo(x - 6, Y + 12); ctx.lineTo(x + 14, Y + 20); ctx.stroke(); ctx.restore(); }
  if (q.phase === 'lifts' && inRise()) paintHeat(ctx, x, ys[ys.length - 2], Y - RISE.out, true, t, 1, 0); else if (q.phase === 'lifts') { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = C.heat; ctx.fillRect(x - RISE.half, Y - RISE.out, RISE.half * 2, ys[ys.length - 2] - Y + RISE.out); ctx.restore(); }
  const u = Math.min(1, q.t / RISE.ring), at = q.phase === 'crack' ? [x + 26 * Math.sin((1 - u) * 5), Y - 8 - 330 * (1 - u) ** 1.4] : q.phase === 'lies' ? [x, Y - 8] : q.phase === 'lifts' ? [x, Math.min(Y - 8, him.y - 40)] : null;
  if (at) { ctx.save(); ctx.translate(at[0], at[1]); smoke(ctx, 'ring', 1); ctx.restore(); return; }
  // (off it goes, very proud, and sits down on the treetops)
  const v = Math.min(1, q.t / 3.2), rx = x + (m - x) * v, ry = Y - RISE.out - 40 - 60 * Math.sin(v * Math.PI) + (RISE.out + 40 - TREES.up - 58) * v;
  ctx.save(); ctx.translate(rx, ry + (v >= 1 ? 3 * Math.sin(t * 2) : 0)); ctx.scale(1 + 0.5 * v, 1 + 0.5 * v); smoke(ctx, 'ring', 1); ctx.restore();
}
/** the round puff that goes up out of a new hole */
export function drawPuffs(ctx: G, puffs: ReadonlyArray<{ x: number; y: number; t: number; down?: true }>): void {
  for (const q of puffs) { const u = q.t / 1.3; if (inRise()) { const k = (24 + 30 * u) / 58; ctx.save(); ctx.globalAlpha *= 0.85 * (1 - u); ctx.translate(q.x, q.y + (q.down ? 230 : -130) * u); smoke(ctx, 'ring', k); ctx.restore(); continue; } ctx.save(); ctx.globalAlpha *= 0.8 * (1 - u); ctx.strokeStyle = C.heat; ctx.lineWidth = 9 * (1 - u * 0.5); ctx.beginPath(); ctx.ellipse(q.x, q.y + (q.down ? 230 : -130) * u, 24 + 30 * u, 13 + 14 * u, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
}
export const TALL = CEIL.tall;
