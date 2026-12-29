/**
 * 5-10 IN GRAY: "CATCH HER CUPS!" (bosses-5-6.md, 5-10 idea A, after Tapper 1983; ENG-W89, the lead 12-29). Three long tables one above another. She lets herself down to one of them, tips the pot at one end,
 * and a cup slides to the other. At the far end lies a napkin: there he has it, by being there; there it teeters, and then it falls. She pours on his own side, so that end is always the other one.
 * (Could he take it anywhere, 12-29, he stood by the pot, and every hand had five in nine seconds.) One flick up is one table, a pull down lets him through one.
 *   ONE. One cup at a time. The first comes to him by itself: so he knows.
 *   TWO. Two on their way at once, a quick one and a slow one, never on the two tables furthest apart: which first?
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): fixture `tea`, or its own page (build.py --toy tea). The rule is the class Pours; the frame is guardian.ts.
 */
import { sound } from '../audio.ts';
import { GUARDIANS, type Guardian, type GuardDoes, type GuardHim, type GuardianCast, type GuardianRow, type GuardRound, type GuardTell } from '../guardian.ts';
import type { PieceHost, PieceLayer } from '../stagePiece.types.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const TEA_TOY = '5-46';
const F = 900;
/** the room, the tables from end to end, their tops (0 the lowest). All of it fits the game's own view upright, 544 px of the world across */
export const TEA = { x0: 30, x1: 554, left: 70, right: 514, /** (84 apart: one hop rises 98, so a flick is a table with room to spare, and no stool is needed) */ tops: [F - 48, F - 132, F - 216] as const, thick: 14, /** a cup is so wide and high; he has it so near (px), and with his feet so far over the table's top */ cup: { w: 38, h: 33, near: 38, over: 66 }, /** the last so many px of a table: there he can have it, and the napkin lies there */ end: 92 } as const;
export interface Pour { table: 0 | 1 | 2; /** px/s */ v: number; /** with the one before: so long after that one was tipped (s); unset: when nothing is on its way any more */ with?: number; /** the very first: it comes to him */ to?: true }
const q = (table: 0 | 1 | 2, v: number, w?: number): Pour => ({ table, v, ...(w === undefined ? {} : { with: w }) });
/** what she pours, round by round, from the beginning again when it is through */
export const POURS: { normal: readonly (readonly Pour[])[]; easy: readonly (readonly Pour[])[] } = {
  normal: [
    [{ ...q(1, 150), to: true }, q(2, 160), q(0, 175), q(1, 205), q(2, 190), q(0, 195), q(1, 230), q(2, 210)],
    // (pairs: a slow one and a quick one over it, or a quick one and a slow one after it; the quick one first is always enough for both, teaToy.test.ts)
    [q(1, 110), q(2, 245, 0.9), q(0, 110), q(1, 245, 0.8), q(2, 235), q(1, 115, 0.9), q(1, 110), q(0, 255, 0.8), q(0, 235), q(1, 115, 0.8), q(2, 115), q(1, 255, 0.8)],
  ],
  easy: [
    [{ ...q(1, 125), to: true }, q(2, 125), q(1, 155), q(0, 135), q(1, 160), q(2, 140)],
    [q(1, 85), q(2, 185, 1), q(1, 160), q(0, 90, 1.6), q(2, 85), q(1, 185, 1), q(0, 160), q(1, 90, 1.6)],
  ],
};
export const CUP = { /** she lets herself down and tips: so long before it slides (s) */ tips: 1, easyTips: 1.3, /** at the far end it teeters (s) */ teeters: 0.6, easyTeeters: 1, /** the first slow bit of its way (s) */ starts: 0.35, falls: 1500, /** broken: hot for so long (s), and so near (px) */ hot: 1, burns: 40, /** from one to the next (s); and by so much less for each one caught in a row, at the least */ gap: 0.9, less: 0.12, least: 0.35, /** a caught one flies to the shelf (s) */ flies: 0.5, /** no touch for so long, and she pours no more: she is happy, he stays; and says so (s). Who waits where a cup is going is not doing nothing */ happy: 2.5, says: 4 } as const;
export interface Cup { p: Pour; /** it slides that way */ way: 1 | -1; x: number; y: number; vy: number; phase: 'tips' | 'slides' | 'teeters' | 'falls' | 'broken' | 'caught'; t: number; /** the shelf's place it flies to */ n: number }

