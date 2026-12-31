/**
 * THE WATCHMAN: the gray toy that proves the guardians' base (guardian.ts, pieces/guardianPiece.ts; ENG-W6HERD, the lead 12-26). An old watchman who cannot sleep, because he watches. One rule, turned twice:
 *   ONE. He looks: go while his eyes are shut, stand still while they are open, and put out his lamps.
 *   TWO. He has no lamps, he only listens. Shut eyes mean nothing now: go when the wind blows, and bring him blanket, cap and pillow.
 *   THREE. All that wakes him now is you. The wind blows, his eyes are shut: do not go. Stand still yourself, so that he falls asleep.
 * TWO LAYOUTS of the same three rounds: one room and his five hearts (`8-77`); three posts along a way, he walks from one to the next, and no hearts at all (`8-74`).
 * `window.__play('8-77')`, `?fixture=guardian`, `guardianway`, or its own page (tools/testlink/build.py --toy guardian); in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 */
import { sound } from '../audio.ts';
import { GUARDIANS, type Guardian, type GuardDoes, type GuardHim, type GuardianCast, type GuardianRow, type GuardRound, type GuardTell } from '../guardian.ts';
import type { PieceHost, PieceLayer } from '../stagePiece.types.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const GUARDIAN_TOY = '8-77', GUARDIAN_WAY = '8-74';
const F = 900, WIDE = 640, IN = 50;
/** all his numbers, Normal and Easy (s, px) */
export const WATCH = {
  normal: { shut: [1.7, 1.3, 2.1, 1.5, 1.9], stirs: 0.75, looks: 1.5, sees: 0.15, calm: [1.7, 2.3, 1.9, 2.6], rises: 0.55, blows: [2.3, 1.8, 2.1], hears: 0.22, still: 2.2 },
  easy: { shut: [2.4, 2, 2.8, 2.2], stirs: 1.1, looks: 1.3, sees: 0.3, calm: [1.5, 1.9, 1.7], rises: 0.8, blows: [3, 2.6], hears: 0.4, still: 1.8 },
  /** slower than this he stands; so near a lamp or a thing he has it */ stands: 25, near: 34, /** he comes to rest in round three before anything counts (s) */ settles: 1.1,
} as const;
type Num = (typeof WATCH)['normal' | 'easy'];
const moves = (h: GuardHim) => Math.abs(h.vx) > WATCH.stands || !h.grounded;
export interface Room { x0: number; x1: number; cx: number }

