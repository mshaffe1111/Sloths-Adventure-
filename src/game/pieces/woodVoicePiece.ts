/**
 * pieces/woodVoicePiece — WHOEVER SPEAKS, EVERYBODY COMES, on the piece hook (woodVoice.ts has the rule; direct/lay.ts Beat.woodVoice lays it). His tap is his voice here: nobody punches with somebody
 * asleep on his head. Gray: circles and boxes only. Every word is a bubble and a ring as wide as it is heard, so it is seen with the sound off.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawElder, drawElderFace, drawElderRoom, loadElder } from '../elderPaint.ts';
import { skinOn } from '../sheetSkin.ts';
import { drawDotFrame, flyFrame } from '../dotSprite.ts';
import { SecondFlick } from './secondFlick.ts';
import { drawBigOne, drawSlate, drawSlateFeelers, drawSlateMoth, drawSlatePit, drawSlateTrunk, lidFur, loadSlate } from '../slatePaint.ts';
import { drawBridge, drawMossPillow, drawNightFlower, drawNightStem } from '../bridgePaint.ts';
import { DOOR_FLOOR, drawDoorCall } from '../sanctuaryDoor.ts';
import { sound } from '../audio.ts';
import { cubRun, drawCub, drawCubFace, loadCubs, type CubPose } from '../cubsPaint.ts';
import { WATCH, SNORES, Wood, WOOD, type Elder, type Kid, type Moth, type Word, type WoodEvent, type WoodRow } from '../woodVoice.ts';

const C = { ink: '#2c2c33', come: '#e8903a', wait: '#ead2ab', skin: '#f6dfc3', moth: '#5b5470', wing: '#8d84a8', eye: '#ffe9a8', word: '#fffbe8', leaf: '#6f9a5e', door: '#ffd98a' };
/** the last words: how long the picture stands after them (s), and no tap ends it sooner than this; her wings are down so long (s) */
const LAST = { stands: 4.4, least: 2.8, after: 1.2, /** they are home: her words come by themselves so soon (s), whether he moves or not (READ-2 stood half a minute in the dark) */ comes: 0.9 } as const;
/** she is thrown up off his head as soon as he is going to land so that she will say it: how high (px), how fast up and down (px/s), and flat on his head so long (s) */
/** Dot out of her own sheet (dotSprite.ts), so large on his head */
const DOT = { k: 0.46 } as const;
const TOSS = { high: 40, up: 300, down: 620, plop: 0.34 } as const;
/** so far on he comes down when a moth on the ground has pushed him (px) */
const PUSH = 96;
/** a moth on the ground nudges him, no more: so fast out from under her (px a frame), and a little hop (px/s, up and along) (DIRECT-56, 12-25: he flew 200 px with no thumb down, and thought the game was broken) */
const NUDGE = { step: 11, up: 130, along: 90 } as const;
/** the picture leans back to them: so long after a call nobody answered (s), to somebody no further off than this (px), so wide at the most (times the usual) */
const LEAN = { stays: 2.6, far: 860 } as const;
/** the picture never opens further than this for anybody: he stays 56 px tall and more on a 390 px phone, upright (79 at the usual view) and sideways (64); who does not fit in stands at the edge as a small face (the lead, 12-25) */
const WIDE = { port: 1.38, land: 1.12 } as const;
/** his eyes close: first it is seen on HIM, so long (s): he sinks on the flower, and it goes "z z" over his head; the first time she says why, in her sleep. Then the lids, together never more than a quarter of the picture (the lead, 12-25: DIRECT-58 took the black for a fault of the page) */
const NOD = { first: 1.4, sinks: 11, line: 'Stay awake, Pokey. Call them!', stays: 3 } as const;
/** a line that is to be read: it waits its turn, and its time runs only while it is seen */
interface Line { w: Word; key: string; shown: number; waited: number; stays: number }
/** the enormous one at the end (s after the last one is home and he is awake): a bat's shadow and nothing else, no face, no sound: her wings come down over the light, and it is dark again (who she is, 8-10 says) */
const GIANT = { comes: 1.2, down: 2.8 } as const;
export class WoodVoicePiece implements StagePiece {
  readonly kind = 'woodVoice';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'screen'];
  /** (only while he hangs) */
  /** the third star: Dot has slept through. He went softly all the way: no second hop, no hard landing (the lead, 12-25) */
  get star() { return this.wood.jolts === 0; }
  get wantsFlicks() { return !!this.wood.hang; }
  wood: Wood; /** they are all home: so long ago (s) */ private over = 0; private lids = 0; /** how far each moth has turned over (0..1) */ private readonly lies = new Map<Moth, number>(); readonly log: Array<WoodEvent & { t: number }> = [];
  /** how far the flower has swung out with him (px), and how fast */
  private readonly sway = { x: 0, v: 0 };
  private taps = 0; /** he swings himself off the flower */ private swing: { from: [number, number]; to: [number, number]; t: number } | null = null; private push: { way: -1 | 0 | 1; at: number } = { way: 0, at: -9 }; private shoved = 0; /** he stands at the big door and somebody is still out: so long (s); and he has called from there */ private waits = 0; /** her feather goes back toward whom he left (s) */ private turned = 0; private asked = false; /** who the bubble over his head shows */ private lost: Kid[] = [];
  /** thrown up off his head, so high (px); just come down on it, so much longer (s) */
  private toss = { up: 0, plop: 0 };
  /** he is in the door: so long ago (s, -1 not yet) */
  private out = -1; /** the last words have stood so long (s) */ private told = 0; readonly saysDoor = true; private readonly second = new SecondFlick();
  constructor(readonly row: WoodRow, private readonly easy: boolean, private readonly last = '', /** the big door */ private readonly gate: { x: number; y: number } | null = null) { this.wood = new Wood(row, easy); loadCubs(); if (row.wakes) this.lids = 0.8; }
  step(dt: number, host: PieceHost) {
    const p = host.player, out: WoodEvent[] = []; if (this.out >= 0) this.out += dt; if (this.out > 0.25 || this.over > LAST.comes) this.told += dt; { const T = this.toss; T.plop = Math.max(0, T.plop - dt); if (this.wood.warns(p)) T.up = Math.min(TOSS.high, T.up + TOSS.up * dt); else if (T.up > 0) { T.up = Math.max(0, T.up - TOSS.down * dt); if (!T.up && p.grounded) T.plop = TOSS.plop; } }
    this.wood.meet(Math.min(host.view.x, p.x - 210), Math.max(host.view.x + host.view.w, p.x + 210), dt); /* (in the picture, or right beside him) */ if (!this.missing().length) this.taps = 0; /* (they are asleep: he calls nobody any more) */ for (; this.taps > 0; this.taps--) out.push(...this.wood.tap(p));
    for (const m of this.wood.moths) this.lies.set(m, Math.max(0, Math.min(1, (this.lies.get(m) ?? 0) + (m.over || (m.at === 'home' && this.low(m)) ? dt / 0.25 : -dt / 0.35)))); this.shoved = Math.max(0, this.shoved - dt); for (const m of this.wood.moths) { const to = this.perches(m, p), at = this.perch.get(m) ?? 0; this.perch.set(m, to > at ? Math.min(to, at + 420 * dt) : Math.max(to, at - 260 * dt)); } this.turned = Math.max(0, this.turned - dt);
    const flick = this.flick(host), soon = this.second.tooSoon(host), hung = !!this.wood.hang; /* (secondFlick.ts: one rule for everything that catches him; the lead, 12-26) */
    out.push(...this.wood.step(dt, { x: p.x, y: p.y, vy: p.vy, grounded: p.grounded, steer: host.steer ?? 0, flick: soon ? 0 : flick, pull: !!host.pull, twice: !!p.isDoubleJumping }, host.platforms)); if (this.wood.hang && !hung) this.second.took(host);
    { const rides = skinOn() && !!this.wood.ride; if (rides !== !!p.noShadow) p.noShadow = rides || undefined; } /* (on her head it lay like a cap) */ this.speak(dt, p); const H = this.wood.hang; /* (his eyes close when the moth has sat down on the flower, so both are seen; without one, after a while) */ /* (all over: his eyes open by themselves, and he may let go) */ const over = !!H && this.wood.kids.every((k) => k.mode === 'home' || k.x > H.at.hole[1]); if (over || !H) this.lines = this.lines.filter((l) => l.w.text !== NOD.line); /* (they are over: nothing left to call for; DIRECT-58) */ const on = !!H && this.wood.kids.some((k) => k.mode !== 'carried' && k.x > H.at.hole[0] && k.y > H.at.floor - 60) /* (not before the first of them is on him) */, shut = !!H && !over && (on || this.nod > 0) && (this.nod > 0 || H.t > 3.5 || this.wood.moths.some((m) => m.at === 'looks' && m.t > 0.5 && Math.abs(m.x - p.x) < 60)); this.nod = shut ? Math.min(1, this.nod + dt / NOD.first) : Math.max(0, this.nod - 4 * dt); if (shut && !this.nodded) { this.nodded = true; this.say(NOD.line, NOD.stays); } this.lids = shut ? (this.nod < 1 && this.lids <= 0 ? 0 : Math.min(0.8, this.lids + dt * 0.24)) : Math.max(0, this.lids - dt * (this.wood.watch && this.wood.watch.hurry < 0 ? 0.9 : 2)); /* (only when he is awake again and stands: never while his eyes are shut) */ if (this.wood.kids.every((k) => k.mode === 'home') && this.lids <= 0 && (this.over > 0 || p.grounded || H /* (hanging or not) */)) this.over += dt;
    // (nobody goes out by the big door while one of them is still in the wood: he stops, turns round by himself, and calls once)
    const O = this.row.out; if (O !== undefined && p.x > O - 1 && Math.abs(p.y - this.row.door.floor) < 260 && this.missing().length) { p.x = Math.min(p.x, O); p.vx = Math.min(0, p.vx); if (p.grounded) { p.facing = -1; if (!this.asked) { this.asked = true; this.taps++; } this.waits = 2.4; this.lose(this.missing(), p.x); } }
    if (p.grounded || this.wood.hang) this.waits = Math.max(0, this.waits - dt); /* (pushed off while he reads it: it stays till he stands again) */ if (O !== undefined && p.x < O - 240) this.asked = false;
    for (const e of out) {
      if (e.what === 'shoved' && !this.mayPush(host, e)) continue;
      if (e.what === 'shoved') { let side = p.x < e.x ? -1 : 1; if (this.walled(host, e.x + side * 72) && !this.walled(host, e.x - side * 72)) side = -side; /* (never into something solid: he came out on its other side) */ { const d = e.x + side * 72 - p.x; p.x += Math.sign(d) * Math.min(Math.abs(d), NUDGE.step); } if (p.vx * side < 0) p.vx = 0; if (this.shoved > 0) continue; this.shoved = 0.8; this.wood.push(e.who, p.x); host.toss?.(NUDGE.up, side * NUDGE.along); sound.playWhoosh(); this.log.push({ ...e, t: host.t }); continue; }
      this.log.push({ ...e, t: host.t });
      if (e.what === 'call') { if (H) { this.lids = Math.max(0, this.lids - 0.32); this.nod *= 0.4; } /* (his own call keeps him awake) */ sound.playPuzzle('press'); this.lean = this.wood.kids.some((k) => k.hm > 0 && (k.mode === 'sits' || k.mode === 'comes') && k.seen >= WOOD.word.meets) ? LEAN.stays : 0; } // (called, and somebody is too far off: the picture leans back to them, or their "...hm?" stands at the edge they are at: no arrow (the lead, 12-25))
      else if (e.what === 'mounts') sound.playPuzzle('press');
      else if (e.what === 'set off') { this.swing = { from: [p.x, p.y], to: [e.x, e.y], t: 0 }; p.facing = e.x < p.x ? -1 : 1; sound.playWhoosh(); }
      else if (e.what === 'hangs') { this.sway.x = this.sway.v = 0; sound.playPuzzle('press'); p.facing = 1; }
      else if (e.what === 'slips') sound.playWhoosh();
      else if (e.what === 'swings') { this.swing = { from: [p.x, p.y], to: [e.x, e.y], t: 0 }; p.facing = e.who < 0 ? -1 : 1; sound.playWhoosh(); }
      else if (e.what === 'dropped') sound.playCrumble();
      else if (e.what === 'whispers') sound.playStoneSigh();
      else if (e.what === 'answers') sound.playHeadSnore(1, 0.9);
      else if (e.what === 'waits') { sound.playStoneSigh(); this.waits = 2.2; this.lose(this.wood.left(), p.x); this.turned = 1.6; }
      else if (e.what === 'mumbles') sound.playHeadSnore?.(0, 0.4);
      else if (e.what === 'word') { sound.playStoneSigh(); host.shake(0.1); }
      else if (e.what === 'lands' || e.what === 'feelers') sound.playWhoosh();
      else if (e.what === 'caught' || e.what === 'lifts') sound.playCrumble();
      else if (e.what === 'nods off' || e.what === 'turns back' || e.what === 'picks up' || e.what === 'strokes' || e.what === 'stirs') sound.playStoneSigh();
      else if (e.what === 'trodden') sound.playCrumble();
      else if (e.what === 'wakes') sound.playPuzzle('press');
      else if (e.what === 'home') sound.playFlowerPickup(3);
    }
    // (he sees them come: the picture holds him and whoever runs, a little wider for it, and goes back when they sit)
    let far = p.x; for (const k of this.wood.kids) if (k.mode === 'comes' && Math.abs(k.x - p.x) < 560 && Math.abs(k.x - p.x) > Math.abs(far - p.x)) far = k.x;
    const run = far !== p.x ? { x0: Math.min(p.x, far) - 40, x1: Math.max(p.x, far) + 40, y0: p.y - 130, y1: Math.max(p.y + 60, ...this.wood.kids.filter((k) => k.mode === 'comes').map((k) => k.y)) } : null;
    // (somebody has whispered to him from a dip: he sees who, and what comes down there)
    const Q = this.wood.moths.find((m) => m.visit), qx = Q ? Q.at === 'looks' || Q.at === 'back' ? this.glance : (this.glance = Q.to[0]) : 0, look = Q && Math.abs(qx - p.x) < WOOD.whisper.saw ? { x0: Math.min(p.x - 50, qx - 90), x1: Math.max(p.x + 50, qx + 90), y0: p.y - 170, y1: p.y + 60 } : null;
    // (hanging, he always sees who sits on the flower: she is the danger)
    this.lean = Math.max(0, this.lean - dt); this.still = p.grounded && Math.abs(p.vx) < 20 ? this.still + dt : 0;
    // (he has called and somebody is too far off; or he stands up on something and they sit back there: the picture leans back to them, so he sees how far it is)
    const back = H || look ? undefined : this.wood.kids.filter((k) => (k.mode === 'sits' || (k.mode === 'comes' && k.hm > 0) /* (it comes a bit nearer) */) && !k.asleep && k.seen >= WOOD.word.meets && Math.abs(k.x - p.x) < LEAN.far && (this.lean > 0 ? k.hm > 0 || Math.abs(k.x - p.x) > WOOD.hears.him : this.still > 0.35 && this.wood.up(p.y) && k.x < p.x)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    // (somebody sleeps up there, higher than he gets: before the trunk, and on her back, he sees her)
    const high = this.wood.ride?.m ?? this.wood.moths.find((m) => m.row.lift && p.x < m.row.x + 40 && m.row.x - p.x < 400 && p.y > m.row.floor + 60);
    // (they are all in bed: the picture holds the den, whoever sleeps in it, him and the big door, upright too; and who stands before it takes a step back by himself. DIRECT-53 and the lead, 12-26)
    const D = this.row.door, last = this.over > 0; if (last && this.over < 2 && this.out < 0 && !(host.steer ?? 0) && p.grounded && Math.abs(p.x - D.x) < 64 && Math.abs(p.y - D.floor) < 8) p.vx = p.x > D.x + 8 ? 170 : -170;
    const wide = host.view.h > host.view.w ? WIDE.port : WIDE.land; if (last) host.frame({ x0: Math.min(p.x - 50, D.x - 78), x1: Math.max(p.x + 50, (this.gate?.x ?? D.x) + 30), y0: D.floor - 250, y1: D.floor + 60, wide: Math.max(wide, 1.35) }); else if (H) host.frame({ wide, x0: Math.min(H.at.x - 120, run?.x0 ?? p.x, ...this.wood.kids.filter((k) => k.hm > 0 && Math.abs(k.x - p.x) < 480).map((k) => k.x - 40)), x1: Math.max(H.at.x + 120, run?.x1 ?? p.x), y0: H.at.y - 140, y1: H.at.floor + 70 }); else if (look) host.frame({ ...look, wide }); else if (high) host.frame({ x0: Math.min(p.x - 60, high.x - 60), x1: Math.max(p.x + 60, high.row.x + 60), y0: high.row.floor - 96, y1: p.y + 40, wide: Math.max(wide, 1.3) }); else if (back) host.frame({ x0: Math.min(p.x - 60, back.x - 60, run?.x0 ?? p.x), x1: Math.max(p.x + 80, back.x + 60, run?.x1 ?? p.x), y0: p.y - 150, y1: Math.max(p.y + 60, back.y + 40), wide }); else if (run) host.frame({ ...run, wide });
  }
  private glance = 0; private lean = 0; private still = 0; readonly hushFlags = true; /** what is said before him, not behind: drawn on the next layer */ private later: Array<() => void> = [];
  /** he is in the door: the last words, and the picture stands till they are read and her wings are down */
  exit() { this.out = 0; }
  /** the big door says nothing while one of them is still out, nor before her last words are read */
  /** the big door says nothing by itself: its "Touch the door!" comes when her words are read (one line at a time), and over the dark (draw, layer 'screen') */
  exitWaits() { return true; }
  /** one line at a time (the lead, 12-25): is one being read? */
  get talks() { return !!this.turn.now || (this.told > 0 && this.told < LAST.stands); }
  exitHolds() { return this.out >= 0 && (this.told < LAST.stands || this.out < 1 || (this.missing().length === 0 && this.over < GIANT.comes + GIANT.down + LAST.after && this.out < 9)); }
  skip() { if (this.told > LAST.least) this.told = LAST.stands, this.out = Math.max(this.out, 9); }
  /** the marks at the picture's edge stand one over the other, the nearest lowest */
  private edge(k: Kid, side: number): number { const v = this.seen; return this.wood.kids.filter((q) => q !== k && q.mode !== 'home' && q.seen >= WOOD.word.meets && (side < 0 ? q.x < v.x0 && (q.x > k.x || (q.x === k.x && q.legs > k.legs)) : q.x > v.x1 && (q.x < k.x || (q.x === k.x && q.legs > k.legs)))).length; }
  private seen = { x0: 0, x1: 0 };
  /** where he is a pillow they are seen before him, not behind */
  private overHim(k: Kid) { const B = this.wood.hang?.at; return !!B && (skinOn() || !!B.pillow) && k.x > B.hole[0] && k.x < B.hole[1]; }
  /** how high over the road they run on him in paint (px): along his leg, over his lap (and over her who sleeps in it), and down the other: under his chin, never over his face or the flower */
  private along(k: Kid): number { const B = this.wood.hang!.at, d = Math.min(k.x - B.hole[0], B.hole[1] - k.x), n = Math.max(0, 1 - ((k.x - B.x - this.sway.x) / 48) ** 2); return d <= 0 ? 0 : 12 * Math.min(1, d / 14) + (this.wood.kids.some((q) => q.asleep && this.wood.onHim(q)) ? 28 : 16) * n; }
  /** drawn before him: over his belly, held up under his foot, or taken up right where he stands (that has to be seen) */
  private before(k: Kid, x: number) { return this.overHim(k) || k.soft > 0 || (k.mode === 'carried' && Math.abs(k.x - x) < 90); }
  /** he nods off on the flower: he sinks a little, and starts up again when he calls */
  private nod = 0; private nodded = false; private sinks(t: number): number { return this.nod * this.nod * (NOD.sinks + 3 * Math.sin(t * 2.4)); }
  /** ONE BUBBLE AT A TIME (the lead, 12-25: "none behind Pokey; the bird's line waits its turn"). Who asked first is read first, for as long as it needs to be read (`least`), then the next; only his own call goes before all of them, it is his thumb's answer. What was cut off comes again, what has been read does not */
  private readonly turn = { now: '', since: 0, asked: new Map<string, number>(), least: new Map<string, number>(), wants: new Set<string>(), had: new Set<string>() };
  private nextTurn(t: number) {
    const T = this.turn; for (const k of [...T.asked.keys()]) if (!T.wants.has(k)) { T.asked.delete(k); T.had.delete(k); } if (T.now && !T.wants.has(T.now)) T.now = ''; T.wants.clear();
    const next = [...T.asked].filter(([k]) => k !== T.now && !T.had.has(k)).sort((a, b) => a[1] - b[1]).map(([k]) => k), his = next.find((k) => k.startsWith('his')), read = t - T.since >= (T.least.get(T.now) ?? 0);
    if (T.now && next.length && (his || read)) { if (read) T.had.add(T.now); T.now = ''; } if (!T.now && T.asked.size) { T.now = his ?? next[0] ?? [...T.asked.keys()].find((k) => !k.startsWith('his')) ?? ''; T.since = t; }
  }
  /** whose turn is it? */
  private mine(key: string, least: number, t: number, x?: number): boolean { const T = this.turn; if (this.told > 0 || (x !== undefined && (x < this.box.x0 || x > this.box.x1)) /* (who is out of the picture takes nobody's turn) */) return false; T.wants.add(key); T.least.set(key, least); if (!T.asked.has(key)) T.asked.set(key, t); if (!T.now) { T.now = key; T.since = t; } return T.now === key; }
  /** what is said in words, his and hers: each waits its turn, but not for ever */
  private lines: Line[] = []; private readonly heard = new WeakSet<Word>(); private lineNo = 0;
  private take(w: Word) { this.heard.add(w); const his = !w.dot && !w.low; if (his) this.lines = this.lines.filter((l) => !l.key.startsWith('his')); this.lines.push({ w, key: `${his ? 'his' : 'line'}${this.lineNo++}`, shown: 0, waited: 0, stays: w.stays ?? WOOD.word.stands }); }
  /** she says something that nobody hears but him, and that no moth cares for */
  private say(text: string, stays: number) { this.take({ x: 0, y: 0, t: 0, text, dot: true, far: 0, along: true, stays }); }
  private speak(dt: number, p: { x: number; y: number }) {
    for (const w of this.wood.words) if (!this.heard.has(w)) this.take(w); for (const l of this.lines) { if (l.w.along) { l.w.x = p.x; l.w.y = p.y; } if (this.turn.now === l.key) l.shown += dt; else l.waited += dt; }
    this.lines = this.lines.filter((l) => (l.w.first ? this.wood.words.includes(l.w) : l.shown < l.stays && (l.key.startsWith('his') ? l.shown + l.waited < l.stays /* (on the tap, or not at all: what cut it off, it does not outlive; DIRECT-56, 12-25) */ : l.waited < 6)) && this.missing().length > 0);
    // (of several who ask at once only the nearest is read)
    const on = (k: Kid | null) => !!k && k.hm > 0 && k.mode === 'sits' && k.seen >= WOOD.word.meets; if (!on(this.asks)) this.asks = this.wood.kids.filter(on).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0] ?? null;
  }
  private asks: Kid | null = null; private at = 0;
  /** who is still out in the wood */
  /** the bubble shows only who is missing on ONE side: the one away from the door first */
  private lose(who: Kid[], x: number) { const back = who.filter((k) => k.x < x); this.lost = back.length ? back : who; }
  private missing() { return this.wood.kids.filter((k) => k.mode !== 'home'); }
  /** something solid stands at x, where he is now */
  private walled(host: PieceHost, x: number) { const y = host.player.y; return host.platforms.some((q) => !q.broken && x + 20 > q.x && x - 20 < q.x + q.width && q.y < y - 12 && q.y + q.height > y - 50 && q.height > 40); }
  /** a moth that has come down never pushes him off a board, nor into a hole: only where the ground goes on far enough that way. Else it sits down on him, and he walks out from under it (the lead, 12-25) */
  private mayPush(host: PieceHost, e: WoodEvent): boolean {
    const p = host.player, y = this.row.door.floor; if (this.wood.moths[e.who].at === 'home') return !!this.wood.moths[e.who].row.deep || this.wood.moths[e.who].row.floor > y - 40; /* (asleep up on a board she pushes nobody off it) */ if (!p.grounded || Math.abs(p.y - y) > 8) return false; const on = (x: number) => host.platforms.some((q) => !q.broken && x > q.x && x < q.x + q.width && Math.abs(q.y - y) < 8);
    const side = p.x < e.x ? -1 : 1; for (let d = 72; d <= 72 + PUSH; d += 24) if (!on(e.x + side * d) || !on(e.x - side * d)) return false; return true;
  }
  /** it sits on his head there, over her too; or a hand's breadth higher over a dip, where somebody ducks; so high (px), by moth */
  private readonly perch = new Map<Moth, number>();
  private perches(m: Moth, p: { x: number; y: number; grounded: boolean }): number { return m.at !== 'looks' || this.wood.hang ? 0 : Math.abs(p.x - m.x) < 34 && Math.abs(p.y - m.y) < 6 && this.wood.up(p.y) ? 92 : this.wood.kids.some((k) => this.wood.hid(k) && Math.abs(k.x - m.x) < 64 && Math.abs(k.y - m.y) < 20) ? 34 : 0; }
  /** it sleeps in a burrow, too low to sit up in */
  private low(m: Moth) { return !!this.row.burrows?.some((b) => m.row.x > b.x0 && m.row.x < b.x1 && Math.abs(m.row.floor - b.floor) < 8); }
  /** a burrow through something solid: a dark low way, a mossy lip at each end */
  private burrow(ctx: CanvasRenderingContext2D, b: NonNullable<WoodRow['burrows']>[number]) {
    const y = b.floor, t = y - b.high, m = (b.x0 + b.x1) / 2; ctx.fillStyle = '#3f3f49'; ctx.beginPath(); ctx.moveTo(b.x0, y); ctx.lineTo(b.x0, t + 14); ctx.quadraticCurveTo(m - 40, t - 5, m, t + 2); ctx.quadraticCurveTo(m + 40, t - 5, b.x1, t + 14); ctx.lineTo(b.x1, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = C.leaf; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(b.x0 + 1, t + 34); ctx.lineTo(b.x0 + 1, t + 14); ctx.quadraticCurveTo(m - 40, t - 5, m, t + 2); ctx.quadraticCurveTo(m + 40, t - 5, b.x1 - 1, t + 14); ctx.lineTo(b.x1 - 1, t + 34); ctx.stroke();
  }
  /** he hangs from the bloom */
  places(host: PieceHost) {
    { const q = this.wood.seat, p = host.player; if (q) { const u = Math.min(1, this.wood.ride!.t / 0.12); p.x += (q.x - p.x) * u; p.y += (q.y - p.y) * u; p.vx = p.vy = 0; p.grounded = true; return true; } }
    const S = this.swing, L = WOOD.bloom.swing; if (S) {
      const p = host.player, u = Math.min(1, (S.t += 1 / 30) / L.long); p.x = S.from[0] + (S.to[0] - S.from[0]) * u; p.y = S.from[1] + (S.to[1] - 3 - S.from[1]) * u - Math.sin(Math.PI * u) * L.high; p.vx = (S.to[0] - S.from[0]) / L.long * (u < 1 ? 1 : 0.2); p.vy = u < 1 ? 0 : 120; p.grounded = false; if (u >= 1) this.swing = null; return true;
    }
    const B = this.wood.hang?.at; if (!B) return false; const p = host.player; const f = B.y + WOOD.bloom.feet + this.sinks(host.t); 
    // (a push gets no one off the flower, but it is answered: he swings that way, and back when it is over)
    const W = WOOD.bloom.sway, D = this.sway, way = host.steer ?? 0; D.v += ((way * W.far - D.x) * W.pull - D.v * W.calm) / 30; D.x = Math.max(-W.most, Math.min(W.most, D.x + D.v / 30));
    p.x += (B.x + D.x - p.x) * (this.wood.hang!.t < 0.4 ? 0.3 : 0.8); p.y += (f - Math.abs(D.x) * 0.16 - p.y) * 0.3; p.vx = p.vy = 0; p.grounded = false; return true; }
  /** in paint the wood has its own air: no light of the world lies over it, and no dark pool goes along behind him (it stood in the sky as he stood high up) */
  get ownAir() { return skinOn(); }
  /** he stands till she sleeps again on his back */
  holdsHim() { return this.wood.stirred > 0; }
  /** in paint he is the bridge himself: both paws on the flower, a foot on each bank */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { const B = this.wood.hang?.at, p = host.player; return !!B && skinOn() && drawBridge(ctx, p.x, p.y, B.hole, B.floor, this.nod); }
  /** a tap is his voice */
  takesTap(want: 'punch' | 'kick' | 'mega') { if (want === 'punch') this.taps++; }
  respawn() { this.taps = 0; this.swing = null; }
  /** his flick; and the thumb that steers has only brushed the glass sideways and is gone: that is one too */
  private flick(host: PieceHost): -1 | 0 | 1 { const s = host.steer ?? 0, was = this.push; if (s !== was.way) this.push = { way: s, at: host.t }; return host.flick || (!s && was.way && host.t - was.at < 0.28 && !host.thumb ? was.way : 0); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const W = this.wood, p = host.player, v = host.view; ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; this.pen = { x: 0, y: 0, s: 1 }; if (layer === 'world') { this.at = host.t; this.nextTurn(host.t); this.bubbles = [[p.x - v.x - 22, p.x - v.x + 22, p.y - v.y - 98, p.y - v.y - 46]] /* (his face stays free) */; this.later = []; } this.box = layer === 'screen' ? { x0: 0, y0: 0, x1: v.w, y1: v.h } : { x0: v.x, y0: v.y, x1: v.x + v.w, y1: v.y + v.h };
    if (layer === 'world') {
      const paint = skinOn(); /* (in paint nothing flat stands in for a piece that has no picture yet: the lead, 12-25) */ if (paint) { const y = this.row.door.floor; loadSlate(); loadElder(); if (this.row.wakes) drawSlateTrunk(ctx, this.row.wakes.x - 66, this.row.wakes.floor, v.y); for (const b of this.row.burrows ?? []) drawSlate(ctx, b.look ?? 'burrow', b.x0, b.floor); if (this.row.rest) drawSlate(ctx, 'quiet', this.row.rest.x0, y); for (const h of this.row.hollows ?? []) drawSlate(ctx, 'dip', h - 78, y); for (const B of this.row.blooms ?? []) drawSlatePit(ctx, B.hole[0], B.hole[1], B.floor + WOOD.bloom.bed); for (const b of this.row.burrows ?? []) if (b.look === 'root') drawSlatePit(ctx, b.x0, b.x1, b.floor + (b.deep ?? WOOD.bloom.bed)); drawSlate(ctx, 'door', this.row.door.x - 28, y); drawElderRoom(ctx, this.row.door.x, y); ctx.globalAlpha = 0.8 + 0.2 * Math.sin(host.t * 1.1); drawSlate(ctx, 'door-glow', this.row.door.x - 28, y); ctx.globalAlpha = 1; } else { if (this.row.wakes) this.bed(ctx, this.row.wakes.x, this.row.wakes.floor); for (const b of this.row.burrows ?? []) this.burrow(ctx, b); const R = this.row.rest; if (R) this.tree(ctx, R.x0, R.x1, this.row.door.floor);
      for (const h of this.row.hollows ?? []) { const y = this.row.door.floor; ctx.fillStyle = '#4c4c55'; ctx.beginPath(); ctx.ellipse(h - 14, y + 4, 62, 13, 0, 0, Math.PI); ctx.fill(); ctx.strokeStyle = '#6f9a5e'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(h - 78, y); ctx.quadraticCurveTo(h - 70, y - 13, h - 62, y); ctx.moveTo(h + 34, y); ctx.quadraticCurveTo(h + 42, y - 13, h + 50, y); ctx.stroke(); }
      for (const q of this.row.pillows ?? []) this.pillow(ctx, q); this.row.kids.forEach((k) => { if (k.asleep) this.pillow(ctx, k.x); });
      for (const l of this.row.leaves) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.ellipse(l.x, l.floor + 2, 46, 11, 0, 0, 7); ctx.fill(); }
      } const D = this.row.door; if (!paint) { ctx.fillStyle = C.door; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(D.x - 28, D.floor); ctx.lineTo(D.x - 28, D.floor - 46); ctx.arc(D.x, D.floor - 46, 28, Math.PI, 0); ctx.lineTo(D.x + 28, D.floor); ctx.closePath(); ctx.fill(); ctx.stroke(); }
      if (paint) { for (const q of this.row.pillows ?? []) drawMossPillow(ctx, q, D.floor); this.row.kids.forEach((k) => { if (k.asleep) drawMossPillow(ctx, k.x, D.floor); }); }
      for (const B of this.row.blooms ?? []) { const mine = W.hang?.at === B, bx = B.x + (mine ? this.sway.x : 0); if (paint) { const y = B.y + (mine ? p.y - B.floor : 0); /* (it gives with him) */ drawNightStem(ctx, B.x, Math.max(B.y - 1200, v.y - 60), bx, y); drawNightFlower(ctx, bx, y, mine, -(bx - B.x) * 0.006); continue; }
        ctx.strokeStyle = '#4f8a45'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(B.x, B.y - 1200); ctx.lineTo(B.x, B.y - 420); ctx.quadraticCurveTo(B.x, B.y - 180, bx, B.y); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; const open = mine ? 1 : 0.72;
        for (let i = -2; i <= 2; i++) { ctx.save(); ctx.translate(bx, B.y); ctx.rotate(i * 0.5 * open - (bx - B.x) * 0.006); ctx.fillStyle = i % 2 ? '#f3dcf0' : '#fdf3fb'; ctx.beginPath(); ctx.ellipse(0, 24, 13, 32, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); }
        // (he is their bridge: his arms go up to the bloom, and he is as long as the hole is wide)
        if (mine) { ctx.strokeStyle = '#9a5f38'; ctx.lineWidth = 15; ctx.beginPath(); ctx.moveTo(p.x - 7, B.y + 40); ctx.lineTo(p.x - 9, p.y - 52); ctx.moveTo(p.x + 7, B.y + 40); ctx.lineTo(p.x + 9, p.y - 52); ctx.stroke(); ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(B.hole[0] - 6, B.floor + 11); ctx.quadraticCurveTo(bx - 40, B.floor + 16, bx, B.floor - 22); ctx.quadraticCurveTo(bx + 40, B.floor + 16, B.hole[1] + 6, B.floor + 11); ctx.stroke(); }
      }
      if (W.elder && W.elder.mode !== 'home') this.old(ctx, W.elder, host.t);
      for (const m of W.moths) if (m.row.lift) this.homeward(ctx, m, host.t);
      for (const m of W.moths) { const on = W.hang && m.at === 'looks' && Math.abs(m.x - W.hang.at.x) < 100 ? this.sway.x : 0, sits = paint && !!W.hang && m.at === 'looks' && Math.abs(m.x - W.hang.at.x) < 100 ? 7 + p.y - W.hang.at.floor : 0; /* (on the painted flower: down on its cup, and with it) */ ctx.translate(on, sits); this.moth(ctx, m, host.t); ctx.translate(-on, -sits); } for (const k of W.kids) if (k !== W.lap && k.mode !== 'home' && !this.before(k, p.x)) this.kid(ctx, k, host.t, p.x); if (W.lap) this.onBack(ctx, W.lap, p, host.t);
      // (the dip's own grass stands before them: they sit in it, not on it)
      for (const h of this.row.hollows ?? []) if (paint) drawSlate(ctx, 'dip-grass', h - 78, this.row.door.floor); else this.lip(ctx, h, this.row.door.floor);
      // (at the little door it waves till nobody looks)
      const eyes = (x: number, y: number, r: number) => { for (const q of [-1, 1]) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + q * r * 1.5, y, r, 0, 7); ctx.fill(); } }; // (each a pair of eyes in the doorway; the old one's are half shut)
      W.kids.forEach((k, i) => { if (k.mode === 'home') { if (drawCubFace(ctx, D.x - 13 + 13 * i, D.floor - (k.light ? 12 : 17) - (i === 1 ? 8 : 0), k.light ? 9.5 : 11.5, this.over > 1.5)) return; ctx.fillStyle = C.come; ctx.beginPath(); ctx.arc(D.x - 12 + 12 * i, D.floor - (k.light ? 11 : 15) - (i === 1 ? 5 : 0), k.light ? 9 : 11, 0, 7); ctx.fill(); eyes(D.x - 12 + 12 * i, D.floor - (k.light ? 12 : 17) - (i === 1 ? 5 : 0), 1.8); } });
      if (W.elder?.mode === 'home' && !(paint && drawElderFace(ctx, D.x + 1, D.floor - 43, 0.55))) { ctx.fillStyle = '#7b8894'; ctx.beginPath(); ctx.ellipse(D.x + 2, D.floor - 48, 20, 15, 0, 0, 7); ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(D.x + 2 + q * 7, D.floor - 50, 4, 0.1, Math.PI - 0.1); ctx.stroke(); } }
    } else if (layer === 'front') {
      for (const k of W.kids) if (k !== W.lap && this.before(k, p.x)) { const on = W.onHim(k) ? this.sway.x : 0; ctx.translate(on, 0); this.kid(ctx, k, host.t, p.x); ctx.translate(-on, 0); } // (on his belly, and running over it: before him)
      // (Dot, asleep on his head: her mouth opens when she says it)
      if (W.watch) this.watcher(ctx, W.watch, p, host.t); else {
      const s = W.words.at(-1), warns = W.warns(p), stir = warns ? 1 : W.stirs * 0.5, says = (!!s?.dot && s.t < 0.7), T = this.toss, flat = T.plop > 0 ? Math.sin(Math.PI * T.plop / TOSS.plop) : 0, x = p.x - p.facing * 4, y = p.y - 78 + Math.sin(host.t * 1.7) * 1.5 - T.up + 4 * flat + (W.hang && skinOn() ? 10 : 0) /* (between his arms his head is lower) */; ctx.save(); ctx.translate(x, y); ctx.rotate(-p.facing * T.up * 0.012); ctx.scale(1 + 0.32 * flat, 1 - 0.38 * flat); ctx.translate(-x, -y); /* (in paint she is herself, out of her own sheet: asleep; thrown up, with a yelp) */ if (skinOn() && drawDotFrame(ctx, T.up > 6 ? 'yelp' : 'sleep', x, y - 11 - (says ? 2 : 0), DOT.k, p.facing < 0 ? -1 : 1, warns ? 0.07 * Math.sin(host.t * 42) : this.turned > 0 ? 0.08 * Math.sin(host.t * 14) : 0)) ctx.restore(); else { ctx.fillStyle = '#57b9c9'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y, 17, 12, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + p.facing * 5 - 4, y - 3); ctx.lineTo(x + p.facing * 5 + 4, y - 3); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x + p.facing * 11, y + 4, 3.5, says ? 5 : 1.2, 0, 0, 7); ctx.fill();
      // (thrown up: her feet and a wing hang in the air, and between her and his head there is nothing)
      if (T.up > 6) for (const q of [-5, 5]) { ctx.beginPath(); ctx.moveTo(x + q, y + 11); ctx.lineTo(x + q * 1.6, y + 19); ctx.stroke(); }
      // (one feather lies back as she sleeps, and flies up as she does)
      const q = warns ? Math.sin(host.t * 42) * 3 : this.turned > 0 ? Math.sin(host.t * 14) * 5 : 0, fx = x - p.facing * (28 - 26 * stir) + q, fy = y - 12 - 38 * stir; for (const [w, ink] of [[13, C.ink], [8, '#8fdbe6']] as const) { ctx.strokeStyle = ink; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - p.facing * 5, y - 10); ctx.quadraticCurveTo(x - p.facing * (16 - 10 * stir), y - 14 - 16 * stir, fx, fy); ctx.stroke(); } ctx.restore(); }
      }
      for (const w of W.words) {
        const far = w.far, u = w.t / (w.stays ?? WOOD.word.stands); ctx.strokeStyle = w.dot ? '#57b9c9' : C.word; for (const lag of [0, 0.1, 0.2]) { const r = (w.t - lag) * (w.dot ? 1500 : 900); if (r > 0 && r < far) { ctx.globalAlpha = 0.95 * (1 - (r / far) ** 2); ctx.lineWidth = w.dot ? 7 : 4; ctx.beginPath(); ctx.arc(w.x, w.y - 40, r, 0, 7); ctx.stroke(); } }
      } ctx.globalAlpha = 1;
      // (the word comes down on the place where it was said, and lies there: that is where they all go)
      for (const l of this.lines) { const w = l.w, his = !w.dot && !w.low; if (!this.mine(l.key, w.first ? 1.6 : his ? 0.7 : Math.min(l.stays, 1.5), host.t, his ? p.x : w.x)) continue; const u = l.shown / l.stays, wx = his ? p.x : w.x, wy = his ? p.y : w.y, hangs = his || w.along ? !!W.hang : w.y > W.row.door.floor; /* (his own word goes along with him, wherever he is thrown) */
        this.later.push(() => { ctx.globalAlpha = Math.min(1, (1 - u) * 4); this.bubble(ctx, w.text, wx - (hangs && his ? 78 : 0), hangs && !his ? wy + 46 : wy - (w.low ? 74 : hangs ? 96 : 122) /* (over his head; hanging, that is where the flower is: beside it, and hers under his feet) */ - 60 * Math.max(0, 1 - l.shown * 2.2) ** 2, !w.far ? 14 : w.dot ? 20 : 17, w.dot ? '#57b9c9' : C.word, wx); ctx.globalAlpha = 1; });
      }
      // (he nods off: it is seen on him before anything closes)
      if (this.nod > 0.15 && W.hang) { ctx.fillStyle = C.ink; ctx.textAlign = 'center'; for (const i of [0, 1, 2]) { const u = (host.t * 0.5 + i / 3) % 1; ctx.globalAlpha = Math.min(1, this.nod * 1.6) * Math.min(1, 3 * (1 - u)) * Math.min(1, u * 6); ctx.font = `700 ${15 + 13 * u}px 'Outfit', sans-serif`; this.zed(ctx, 'z', p.x + (skinOn() ? 46 : 40) + 22 * u + 5 * Math.sin(u * 7), p.y - 62 - 46 * u); } ctx.globalAlpha = 1; }
      // (every bubble last: nothing stands before what is said)
      for (const f of this.later.splice(0)) f();
    } else {
      // (who is out of the picture: a small mark at that edge)
      this.seen = { x0: v.x - 10, x1: v.x + v.w + 10 }; for (const k of W.kids) { if (k.mode === 'home' || k.seen < WOOD.word.meets) continue; /* (whom he has not met yet he does not know of) */ const x = k.x - v.x, side = x < -10 ? -1 : x > v.w + 10 ? 1 : 0; if (!side) continue; const off = side < 0 ? -x : x - v.w, near = Math.max(0, 1 - off / 1100), r = 7 + 11 * near, px = side < 0 ? 28 : v.w - 28, y = Math.max(150, Math.min(v.h - 220, k.y - v.y - 24)) - (this.edge(k, side) * 36); // (so far off, so small)
        ctx.fillStyle = k.mode === 'comes' ? C.come : C.wait; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; if (loadCubs()) { ctx.beginPath(); ctx.arc(px, y, r + 1, 0, 7); ctx.fill(); ctx.stroke(); drawCubFace(ctx, px, y, r * 0.92, k.asleep); } else { ctx.beginPath(); ctx.arc(px - 0.6 * r, y - 0.75 * r, 0.36 * r, 0, 7); ctx.arc(px + 0.6 * r, y - 0.75 * r, 0.36 * r, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(px, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(px - 0.35 * r, y - 1, 0.17 * r, 0, 7); ctx.arc(px + 0.35 * r, y - 1, 0.17 * r, 0, 7); ctx.fill(); }
        if (k === this.asks) { if (this.mine('hm', 0.9, host.t)) this.beside(ctx, '...hm?', px - side * (r + 7), y, side, 10 + 5 * near); } else if (k.asleep) { ctx.font = `700 ${11 + 5 * near}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; this.zed(ctx, 'z z', px - side * (r + 14), y); } }
      // (a moth that hears him, or has heard him, and is out of the picture: her pale face and her light at that edge, asleep or awake; upright she was seldom seen, DIRECT-56, 12-25)
      if (!this.over) for (const side of [-1, 1]) { const out = (m: Moth) => (side < 0 ? m.x < v.x - 30 : m.x > v.x + v.w + 30), m = W.moths.filter((q) => out(q) && (q.at !== 'home' ? Math.abs(q.x - p.x) < 900 : Math.hypot(q.x - p.x, q.y - p.y) < WOOD.hears.him)).sort((a, b) => +(a.at === 'home') - +(b.at === 'home') || Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (!m) continue;
        const wakes = m.at !== 'home', n = W.kids.filter((k) => k.mode !== 'home' && k.seen >= WOOD.word.meets && (side < 0 ? k.x < v.x - 10 : k.x > v.x + v.w + 10)).length, r = wakes ? 17 : 13, x = side < 0 ? 26 : v.w - 26, y0 = Math.max(130, Math.min(v.h - 220, m.y - v.y - 34) - n * 36 - (n ? 8 : 0)), y = W.kids.reduce((h, k) => (k.mode !== 'home' && Math.abs(k.x - v.x - x) < 52 && Math.abs(k.y - v.y - 32 - h) < 52 ? Math.max(130, k.y - v.y - 32 - 58) : h), W.moths.reduce((h, q) => (!out(q) && Math.abs(q.x - v.x - x) < 70 && Math.abs(q.y - v.y - 34 - h) < 66 ? Math.max(130, q.y - v.y - 34 - 84) : h), y0)) /* (never on a little one's face, nor on another moth's; DIRECT-58) */, g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 3.2); g.addColorStop(0, `rgba(255,250,224,${wakes ? 0.75 : 0.35})`); g.addColorStop(1, 'rgba(255,250,224,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; if (!(skinOn() && drawSlateFeelers(ctx, x, y, r, wakes))) for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + q * r * 0.35, y - r * 0.85); ctx.quadraticCurveTo(x + q * r * 0.5, y - r * 1.5, x + q * r * 0.95, y - r * (wakes ? 1.9 : 1.35)); ctx.stroke(); } if (skinOn() && drawSlateMoth(ctx, wakes ? 'body-open' : 'body-shut', x, y, 2 * r)) continue; ctx.fillStyle = '#fbf6e2'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; for (const q of [-1, 1]) { ctx.beginPath(); if (wakes) { ctx.ellipse(x + q * r * 0.42, y, r * 0.2, r * 0.27, 0, 0, 7); ctx.fill(); } else { ctx.lineWidth = 2; ctx.arc(x + q * r * 0.42, y - 1, r * 0.22, 0.15, Math.PI - 0.15); ctx.stroke(); } } }
      // (at the big door, and one is missing: who, and on the side of him where they are; no arrow)
      const who = this.lost.filter((k, _i, all) => k.mode !== 'home' && (k.x < p.x) === (all[0].x < p.x) && Math.abs(k.x - p.x) > 90); if (this.waits > 0 && who.length && this.mine('faces', 1.2, host.t)) { const left = who[0].x < p.x, w = 22 * who.length + 12, high = p.y - v.y - 196, low = high < 120, x = Math.max(w + 6, Math.min(v.w - w - 6, p.x - v.x - (left ? 1 : -1) * (low ? w + 66 : 40))), y0 = low ? p.y - v.y - 118 : high, y = this.room(x - w, x + w, y0, 29) - 4 * Math.sin(host.t * 5); /* (no room over his head under the hearts and the vine: beside him, on the side they are) */ ctx.fillStyle = C.word; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - w, y - 24, 2 * w, 48, 22); ctx.fill(); ctx.stroke(); who.forEach((k, i) => { const cx = x + (i - (who.length - 1) / 2) * 42; if (drawCubFace(ctx, cx, y, k.light ? 14 : 18, k.asleep)) return; ctx.fillStyle = C.wait; ctx.beginPath(); ctx.arc(cx, y, k.light ? 11 : 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx - 6, y - 2, 2.4, 0, 7); ctx.arc(cx + 2, y - 2, 2.4, 0, 7); ctx.fill(); }); }
    }
    if (layer === 'screen') {
      // (somebody old answers, from above, out of the picture)
      const E = W.elder; if (E && E.hm > 0 && E.hm < WOOD.elder.answers) { const a = Math.min(1, E.hm * 3, (WOOD.elder.answers - E.hm) * 3), x = Math.max(90, Math.min(v.w - 90, E.x - v.x)), y = Math.max(v.h > v.w ? 206 : 172, E.y - v.y - 70); ctx.globalAlpha = a; const w = 84, free = (q: number) => q > w && q < v.w - w && !this.bubbles.some(([x0, x1, y0, y1]) => q + w > x0 && q - w < x1 && y + 26 > y0 && y - 84 < y1), at = Array.from({ length: 90 }, (_z, i) => x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 10).find(free); /* (no room anywhere: a moment later) */ if (at !== undefined && this.mine('old', 2, host.t)) { this.sleepy(ctx, at, y - 36); this.bubble(ctx, E.heard > 1 ? '...coming...' : '...hm...?', at, y, 25, '#d9e0e6'); this.bubbles.push([at - 40, at + 40, y - 84, y - 20]); } ctx.globalAlpha = 1; }
      // (his eyes are closing, and he must not let go)
      if (this.lids > 0) { const h = v.h * 0.5 * this.lids, fur = skinOn() ? lidFur(ctx) : null, lash = () => { if (!fur) return; ctx.fillStyle = 'rgba(16,10,14,0.42)'; ctx.fill(); ctx.strokeStyle = '#1c1214'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = fur; }; /* (in paint they are his own: his fur, and the dark line of the lashes) */ ctx.fillStyle = fur ?? 'rgba(20,18,30,0.93)'; const w = v.w; for (const top of [true, false]) { const y = top ? 0 : v.h; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); /* (and never over her on his belly) */ if (W.hang) { /* (both together a quarter of the picture at the most: the middle of a curve weighs a third) */ const q = this.lids / 0.8, e0 = v.h * 0.065 * q, m0 = v.h * 0.21 * q, over = (W.hang.at.y - v.y - 142), mid0 = top ? Math.max(0, Math.min(m0, over)) : v.h - m0; ctx.lineTo(w, top ? Math.min(e0, mid0) : v.h - e0); ctx.quadraticCurveTo(w / 2, mid0, 0, top ? Math.min(e0, mid0) : v.h - e0); ctx.closePath(); ctx.fill(); lash(); continue; } const chest = p.y - v.y - 44, moth = p.y - v.y - 256, e = top ? Math.max(0, Math.min(h * 0.5, moth - 14)) : Math.max(v.h - h * 0.8, chest + 74), mid = top ? Math.max(0, Math.min(h * 0.95, moth)) : Math.max(v.h - h * 1.35, chest + 58); ctx.lineTo(w, e); ctx.quadraticCurveTo(w / 2, mid, 0, e); ctx.closePath(); ctx.fill(); lash(); } }
      for (const k of W.kids) if (W.onHim(k) && this.says(k) && this.mine(`kid${W.kids.indexOf(k)}`, this.oof(k) ? 0.6 : 1, host.t)) this.bubble(ctx, this.says(k), k.x - v.x, k.y - v.y + 46, this.oof(k) ? 18 : 15, C.word, Math.max(0, Math.min(v.w, k.x - v.x)));
      // (they are home; and something enormous lands above, without a sound)
      const G = this.gate; if (this.over > GIANT.comes) {
        // (all of it leaves the big door out: that stays as bright as it was, and he in it)
        ctx.save(); if (G) { ctx.beginPath(); ctx.rect(0, 0, v.w, v.h); if (skinOn()) ctx.rect(G.x - v.x - 31, G.y - v.y - 203, 62, 164); /* (the painted door's opening) */ else ctx.rect(G.x - v.x - 32, G.y - v.y - 114, 64, 114); ctx.clip('evenodd'); }
        const q = Math.min(1, (this.over - GIANT.comes) / GIANT.down), u = q * q * (3 - 2 * q), hx = p.x - v.x, x = p.y - v.y < 390 ? Math.max(90, hx - (skinOn() ? 252 : 235)) /* (sideways her head would come down over his: beside him, then) */ : v.w * 0.5, span = Math.max(v.w * 0.72, 430, v.w - x + 40), top = -330 + 330 * u, low = Math.min(v.h * 0.42, 300);
        ctx.fillStyle = `rgba(14,12,26,${0.5 * u})`; ctx.fillRect(0, 0, v.w, v.h);
        const e = this.over - GIANT.comes - GIANT.down * 0.72, wide = Math.max(0, Math.min(1, e / 0.35)) * (e > 1.5 && e < 2.5 ? Math.max(0, Math.abs(e - 2) - 0.08) / 0.42 : 1) /* (one slow blink) */, tall = v.h > v.w, k = tall ? 1.15 : 0.8, Y = tall ? top + low * 0.82 : Math.min(top + low * 0.82, p.y - v.y - 89 - 62 * k);
        if (skinOn()) { const dark = ctx.createLinearGradient(0, 0, 0, Math.max(1, Y + 60)); for (const [at, d] of [[0, 0.94], [0.55, 0.6], [1, 0]]) dark.addColorStop(at, `rgba(9,8,18,${d * u})`); ctx.fillStyle = dark; ctx.fillRect(0, 0, v.w, Math.max(0, Y + 60)); } /* (she comes down out of the dark) */
        if (!(skinOn() && drawBigOne(ctx, x, Y, k, wide))) {
        ctx.fillStyle = `rgba(12,10,22,${0.55 + 0.42 * u})`; ctx.beginPath(); ctx.moveTo(x, top - 60);
        // (two wings, each with its thumb claw at the bend and three points along its lower edge; the ears; no more of her)
        for (const s of [1, -1]) { const at = (k: number, y: number) => [x + s * span * k, top + low * y] as const, to = (c: readonly [number, number], e: readonly [number, number]) => ctx.quadraticCurveTo(...c, ...e); ctx.moveTo(x, top - 60); ctx.lineTo(...at(0.5, -0.45)); ctx.lineTo(...at(0.53, -0.58)); ctx.lineTo(...at(0.57, -0.43)); to(at(0.85, -0.3), at(1, 0.42)); to(at(0.84, 0.3), at(0.72, 0.72)); to(at(0.58, 0.42), at(0.42, 0.9)); to(at(0.28, 0.5), at(0.1, 0.78)); ctx.lineTo(x, top + low * 0.86); ctx.closePath(); }
        // (she hangs head down: a small round head, two big soft ears spread wide)
        ctx.fill(); const hy = top + low * 0.82; ctx.beginPath(); ctx.ellipse(x, hy, 34, 30, 0, 0, 7); ctx.fill(); for (const s of [1, -1]) { ctx.beginPath(); ctx.moveTo(x + s * 6, hy + 22); ctx.quadraticCurveTo(x + s * 26, hy + 58, x + s * 62, hy + 50); ctx.quadraticCurveTo(x + s * 60, hy + 12, x + s * 30, hy - 6); ctx.closePath(); ctx.fill(); }
        // (she has come down, and looks at them: two golden eyes, round and wide, that blink once. Whoever that is, she is friendly: DIRECT-56, 12-25)
        { if (wide > 0.02) for (const s of [1, -1]) { const X = x + s * 14, Y = hy + 2, g = ctx.createRadialGradient(X, Y, 2, X, Y, 26); g.addColorStop(0, `rgba(255,205,96,${0.5 * wide})`); g.addColorStop(1, 'rgba(255,205,96,0)'); ctx.fillStyle = g; ctx.fillRect(X - 26, Y - 26, 52, 52); ctx.fillStyle = '#ffce5c'; ctx.beginPath(); ctx.ellipse(X, Y, 9.5, 9.5 * wide, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#17131f'; ctx.beginPath(); ctx.ellipse(X - s * 1.5, Y, 4.2, 5.4 * wide, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff7dc'; ctx.beginPath(); ctx.arc(X - s * 1.5 + 2, Y - 2.4 * wide, 1.6 * wide, 0, 7); ctx.fill(); } }
        }
        ctx.restore();
      }
      // (light falls out of the big door: there he goes out)
      if (G && this.over > LAST.comes) { const x = G.x - v.x, y = G.y - v.y, g = ctx.createRadialGradient(x, y - 56, 30, x, y - 56, 160 + 6 * Math.sin(host.t * 2)); g.addColorStop(0, `rgba(255,226,150,${0.42 * Math.min(1, (this.over - LAST.comes) * 1.5)})`); g.addColorStop(1, 'rgba(255,217,138,0)'); ctx.fillStyle = g; ctx.fillRect(x - 170, y - 230, 340, 230); }
      if (G && this.told >= LAST.stands && this.out < 0 && p.grounded && Math.abs(p.y - G.y) <= 12) { ctx.save(); ctx.translate(G.x - v.x, G.y - v.y - DOOR_FLOOR); drawDoorCall(ctx, host.t); ctx.restore(); }
      // (the last words, on the ground under him: clear of her wings and her head; when they are read they go, and then the door speaks)
      if (this.told > 0 && this.told < LAST.stands && this.last) { const wide = v.w - 24; let size = 25; ctx.font = `700 ${size}px 'Outfit', sans-serif`; size = Math.min(size, size * (wide - 24) / ctx.measureText(this.last).width); ctx.globalAlpha = Math.min(1, this.told * 5, (LAST.stands - this.told) * 4); this.bubble(ctx, this.last, v.w / 2, Math.min(v.h - 30, p.y - v.y + 46), size, C.word); ctx.globalAlpha = 1; }
    }
    ctx.restore();
  }
  /** what is in the picture on this layer, and where the pen stands in it: so no bubble is ever cut off at an edge */
  private box = { x0: 0, y0: 0, x1: 0, y1: 0 }; private pen = { x: 0, y: 0, s: 1 }; /** the bubbles of this picture so far (from its corner): a new one stands over them, never on them */ private bubbles: Array<[number, number, number, number]> = [];
  /** where a bubble from x0 to x1 (from the picture's corner), `high` px to each side of y, has room: there, or over whoever stands there already; no room over them: under them */
  private room(x0: number, x1: number, y: number, high: number): number {
    const hits = (at: number) => this.bubbles.filter(([a, b, c, d]) => x1 > a && x0 < b && at + high > c && at - high < d), H = this.box.y1 - this.box.y0; let up = y, down = y;
    for (let i = 0; i < 6; i++) { const h = hits(up); if (!h.length) break; up = Math.min(...h.map((r) => r[2])) - high - 1; } if (up - high < 0 || hits(up).length) { for (let i = 0; i < 6; i++) { const h = hits(down); if (!h.length) break; down = Math.max(...h.map((r) => r[3])) + high + 1; } up = down + high > H ? y : down; }
    this.bubbles.push([x0, x1, up - high, up + high]); return up;
  }
  /** "z z", with a pale rim: it is read in the gray hour's dark too */
  private zed(ctx: CanvasRenderingContext2D, text: string, x: number, y: number) { const j = ctx.lineWidth; ctx.strokeStyle = C.word; ctx.lineWidth = 4; ctx.strokeText(text, x, y); ctx.lineWidth = j; ctx.fillText(text, x, y); }
  /** a word in its bubble, whole in the picture; `from`: who says it: out of the picture himself, his word is too */
  private bubble(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string, from = x) {
    ctx.font = `700 ${size}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width / 2 + 12, B = this.box, q = this.pen, at = q.x + from * q.s, edge = 7; if (at < B.x0 || at > B.x1) return;
    const half = w * q.s + edge, high = size * 0.8 * q.s + edge; x = (Math.max(B.x0 + half, Math.min(B.x1 - half, q.x + x * q.s)) - q.x) / q.s; y = (Math.max(B.y0 + high, Math.min(B.y1 - high, q.y + y * q.s)) - q.y) / q.s;
    { const X = q.x + x * q.s - B.x0; y = (this.room(X - w * q.s, X + w * q.s, q.y + y * q.s - B.y0, size * 0.8 * q.s + 1.5) + B.y0 - q.y) / q.s; }
    ctx.fillStyle = fill; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.roundRect(x - w, y - size * 0.8, 2 * w, size * 1.6, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(text, x, y + 1);
  }
  /** the grass at a dip's near edge */
  private lip(ctx: CanvasRenderingContext2D, h: number, y: number) { ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.moveTo(h - 80, y + 5); for (let i = 0; i < 9; i++) { const x = h - 80 + i * 14.6; ctx.quadraticCurveTo(x + 3, y - 5, x + 5 + (i % 2) * 4, y - 13 - (i % 3) * 3); ctx.quadraticCurveTo(x + 11, y - 4, x + 14.6, y + 1); } ctx.quadraticCurveTo(h - 14, y + 14, h - 80, y + 5); ctx.closePath(); ctx.fill(); }
  /** beside a face at the picture's edge, toward the middle: never on the face over it */
  private beside(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, side: number, size: number) { ctx.font = `700 ${size}px 'Outfit', sans-serif`; this.bubble(ctx, text, x - side * (ctx.measureText(text).width / 2 + 12), y, size, C.word); }
  private pillow(ctx: CanvasRenderingContext2D, x: number) { const y = this.row.door.floor; ctx.fillStyle = '#8fb06a'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 38, y + 1); ctx.quadraticCurveTo(x - 40, y - 17, x - 20, y - 14); ctx.quadraticCurveTo(x, y - 8, x + 20, y - 14); ctx.quadraticCurveTo(x + 40, y - 17, x + 38, y + 1); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  /** the hollow he wakes in: a trunk behind him, dark inside, a mossy rim for Dot to sit on */
  private bed(ctx: CanvasRenderingContext2D, x: number, y: number) {
    ctx.fillStyle = '#b9b4b2'; ctx.strokeStyle = '#8b8583'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 66, y); ctx.quadraticCurveTo(x - 56, y - 260, x - 62, y - 1400); ctx.lineTo(x + 70, y - 1400); /* (it goes on out of the picture) */ ctx.quadraticCurveTo(x + 60, y - 260, x + 80, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4c4c55'; ctx.beginPath(); ctx.moveTo(x - 46, y); ctx.bezierCurveTo(x - 58, y - 150, x + 58, y - 150, x + 52, y - 46); ctx.lineTo(x + 54, y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = C.leaf; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + 40, y - 48); ctx.quadraticCurveTo(x + 55, y - 54, x + 70, y - 47); ctx.stroke();
  }
  /** Dot, still awake, just: on the rim, up his arm, once round, and she is asleep before she sits */
  private watcher(ctx: CanvasRenderingContext2D, V: { t: number; hurry: number }, p: { x: number; y: number; facing: number }, t: number) {
    const w = this.row.wakes!, head = [p.x - p.facing * 4, p.y - 78], rim = skinOn() ? [w.x + 72, w.floor - 60] : [w.x + 56, w.floor - 62], way = [rim, [p.x + 34, p.y - 40], [p.x + 20, p.y - 58], head], n = way.length - 1, W = WATCH;
    const u = Math.max(0, Math.min(1, (V.t - W.sees) / (W.walks - W.sees))) * n, i = Math.min(n - 1, Math.floor(u)), k = u - i; let x = way[i][0] + (way[i + 1][0] - way[i][0]) * k, y = way[i][1] + (way[i + 1][1] - way[i][1]) * k; const walks = V.t > W.sees && V.t < W.walks; if (walks) y -= Math.abs(Math.sin(t * 13)) * 4;
    // (on his head she stands, turns round once, shuts her eyes, and comes down only then)
    const up = V.t < W.walks ? 0 : 9 * (1 - Math.max(0, Math.min(1, (V.t - W.turns - 0.16) / (W.sits - W.turns - 0.16))) ** 2); if (V.t >= W.walks) y = head[1] - up;
    if (V.hurry >= 0) { const q = Math.min(1, V.hurry / W.hurry); x += (head[0] - x) * q; y += (head[1] - y) * q - Math.sin(Math.PI * q) * 14; }
    const turn = V.t < W.walks || V.t > W.turns ? 1 : Math.cos(((V.t - W.walks) / (W.turns - W.walks)) * 2 * Math.PI), sees = V.t > W.holds, asleep = V.hurry >= 0 || V.t > W.turns, nod = !sees ? Math.max(0, Math.sin(V.t * 5.2)) * 3 : 0, face = (V.t < W.walks && V.hurry < 0 ? -1 : p.facing) as number;
    // (in paint: wide awake on the rim, a wing up; up his arm on her wings; once round, and asleep)
    if (skinOn()) { ctx.save(); ctx.translate(x, y + nod - 13); ctx.scale(Math.abs(turn) < 0.15 ? 0.15 : Math.abs(turn), 1); const d = drawDotFrame(ctx, asleep ? 'sleep' : walks ? flyFrame(t) : V.t < W.sees ? 'fly0' : 'perch', 0, asleep ? 0 : -4, DOT.k, face * (turn < 0 ? -1 : 1) < 0 ? -1 : 1); ctx.restore(); if (d) return; }
    ctx.save(); ctx.translate(x, y + nod); ctx.scale(face * (Math.abs(turn) < 0.15 ? 0.15 : turn), 1); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (const [lw, ink] of [[13, C.ink], [8, '#8fdbe6']] as const) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-5, -10); ctx.quadraticCurveTo(-14, -20 + nod, -25, -17 + nod * 2); ctx.stroke(); }
    ctx.fillStyle = '#57b9c9'; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; if (walks) for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 5, 8); ctx.lineTo(s * 5 + 4 * Math.sin(t * 13 + s), 16); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(0, 0, 17, 12 + (asleep ? 0 : 2), 0, 0, 7); ctx.fill(); ctx.stroke();
    if (asleep) { ctx.beginPath(); ctx.moveTo(1, -3); ctx.lineTo(9, -3); ctx.stroke(); }
    else {
      // (one eye is shut already; the other is held open, wide, by a wing; when she has seen him she lets go of it and it is half shut)
      const open = sees ? 0.5 : 1; ctx.beginPath(); ctx.moveTo(-9, -1); ctx.lineTo(-2, -1); ctx.stroke(); ctx.fillStyle = C.word; ctx.beginPath(); ctx.ellipse(8, -4, 6.5, 8.5 * open, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(9.5, -3.5, 2.6, 0, 7); ctx.fill();
      if (!sees) for (const [lw, ink] of [[11, C.ink], [6, '#8fdbe6']] as const) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-6, -25, 7, -15); ctx.stroke(); } // (the wing goes up over her head and lifts the lid)
      ctx.lineWidth = 2.5;
    }
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(13, 5, 3.5, 1.2, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  /** a hollow tree, seen from inside: the only place without a moth */
  private tree(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number) {
    const m = (x0 + x1) / 2, w = (x1 - x0) / 2; ctx.fillStyle = '#bdb5ad'; ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(x0 - 8, y - 250, m - w * 0.7, y - 330, m, y - 330); ctx.bezierCurveTo(m + w * 0.7, y - 330, x1 + 8, y - 250, x1, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6d645d'; ctx.lineWidth = 16; ctx.stroke(); ctx.fillStyle = '#efe6c8'; ctx.strokeStyle = '#6d645d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(m + w * 0.34, y - 205, 32, 42, 0.1, 0, 7); ctx.fill(); ctx.stroke();
  }
  /** the old one's face, looking down out of the dark: so it is somebody who says it */
  private sleepy(ctx: CanvasRenderingContext2D, x: number, y: number) { if (skinOn() && drawElderFace(ctx, x, y)) return; ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.fillStyle = '#7b8894'; ctx.beginPath(); ctx.ellipse(x, y, 34, 26, 0, 0, 7); ctx.fill(); ctx.stroke(); for (const s of [-1, 1]) { ctx.fillStyle = C.eye; ctx.beginPath(); ctx.arc(x + s * 13, y + 2, 9, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#54606b'; ctx.beginPath(); ctx.arc(x + s * 13, y + 2, 9, Math.PI * 0.98, Math.PI * 2.02); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(x + s * 13, y + 5.5, 2.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x + s * 10, y - 24); ctx.quadraticCurveTo(x + s * 22, y - 44, x + s * 34, y - 38); ctx.stroke(); } }
  /** the old one: a great round shell on six slow legs, two sleepy eyes */
  private old(ctx: CanvasRenderingContext2D, e: Elder, t: number) {
    const down = e.mode === 'comes' && e.y < this.row.door.floor - 1, lift = e.wings * (58 + 6 * Math.sin(t * 5)); ctx.save(); ctx.translate(e.x, e.y - lift); if (down) { /* (near the road he lifts his head, step by step: it never goes into the ground; DIRECT-58, 12-25) */ const s = Math.min(1, (this.row.door.floor - e.y) / 82); ctx.rotate(Math.asin(s)); ctx.translate(0, -8 * s); } if (skinOn() && drawElder(ctx, e.gone, e.wings, t)) { ctx.restore(); return; } ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) for (const s of [0, 1]) { const q = Math.sin(e.gone * 0.09 + i * 2.1 + s * Math.PI) * 5, x = -20 + i * 19; ctx.beginPath(); ctx.moveTo(x, -14); ctx.lineTo(x + q, lift > 6 ? -4 : 0); ctx.stroke(); }
    if (e.wings > 0.05) for (const s of [-1, 1]) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = '#fff'; ctx.translate(-4, -42); ctx.rotate(-0.5 + s * 0.45 * Math.sin(t * 46)); ctx.beginPath(); ctx.ellipse(-16, -16, 34, 11, 0.7, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#54606b'; ctx.beginPath(); ctx.ellipse(-4, -28, 38, 27, 0, Math.PI, 0); ctx.lineTo(34, -14); ctx.quadraticCurveTo(-4, -6, -42, -14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(-4, -10, 44, -2.2, -1.0); ctx.stroke();
    ctx.fillStyle = '#7b8894'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(39, -20, 14, 13, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(37, -22, 4, 0.1, Math.PI - 0.1); ctx.moveTo(50, -22); ctx.arc(46, -22, 4, 0.1, Math.PI - 0.1); ctx.moveTo(44, -32); ctx.quadraticCurveTo(52, -44, 58, -38); ctx.stroke(); ctx.restore();
  }
  /** flat under somebody */
  private oof(k: Kid): boolean { return (k.trod && k.since > WOOD.pillow.says) || k.soft > WOOD.pillow.soft - WOOD.pillow.oof; }
  /** what she says in her sleep, now */
  private says(k: Kid): string { return !k.asleep ? '' : this.oof(k) ? 'oof!' : !k.trod && k.soft > 0 ? '...too soft... call the little ones...' : k.turns > 0 ? SNORES[Math.min(k.asked, SNORES.length) - 1] ?? SNORES[0] : ''; }
  /** 3-9's cub, free now: the quick one, who sat in the first dip (the lead, 12-25: only a careful eye finds it) */
  private worn(k: Kid): boolean { return !!this.row.kids[this.wood.kids.indexOf(k)]?.whispers; }
  /** one of the three, awake, at the pen's place */
  private cub(ctx: CanvasRenderingContext2D, k: Kid, ducks: boolean) {
    const runs = k.mode === 'comes', up = k.mode === 'carried', hm = k.hm > 0 && !runs && !up, R = runs ? cubRun(k.gone) : null, pose: CubPose = R ? R.pose : up ? 'carried' : ducks ? 'ducks' : k.lean ? 'leans' : hm ? 'hears' : k.starts > 0 ? 'stands' : 'waits';
    if (hm && k === this.asks && this.mine('hm', 0.9, this.at)) this.later.push(() => this.bubble(ctx, '...hm?', k.x, k.y - (k.light ? 58 : 74), 16, C.word)); ctx.save(); if (R) ctx.translate(0, -R.up); ctx.scale(k.face, 1); if (R) { ctx.translate(0, -20); ctx.rotate(R.turn); ctx.translate(0, 20); } drawCub(ctx, pose, this.worn(k)); ctx.restore();
  }
  /** curled up on her pillow; called, she only turns over */
  private asleep(ctx: CanvasRenderingContext2D, k: Kid, t: number, him: number) {
    const breath = 1 + 0.05 * Math.sin(t * 1.8), soft = !k.trod && k.soft > 0, oof = this.oof(k), roll = !oof && k.turns > 0 ? Math.sin((1 - k.turns) * Math.PI) * 0.5 : 0; /* (somebody ran right over her: flat for a moment) */ const lap = this.wood.onHim(k) ? 10 : 0; /* (on his belly) */ ctx.save(); ctx.translate(k.x, k.y - 20 - lap); if (k.light) ctx.scale(0.86, 0.86); ctx.rotate(roll); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.fillStyle = C.wait;
    // (and one ear goes up, toward the others: they are the ones)
    if (soft && !oof && !loadCubs()) { const q = this.wood.kids.filter((z) => z !== k && z.mode !== 'home').sort((a, b) => Math.abs(a.x - k.x) - Math.abs(b.x - k.x))[0], side = q && q.x < k.x ? -1 : 1; ctx.save(); ctx.translate(side * 13, -12); ctx.rotate(side * (0.75 + 0.14 * Math.sin(t * 9))); ctx.beginPath(); ctx.ellipse(0, -13, 6.5, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(0, -12, 3, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = C.wait; ctx.restore(); }
    const paint = () => { ctx.translate(0, 19); if (!oof) ctx.scale(1, breath); return drawCub(ctx, oof ? 'trodden' : 'asleep', this.worn(k)); };
    if (loadCubs()) { paint(); ctx.restore(); } else {
    ctx.beginPath(); ctx.arc(13, -13, 6, 0, 7); ctx.arc(21, -3, 6, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, oof ? 6 : 0, oof ? 27 : 21, oof ? 8 : 14 * breath, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(9, 1, 11, 8, 0.1, 0, 7); ctx.fill(); /* (a light face; its arm lies round its knees, its tail round all of it) */ ctx.beginPath(); ctx.moveTo(-14, 1); ctx.quadraticCurveTo(-6, 11, 8, 9); ctx.stroke();
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(6, -3, 4, 0.2, Math.PI - 0.2); ctx.moveTo(18, -1); ctx.arc(15, -1, 3, 0.2, Math.PI - 0.2); ctx.stroke(); ctx.restore(); }
    // (what she says stands on her far side, never under him)
    const say = this.says(k), size = oof ? 18 : 15; ctx.font = `700 ${size}px 'Outfit', sans-serif`; const half = ctx.measureText(say).width / 2 + 12, clear = Math.max(0, 40 + half - Math.abs(k.x - him)) * (him < k.x ? 1 : -1);
    const turn = !!say && !lap && this.mine(`kid${this.wood.kids.indexOf(k)}`, k.soft > 0 ? 1.6 : oof ? 0.6 : 1, t, k.x); if (turn && k.soft > 0) this.later.push(() => this.bubble(ctx, say, k.x, k.y - 150, size, C.word)); /* (he stands on her: over his head, and over his own word) */ else if (turn) { /* (on him she says it under his arms, over his eyelids: layer 'screen') */ const B = this.box, x = Math.max(B.x0 + half + 5, Math.min(B.x1 - half - 5, k.x + clear)), over = Math.abs(x - him) < half + 24; /* (no room on her far side: then over both their heads, never on him) */ this.later.push(() => this.bubble(ctx, say, x, k.y - (over ? 168 : 60), size, C.word, k.x)); } else { ctx.fillStyle = C.ink; ctx.textAlign = 'center'; for (const i of [0, 1, 2]) { const u = (t * 0.45 + i / 3) % 1; ctx.globalAlpha = Math.min(1, 3 * (1 - u)) * Math.min(1, u * 6); ctx.font = `700 ${11 + 10 * u}px 'Outfit', sans-serif`; this.zed(ctx, 'z', lap && skinOn() ? k.x - 34 - 14 * u + 4 * Math.sin(u * 7) : k.x + 16 + 18 * u + 4 * Math.sin(u * 7), k.y - 34 - 40 * u); } /* (in his lap: on her other side, his face stays free) */ ctx.globalAlpha = 1; }
  }
  /** asleep on his back: up there in a third of a second, breathing; stroked, she turns a little */
  private onBack(ctx: CanvasRenderingContext2D, k: Kid, p: { x: number; y: number; facing: number; drawDx?: number; teeter?: number }, t: number) {
    const u = Math.min(1, k.t / 0.35), f = p.facing < 0 ? -1 : 1; ctx.save(); ctx.translate(p.x + (p.drawDx ?? 0) /* (at a ledge's end he is drawn further in, and leaned over her; DIRECT-58) */ - f * (p.teeter ? 31 : 19) * u, p.y - 24 * u - 14 * Math.sin(Math.PI * u)); ctx.scale(f * 0.86, 0.86 * (1 + 0.04 * Math.sin(t * 1.8))); ctx.rotate(-0.75 * u + 0.12 * Math.sin(k.turns * 7)); if (!drawCub(ctx, 'asleep', this.worn(k))) { ctx.fillStyle = C.wait; ctx.beginPath(); ctx.ellipse(0, -12, 21, 13, 0, 0, 7); ctx.fill(); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; if (k.turns <= 0) for (const i of [0, 1]) { const q = (t * 0.4 + i / 2) % 1; ctx.globalAlpha = Math.min(1, 3 * (1 - q)) * Math.min(1, q * 6); ctx.font = `700 ${11 + 9 * q}px 'Outfit', sans-serif`; this.zed(ctx, 'z', p.x - f * (40 + 16 * q), p.y - 48 - 36 * q); } ctx.globalAlpha = 1;
  }
  private kid(ctx: CanvasRenderingContext2D, k: Kid, t: number, him: number) {
    if (k.asleep) { this.asleep(ctx, k, t, him); return; }
    const ducks = this.wood.hid(k) && this.wood.moths.some((m) => m.at !== 'home' && m.at !== 'feelers' && Math.abs(m.x - k.x) < 170 && k.y - m.y < 190);
    if (k.starts > 0 && !(this.wood.hang && Math.abs(k.x - him) < 52) /* (not behind his head as she jumps up on him) */ && this.mine(`oops${this.wood.kids.indexOf(k)}`, 0.3, t, k.x)) this.later.push(() => this.bubble(ctx, '!', k.x, k.y - 66 - 26 * Math.sin((1 - k.starts / 0.7) * Math.PI), 20, C.word));
    const runs = k.mode === 'comes', up = k.mode === 'carried', step = Math.sin(k.gone * 0.16), h = runs || up ? 25 : 17; this.pen = { x: k.x, y: k.y, s: k.light ? 0.76 : 1 }; ctx.save(); ctx.translate(k.x, k.y - (runs && !loadCubs() ? Math.abs(step) * 4 : 0) - (k.starts > 0 && !(skinOn() && this.overHim(k)) /* (up out of his lap: not into his face) */ ? 24 * Math.sin((1 - k.starts / 0.7) * Math.PI) : 0) - (this.wood.hang ? skinOn() ? (up ? 0 : this.along(k)) : (this.wood.hang.at.pillow ? 64 : 92) * Math.max(0, 1 - ((k.x - this.wood.hang.at.x) / 62) ** 2) : 0) /* (up his arm, over his head and Dot's, and down the other) */); if (k.light) ctx.scale(0.76, 0.76); if (ducks && !loadCubs()) ctx.scale(1.08, 0.74); else if (this.wood.hid(k)) ctx.translate(0, skinOn() ? (ducks ? 3 : k.light ? 1 : 10) * Math.min(1, k.t / 0.18) : 3); /* (in paint a dip is a hollow: they sit down in it) */ ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    if (loadCubs()) { this.cub(ctx, k, ducks); ctx.restore(); this.pen = { x: 0, y: 0, s: 1 }; return; }
    if (runs || up) { ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-6 + step * 7, 0); ctx.moveTo(6, -12); ctx.lineTo(6 - step * 7, 0); ctx.moveTo(-12, -h); ctx.lineTo(-19, -h - 15); ctx.moveTo(12, -h); ctx.lineTo(19, -h - 15); ctx.stroke(); }
    // (it has heard something, and not what: it turns its head and cups an ear)
    if (k.lean) ctx.rotate(0.24 * k.face); /* (it leans on him) */
    const hm = k.hm > 0 && !runs && !up; if (hm) { if (k === this.asks && this.mine('hm', 0.9, t)) this.later.push(() => this.bubble(ctx, '...hm?', k.x, k.y - h - 44, 16, C.word)); ctx.lineWidth = 3; ctx.rotate(-0.16 * k.face); ctx.beginPath(); ctx.ellipse(-k.face * 19, -h - 12, 5, 10, 0, 0, 7); ctx.fillStyle = C.skin; ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = runs || up ? C.come : C.wait; ctx.beginPath(); ctx.arc(-11, -h - 11, 6, 0, 7); ctx.arc(11, -h - 11, 6, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, -h, 15, runs || up ? 16 : 17, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.skin; ctx.beginPath(); ctx.ellipse(k.face * 3, -h, 11, 10, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C.ink; ctx.beginPath(); if (k.lean) { ctx.lineWidth = 2; ctx.arc(k.face * 3 - 5, -h - 4, 2.8, 0.1, Math.PI - 0.1); ctx.moveTo(k.face * 3 + 7.8, -h - 4); ctx.arc(k.face * 3 + 5, -h - 4, 2.8, 0.1, Math.PI - 0.1); ctx.stroke(); ctx.lineWidth = 3; } else { ctx.arc(k.face * 3 - 5, -h - 3, 2.6, 0, 7); ctx.arc(k.face * 3 + 5, -h - 3, 2.6, 0, 7); ctx.fill(); }
    if (!(runs || up)) { ctx.fillStyle = C.wait; ctx.lineWidth = 2.5; if (ducks) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 14, -h + 4); ctx.quadraticCurveTo(s * 21, -h - 12, s * 6, -h - 17); ctx.stroke(); } } else { ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(k.face * 3, -h + 2, 3, 0.25, Math.PI - 0.25); ctx.stroke(); } } // (it sits and waits; a moth over the dip: both over its head)
    if (k.light && !up) { ctx.globalAlpha = 0.5; ctx.strokeStyle = C.eye; ctx.setLineDash([4, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -h - 34, 9, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; } // (she has no light: he carries it)
    ctx.restore(); this.pen = { x: 0, y: 0, s: 1 };
  }
  /** she who carries him: before he gets on he sees where she will fly. She leans that way and looks there, the light on her bed is lit, and the dust of her wings drifts home along the way she takes (the lead, 12-26) */
  private homeward(ctx: CanvasRenderingContext2D, m: Moth, t: number) {
    const on = m.at === 'looks' ? Math.min(1, m.t / 0.3) : this.wood.ride?.m === m ? 1 : 0; if (!on) return; const X = m.row.x, Y = m.row.floor, a = [m.at === 'back' ? m.from[0] : m.x, (m.at === 'back' ? m.from[1] : m.y) - 34] as const, far = Math.hypot(X - a[0], Y - 34 - a[1]);
    ctx.save(); ctx.globalAlpha = on; const g = ctx.createRadialGradient(X, Y - 12, 6, X, Y - 12, 92); g.addColorStop(0, 'rgba(251,246,226,0.55)'); g.addColorStop(0.5, 'rgba(226,226,250,0.2)'); g.addColorStop(1, 'rgba(226,226,250,0)'); ctx.fillStyle = g; ctx.fillRect(X - 92, Y - 104, 184, 184);
    ctx.fillStyle = '#fbf6e2'; const n = Math.max(6, Math.round(far / 34)); for (let i = 0; i < n; i++) { const u = (t * 150 / Math.max(120, far) + i / n) % 1, w = Math.sin(i * 2.4 + t * 1.3) * 7; ctx.globalAlpha = on * 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7; ctx.beginPath(); ctx.arc(a[0] + (X - a[0]) * u * u * (3 - 2 * u), a[1] + (Y - 34 - a[1]) * u * u * (3 - 2 * u) - Math.sin(Math.PI * u) * (80 + 0.1 * Math.abs(X - a[0])) + w, 2.6 + (i % 3), 0, 7); ctx.fill(); } ctx.restore();
  }
  /** the moon moth of 8-5, small (one being for both levels: the lead, 12-24, 11:26 PM): a round pale body with a face, four soft wings. Folded, they lie round it like a blanket up to its chin: so it is somebody
   *  asleep, no moon and no lamp */
  private moth(ctx: CanvasRenderingContext2D, m: Moth, t: number) {
    const air = m.at === 'flies' || m.at === 'back' || m.at === 'carries', home = m.at === 'home', awake = !home, lie = home && m.over ? this.lies.get(m) ?? 0 : 0, R = 28, breath = home ? 0.03 * Math.sin(t * 1.6) : 0, lift = m.at === 'feelers' ? Math.min(1, m.t / 0.15) : awake ? 1 : 0, to = m.row.lift && m.at === 'looks' && Math.abs(m.row.x - m.x) > 20 ? Math.sign(m.row.x - m.x) : 0, seek = to ? to * 9 : m.at === 'looks' ? Math.sign(Math.sin(m.t * 5)) * 4 : 0;
    const high = this.perch.get(m) ?? 0; ctx.save(); ctx.translate(m.x, m.y - (air ? 34 : 0) - high + (this.wood.ride?.m === m && !air ? WOOD.back.dip * Math.sin(Math.PI * Math.min(1, this.wood.ride.t / WOOD.back.gives)) : 0)); /* (she gives under him) */ ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    // (turned over in its sleep it has rolled on to its side, and he walks by before it)
    if (lie > 0) { ctx.translate(m.lay * 10 * lie, -R - 13 * lie); ctx.rotate(m.lay * 1.15 * lie); ctx.translate(0, R); }
    if (to) ctx.rotate(to * 0.26 * Math.min(1, m.t / 0.25)); /* (she leans home) */
    const cy = -R - (m.at === 'looks' ? 5 : 1), hovers = m.at === 'looks' && !!m.air, up = air || hovers ? Math.sin(t * (hovers ? 13 : 17)) : 0;
    // (in paint she is ART-W6's: asleep under her wings, sitting up as soon as she has heard, or on the wing)
    if (!(skinOn() && (air || hovers ? drawSlateMoth(ctx, up > 0 ? 'raised' : 'out', 0, cy - 4 + (hovers ? 4 * Math.sin(t * 3) : 0)) : drawSlateMoth(ctx, home ? 'folded' : 'sits', seek * 0.4, m.y > this.row.door.floor - 8 && !high ? 3 : 0)))) {
    if (air || hovers || m.at === 'feelers') { const open = air || hovers ? 1 : 0.3 + 0.5 * lift, q = 1.28 * R; for (const s of [-1, 1]) { ctx.save(); ctx.translate(0, cy); ctx.scale(s * open, 1);
      ctx.fillStyle = '#c8c6d6'; ctx.beginPath(); ctx.ellipse(q * 1.2, q * (0.45 - 0.12 * up), q * 0.62, q * 0.42, 0.45, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b4b2c4'; ctx.beginPath(); ctx.ellipse(q * 1.5, -q * (0.35 + 0.35 * up), q * 1.1, q * (0.62 + 0.12 * up), -0.45 - 0.35 * up, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); } }
    ctx.fillStyle = '#fbf6e4'; ctx.beginPath(); ctx.ellipse(0, cy, R * (1 + breath), R * (1 - breath) * (home ? 0.94 : 1), 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ebe3c9'; for (const [x, y, q] of [[0.16, -0.66, 0.13], [-0.62, -0.42, 0.09]] as const) { ctx.beginPath(); ctx.arc(x * R, cy + y * R, q * R, 0, 7); ctx.fill(); }
    // (the blanket: two wings laid one over the other before it)
    if (home || m.at === 'looks') { const w = home ? 46 + 60 * breath : 39, top = cy - (home ? 2 : -4); for (const s of [-1, 1]) { ctx.fillStyle = s < 0 ? '#c8c6d6' : '#b4b2c4'; ctx.beginPath(); ctx.moveTo(s * 25, top - 9); ctx.quadraticCurveTo(s * (w + 5), top + 4, s * w, -5); ctx.quadraticCurveTo(s * w * 0.75, 2, s * 14, 0); ctx.quadraticCurveTo(-s * 12, -1, -s * 9, -9); ctx.quadraticCurveTo(-s * 2, top + 15, s * 25, top - 9); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s * 28, top + 4); ctx.quadraticCurveTo(s * 32, -14, s * 22, -6); ctx.stroke(); ctx.lineWidth = 3; } }
    // (its feelers: they hang down over the blanket while it sleeps, and stand as soon as it has heard)
    for (const s of [-1, 1]) { ctx.lineWidth = 3 + lift; ctx.beginPath(); ctx.moveTo(s * (13 - 5 * lift), cy - R * 0.86); ctx.quadraticCurveTo(s * (38 - 22 * lift), cy - R - 2 - 26 * lift, s * (47 - 23 * lift), cy + 13 - 69 * lift); ctx.stroke(); } ctx.lineWidth = 3;
    // (its face: two shut lids; or two large dark eyes, and nobody here: it looks left, it looks right)
    for (const s of [-1, 1]) { const x = s * 11, y = cy - 7; if (!awake) { ctx.beginPath(); ctx.arc(x, y - 2, 6.5, 0.2, Math.PI - 0.2); ctx.stroke(); continue; } ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(x, y, 7, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + seek * 0.8, y - 2, 2.8, 0, 7); ctx.fill(); }
    if (home) { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, cy + 4, 2.6, 2 + 22 * Math.max(0, breath), 0, 0, 7); ctx.fill(); }
    }
    if (m.at === 'looks' && m.t > 0.5 && this.mine(`moth${this.wood.moths.indexOf(m)}`, 0.3, t, m.x)) this.later.push(() => this.bubble(ctx, '?', m.x + (this.wood.hang ? this.sway.x : 0), m.y - high - 122, 19, C.word));
    ctx.restore();
  }
}
export const WOOD_VOICE_PIECE: PieceKind = { id: 'woodVoice', start: (stage, host) => (stage.woodVoice ? new WoodVoicePiece(stage.woodVoice, host.easy, stage.doorSays, { x: stage.exitTotemX, y: stage.exitTotemY }) : null) };