const CX = (TEA.x0 + TEA.x1) / 2;
export class Pours implements GuardRound {
  cups: Cup[] = []; t = 0; row = 0; caught = 0; broke = 0; private shards = 0; /** he has done nothing for so long (s) */ still = 0; private k = 0; private rest = 0.2;
  constructor(readonly pours: readonly Pour[], readonly easy: boolean) {}
  again() { this.cups = []; this.t = 0; this.row = 0; this.caught = 0; this.k = 0; this.rest = 0.2; }
  given() { for (const c of this.cups) if (c.phase !== 'caught' && c.phase !== 'broken') { c.phase = 'caught'; c.t = 0; } }
  /** those he can still have, the most pressing first */
  get open(): Cup[] { return this.cups.filter((c) => c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters').sort((a, b) => this.left(a) - this.left(b)); }
  /** s till it falls */
  left(c: Cup): number { const far = c.way > 0 ? TEA.right : TEA.left, T = this.easy ? CUP.easyTeeters : CUP.teeters; return c.phase === 'teeters' ? T - c.t : T + Math.abs(far - c.x) / c.p.v + (c.phase === 'tips' ? (this.easy ? CUP.easyTips : CUP.tips) - c.t : 0); }
  get happy() { return this.still > CUP.happy; }
  get glows() { return this.cups.some((c) => c.phase === 'teeters') ? 1 : 0; }
  /** he waits where one of them is going */
  waits(h: GuardHim) { return this.open.some((c) => Math.abs((c.way > 0 ? TEA.right : TEA.left) - h.x) < TEA.end && Math.abs(h.y - TEA.tops[c.p.table]) < 6); }
  rests(dt: number) { for (const c of this.cups) if (c.phase === 'caught' || c.phase === 'broken') c.t += dt; else if (c.phase === 'tips') { c.phase = 'broken'; c.t = 9; } this.cups = this.cups.filter((c) => c.t < 2); }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.t += dt; if (h.thumb || !h.grounded || this.waits(h)) this.still = 0; else this.still += dt; if (this.still > CUP.says) tell.cue('stays'); const way = () => this.cups.filter((c) => c.phase !== 'caught' && c.phase !== 'broken');
    const next = this.pours[this.k % this.pours.length], last = this.cups.at(-1), on = way();
    if (this.happy) { /* (she only looks) */ }
    else if (next.with !== undefined && on.length === 1 && last && on[0] === last) { if (last.phase !== 'tips' || last.t >= next.with) if (this.t - this.tipped >= next.with) this.pour(next, h); }
    else if (!on.length && (this.rest -= dt) <= 0) this.pour(next, h);
    for (const c of this.cups) {
      c.t += dt; const top = TEA.tops[c.p.table], far = c.way > 0 ? TEA.right : TEA.left;
      if (c.phase === 'tips' && c.t >= (this.easy ? CUP.easyTips : CUP.tips)) { c.phase = 'slides'; c.t = 0; }
      else if (c.phase === 'slides') { c.x += c.way * c.p.v * Math.min(1, 0.35 + c.t / CUP.starts) * dt; if ((c.x - far) * c.way >= 0) { c.x = far; c.phase = 'teeters'; c.t = 0; } }
      else if (c.phase === 'teeters' && c.t >= (this.easy ? CUP.easyTeeters : CUP.teeters)) { c.phase = 'falls'; c.t = 0; c.x = far + c.way * 16; }
      else if (c.phase === 'falls') { c.vy += CUP.falls * dt; c.y += c.vy * dt; if (c.y >= F) { c.y = F; c.phase = 'broken'; c.t = 0; this.row = 0; this.broke++; this.settle(); tell.missed(c.x, this.happy || !(Math.abs(h.x - c.x) < CUP.burns && h.y > F - 40)); tell.cue(`broke ${Math.min(3, ++this.shards)}`); } }
      // (he is there: he has it. On the table he stands on or comes down to, from the moment it is on it)
      if ((c.phase === 'slides' || c.phase === 'teeters') && Math.abs(far - c.x) < TEA.end && Math.abs(h.x - c.x) < TEA.cup.near && h.y <= top + 4 && h.y > top - TEA.cup.over) { c.phase = 'caught'; c.t = 0; c.n = this.caught++; this.row++; this.settle(); tell.got(); if (this.caught === 1) tell.cue('first'); }
    }
    this.cups = this.cups.filter((c) => !((c.phase === 'broken' || c.phase === 'caught') && c.t > 1.2));
  }
  private tipped = 0;
  private settle() { this.rest = Math.max(CUP.least, CUP.gap - CUP.less * this.row); }
  private pour(p: Pour, h: GuardHim) {
    this.k++; this.tipped = this.t; const before = this.cups.filter((c) => c.phase === 'tips' || c.phase === 'slides' || c.phase === 'teeters').at(-1), side = h.x < CX ? -1 : 1;
    const way = (p.with !== undefined && before ? -before.way : p.to ? side : -side) as 1 | -1, from = way > 0 ? TEA.left : TEA.right; this.cups.push({ p, way, x: from + way * 14, y: TEA.tops[p.table], vy: 0, phase: 'tips', t: 0, n: 0 });
  }
  /** the one she is busy with: the newest */
  get at(): Cup | null { return this.cups.filter((c) => c.phase === 'tips').at(-1) ?? null; }
}

type C2 = CanvasRenderingContext2D;
const INK = '#26262b', G = { her: '#74747f', dark: '#5b5b66', table: '#dcdce2', leg: '#7c7c86', cup: '#ffffff', tea: '#c98a4a', pot: '#f0e3c0' };
const SHELF = TEA.tops[2] - 238;
/** a quick one is slim and has a red band; a slow one is round and white */
function cup(c: C2, x: number, y: number, k = 1, tilt = 0, steam = 0, quick = false) {
  const w = TEA.cup.w * k * (quick ? 0.8 : 1), h = TEA.cup.h * k * (quick ? 1.08 : 1); c.save(); c.translate(x, y); c.rotate(tilt); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round';
  c.beginPath(); c.arc(w / 2 + 1, -h * 0.55, 6 * k, -1.4, 1.4); c.stroke(); c.fillStyle = G.cup; c.beginPath(); c.moveTo(-w / 2, -h); c.lineTo(w / 2, -h); c.quadraticCurveTo(w / 2, -2, w * 0.24, 0); c.lineTo(-w * 0.24, 0); c.quadraticCurveTo(-w / 2, -2, -w / 2, -h); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = G.tea; c.fillRect(-w / 2 + 3, -h + 2, w - 6, 6); if (quick) { c.fillStyle = '#d9534a'; c.fillRect(-w / 2 + 2, -h * 0.55, w - 4, 7); } c.restore();
  if (steam) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; for (const d of [-6, 5]) { c.beginPath(); c.moveTo(x + d, y - h - 5); c.quadraticCurveTo(x + d + 5 * Math.sin(steam * 5 + d), y - h - 12, x + d, y - h - 20); c.stroke(); } }
}
function pot(c: C2, x: number, y: number, way: number, tip: number) {
  c.save(); c.translate(x, y); c.scale(way, 1); c.rotate(0.75 * tip); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.fillStyle = G.pot;
  c.beginPath(); c.moveTo(16, -2); c.lineTo(34, -16); c.lineTo(38, -11); c.lineTo(18, 10); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(-22, 0, 10, 1.4, 4.9); c.stroke(); c.beginPath(); c.ellipse(0, 0, 22, 18, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -20, 4, 0, 7); c.fill(); c.stroke(); c.restore();
}
const quick = (k: Cup) => k.p.v >= 180;
/** the hostess behind her tables: huge, dark, much too friendly; her eyes go where he goes */
function hostess(c: C2, x: number, y: number, him: { x: number; y: number }, t: number, topY: number, arms: ReadonlyArray<readonly [number, number]>) {
  c.strokeStyle = '#8c8c96'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, topY); c.lineTo(x, y - 60); c.stroke(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = G.her; c.lineWidth = 13; for (const s of [-1, 1]) for (const [k, up] of [[0, -46], [1, -12], [2, 30]] as const) { const w = 3 * Math.sin(t * 1.5 + k + s); c.beginPath(); c.moveTo(x + s * 50, y + k * 12 - 8); c.quadraticCurveTo(x + s * 118, y + up - 48 + w, x + s * (142 - k * 8), y + up + 40 + w); c.stroke(); }
  c.lineWidth = 11; for (const [ax, ay] of arms) { const s = ax < x ? -1 : 1; c.beginPath(); c.moveTo(x + s * 44, y - 6); c.quadraticCurveTo((x + ax) / 2, Math.min(y, ay) - 52, ax, ay); c.stroke(); }
  c.fillStyle = G.dark; c.beginPath(); c.ellipse(x, y - 46, 72, 58, 0, 0, 7); c.fill(); c.fillStyle = G.her; c.beginPath(); c.ellipse(x, y, 60, 48, 0, 0, 7); c.fill();
  const dx = Math.max(-1, Math.min(1, (him.x - x) / 160)) * 6, dy = Math.max(-1, Math.min(1, (him.y - 50 - y) / 120)) * 5;
  for (const [ex, ey, r] of [[-22, -8, 14], [22, -8, 14], [-44, -20, 7], [44, -20, 7]] as const) { c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x + ex, y + ey, r, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x + ex + dx * r / 14, y + ey + dy * r / 14, r * 0.5, 0, 7); c.fill(); }
  c.strokeStyle = '#fffbe8'; c.lineWidth = 4; c.beginPath(); c.arc(x, y + 8, 20, 0.35, Math.PI - 0.35); c.stroke();
}
/** where she hangs, eased: her own, one for each guardian */
const hangs = new WeakMap<Guardian, { x: number; y: number; t: number }>();
/** upright she hangs behind the tables; sideways there is no room over them: beside them, on the right */
const BESIDE = TEA.x1 + 112;
/** (through which table he is let, and how long still) */
const lets = new WeakMap<Guardian, { y: number; left: number; was: boolean }>();
export const HOSTESS: GuardianCast = {
  rounds: (row, easy) => row.rounds.map((_, i) => new Pours((easy ? POURS.easy : POURS.normal)[i], easy)),
  mouth: (g) => { const H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70 }; return { x: H.x, y: H.y - 108, head: { x0: H.x - 74, x1: H.x + 74, y: H.y } }; },
  look: (_g, _p, v) => ({ x0: TEA.x0, x1: TEA.x1, y0: v.w > v.h ? F - 540 : SHELF - 34, y1: F + (v.w > v.h ? 50 : 40), wide: 1.9, still: 'both', ...(v.w > v.h ? {} : { foot: 0.66 }), rate: 3 }),
  tugs: true,
  // (a pull down lets him through the table he stands on; the lowest too, on to the floor)
  steps(dt, host, g) {
    const p = host.player, L = lets.get(g) ?? { y: 0, left: 0, was: false }; lets.set(g, L); const pull = !!host.tug;
    if (pull && !L.was && p.grounded && g.part !== 'end') { const on = TEA.tops.find((y) => Math.abs(p.y - y) < 6); if (on !== undefined) { L.y = on; L.left = 0.3; } }
    L.was = pull; if (L.left > 0) L.left -= dt; for (const f of host.platforms) { const y = TEA.tops.find((k) => k === f.y); if (y !== undefined && f.width === TEA.right - TEA.left) f.broken = L.left > 0 && y === L.y; }
  },
  draw(c: C2, layer: PieceLayer, host, g) {
    const t = host.t, v = host.view, r = g.round as Pours;
    if (layer !== 'world') return;
    const at = r.at, wide = v.w > v.h, H = hangs.get(g) ?? { x: CX, y: TEA.tops[2] - 70, t }, low = at ? TEA.tops[at.p.table] - 66 : H.y, to = wide ? Math.max(TEA.tops[2] + 20, low) : low; H.x = wide ? BESIDE : CX; H.y += (to - H.y) * Math.min(1, (t - H.t) * 7); H.t = t; hangs.set(g, H);
    // (the shelf behind her: what he has caught stands on it, and so one can count)
    const sx = wide ? TEA.x0 - 150 : CX, sy = wide ? TEA.tops[1] - 40 : SHELF; c.fillStyle = G.leg; c.strokeStyle = INK; c.lineWidth = 3; const need = g.need, W = need * 40 + 16; c.beginPath(); c.rect(sx - W / 2, sy, W, 10); c.fill(); c.stroke();
    const place = (n: number) => sx + (n - (need - 1) / 2) * 40;
    for (let n = 0; n < need; n++) { const flying = r.cups.some((k) => k.phase === 'caught' && k.n === n && k.t < CUP.flies); if (n < g.have && !flying) cup(c, place(n), sy, 0.9); else { c.strokeStyle = 'rgba(38,38,43,.35)'; c.lineWidth = 2; c.beginPath(); c.ellipse(place(n), sy - 2, 10, 2.5, 0, 0, 7); c.stroke(); } }
    const arms: Array<[number, number]> = [], from = at ? (at.way > 0 ? TEA.left : TEA.right) - at.way * 14 : 0, tip = at ? Math.min(1, Math.max(0, at.t - 0.35) / 0.3) : 0; if (at) arms.push([from, TEA.tops[at.p.table] - 62]);
    hostess(c, H.x, H.y, host.player, t, v.y - 60, arms);
    // (the tables: legs, a pale top, a dark edge, and the end a cup is going to is plain to see)
    for (const y of TEA.tops) { c.fillStyle = G.leg; for (const x of [TEA.left + 26, TEA.right - 36]) c.fillRect(x, y + TEA.thick, 10, y === TEA.tops[0] ? F - y - TEA.thick : 70); c.fillStyle = G.table; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(TEA.left, y, TEA.right - TEA.left, TEA.thick, 5); c.fill(); c.stroke();
      for (const x of [TEA.left + 6, TEA.right - TEA.end + 14]) { c.fillStyle = G.cup; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 1); c.lineTo(x + TEA.end - 20, y - 1); c.lineTo(x + TEA.end - 24, y + 24); for (let k = 0; k < 4; k++) c.quadraticCurveTo(x + TEA.end - 31 - k * 14, y + 32, x + TEA.end - 38 - k * 14, y + 24); c.closePath(); c.fill(); c.stroke(); } }
    if (at) { const top = TEA.tops[at.p.table]; if (tip >= 1) { c.strokeStyle = G.tea; c.lineWidth = 5; c.beginPath(); c.moveTo(from + at.way * 20, top - 42); c.quadraticCurveTo(at.x, top - 40, at.x, top - 10); c.stroke(); } pot(c, from, top - 58, at.way, tip); }
    for (const k of r.cups) {
      if (k.phase === 'caught') { const u = Math.min(1, k.t / CUP.flies); if (u < 1) cup(c, k.x + (place(k.n) - k.x) * u, k.y + (sy - k.y) * u - 70 * Math.sin(Math.PI * u), 1); }
      else if (k.phase === 'broken') { if (k.t < CUP.hot) { c.globalAlpha = 1 - k.t / CUP.hot; c.fillStyle = G.tea; c.beginPath(); c.ellipse(k.x, F, 34, 6, 0, 0, 7); c.fill(); c.fillStyle = G.cup; c.strokeStyle = INK; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = -0.4 - i * 0.58, d = 16 + 60 * k.t; c.save(); c.translate(k.x + Math.cos(a) * d, F - 8 + Math.sin(a) * d * 0.7 + 60 * k.t * k.t); c.rotate(i + k.t * 6); c.beginPath(); c.moveTo(-6, 5); c.lineTo(0, -7); c.lineTo(7, 4); c.closePath(); c.fill(); c.stroke(); c.restore(); } c.globalAlpha = 1; } }
      else if (k.phase === 'teeters') cup(c, k.x + k.way * 6, k.y, 1, k.way * (0.22 + 0.2 * Math.sin(k.t * 20)), t, quick(k));
      else if (k.phase === 'falls') cup(c, k.x, k.y, 1, k.way * (0.5 + k.t * 5), 0, quick(k)); else { if (quick(k) && k.phase === 'slides') { c.strokeStyle = 'rgba(255,251,232,.7)'; c.lineWidth = 3; for (const [d, l] of [[-8, 26], [-20, 38]] as const) { c.beginPath(); c.moveTo(k.x - k.way * 24, k.y + d); c.lineTo(k.x - k.way * (24 + l), k.y + d); c.stroke(); } } cup(c, k.x, k.y, 1, 0, t, quick(k)); }
    }
  },
  hears(e, host, g) {
    if (e.what === 'got') sound.playRoadStep([0, 2, 4, 7, 9, 12][Math.min(5, g.have - 1)]); else if (e.what === 'miss') { sound.playStoneSigh(); if (e.cost === 'heart') host.shake(0.15); } else if (e.what === 'won') sound.playRoadStep(12);
  },
  knows(g: Guardian, h: GuardHim): GuardDoes {
    if (g.part !== 'plays') return { off: true }; const r = g.round as Pours, k = r.open[0]; if (!k) return {};
    const top = TEA.tops[k.p.table], below = h.y > top + 40, above = h.y < top - 40, in_ = h.x > TEA.left + 6 && h.x < TEA.right - 6, goes = (d: number): GuardDoes => (Math.abs(d) < 12 ? {} : { goes: d > 0 ? 1 : -1 }), end = k.way > 0 ? TEA.right - 24 : TEA.left + 24;
    if (!h.grounded) return goes(end - h.x); if (below) return in_ ? { jump: true } : goes(CX - h.x); if (above) return { pull: true }; return goes(end - h.x);
  },
};
GUARDIANS.hostess = HOSTESS;