/** ONE: his eyes */
export class Looks implements GuardRound {
  phase: 'shut' | 'stirs' | 'looks' | 'cross' = 'shut'; t = 0; private k = 0; private seen = 0; out: number[] = []; near = false;
  readonly lamps: number[];
  constructor(readonly R: Room, private readonly n: Num, readonly need: number) { this.lamps = [R.x1 - IN, R.x0 + IN, R.cx + 96].slice(0, need); }
  again() { this.phase = 'shut'; this.t = 0; this.k = 0; this.seen = 0; this.out = []; }
  private to(p: Looks['phase']) { this.phase = p; this.t = 0; this.seen = 0; }
  get next() { return this.lamps.find((_, i) => !this.out.includes(i)) ?? null; }
  get glows() { return this.near ? 1 : 0; }
  given() { this.out = this.lamps.map((_, i) => i); this.phase = 'shut'; }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.t += dt; const N = this.n;
    if (this.phase === 'shut' && this.t >= N.shut[this.k % N.shut.length]) { this.k++; this.to('stirs'); }
    else if (this.phase === 'stirs' && this.t >= N.stirs) this.to('looks');
    else if (this.phase === 'looks') { if (this.t > N.sees && moves(h)) this.seen += dt; if (this.seen > 0.1) { tell.missed(this.R.cx); this.to('cross'); } else if (this.t >= N.looks) this.to('shut'); }
    else if (this.phase === 'cross' && this.t >= 1) this.to('shut');
    this.near = this.lamps.some((x, i) => !this.out.includes(i) && Math.abs(h.x - x) < 120);
    this.lamps.forEach((x, i) => { if (!this.out.includes(i) && Math.abs(h.x - x) < WATCH.near) { this.out.push(i); tell.got(); } });
  }
}
/** TWO: his ears. `wind` 0 to 1 */
export class Listens implements GuardRound {
  phase: 'calm' | 'rises' | 'blows' | 'cross' = 'calm'; t = 0; private k = 0; wind = 0; /** how much he has heard (s) */ heard = 0; brought = 0; near = false;
  readonly things: number[];
  constructor(readonly R: Room, readonly n: Num, readonly need: number) { this.things = [R.x1 - IN, R.x0 + IN, R.x1 - IN].slice(0, need); }
  again() { this.phase = 'calm'; this.t = 0; this.k = 0; this.wind = 0; this.heard = 0; this.brought = 0; }
  get next() { return this.things[this.brought] ?? null; }
  get glows() { return this.near ? 1 : 0; }
  get lasts() { return this.n.blows[this.k % this.n.blows.length]; }
  given() { this.brought = this.things.length; }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.t += dt; const N = this.n;
    if (this.phase === 'calm' && this.t >= N.calm[this.k % N.calm.length]) { this.phase = 'rises'; this.t = 0; }
    else if (this.phase === 'rises' && this.t >= N.rises) { this.phase = 'blows'; this.t = 0; }
    else if (this.phase === 'blows' && this.t >= this.lasts) { this.phase = 'calm'; this.t = 0; this.k++; this.heard = -0.35; /* (the last of it still covers him) */ }
    else if (this.phase === 'cross' && this.t >= 1) { this.phase = 'calm'; this.t = 0; this.heard = 0; }
    const to = this.phase === 'blows' ? 1 : this.phase === 'rises' ? 0.45 : 0; this.wind += (to - this.wind) * Math.min(1, dt * 6);
    if (this.phase === 'calm') { this.heard = moves(h) ? this.heard + dt : Math.min(0, this.heard + dt * 0.5) || Math.max(0, this.heard - dt * 2); if (this.heard > N.hears) { tell.missed(this.R.cx); this.phase = 'cross'; this.t = 0; this.heard = 0; } }
    const x = this.next; this.near = x !== null && Math.abs(h.x - x) < 120; if (x !== null && Math.abs(h.x - x) < WATCH.near) { this.brought++; tell.got(); }
  }
}
/** THREE: nothing but him. `lids` how far down his are, 0 to 1; the wind blows as before, and means nothing now */
export class FallsAsleep implements GuardRound {
  t = 0; still = 0; have = 0; up = 0; private rest: number;
  constructor(readonly R: Room, readonly n: Num, readonly need: number) { this.rest = WATCH.settles; }
  again() { this.t = 0; this.still = 0; this.have = 0; this.up = 0; this.rest = WATCH.settles; }
  get lids() { return Math.min(1, (this.have + Math.min(1, this.still / this.n.still)) / this.need) * (1 - this.up); }
  get glows() { return this.still > 0.4 ? 1 : 0; }
  get wind() { const u = (this.t % 6) - 2.2; return u > 0 && u < 2.4 ? Math.sin((Math.PI * u) / 2.4) : 0; }
  given() { this.have = this.need; }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.t += dt; this.up = Math.max(0, this.up - dt / 1.2);
    // (he may finish the step he was in as the rule turned)
    if (this.rest > 0) { this.rest -= dt; return; }
    if (moves(h)) { if (this.still > 0.2 || this.have > 0) this.up = 1; this.still = 0; if (tell.missed(this.R.cx) !== 'nothing') this.rest = 0.9; return; }
    this.still += dt; if (this.still >= this.n.still) { this.still = 0; this.have++; tell.got(); }
  }
}

type C2 = CanvasRenderingContext2D;
const INK = '#26262b', G = { coat: '#6d6d78', dark: '#4c4c56', skin: '#b9b9c2', pale: '#e6e6ec', gold: '#ffd98a', wood: '#5a5a62', cloth: '#9a9aa8' };
const roomOf = (r: GuardRound) => (r as Looks | Listens | FallsAsleep).R;
const HEAD = 262;
function lamp(c: C2, x: number, lit: boolean, t: number) {
  c.fillStyle = G.wood; c.fillRect(x - 4, F - 118, 8, 118); c.fillRect(x - 16, F - 122, 32, 6);
  if (lit) { const r = 62 + 3 * Math.sin(t * 5 + x); const g = c.createRadialGradient(x, F - 144, 6, x, F - 144, r); g.addColorStop(0, 'rgba(255,217,138,.75)'); g.addColorStop(1, 'rgba(255,217,138,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, F - 144, r, 0, 7); c.fill(); }
  c.fillStyle = lit ? G.gold : '#3a3a42'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(x - 13, F - 164, 26, 40, 8); c.fill(); c.stroke();
}
/** blanket, cap, pillow, where they lie; 0 1 2 */
function thing(c: C2, i: number, x: number, y: number) {
  c.fillStyle = G.pale; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath();
  if (i === 1) { c.moveTo(x - 24, y); c.quadraticCurveTo(x - 6, y - 44, x + 26, y - 34); c.quadraticCurveTo(x + 14, y - 20, x + 22, y); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(x + 28, y - 32, 6, 0, 7); }
  else if (i === 0) c.roundRect(x - 28, y - 24, 56, 24, 6); else c.roundRect(x - 30, y - 28, 60, 28, 14);
  c.fill(); c.stroke(); if (i === 0) { c.beginPath(); c.moveTo(x - 28, y - 12); c.lineTo(x + 28, y - 12); c.stroke(); }
}
interface Seen { lids: number; /** he leans to that side, listening */ ear: number; cross: boolean; stirs: boolean; has: number; sleeps: boolean }
/** the old man on his high stool, behind the way: `lids` 0 wide open, 1 shut */
function man(c: C2, x: number, t: number, s: Seen) {
  const breath = Math.sin(t * (s.sleeps ? 1.3 : 2)) * 2, hy = F - HEAD + breath + (s.lids > 0.9 ? 5 : 0), tilt = s.ear * 0.14 + (s.sleeps ? 0.22 : 0);
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = G.wood; for (const d of [-40, 32]) { c.beginPath(); c.rect(x + d, F - 92, 9, 92); c.fill(); c.stroke(); } c.beginPath(); c.rect(x - 52, F - 102, 104, 14); c.fill(); c.stroke();
  if (s.has > 2) thing(c, 2, x + 34, F - HEAD + 44);
  c.fillStyle = G.dark; for (const d of [-24, 10]) { c.beginPath(); c.roundRect(x + d, F - 100, 18, 66, 7); c.fill(); c.stroke(); }
  c.fillStyle = G.coat; c.beginPath(); c.moveTo(x - 54, F - 96); c.quadraticCurveTo(x - 58, F - 206 + breath, x, F - 216 + breath); c.quadraticCurveTo(x + 58, F - 206 + breath, x + 54, F - 96); c.closePath(); c.fill(); c.stroke();
  if (s.has > 0) { c.fillStyle = G.pale; c.beginPath(); c.moveTo(x - 60, F - 84); c.quadraticCurveTo(x - 62, F - 178, x, F - 180 + breath); c.quadraticCurveTo(x + 62, F - 178, x + 60, F - 84); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 58, F - 120); c.lineTo(x + 58, F - 120); c.moveTo(x - 20, F - 176); c.lineTo(x - 22, F - 86); c.moveTo(x + 22, F - 174); c.lineTo(x + 24, F - 86); c.stroke(); }
  c.save(); c.translate(x, hy); c.rotate(tilt);
  c.fillStyle = G.skin; for (const d of [-1, 1]) { const big = s.ear && Math.sign(s.ear) === d ? 1.5 : 1; c.beginPath(); c.ellipse(d * 44, 2, 11 * big, 16 * big, d * 0.2, 0, 7); c.fill(); c.stroke(); }
  c.beginPath(); c.ellipse(0, 0, 44, 42, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = G.pale; c.beginPath(); c.moveTo(-36, 16); c.quadraticCurveTo(-30, 66, 0, 72); c.quadraticCurveTo(30, 66, 36, 16); c.quadraticCurveTo(0, 32, -36, 16); c.closePath(); c.fill(); c.stroke();
  for (const d of [-1, 1]) {
    const X = d * 17, open = 1 - s.lids; if (open < 0.12) { c.beginPath(); c.arc(X, -7, 9, 0.25, Math.PI - 0.25); c.stroke(); }
    else { c.fillStyle = '#fffbe8'; c.beginPath(); c.ellipse(X, -6, 12, 14 * open, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(X, -6 + 2 * s.lids, Math.min(5.5, 11 * open), 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(X - 11, -26 + (s.cross && d > 0 ? 6 : 0) - 5 * open); c.lineTo(X + 11, -26 + (s.cross && d < 0 ? 6 : 0) - 5 * open); c.stroke();
  }
  c.fillStyle = G.cloth; c.beginPath(); c.ellipse(0, 10, 9, 7, 0, 0, 7); c.fill(); c.stroke();
  if (s.has > 1) { c.save(); c.translate(-4, -26); c.scale(1.5, 1.5); thing(c, 1, 0, 0); c.restore(); } else { c.fillStyle = G.dark; c.beginPath(); c.moveTo(-46, -24); c.lineTo(46, -24); c.lineTo(28, -32); c.lineTo(24, -58); c.lineTo(-24, -58); c.lineTo(-28, -32); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
  if (s.stirs || s.cross) { c.fillStyle = s.cross ? '#fffbe8' : G.gold; c.strokeStyle = INK; c.font = "800 44px 'Outfit', sans-serif"; c.textAlign = 'center'; c.lineWidth = 7; const m = s.cross ? '!' : '?'; c.strokeText(m, x + 74, hy - 30); c.fillText(m, x + 74, hy - 30); }
  if (s.sleeps) { c.fillStyle = '#fffbe8'; c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; c.globalAlpha = Math.sin(Math.PI * u); c.font = `800 ${18 + 20 * u}px 'Outfit', sans-serif`; c.fillText('z', x + 58 + 34 * u + 8 * Math.sin(u * 7), hy - 18 - 90 * u); } c.globalAlpha = 1; }
}
function gust(c: C2, v: PieceHost['view'], k: number, t: number) {
  if (k < 0.04) return; c.lineCap = 'round'; c.lineWidth = 4;
  for (let i = 0; i < 16; i++) { const y = F - 24 - ((i * 53) % 400), long = 70 + ((i * 37) % 90), w = v.w + 300, x = v.x - 150 + (((i * 211) % w) + t * (560 + ((i * 71) % 240))) % w; c.strokeStyle = `rgba(255,251,232,${(0.6 * k).toFixed(3)})`; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + long / 2, y - 9, x + long, y); c.stroke(); if (i % 3 === 0) { c.fillStyle = `rgba(150,170,140,${k.toFixed(3)})`; c.beginPath(); c.ellipse(x + long + 22, y + 10 * Math.sin(t * 6 + i), 10, 5, t * 5 + i, 0, 7); c.fill(); } }
}
export const WATCHMAN: GuardianCast = {
  rounds: (row, easy) => {
    const N = easy ? WATCH.easy : WATCH.normal, need = (easy ? row.easyNeed : undefined) ?? row.need, R = row.rounds.map((q) => ({ x0: q.room!.x0, x1: q.room!.x1, cx: (q.room!.x0 + q.room!.x1) / 2 }));
    return [new Looks(R[0], N as Num, need), new Listens(R[1], N as Num, need), new FallsAsleep(R[2], N as Num, need)];
  },
  mouth: (g) => { const x = roomOf(g.round).cx; return { x: x + 8, y: F - HEAD - 76, head: { x0: x - 66, x1: x + 66, y: F - HEAD + 6 } }; },
  look: (g, p, v) => { const R = roomOf(g.round); return g.part === 'walks' ? null : { x0: Math.min(R.x0 - 10, p.x - 40), x1: Math.max(R.x1 + 10, p.x + 40), y0: F - (v.w > v.h ? 338 : 420), y1: F + (v.w > v.h ? 24 : 60), wide: 1.9, still: 'both', foot: 0.62, rate: 3 }; },
  draw(c: C2, layer: PieceLayer, host, g) {
    const t = host.t;
    if (layer === 'world') {
      const one = g.rounds[0] as Looks, two = g.rounds[1] as Listens, three = g.rounds[2] as FallsAsleep, R = roomOf(g.round), own = one.R.cx !== two.R.cx, done = g.i > 0 || (g.part === 'seam');
      // (his lamps: those a round of Easy leaves he puts out himself as it is over)
      for (const [i, x] of [one.R.x1 - IN, one.R.x0 + IN, one.R.cx + 96].entries()) lamp(c, x, !(done || one.out.includes(i)), t);
      if (own || g.i === 1) for (let i = two.things.length - 1; i >= two.brought; i--) thing(c, i, two.things[i], F - (i === 2 && two.brought < 1 ? 26 : 0));
      const s: Seen = { lids: 0, ear: 0, cross: false, stirs: false, has: g.i === 0 ? 0 : g.i > 1 ? 3 : two.brought, sleeps: false };
      if (g.i === 0) { s.lids = g.part === 'waits' || g.part === 'opens' ? 0.25 : g.part === 'seam' ? 0 : one.phase === 'looks' || one.phase === 'cross' ? 0 : one.phase === 'stirs' ? 0.62 + 0.12 * Math.sin(t * 22) : 1; s.cross = one.phase === 'cross' && g.part === 'plays'; s.stirs = one.phase === 'stirs' && g.part === 'plays'; }
      else if (g.i === 1) { s.lids = two.phase === 'cross' ? 0 : 1; s.ear = two.wind > 0.5 || two.phase === 'cross' ? 0 : host.player.x < R.cx ? -1 : 1; s.cross = two.phase === 'cross' && g.part === 'plays'; s.stirs = two.heard > 0.05 && g.part === 'plays'; }
      else if (g.part === 'end' || g.part === 'over') { s.lids = 1; s.sleeps = g.t > 1.4; }
      else { s.lids = g.part === 'plays' ? three.lids : 0.1; s.cross = three.up > 0.45; }
      man(c, R.cx, t, s);
    } else if (layer === 'front') gust(c, host.view, g.part !== 'plays' ? 0 : g.i === 1 ? (g.rounds[1] as Listens).wind : g.i === 2 ? (g.rounds[2] as FallsAsleep).wind : 0, t);
  },
  hears(e, host, g) {
    if (e.what === 'got') sound.playRoadStep([0, 4, 7][Math.min(2, g.have - 1)] ?? 0); else if (e.what === 'miss') { sound.playStoneSigh(); host.shake(0.15); } else if (e.what === 'won') sound.playRoadStep(12); else if (e.what === 'moment' && e.name === 'sleeps') sound.playStoneSigh();
  },
  winds: (g) => { const r = g.round; return r instanceof Looks ? r.phase === 'stirs' : r instanceof Listens ? r.phase === 'rises' : false; },
  knows(g: Guardian, h: GuardHim): GuardDoes {
    const r = g.round, to = (x: number | null): GuardDoes => (x === null || Math.abs(x - h.x) < 8 ? {} : { goes: x > h.x ? 1 : -1 });
    if (g.part === 'walks') return { goes: 1 };
    if (g.part !== 'plays') return { off: true };
    if (r instanceof Looks) return r.phase === 'shut' ? to(r.next) : {};
    if (r instanceof Listens) return r.phase === 'blows' && r.t < r.lasts - 0.35 ? to(r.next) : {};
    return { off: true };
  },
};
GUARDIANS.watchman = WATCHMAN;

const LINES: GuardianRow['words'] = [
  { when: 'opens', round: 0, text: 'Nobody gets past my eyes.' }, { when: 'free', round: 0, text: 'I saw that. Stand still when I look.' }, { when: 'help', round: 0, who: 'Dot', text: 'Stop when his eyes open.' },
  { when: 'opens', round: 1, text: 'No lamps? I still have ears.' }, { when: 'free', round: 1, text: 'I heard that. My eyes don\'t matter now.' }, { when: 'help', round: 1, who: 'Dot', text: 'The wind is loud. Go with it.' },
  { when: 'opens', round: 2, text: 'Warm. Sit still with me a while.' }, { when: 'free', round: 2, text: 'Hm? Oh. You moved.' }, { when: 'help', round: 2, who: 'Dot', text: 'Don\'t go. Just stay with him.' },
  { when: 'given', text: 'Ah, never mind. I\'m too tired to be strict.' }, { when: 'end', at: 0.4, text: 'Good night, little one.' },
];
const END: GuardianRow['end'] = { moments: [[0.2, 'nods'], [1.4, 'sleeps']], lasts: 5 };
const X0 = 60, room = (x: number) => ({ x0: x, x1: x + WIDE }), HIGH = F + 420;
export const WATCHMAN_ROW: GuardianRow = {
  cast: 'watchman', name: 'The Watchman', need: 3, easyNeed: 2, words: LINES, end: END, seam: { secs: 1.6 },
  rounds: [{ start: X0 + IN + 40, floor: F, room: room(X0) }, { start: X0 + WIDE / 2, floor: F, room: room(X0), comes: 'stays' }, { start: X0 + WIDE / 2, floor: F, room: room(X0), comes: 'stays' }],
};
const WAY = 1000;
export const WAY_ROW: GuardianRow = { ...WATCHMAN_ROW, hearts: false, rounds: [0, 1, 2].map((i) => ({ start: X0 + IN + 40 + i * WAY, floor: F, room: room(X0 + i * WAY), ...(i ? { comes: 'walks' as const } : {}) })) };
const block = (x0: number, x1: number, y: number, thick: number): Floor => ({ x0, x1, y, thick }) as Floor;
const lay = (row: GuardianRow, W: number): DirectLayout => ({ width: W, height: HIGH, spawn: { x: row.rounds[0].start, floor: F }, exit: { x: W - 20, floor: -900 }, gray: 'night', ownLight: true, beats: [{ name: 'the watchman', x0: 0, x1: W, floors: [block(0, W, F, 420), block(0, 40, 100, F - 100), block(W - 40, W, 100, F - 100)], guardian: row }] });
export const guardianLayout = (_s: Setting): DirectLayout => lay(WATCHMAN_ROW, WIDE + 2 * X0);
export const guardianWayLayout = (_s: Setting): DirectLayout => lay(WAY_ROW, WIDE + 2 * X0 + 2 * WAY);