const start = { start: TEA.right - 30, floor: TEA.tops[1], room: { x0: TEA.x0 - 10, x1: TEA.x1 + 10 } };
export const TEA_ROW: GuardianRow = {
  cast: 'hostess', name: 'Tarantula Queen', need: 5, easyNeed: 4, rounds: [{ ...start }, { ...start, need: 7, easyNeed: 5, comes: 'stays' }], seam: { secs: 1.6 },
  // (the words: W8-PITCH-1's, reference/design/v2/w5-10.md, 12-29)
  words: [
    { when: 'opens', round: 0, who: 'Dot', text: 'Catch it! That\'s her best china!' }, { when: 'cue', cue: 'first', round: 0, text: 'Oh, you caught it, darling.' }, { when: 'help', round: 0, who: 'Dot', text: 'Go where the cup is going!' },
    { when: 'cue', cue: 'broke 1', text: 'That was Grandmother\'s.' }, { when: 'cue', cue: 'broke 2', text: 'So was that.' }, { when: 'cue', cue: 'broke 3', text: 'They were all Grandmother\'s.' }, { when: 'cue', cue: 'stays', text: 'Do stay, darling.' },
    { when: 'opens', round: 1, text: 'Everybody at once. It was always like that.' }, { when: 'help', round: 1, who: 'Dot', text: 'The quick one first!' },
    { when: 'given', text: 'I\'ll hold that one for you.' }, { when: 'end', at: 0.4, text: 'That was the last cup. You\'ll be going, then.' },
  ],
  end: { moments: [], lasts: 5 },
};
const plank = (y: number): Floor => ({ x0: TEA.left, x1: TEA.right, y, thin: TEA.thick }) as Floor, block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor, W = TEA.x0 + TEA.x1;
export const teaLayout = (_s: Setting): DirectLayout => ({ width: W, height: F + 420, spawn: { x: TEA.right - 30, floor: TEA.tops[1] }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'her table', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, TEA.x0, 60, F - 60), block(TEA.x1, W, 60, F - 60), ...TEA.tops.map(plank)], guardian: TEA_ROW }] });
