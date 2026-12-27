/**
 * pieces/monarchPiece — HOW NEAR DO YOU LET HER COME? on the piece hook (monarch.ts has the rule; direct/lay.ts Beat.monarch lays it). Gray: shapes only, but for Pokey himself.
 *   AWAKE he sees what his small light reaches; she is never in it. What tells him is Dot on his head, facing backward, and her three feathers; and the fireflies that go out where somebody passes.
 *   ASLEEP the whole wood is there in points of light, with himself and her. It is painted behind his eyelids: a picture of its own, never a move of the view.
 *   Awake again, she is there where he saw her, in a dotted line, as 8-2's other world is. Who opened them before he saw, sees nothing.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { PlayerState } from '../types.ts';
import { sound } from '../audio.ts';
import { DREAM } from '../dream.ts';
import { drawEyelids } from '../eyelids.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSprite, headTop } from '../heroSprite.ts';
import type { DreamPiece } from './dreamPiece.ts';
import * as art from '../pictures/monarchArt.ts';
import { DOT_SAYS, Monarch, MONARCH, pageAt, type MonarchEvent, type MonarchRow } from '../monarch.ts';

import { MonarchRound, ROUND } from '../monarchRound.ts';

type Ctx = CanvasRenderingContext2D;
const C = { dark: '20,22,40', fur: '#5e5e78', head: '#6d6d88', snout: '#8c8ca6', wing: '#4a4a60', ink: '#23232f', eye: '#f7f0d8', gold: '#ffd98a', page: '#fffdf2', line: 'rgba(226, 214, 255, 0.8)', dot: '#57b9c9', word: '#fffbe8', light: '#ffe9a0' };
/** a place out of a number, 0 to 1: no rows */
const scatter = (i: number): number => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** her third page is read: so long they hang there yet, she takes him, she is off with him; and into round two: down with him to the flower, and up again without him (s) */
/** so near under a flower must his flick begin (px) */
const INTO = 85;
/** THE SECOND SEAM (the lead, 12-24): her sixth page read, she yawns, looks at him, misses the bough with one foot, and is off without him; he wakes by himself and looks after her (s) */
const ALONE = { yawns: 0.3, looks: 1.1, slips: 1.45, off: 2.05, ends: 3.1, dims: 0.4 } as const;
/** how dark it is outside his light, round by round: it gets thin */
const DARK = [0.9, 0.9, 0.72] as const;
const SEAM = { rests: 0.7, takes: 0.5, off: 0.9, down: 1, up: 0.7 } as const;
/** ALL HER PAGES ONCE MORE, before the light goes (READ-1's wish, the lead's yes, 12-26): her book opens, a leaf for each round, so long each, and turns by itself; nobody has to read it, a tap turns on (s) */
const BOOK = { after: 0.5, opens: 0.45, leaf: 2.05, turn: 0.5, shuts: 0.4 } as const, BOOK_ENDS = BOOK.after + BOOK.opens + 3 * BOOK.leaf + BOOK.shuts;
/** asleep, in round one: she asks him over so long after the dark has opened, so often, for so long, and pats the bough at (s) */
const BECKON = { first: 1.4, every: 4, long: 1.5, pats: [0.4, 0.8] } as const;
/** the same in paint: the wood stays a wood, and his light a light */
const NIGHT = [0.62, 0.62, 0.48] as const;
/** how far his own light reaches, whole and at all (px) */
const LIGHT = { whole: 105, all: 215 } as const;
/** `reads`: so many sheets in her hands; `turns`: how far the page she turns is over (0 to 1) */
type Look = { open: number; flap: number; shut?: boolean; /** her mouth, 0 to 1 */ yawn?: number; reads?: number; turns?: number; /** her ears turned, to that side (-1 to 1) */ ears?: number; /** she holds her page tight, and looks to that side (0 to 1, -1 to 1) */ tight?: number; looks?: number; /** not to be had: her wings round her, her face away */ wrapped?: boolean; f: 1 | -1 };

export class MonarchPiece implements StagePiece {
  readonly kind = 'monarch';
  readonly layers: readonly PieceLayer[] = ['world', 'front', 'glow'];
  readonly ownDark = true as const;
  readonly neverOnEasy = true as const;
  readonly m: Monarch;
  /** round three: her round, and the perch he hangs at (monarchRound.ts) */
  private readonly r3: MonarchRound | null;
  private held: number | null = null;
  /** what happened, for the tests, the hands and the page */
  readonly log: Array<{ t: number; what: MonarchEvent | 'hurt'; near: number }> = [];
  /** the first time he held on till she stood there: Dot says why, once */
  private late = false;
  private hurt: PieceHurt | null = null;
  private readonly fresh: FreshThumb;
  /** how far his lids are down (0..1), and how much of the sleeping picture there is */
  lids = 0; dream = 0;
  /** what Dot says, and what is read */
  private word: { text: string; left: number; t: number } | null = null;
  private page: { i: number; left: number; /** how long it has stood above, she being off (s) */ up: number; x: number; y: number; side: number } | null = null;
  private sheets: Array<{ x: number; y: number; p: number; t: number }> = [];
  private feather = [0, 0, 0];
  private side: 1 | -1 = 1;
  private swing = 0; private swung = { x: 0, y: 0 };
  private told = { whisper: false, now: false };
  private over = 0;
  /** the last picture: so long her book has been out (s); her sleep, and his, come after it */
  book = 0;
  private age = 0;
  /** the fourth beat, white, has been heard this coming */
  private white = false;
  /** he has once shut them for her, and once opened them again: he knows how */
  private shuts = false; private woke = false; private anew = false;
  /** THE SEAM (the lead, 12-24): her third page read, she takes him up in her feet, asleep, and off; and round two opens with her bringing him down and hanging him into the flower. No word. `brings`: how
   *  long she has been at it (s); null, it is over */
  private brings: number | null = null;
  constructor(readonly row: MonarchRow, host: PieceHost) { if (row.flowers) this.brings = 0; this.r3 = row.round ? new MonarchRound(row, host.easy) : null; this.m = this.r3 ?? new Monarch(row, host.easy); this.fresh = new FreshThumb(host); }

  /** round two: his flowers and his dream (pieces/dreamPiece.ts), its log read so far */
  private dreams: DreamPiece | null = null; private read = 0;
  /** round two begins, and begins again, with him hanging in the first flower: she sets him down in it */
  private sets = false;
  /** ONLY A FLICK INTO A FLOWER CATCHES IT (W8-PITCH-1: hopping past one grabbed him): where his last hop began, and which way he was going */
  private hop: { x: number; dir: number } | null = null; private vy = 0;
  private flicks(p: PlayerState, _t: number) {
    const D = this.dreams; if (!D) return;
    D.may ??= (i) => { const f = D.row.blooms[i], h = this.hop; return !!h && Math.abs(f.x - h.x) < INTO && (f.x - h.x) * h.dir > -30; };
    if (p.grounded) this.hop = null;
    else if (p.vy < -250 && this.vy > p.vy + 150) this.hop = { x: p.x, dir: Math.abs(p.vx) < 40 ? 0 : Math.sign(p.vx) };
    this.vy = p.grounded ? 0 : p.vy;
  }
  /** ROUND TWO: he touches her in the dream, and gets nothing: she turns her ears to him, holds the page tight and looks at the flower where she does not hear; from the second time on that flower opens and is lit, till he hangs in it.
   *  `t`: since the last touch (s); `n`: how often; `i`: the flower */
  private touch = { t: 9, n: 0, i: -1, on: false }; private taught = 0;
  private touches(dt: number, p: PlayerState) {
    const m = this.m, D = this.dreams, T = this.touch; T.t += dt; if (!D) return;
    if (D.world !== 'dream') { T.n = 0; T.on = false; T.t = 9; return; }
    if (m.mode !== 'hangs' || D.hangs) return;
    const dx = Math.abs(p.x - m.x), dy = Math.abs(p.y - 45 - (m.y + 66)); if (dx > 125 || dy > 145) T.on = false;
    if (dx < 90 && dy < 118 && !T.on && !m.looks) { T.on = true; T.n++; T.t = 0; if (++this.taught < 4) m.calm = 2.4; /* (while she tells him she does not stir; not for ever, or touching her were the way) */ T.i = m.row.perches.indexOf(m.perch!) * m.row.flowers! + (m.ear > 0 ? 0 : 1); /* (the quiet one, behind her ears: READ-2 was sent to the one she hears) */ sound.playRoadStep(T.n > 1 ? 7 : 0); }
  }
  /** the flower she looks at, and how lit (0 to 1) */
  private get shown() { const T = this.touch, D = this.dreams; if (!D || !this.off || T.i < 0 || this.m.mode !== 'hangs') return null; const a = T.n > 1 ? 1 : T.t < 2.2 ? 1 - Math.max(0, T.t - 1.6) / 0.6 : 0; return a > 0 && T.n ? { ...D.row.blooms[T.i], a, open: T.n > 1 } : null; }
  /** he dreams: that world is all there is */
  private get off() { return !!this.dreams && this.dreams.world !== 'awake'; }
  /** (one box at a time: her line, read and still standing there, makes room) */
  private say(text: string, secs: number) { this.word = { text, left: secs, t: 0 }; if (this.m.mode !== 'reads') this.page = null; }
  step(dt: number, host: PieceHost) {
    // (Dot's first line is read before any lid goes down: till then no thumb on the glass is as good as one)
    const m = this.m, p = host.player, G = host.glass?.(), first = !this.row.from && this.age < 4.4, /* (nor over her page: the words leave first, while she is still far) */ words = !!this.page && (m.mode === 'leaves' || m.mode === 'waits' || (m.mode === 'comes' && !m.up)), thumb = !!G?.on || first || words;
    if (first) this.age += dt;
    if (this.row.from && !this.told.whisper) { this.told = { whisper: true, now: true }; this.shuts = this.woke = true; host.flagAt?.(this.row.start, this.row.floor); if (!this.r3) m.spared = true; } // (only round one teaches; round three turns the rule round, so its first time costs nothing either)
    if (!this.told.whisper && this.age > 0.7) { this.told.whisper = true; this.say(DOT_SAYS.whisper, 3.5); host.flagAt?.(this.row.start, this.row.floor); }
    if (this.word && this.lids < 0.5) { this.word.t += dt; if ((this.word.left -= dt) <= 0) this.word = null; } // (asleep nobody reads: the line waits)
    if (this.brings !== null) {
      this.brings += dt; const D = (this.dreams ??= host.dreamer?.() ?? null);
      if (this.brings < SEAM.down) { if (D) { D.hangs = { i: 0, t: 0, bend: 0 }; D.off = 0; } sound.monarchHums(0.7, 1, 0, 1); return; }
      if (this.brings - dt < SEAM.down) sound.playLand(0.2);
      if (this.brings >= SEAM.down + SEAM.up) this.brings = null;
    }
    if (this.sets && this.dreams) { this.dreams.hangs = { i: 0, t: 0, bend: 0 }; this.dreams.off = 0; this.sets = false; }
    let woke: number | null = null;
    if (this.row.flowers) {
      const D = (this.dreams ??= host.dreamer?.() ?? null);
      // (hanging, only both thumbs off begin to shut them, by the flower's own clock; and she steps first: what he woke at is known now)
      // (the flower's own "Let go." after 6 s, and its nodding off after 14, are 8-2's: here he holds on because he dares, and it is Dot who tells. Its clock back a little, and nobody sees it: how open it stands is his ripe)
      if (D?.hangs && D.world === 'awake' && D.hangs.t > DREAM.asks.words - 0.2) D.hangs.t -= 1.5;
      if (D) for (; this.read < D.log.length; this.read++) if (D.log[this.read].what === 'awake') woke = D.log[this.read].at;
    }
    for (const e of m.step(dt, { x: p.x, y: p.y, grounded: p.grounded }, thumb, p.facing as 1 | -1, this.dreams ? { on: this.off, woke, hangs: !!this.dreams.hangs, at: this.dreams.hangs?.i ?? null } : undefined)) this.does(e, host);
    // (round two: the flower opens with Dot's feathers. Shut round him while she is far; at white it stands open: now)
    if (this.dreams) { const to = this.off ? null : m.mode === 'comes' ? (m.dares({ x: p.x, y: p.y, grounded: p.grounded }) ? 1 : m.up * 0.28) : 0; this.dreams.ripe = to === null ? null : (this.dreams.ripe ?? 0) + (to - (this.dreams.ripe ?? 0)) * Math.min(1, dt * 7); }
    this.touches(dt, p); if (p.grounded || !this.foot) this.foot = p.y;
    if (this.r3?.tells) { this.r3.tells = false; this.say(DOT_SAYS.first, 3); }
    this.flicks(p, host.t);
    // (four beats, even, each a note higher: one, two, three, and white)
    const white = m.dares({ x: p.x, y: p.y, grounded: p.grounded }) && m.off === 0; if (white && !this.white) sound.playRoadStep(12); this.white = m.mode === 'comes' && (this.white || white);
    // (the first time of all: at the second feather, and only then)
    // (and once more after a lost life, to him who has not shut them once: nobody is cross with him for it, he is only told again)
    if (m.mode === 'comes' && m.up === 2 && (this.anew || (!m.spared && !m.pages && !this.told.now))) { this.told.now = true; this.anew = false; this.say(DOT_SAYS.now, 1.8); }
    // (on a flower, and in the dream, it is the flower's ring that shows it, not his lids)
    const D = this.dreams, ring = !!D && (D.world !== 'awake' || !!D.hangs || !!D.through());
    const want = m.has || ring ? 0 : m.asleep ? 1 : m.half ? 0.5 + (0.5 * (m.off - MONARCH.half)) / (MONARCH.asleep - MONARCH.half) : Math.max((0.5 * m.off) / MONARCH.half, this.nod(host.t));
    this.lids = want >= this.lids ? want : Math.max(want, this.lids - dt / MONARCH.opens);
    this.dream = Math.max(0, Math.min(1, this.dream + (m.asleep && !ring ? dt / 0.35 : -dt / 0.12)));
    for (let i = 0; i < 3; i++) { const up = (m.mode === 'comes' || m.mode === 'stands') && m.up > i ? 1 : 0; this.feather[i] += (up - this.feather[i]) * Math.min(1, dt * (up ? 16 : 6)); }
    // (a page read goes to its window from the first moment: one that floated down looked like something to pick up. READ-1, 12-24)
    for (const s of this.sheets) s.t += dt / 0.7;
    this.sheets = this.sheets.filter((s) => s.t < 1);
    if (this.page && m.mode !== 'reads' && m.mode !== 'won' && m.mode !== 'leaves') this.page.up += dt;
    if (this.page && m.mode !== 'reads' && (this.page.left -= dt) <= 0) this.page = null;
    if (m.mode === 'won' && this.r3 && this.book < BOOK_ENDS) { const was = this.book, turns = (t: number) => Math.floor((t - BOOK.after - BOOK.opens + BOOK.turn) / BOOK.leaf); this.book += dt; if (was < BOOK.after && this.book >= BOOK.after) { this.page = this.word = null; sound.playLand(0.2); } else if (turns(this.book) > turns(was) && turns(this.book) < 3) sound.playWhoosh(); }
    else if (m.mode === 'won' && (this.over += dt) >= (this.r3 ? 7.4 /* (6 s after her eyes shut) */ : this.row.from ? ALONE.ends : SEAM.rests + SEAM.takes + SEAM.off)) { host.wins?.(20000 + 2000 * p.hp); }
    { const s = m.off - MONARCH.asleep - BECKON.first, u = s % BECKON.every; if (!this.row.from && s > 0 && m.perch && m.reached) for (const at of BECKON.pats) if (u >= at && u - dt < at) sound.playLand(0.12); }
    // (the tune sinks with his lids, half at 0.6 s, all of it asleep; on a flower with its ring, and in the dream it stays down)
    sound.sinkMusic(m.has ? 0 : this.off ? 1 : Math.max(m.off > 0.1 ? this.lids : 0, D?.through() ?? 0));
    if (p.hp > 0) { const h = m.hum({ x: p.x, y: p.y, grounded: p.grounded }); sound.monarchHums(h.level, h.close, h.side, this.taking > 0 ? 1 : m.wings({ x: p.x, y: p.y, grounded: p.grounded })); }
    this.look(host);
  }
  /** "Now. Eyes.": till he has once let go, his lids go down a little by themselves and come up again */
  private nod(t: number) { return this.told.now && !this.shuts && this.m.mode === 'comes' ? 0.24 * Math.max(0, Math.sin(t * 8)) : 0; }
  private does(e: MonarchEvent, host: PieceHost) {
    const m = this.m, p = host.player;
    this.log.push({ t: host.t, what: e, near: Math.round(m.near({ x: p.x, y: p.y, grounded: p.grounded })) });
    if (e === 'half' && m.mode === 'comes') this.shuts = true;
    if (e === 'breath') this.woke = true;
    if (e === 'feather') sound.playRoadStep([0, 4, 7][m.up - 1] ?? 0);
    else if (e === 'stands') { sound.playStoneSigh(); this.late = true; }
    else if (e === 'hangs') sound.playLand(0.2);
    else if (e === 'leaves') { sound.playWhoosh(); if (this.late) { this.late = false; this.say(DOT_SAYS.tip, 3); } }
    else if (e === 'help' && (!this.dreams || m.mode === 'carries')) this.say(DOT_SAYS.tip, 3.4);
    else if (e === 'taken') {
      this.swing = 0;
      if (this.dreams) { this.dreams.hangs = null; this.dreams.off = 0; p.grips = undefined; }
      sound.playWhoosh(); this.swung = { x: p.x, y: p.y }; this.feather = [0, 0, 0];
      if (!host.easy) { this.hurt = { amount: 1, fromX: p.x, hold: true }; this.soon = true; this.log.push({ t: host.t, what: 'hurt', near: 0 }); }
    } else if (e === 'down') { const D = this.dreams; host.setDown?.(this.row.start, this.lands(), p.facing as 1 | -1); if (D) { D.hangs = { i: 0, t: 0, bend: 0 }; D.off = 0; } else this.fresh.setBack(); }
    else if (e === 'stirs') sound.playRoadStep(-5);
    else if (e === 'looks') { sound.playStoneHears(); if (this.heard-- <= 0 && !this.word && !this.page) { this.heard = 2; this.say(DOT_SAYS.heard, 3.6); } }
    else if (e === 'moves') { if (m.near({ x: p.x, y: p.y, grounded: p.grounded }) < 700) sound.playWhoosh(); } // (awake he hears her pass)
    else if (e === 'beside' && this.r3) { this.word = null; this.page = { i: m.pages, left: 1.6, up: 0, x: m.x, y: m.y, side: this.side }; sound.playLand(0.3); } // (he hangs there already)
    else if (e === 'beside') { this.word = null; /* (and while she reads nobody else says anything) */ if (this.swing <= 0 || !this.page || this.page.i === m.pages) { this.side = this.holds(p.x < m.x ? -1 : 1); this.swing = 0; this.swung = { x: p.x, y: p.y }; } this.page = { i: m.pages, left: 1.6, up: 0, x: m.x, y: m.y, side: this.side }; sound.playLand(0.3); }
    else if (e === 'page') this.sheets.push({ x: m.x, y: m.y + 72, p: m.pages, t: 0 });
  }
  /** (and the flick that brought him into a flower does not throw him out of it again: half a second) */
  holdsHim() { const h = this.dreams?.hangs, R = this.r3; return this.bringing || this.m.has || (!!h && h.t < 0.5) || (!!R && R.hold !== null && R.held < ROUND.keeps) || this.fresh.holds(); }
  /** (asked before the pieces step: the heart goes first, and only then is he carried, or the last one costs him nothing) */
  hurts() {
    // (a step later: the engine takes no life while a piece still holds him, as a flower does, and the bough he hangs at in round three; in round two his last heart was gone and he played on with none. 12-26)
    if (this.soon) { this.soon = false; return null; }
    const h = this.hurt; this.hurt = null; return h;
  }
  private soon = false; /** he is heard so often yet till Dot says why again: the first time, and every third from then on (the lead, 12-26); where another line stands, the next time */
  private heard = 0;
  /** nobody strikes anybody here: a tap only turns her page, and a thumb that rests on the glass only keeps his eyes open (ENG-W6BASKET's hook) */
  takesTap() { this.m.turn(); const from = BOOK.after + BOOK.opens - BOOK.turn, u = this.book - from; if (u > 0.4 && this.book < BOOK_ENDS - BOOK.shuts) this.book = Math.max(this.book, from + BOOK.leaf * Math.ceil(u / BOOK.leaf)); }
  private get bringing() { return this.brings !== null && this.brings < SEAM.down; }
  /** the second seam goes dark at its very end (0 to 1): the next wood is another place (monarchNights.ts opens it again) */
  get dims() { return Math.max(0, Math.min(1, (this.alone - ALONE.ends + ALONE.dims) / ALONE.dims)); }
  /** the second seam: how long it has gone (s), or -1 */
  private get alone() { return this.m.mode === 'won' && !!this.row.flowers ? this.over : -1; }
  /** where his feet are as she sets him down: on the floor, or hanging in the first flower */
  private lands() { const D = this.dreams; return D ? D.row.blooms[0].y + DREAM.arm : this.row.floor; }
  /** how far she has him off, after the third page: 0, not yet; to 1, she has him in her feet; to 2, gone */
  private get taking() { const u = this.m.mode === 'won' && !this.row.from ? this.over - SEAM.rests : 0; return u <= 0 ? 0 : u < SEAM.takes ? u / SEAM.takes : Math.min(2, 1 + (u - SEAM.takes) / SEAM.off); }
  places(host: PieceHost): boolean {
    const m = this.m, p = host.player;
    if (this.bringing) { const u = this.brings! / SEAM.down, e = 1 - (1 - u) ** 2; Object.assign(p, { x: this.row.start - 20 * (1 - e), y: this.lands() - 430 * (1 - e), vx: 0, vy: 0, drawDx: 0, grounded: true, grips: undefined }); return true; }
    const T = this.taking;
    if (T > 0) {
      this.word = null; // (no word: the lead)
      const a = Math.min(1, T), b = Math.max(0, T - 1), x = this.x1(), to = x < (this.row.x0 + this.row.x1) / 2 ? 1 : -1;
      this.swing = 1 - a * a * (3 - 2 * a); Object.assign(p, { x: x + to * 460 * b * b, y: this.at()!.y + 92 + 130 * a * a - 70 * b * b, vx: 0, vy: 0, grounded: true, facing: -this.side });
      return true;
    }
    if (m.mode === 'carries') {
      // (the heart goes first; and on the last one he goes down where he is: the engine puts nobody back who is being carried)
      if (this.hurt || p.hp <= 0) return false;
      const u = Math.min(1, m.t / MONARCH.carries), e = u * u * (3 - 2 * u), R = this.row;
      Object.assign(p, { x: this.swung.x + (R.start - this.swung.x) * e, y: this.swung.y + (this.lands() - this.swung.y) * e - 120 * Math.sin(Math.PI * u), vx: 0, vy: 0, grounded: true });
      m.x = p.x; m.y = p.y - 88;
      return true;
    }
    // (round three: he hangs himself up, and waits; a flick, and he lets go)
    const R3 = this.r3, h = R3 ? R3.hold : null;
    if (R3 && h !== null && !R3.has && this.held === h && p.vy < -100) { R3.drops(); this.held = null; Object.assign(p, { vy: 60, vx: 0, grounded: false, jumpsLeft: 0 }); return false; }
    if (R3 && h !== null && this.held !== h) { this.held = h; const q = R3.stop(h); this.side = p.x < q.x ? -1 : 1; this.swing = 0; this.swung = { x: p.x, y: p.y }; sound.playLand(0.3); }
    if (h === null) this.held = null;
    if (h === null && m.mode !== 'reads' && m.mode !== 'won') return false;
    // (up beside her in one swing: his feet go up to the bough and hold it, and he is the right way up for her)
    this.swing = Math.min(1, this.swing + 1 / 30 / 0.3);
    const u = this.swing, e = u * u * (3 - 2 * u), x = this.x1(), y = this.at()!.y;
    Object.assign(p, { x: this.swung.x + (x - this.swung.x) * e, y: this.swung.y + (y + 92 - this.swung.y) * e, vx: 0, vy: 0, grounded: true, facing: -this.side });
    return true;
  }
  /** the perch he hangs at */
  private at() { return this.r3 && this.r3.hold !== null ? this.r3.stop(this.r3.hold) : this.m.perch; }
  /** on which side of her there is bough to hang from: his own, but at a bough's very end */
  private holds(s: 1 | -1): 1 | -1 { const q = this.m.perch!, b = this.row.boughs.find((o) => Math.abs(o.y + o.thick - q.y) < 3 && q.x >= o.x0 && q.x <= o.x1), x = q.x + s * MONARCH.apart; return b && (x < b.x0 + 14 || x > b.x1 - 14) ? (-s as 1 | -1) : s; }
  private x1() { return Math.max(this.row.x0 + 30, Math.min(this.row.x1 - 30, this.at()!.x + this.side * MONARCH.apart)); }
  respawn() { this.held = null; this.anew = !this.shuts; if (this.dreams) this.sets = true; this.m.again(); this.word = null; this.page = null; this.lids = this.dream = 0; }
  /** he sees her world as she comes over his head: a little up; hanging, the two of them in the middle */
  private look(host: PieceHost) {
    const m = this.m, p = host.player;
    if (this.dreams && !m.has) return; // (the flowers' own view: pieces/dreamPiece.ts)
    if (m.mode === 'reads' || m.mode === 'won' || this.held !== null) { const q = this.at()!; host.frame({ x0: Math.min(q.x, this.x1()) - 130, x1: Math.max(q.x, this.x1()) + 130, y0: q.y - 60, y1: q.y + 250 }); return; }
    // (while his eyes are shut the view goes over to the two of them, unseen: when he opens them she is in it)
    const q = m.perch, both = !this.r3 && q && (m.mode === 'breath' || (m.mode === 'hangs' && m.asleep));
    if (both) host.frame({ x0: Math.min(p.x - 60, q.x - 60), x1: Math.max(p.x + 60, q.x + 60), y0: Math.min(p.y - 250, q.y - 20), y1: p.y + 60, wide: 1.9, rate: m.mode === 'hangs' ? 9 : 3 });
    else host.frame({ x0: p.x - 170, x1: p.x + 170, y0: p.y - 330, y1: p.y + 60, rate: 3 });
  }
  /** so many boxes of the bar glow now: what he would get for letting go this moment, or has coming to him */
  glows(host: { player: { x: number; y: number; grounded: boolean } }): number { const m = this.m; return m.dares(host.player) ? Math.min(2, m.rest) : m.mode === 'reads' || (m.out && (m.mode === 'hangs' || m.mode === 'breath')) ? Math.min(m.gives, m.rest) : 0; }
  far() { return this.m.pages / this.m.need; }

  /** him: asleep on his feet, his eyes shut; and upside down beside her, his feet on the bough */
  drawHero(c: Ctx, host: PieceHost): boolean {
    const p = host.player, m = this.m;
    // (his last heart: he is not knocked down, for she strikes nobody. She has him in her feet as every other time, and he has nodded off)
    if (p.downed && m.mode === 'carries') return drawHeroSprite(c, { ...p, downed: false, noShadow: true, sleepy: { droop: 3, seat: null } }, host.t);
    if (m.mode === 'reads' || m.mode === 'won' || this.held !== null) { this.hung(c, m.off > 0.2 || this.taking > 0 || (this.alone >= 0 && this.alone < ALONE.off + 0.2) ? { ...p, sleepy: { droop: 3, seat: null } } : p, host.t, p.x, p.y - 92, this.swing); return true; }
    if (this.bringing) return drawHeroSprite(c, { ...p, noShadow: true, sleepy: { droop: 3, seat: null } }, host.t);
    if (this.dreams?.hangs || this.off || m.has || m.off < 0.2 || !p.grounded) return false;
    return drawHeroSprite(c, { ...p, sleepy: { droop: 3, seat: null } }, host.t);
  }
  private hung(c: Ctx, p: PlayerState, t: number, x: number, y: number, u: number) {
    c.save(); c.translate(x, y + 46); c.rotate(Math.PI * u * -this.side); c.translate(0, 46);
    drawHeroSprite(c, { ...p, x: 0, y: 0, vx: 0, vy: 0, grounded: true, noShadow: true, facing: this.side }, t);
    c.restore();
  }

  draw(c: Ctx, layer: PieceLayer, host: PieceHost) {
    this.now = host.t; c.save(); c.lineJoin = c.lineCap = 'round';
    if (layer === 'world') this.wood(c, host);
    else if (layer === 'front') this.dark(c, host);
    else { this.glow(c, host); this.lidded(c, host); this.reads(c, host); }
    c.restore();
  }
  /** in paint, and the paint is there */
  private get paint(): boolean { return !!this.row.painted && art.painted(); }
  /** twigs where she can hang; her, where his light reaches her */
  private wood(c: Ctx, host: PieceHost) {
    const m = this.m, p = host.player, P = this.paint;
    if (P && this.shut) return; // (his eyes are shut for good, and the wood behind them is not seen)
    if (P && !this.row.flowers) { art.hall(c, host.view, host.t, this.row, this.lids * (1 - this.dream)); if (this.r3) for (const q of this.row.perches) art.bed(c, q.x, q.y - 24); } // (round two is the flowers' own picture: pieces/dreamPiece.ts)
    if (this.off) { const S = this.shown, to = S ? Math.sign(S.x - m.x) : 0, k = S && this.touch.t < 2.2 ? Math.min(1, this.touch.t * 6, (2.2 - this.touch.t) * 3) : 0; if (m.over && m.mode === 'settles') { this.her(c, m.x, m.y, { open: 1, flap: host.t * 9, f: m.perch!.x < m.x ? -1 : 1 }); return; } if (m.perch && !m.has) { c.save(); c.translate(m.x, m.y); c.rotate(-0.17 * to * k); c.translate(-m.x, -m.y); this.upside(c, m.x, m.y, { tight: k, looks: to * k, open: m.mode === 'settles' ? 0.9 : m.looks ? 0.75 : 0.3 * m.stir, flap: host.t * (m.looks ? 5 : 9), reads: m.mode === 'hangs' && !m.looks ? m.gives : 0, turns: m.stir > 0 ? 0 : this.turning(host.t), ears: m.ear, f: m.ear }); c.restore(); } return; }
    c.strokeStyle = '#46464e'; c.lineWidth = 6;
    for (const q of this.row.perches) { if (P) { if (Math.abs(q.x - host.view.x - host.view.w / 2) < host.view.w / 2 + 40) art.perch(c, q.x, q.y); continue; } c.beginPath(); c.moveTo(q.x - 16, q.y); c.lineTo(q.x - 9, q.y + 9); c.lineTo(q.x + 9, q.y + 9); c.lineTo(q.x + 16, q.y); c.stroke(); }
    if (m.mode === 'carries') { const D = p.downed; this.her(c, D ? p.x : m.x, D ? p.y - 88 : m.y, { open: 1, flap: host.t * 9, f: -m.side as 1 | -1 }); return; }
    if (this.brings !== null) { const u = Math.max(0, (this.brings - SEAM.down) / SEAM.up); this.her(c, this.bringing ? p.x : this.row.start, (this.bringing ? p.y : this.lands()) - 88 - 460 * u * u, { open: 1, flap: host.t * 9, f: 1 }); }
    // (she lets go of the bough, turns over, and has him)
    if (this.taking > 0) { const T = Math.min(1, this.taking), e = T * T * (3 - 2 * T), q = m.perch!, x = q.x + (p.x - q.x) * e, y = q.y + (p.y - 88 - q.y) * e; c.save(); c.translate(x, y); c.rotate(Math.PI * (1 - e)); this.her(c, 0, 0, { open: e, flap: host.t * 9, f: -this.side as 1 | -1 }); c.restore(); return; }
    const A = this.alone;
    if (A >= 0) {
      const q = m.perch!, to = -this.side, yawn = Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, (A - ALONE.yawns) / (ALONE.looks - ALONE.yawns))))), look = this.side;
      if (A < ALONE.off) {
        // (one foot misses: she swings from the other, and has it again)
        const s = Math.max(0, Math.min(1, (A - ALONE.slips) / (ALONE.off - ALONE.slips))), sw = Math.sin(Math.PI * s) * Math.cos(s * 9) * 0.42 * to;
        c.save(); c.translate(q.x - 7 * to, q.y); c.rotate(sw); c.translate(7 * to, 10 * Math.sin(Math.PI * s)); this.upside(c, 0, 0, { open: s > 0 ? 0.35 * Math.sin(Math.PI * s) : 0, flap: host.t * 14, yawn, f: look, shut: yawn > 0.4 }); c.restore(); return;
      }
      const u = (A - ALONE.off) / (ALONE.ends - ALONE.off), e = Math.min(1, u * 3); c.save(); c.translate(q.x + to * 640 * u * u, q.y + 150 * e - 330 * u * u); c.rotate(Math.PI * to * (1 - e)); /* (away from him) */ this.her(c, 0, 0, { open: e, flap: host.t * 9, f: to as 1 | -1 }); c.restore(); return;
    }
    if (m.mode === 'reads' || m.mode === 'won') { this.upside(c, m.perch!.x, m.perch!.y, { open: 0, flap: 0, reads: m.mode === 'reads' ? m.gives : 0, f: this.side, shut: !!this.r3 && m.mode === 'won' && this.over > 1.4, yawn: this.r3 && m.mode === 'won' ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (this.over - 0.4) / 1.4)))) : 0 }); return; }
    if (this.r3 && m.mode !== 'stands') return; // (on the wing, and tired: awake he never sees her)
    if (m.mode === 'stands') { const u = Math.min(1, m.t * 4, (MONARCH.stands - m.t) * 4), s = -p.facing; this.her(c, p.x + s * (62 + (1 - u) * 170), p.y - 34 + Math.sin(host.t * 4) * 4, { open: 0.75, flap: host.t * 5, f: -s as 1 | -1 }); return; }
    // (eyes open he cannot see her, near as she may hang: only once he has seen her asleep)
    if ((m.mode === 'breath' || m.mode === 'hangs') && m.perch && m.seen) this.upside(c, m.perch.x, m.perch.y, { open: m.mode === 'breath' ? Math.max(m.out ? 0 : 0.6, Math.max(0, (m.t / m.breath - 0.35) / 0.65) * 0.8) : 0, flap: 0, reads: m.out ? m.gives : 0, f: p.x < m.perch.x ? -1 : 1 });
    if (m.mode === 'leaves' && m.perch) { const u = m.t / MONARCH.leaves; this.her(c, m.perch.x + m.side * u * 300, m.perch.y + 60 - u * 30, { open: 1, flap: host.t * 9, f: m.side }); }
  }
  /** her book, under the two of them where the picture is high, beside them where it is wide */
  private reads(c: Ctx, host: PieceHost) {
    const t = this.book - BOOK.after; if (!this.paint || t <= 0 || this.book >= BOOK_ENDS) return;
    const v = host.view, px = v.w / (c.canvas?.clientWidth || v.w), high = v.h > v.w, w = Math.min(high ? v.w * 0.88 : v.w * 0.385, 350 * px), h = w * 0.717, s = t - BOOK.opens, i = Math.max(0, Math.min(2, Math.floor(s / BOOK.leaf))), u = Math.max(0, Math.min(1, (s - i * BOOK.leaf - BOOK.leaf + BOOK.turn) / BOOK.turn));
    const comes = Math.min(1, t / BOOK.opens, (BOOK_ENDS - this.book) / BOOK.shuts), e = comes * comes * (3 - 2 * comes), n = this.m.need, x = high ? v.w / 2 : v.w - w / 2 - 14 * px, y = high ? v.h * 0.64 : (v.h - h) / 2 + 26 * px; // (this layer lies on the glass, not in the wood)
    art.book(c, x, y + (1 - e) * 40 * px, w * (0.86 + 0.14 * e), [0, 1, 2].map((q) => Array.from({ length: n }, (_, j) => pageAt(q * 3, j, this.m.easy))), i < 2 ? i + u * u * (3 - 2 * u) : 2, e, (q) => `600 ${q.toFixed(1)}px 'Outfit', sans-serif`);
  }
  /** which way Dot sits: her back to where he goes; and from her first feather on she looks at who is coming, from whichever side */
  private eyes(p: { x: number; facing: number }): 1 | -1 { const m = this.m; return m.up && (m.mode === 'comes' || m.mode === 'stands') && Math.abs(m.x - p.x) > 24 ? (m.x > p.x ? -1 : 1) : (p.facing as 1 | -1); }
  /** the one thing that is alive in his sleep: she turns her page, by itself: half a second after the dark opens, and every few seconds from then on */
  private turning(t: number) { const u = (t % BECKON.every) / 0.6; return u >= 0 && u < 1 ? u : 0; }
  /** AND SHE WANTS HIM BY HER (the lead, 12-26; a cold player stood asleep for 11 s and nothing changed): every 4 s she looks up from her page and over to him, leans his way and pats the bough beside her, twice.
   *  Out of his reach she unwraps herself and looks over; on the wing she comes a little nearer with a page held out, and goes back. No word. How much of it there is now (0 to 1), and of a pat */
  private beckons(): { k: number; pat: number } {
    const s = this.m.off - MONARCH.asleep - BECKON.first, u = s % BECKON.every; if (this.row.from || s < 0 || u > BECKON.long) return { k: 0, pat: 0 };
    return { k: Math.min(1, u * 5, (BECKON.long - u) * 5), pat: BECKON.pats.reduce((q, at) => Math.max(q, u < at ? 0 : 1 - (u - at) / 0.35), 0) };
  }
  /** thinner by one step after the sixth page */
  private get night() { const k = Math.floor(this.row.from / 3), u = this.alone < 0 ? 0 : Math.max(0, Math.min(1, (this.alone - ALONE.off) / 0.8)); return k === 1 ? DARK[1] + (DARK[2] - DARK[1]) * u : DARK[k]; }
  /** where his feet last stood (px): in the air he is still on his way from there */
  private foot = 0;
  /** the next ledge on his way up for the third page: the nearest one a hop over where he stands; of the shelf only the end he comes to */
  private ledge(p: { x: number; facing: number }): { x0: number; x1: number; y: number } | null {
    const at = this.foot, all = this.row.boughs.filter((o) => o.row !== 1 && o.y < at - 12 && o.y > at - 80), far = (o: { x0: number; x1: number }) => Math.max(o.x0 - p.x, p.x - o.x1, 0); if (!all.length) return null;
    const cost = (o: { x0: number; x1: number }) => far(o) - (((o.x0 + o.x1) / 2 - p.x) * p.facing > 0 ? 90 : 0), /* (as far to either side: the way he looks) */ q = all.reduce((a, b) => (cost(b) < cost(a) ? b : a)); if (q.row === 2) return q;
    return Math.abs(q.x0 - p.x) < Math.abs(q.x1 - p.x) ? { x0: q.x0, x1: q.x0 + 170, y: q.y } : { x0: q.x1 - 170, x1: q.x1, y: q.y };
  }
  /** his own small light, and the dark round it */
  private dark(c: Ctx, host: PieceHost) {
    if (this.off) return;
    const v = host.view, p = host.player, m = this.m, wide = m.has || m.mode === 'stands' || this.brings !== null ? 110 : 0, x = p.x, y = p.y - 60;
    const g = c.createRadialGradient(x, y, LIGHT.whole + wide, x, y, LIGHT.all + wide);
    g.addColorStop(0, `rgba(${C.dark},0)`); g.addColorStop(1, `rgba(${C.dark},${((this.paint ? NIGHT[Math.floor(this.row.from / 3)] ?? 0 : this.night) * (1 - (this.dreams?.through() ?? 0) ** 0.5)).toFixed(3)})`);
    c.fillStyle = g; c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80);
  }
  private glow(c: Ctx, host: PieceHost) {
    const v = host.view; if (this.dream >= 1) return;
    c.save(); c.translate(-v.x, -v.y);
    const m = this.m, p = host.player, t = host.t, R = this.row, flies = m.mode === 'comes' || m.mode === 'stands';
    // fireflies: they go out one after another where somebody passes
    const R3 = this.r3, goal = this.paint && R3 && R3.known === R3.k && !R3.has && (R3.mode === 'comes' || R3.mode === 'hangs') ? R3.stop(R3.k) : null;
    if (this.off) this.where(c, host);
    else for (let i = 0; i < 110; i++) {
      // (after the ninth page they come and sit down on her, one at a time)
      const home = this.r3 && m.mode === 'won' && m.perch ? Math.max(0, Math.min(1, (this.over - 1.8 - (i % 22) * 0.13) / 1.1)) : 0, sits = home * home * (3 - 2 * home), a0 = (i * 2.4) % 6.28;
      const bs = this.dreams?.row.dream, b = bs && i % 3 ? bs[i % bs.length] : null, /* (round two: awake, only they know where the dream has its boughs: most of them sit along one) */ x1 = b ? b[0] + 8 + scatter(i) * (b[2] - 16) : R.x0 + 24 + scatter(i) * (R.x1 - R.x0 - 48), y1 = b ? b[1] - 10 - 8 * scatter(i + 500) : R.floor - 26 - scatter(i + 500) * 640, x = i < 22 || !sits ? x1 + (sits ? (m.x + Math.cos(a0) * (this.paint ? 47 : 26) - x1) * sits : 0) : x1, y = i < 22 && sits ? y1 + (m.y + (this.paint ? 70 : 60) + Math.sin(a0) * (this.paint ? 70 : 46) - y1) * sits : y1;
      if (x < v.x || x > v.x + v.w || y < v.y || y > v.y + v.h) continue;
      const a = flies ? Math.max(0, Math.min(1, (Math.hypot(x - m.x, y - m.y) - 90) / 90)) : 1;
      if (a <= 0) continue;
      // (round three: where she comes next no other light stands in the way of the ring)
      const clear = goal ? Math.max(0, Math.min(1, (Math.hypot(x - goal.x, (y - goal.y - 66) * 0.8) - 95) / 60)) : 1; if (clear <= 0) continue;
      if (this.paint) { art.fly(c, x + Math.sin(t * 0.7 + i) * 5, y + Math.cos(t * 0.9 + i) * 4, a * (0.65 + 0.35 * Math.sin(t * 2 + i)) * (1 - 0.35 * sits) * clear, sits); continue; }
      c.globalAlpha = a * (0.45 + 0.35 * Math.sin(t * 2 + i)); c.fillStyle = C.light; c.beginPath(); c.arc(x + Math.sin(t * 0.7 + i) * 5, y + Math.cos(t * 0.9 + i) * 4, 3.4, 0, 7); c.fill();
    }
    // (he goes on missing her up there: they run up the steps, one after another)
    const below = !this.dreams && !this.r3 && m.pages >= 2 && p.y > R.boughs[0].y + 4 && !m.has;
    // THE WAY UP IS LIGHTS, as in 8-4, never a feather (that is Dot's, and says: stand), never a sign or an arrow (Matt): they run from his feet to the next ledge and gather over it, one ledge at a time, the shelf itself the
    //  last. Out of the picture they run out of it that way
    c.globalAlpha = 1;
    const way = below ? this.ledge(p) : null;
    if (way) {
      const near = Math.abs(way.x0 - p.x) < Math.abs(way.x1 - p.x) ? way.x0 + 12 : way.x1 - 12, mid = (way.x0 + way.x1) / 2, pts = [[p.x, this.foot - 14], [near, this.foot - 14], [near, way.y - 16], [mid, way.y - 16]] as const, len = pts.slice(1).map((q, k) => Math.hypot(q[0] - pts[k][0], q[1] - pts[k][1])), all = len[0] + len[1] + len[2], n = Math.max(6, Math.round(all / 55));
      const lamp = (x: number, y: number, rr: number, al: number) => { if (this.paint) { art.lamp(c, x, y, rr, al); return; } c.fillStyle = C.gold; c.globalAlpha = 0.25 * al; c.beginPath(); c.arc(x, y, rr * 2.8, 0, 7); c.fill(); c.globalAlpha = al; c.fillStyle = C.light; c.beginPath(); c.arc(x, y, rr, 0, 7); c.fill(); };
      for (let i = 0; i < n; i++) { const w = (t * 0.45 + i / n) % 1; let d = w * all, k = 0; while (k < 2 && d > len[k]) d -= len[k++]; const f = len[k] ? Math.min(1, d / len[k]) : 1; lamp(pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f - 4 * Math.sin(t * 5 + i), 4, 0.9 * Math.min(1, w * 6, (1 - w) * 6)); }
      for (let i = 0; i < 5; i++) lamp(way.x0 + ((i + 0.5) * (way.x1 - way.x0)) / 5, way.y - 15 - 4 * Math.sin(t * 3 + i * 1.3), 6, 0.75 + 0.25 * Math.sin(t * 6 + i));
      if (!this.paint) { c.globalAlpha = 0.45; c.fillStyle = C.gold; c.fillRect(way.x0, way.y - 3, way.x1 - way.x0, 5); } c.globalAlpha = 1;
    }
    // where he saw her
    if (m.mode === 'breath' && m.seen && m.perch) {
      const q = m.perch, left = 1 - m.t / m.breath;
      // (thin while he is far off, so that it hides nothing of her; as he comes near it is a ring to jump at)
      const by = Math.max(0, Math.min(1, 1 - (Math.abs(p.x - q.x) - 90) / 200));
      if (this.paint) { if (m.out) art.ring(c, q.x, q.y + 66, 58, 82, Math.max(0, left), host.t, 0.55 + 0.45 * by); }
      else {
      c.strokeStyle = C.line; c.lineWidth = 2.5 + 1.5 * by; c.setLineDash([0.1, 10]); c.beginPath(); c.ellipse(q.x, q.y + 62, 40, 66, 0, 0, 7); c.stroke(); c.setLineDash([]);
      // (her breath, running out round her)
      if (m.out) { c.strokeStyle = C.gold; c.lineWidth = 2 + 4 * by; c.beginPath(); c.ellipse(q.x, q.y + 62, 50, 78, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, left)); c.stroke(); }
      }
    }
    if (this.r3) this.next(c, host);
    // (between the rounds it is dark for a moment)
    const shut = Math.max(this.taking > 1 ? (this.taking - 1.45) / 0.45 : 0, this.brings !== null ? 1 - this.brings / 0.3 : 0);
    if (m.mode !== 'reads' && m.mode !== 'won' && this.held === null) this.bird(c, p.x - p.facing * 3, /* (he crouches as he lands, and she goes down with his head: from the flower to the bough she stood in the air a moment; the lead, 12-26) */ this.dreams?.hangs || p.climbing ? p.y - 82 : headTop(p, host.t).y + 7, this.eyes(p), host);
    else if (this.swing >= 1) this.bird(c, p.x, p.y + 8, m.mode === 'comes' && m.up ? this.eyes(p) : this.side, host);
    else if (this.taking >= 1) this.bird(c, p.x - p.facing * 3, p.y - 82, p.facing as 1 | -1, host);
    if (this.word && this.dream < 0.5 && (this.held !== null || this.off)) this.bubble(c, this.word.text, p.x, p.y + 76, C.word, v); // (he hangs: Dot is under him, and so are her words; and in his dream, where the bat hangs over him, looking up)
    else if (this.word && this.dream < 0.5) this.bubble(c, this.word.text, p.x, p.y - 92 - 66 * Math.max(1, Math.min(1.8, (0.88 * v.w) / (c.canvas?.clientWidth || v.w))), C.word, v, true); // (over the tips of the feathers)
    // (he drops off: the note goes up over the bough, out of his way)
    if (this.page) { const u = this.taking > 0 ? Math.min(1, this.taking * 2) : m.mode === 'reads' || m.mode === 'won' ? 0 : Math.min(1, (1.6 - this.page.left) / 0.25); c.save(); c.beginPath(); /* (it goes out below and comes up above: never across him) */ const off = this.taking > 0; /* (she has him by the feet: it makes room under them, and never comes up over her) */ /* (and above only once she is off: it opened over her face as she let go of the bough; the lead, 12-26) */ this.pale = off ? 1 : u < 0.5 ? 1 - 2 * u : Math.max(0, Math.min(1, this.page.up / 0.12, this.page.left / 0.12)); if (this.pale > 0.02) this.bubble(c, pageAt(this.row.from, this.page.i, m.easy), this.page.x, this.page.y + (off ? 214 + 62 * u : u < 0.5 ? 214 : -76), C.page, v); this.pale = 1; c.restore(); }
    // (and her page over the words, on its way up)
    // (the windows, top right: MonarchToyApp.tsx .mt-pages, 18 px each, 24 from one to the next; on Easy no hearts stand over them)
    for (const s of this.sheets) { const px = v.w / (c.canvas?.clientWidth || v.w), e = s.t * s.t * (3 - 2 * s.t), X = v.x + v.w - (21 + (m.need - s.p) * 24) * px, Y = v.y + (m.easy ? 28 : 62) * px, k = 1 + 0.5 * Math.sin(Math.PI * s.t) - (1 - (18 * px) / 34) * e; c.save(); c.translate(s.x + (X - s.x) * e, s.y + (Y - s.y) * e - 60 * Math.sin(Math.PI * e)); c.scale(k, k); this.sheet(c, 0, 0, 0.5 * Math.sin(Math.PI * s.t)); c.restore(); }
    if (shut > 0) { c.globalAlpha = Math.min(1, shut); c.fillStyle = `rgb(${C.dark})`; c.fillRect(v.x - 40, v.y - 40, v.w + 80, v.h + 80); c.globalAlpha = 1; }
    c.restore();
  }
  /** ROUND THREE, awake: where he saw her going stands on, a ring that runs out as she comes there; out of the picture it is at its edge. And who has gone round twice for nothing sees her light on its way */
  private next(c: Ctx, host: PieceHost) {
    const R = this.r3!, v = host.view, t = host.t;
    if (R.shown && R.mode === 'comes' && this.paint) art.lamp(c, R.x, R.y, 13 + 2 * Math.sin(t * 6), 1);
    else if (R.shown && R.mode === 'comes') { c.globalAlpha = 0.9; c.fillStyle = C.light; c.beginPath(); c.arc(R.x, R.y, 8 + 2 * Math.sin(t * 6), 0, 7); c.fill(); c.globalAlpha = 0.35; c.beginPath(); c.arc(R.x, R.y, 20, 0, 7); c.fill(); c.globalAlpha = 1; }
    if (R.known !== R.k || (R.mode !== 'comes' && R.mode !== 'hangs') || R.has) return;
    const q = R.stop(R.k), left = R.mode === 'comes' ? R.eta / R.flies : 0, x = q.x, y = q.y + 62, ex = x < v.x + 20 ? -1 : x > v.x + v.w - 20 ? 1 : 0, ey = y < v.y + 90 ? -1 : 0;
    if (!ex && !ey && this.paint) { art.ghost(c, q.x, q.y, 0.62); art.ring(c, x, y + 4, 58, 84, left, t); return; }
    if (!ex && !ey) { c.strokeStyle = C.line; c.lineWidth = 3; c.setLineDash([0.1, 10]); c.beginPath(); c.ellipse(x, y, 40, 66, 0, 0, 7); c.stroke(); c.setLineDash([]); c.strokeStyle = C.gold; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 50, 78, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke(); return; }
    const X = Math.max(v.x + 44, Math.min(v.x + v.w - 44, x)), Y = Math.max(v.y + 150, Math.min(v.y + v.h * 0.6, y));
    if (this.paint) { art.spot(c, X, Y, 30); art.ring(c, X, Y, 32, 32, left, t); } else {
    c.fillStyle = 'rgba(38,32,58,0.85)'; c.beginPath(); c.arc(X, Y, 30, 0, 7); c.fill(); c.strokeStyle = C.gold; c.lineWidth = 5; c.beginPath(); c.arc(X, Y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke(); }
    c.save(); c.translate(X, Y - 28); c.scale(0.4, 0.4); this.upside(c, 0, 0, { open: 0, flap: 0, f: 1 }); c.restore();
  }
  /** WHICH FLOWER? How far she hears, and on which side: half a round from her head, just as far as the rule has it (monarch.ts hears). Rings of sound run out from her ear and end at its edge; what lies
   *  under it, and behind her, is plainly outside. As she stirs it fills from her outward; full, she looks up */
  private hearing(c: Ctx, x: number, y: number, t: number) {
    const m = this.m, R = MONARCH.hears, a = m.ear > 0 ? -Math.PI / 2 : Math.PI / 2, half = (r: number) => { c.beginPath(); c.arc(x, y, r, a, a + Math.PI); }, white = m.looks || m.stir > 0.66;
    if (this.paint) {
      const side = m.ear > 0 ? 1 : -1; c.globalAlpha = 1; art.hears(c, x, y, R, side, 0.1, false, 0);
      if (m.stir > 0) art.hears(c, x, y, R * (m.looks ? 1 : m.stir), side, 0.24, !white, 0);
      for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; art.hears(c, x, y, 50 + (R - 50) * u, side, 0.6 * Math.min(1, u * 5), false, 3 - u); }
      art.hears(c, x, y, R, side, 1, !white, m.stir > 0 ? 6 : 4); return;
    }
    c.fillStyle = '#ffffff'; c.globalAlpha = 0.1; half(R); c.closePath(); c.fill();
    if (m.stir > 0) { c.globalAlpha = 0.3; c.fillStyle = white ? '#ffffff' : C.gold; half(R * (m.looks ? 1 : m.stir)); c.closePath(); c.fill(); }
    for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; c.globalAlpha = 0.5 * Math.min(1, u * 5); c.strokeStyle = '#ffffff'; c.lineWidth = 4 - 2 * u; half(50 + (R - 50) * u); c.stroke(); }
    c.globalAlpha = 0.9; c.strokeStyle = white ? '#ffffff' : C.gold; c.lineWidth = m.stir > 0 ? 7 : 4; half(R); c.stroke();
    c.globalAlpha = 1;
  }
  /** ROUND TWO, in his dream: she hangs by a flower and reads, a ring round her for how long yet; and where she is out of the picture, at its edge, on her side, with her notes */
  private where(c: Ctx, host: PieceHost) {
    const m = this.m, v = host.view, t = host.t; if (!m.perch || m.has) return;
    const left = m.mode === 'hangs' ? Math.max(0, 1 - m.t / (MONARCH.readsOn[m.easy ? 'easy' : 'normal'] + (m.misses >= MONARCH.help.after ? 6 : 0))) : 1, x = m.x, y = m.y + 62, out = x < v.x + 20 ? -1 : x > v.x + v.w - 20 ? 1 : 0;
    const S = this.shown;
    if (S) {
      const X = S.x, Y = S.y, hx = m.x, hy = m.y + 100;
      for (let i = 0; i < 6; i++) { const w = ((t * 0.9 + i / 6) % 1); const sx = hx + (X - hx) * w, sy = hy + (Y - hy) * w - 14 * Math.sin(Math.PI * w); if (this.paint) { c.globalAlpha = 1; art.lamp(c, sx, sy, 5, S.a * Math.sin(Math.PI * w)); continue; } c.globalAlpha = S.a * Math.sin(Math.PI * w); c.fillStyle = C.gold; c.beginPath(); c.arc(sx, sy, 5, 0, 7); c.fill(); }
      if (this.paint) { c.globalAlpha = 1; art.shown(c, X, Y, S.open, S.a, t); } else {
      /* (a light in the flower itself, soft and still: no ring round it) */ const gr = c.createRadialGradient(X, Y, 6, X, Y, S.open ? 88 : 48); gr.addColorStop(0, 'rgba(255, 236, 170, 0.85)'); gr.addColorStop(1, 'rgba(255, 236, 170, 0)'); c.globalAlpha = S.a; c.fillStyle = gr; c.beginPath(); c.arc(X, Y, S.open ? 88 : 48, 0, 7); c.fill();
      if (S.open) { c.fillStyle = '#ffe9a8'; for (let k = 0; k < 7; k++) { const a = Math.PI * (0.02 + (0.96 * k) / 6); c.beginPath(); c.ellipse(X + Math.cos(a) * 26, Y - 2 + Math.sin(a) * 15, 9, 20, a - Math.PI / 2, 0, 7); c.fill(); } c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(X, Y - 4, 9, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
    }
    if (m.mode === 'hangs' && x > v.x - 320 && x < v.x + v.w + 320) this.hearing(c, x, m.y + MONARCH.head, t);
    if (!out) { if (m.over && m.mode === 'settles') return; /* (she flies: she has no place yet) */ if (this.paint) art.ring(c, x, y + 4, 58, 86, left, t); else { c.strokeStyle = C.gold; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, 52, 82, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke(); } for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; this.note(c, x + 62 + u * 26, y + 10 - u * 60, 22, 1 - u); } return; }
    const X = out < 0 ? v.x + 44 : v.x + v.w - 44, Y = Math.max(v.y + 150, Math.min(v.y + v.h * 0.6, y));
    if (this.paint) { art.spot(c, X, Y, 32); art.ring(c, X, Y, 34, 34, left, t); } else {
    c.fillStyle = 'rgba(38,32,58,0.85)'; c.beginPath(); c.arc(X, Y, 32, 0, 7); c.fill(); c.strokeStyle = C.gold; c.lineWidth = 6; c.beginPath(); c.arc(X, Y, 32, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); c.stroke(); }
    c.save(); c.translate(X, Y - 30); c.scale(0.42, 0.42); this.upside(c, 0, 0, { open: 0, flap: 0, reads: m.gives, f: -out as 1 | -1 }); c.restore();
    for (let i = 0; i < 2; i++) { const u = (t * 0.5 + i / 2) % 1; this.note(c, X - out * (30 + u * 26), Y - 30 - u * 26, 20, 1 - u); }
  }
  /** his lids over all of it, the fireflies too (so on the last layer of all), and behind them the wood */
  private lidded(c: Ctx, host: PieceHost) {
    const v = host.view; if (this.paint && !this.warm) this.warm = art.warmLids(v.w, v.h);
    // (he sleeps on, and nothing has happened: his lids open a crack by themselves and fall shut again, and not again for 6 s; in round three only after she has been all the way round, for he is reading the map (W8-PITCH-1). Sooner the first time; never while he hangs at a perch, where shut is right. NOTHING IS DRAWN FOR HIS THUMB, no finger,
    //  no ring, no dot: Matt, 10-26 and 10-29; Dot, her feathers and her words, and himself, say it)
    const peeks = this.dream >= 1 && this.held === null && this.r3?.how !== 'on' ? this.m.off - (this.r3 ? this.r3.lap + MONARCH.asleep : this.woke ? 6 : 3.2) : -1, w = peeks > 0 ? Math.max(0, Math.sin(Math.min(1, (peeks % (this.r3 ? this.r3.lap : 6)) / 0.9) * Math.PI)) : 0;
    this.shut = this.dream >= 1 && w <= 0 && !this.row.flowers;
    if (this.dream > 0) this.asleep(c, host, this.dream * (1 - 0.8 * w));
    if (w > 0.02) (this.paint ? art.eyelids : drawEyelids)(c, v.w, v.h, 1 - 0.6 * w);
    // (shut, there is no lid to see any more: the wood is behind it)
    if (this.dream < 1) (this.paint ? art.eyelids : drawEyelids)(c, v.w, v.h, this.lids * (1 - this.dream));
  }
  /** THE WHOLE WOOD, in points of light: every bough, himself, and her. Upright its boughs stand further apart than they do, and as much of it as lies round the two of them */
  private asleep(c: Ctx, host: PieceHost, a: number) {
    const v = host.view, R = this.row, m = this.m, p = host.player, t = host.t, tall = v.h > v.w;
    // (she is drawn where she is, and as she is: hung up, or still on the wing far off, wings open, no page: not yet)
    const R3 = this.r3, hung = !R3 && m.perch && (m.mode === 'settles' || m.mode === 'hangs' || m.mode === 'breath'), end = p.x + (p.x - R.x0 > R.x1 - p.x ? -1 : 1) * 640, q = hung || R3 ? { x: m.x, y: m.y } : { x: Math.max(R.x0 + 80, Math.min(R.x1 - 80, end)) + Math.sin(t * 0.8) * 60, y: R.boughs[0].y - 40 + Math.cos(t * 1.1) * 14 };
    const up = !R3 && !this.dreams && m.pages >= 2 && p.y > R.boughs[0].y + 4 ? this.ledge(p) : null, /* (his way up is in the picture too, on whichever side) */ lo = Math.min(p.x, q.x, up ? up.x0 : Infinity), hi = Math.max(p.x, q.x, up ? up.x1 : -Infinity), across = R3 ? R.x1 - R.x0 + 60 : Math.min(R.x1 - R.x0 + 60, Math.max(tall ? 1150 : 1900, hi - lo + (up ? 160 : 420), Math.abs(q.x - p.x) + 420)), k = v.w / across, ky = tall ? (R3 ? (0.62 * v.h) / (R.floor - R.boughs.reduce((o, q) => Math.min(o, q.y), R.floor) + 90) : k * 1.75) : k * 1.15, mid = Math.max(R.x0 - 30 + across / 2, Math.min(R.x1 + 30 - across / 2, (lo + hi) / 2)), top = Math.min(...R.boughs.map((o) => o.y)), X = (x: number) => v.w / 2 + (x - mid) * k, Y = (y: number) => v.h * (tall ? (R3 ? 0.53 : 0.46) : 0.5) + (y - (R.floor + top) / 2) * ky, big = Math.min(1, (tall ? 2 : 1.7) * k);
    c.globalAlpha = a; if (this.paint) art.lids(c, v.w, v.h, t); else { c.fillStyle = '#05060c'; c.fillRect(0, 0, v.w, v.h); }
    const point = (x: number, y: number, r: number, al: number, f: string) => { if (this.paint) { c.globalAlpha = a; if (r > 3) art.lamp(c, x, y, r, al); else art.point(c, x, y, r, al, f === '#8fd0ff'); return; } c.globalAlpha = a * al; c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    const line = (x0: number, x1: number, y: number, r: number) => { const n = Math.max(2, Math.round((x1 - x0) / 36)); if (this.paint) { c.globalAlpha = 1; art.points(c, X(x0), Y(y), n + 1, (X(x1) - X(x0)) / n, r, t, a, v.w); return; } for (let i = 0; i <= n; i++) if (X(x0 + ((x1 - x0) * i) / n) > -4 && X(x0 + ((x1 - x0) * i) / n) < v.w + 4) point(X(x0 + ((x1 - x0) * i) / n), Y(y), r, 0.55 + 0.25 * Math.sin(t * 1.5 + i + y), C.light); };
    line(R.x0, R.x1, R.floor, 2.2); for (const q of R.boughs) line(q.x0, q.x1, q.y, q.row === 2 ? 1.6 : 2.2);
    if (!R3) { for (const q of R.perches) if (X(q.x) > -4 && X(q.x) < v.w + 4) point(X(q.x), Y(q.y) + 5, 1.8, 0.7, '#8fd0ff'); }
    else {
      // (HER ROUND: a line from stop to stop, a light that runs along it the way she flies; where she goes next, a gold ring that runs out as she comes)
      const n = R3.stops.length;
      for (let i = 0; i < n; i++) { if (R3.passes(i)) continue; /* (where she passes by there is no line to it, and its ring is faint) */ const to = R3.after(i), g = R3.stop(i), h = R3.stop(to), on = R3.mode === 'comes' && to === R3.k; for (let j = 1; j < 14; j++) { const w = j / 14, run = Math.max(0, 1 - Math.abs(((t * 0.45) % 1) - w) * 7); const s = R3.way(g, h, w); point(X(s.x), Y(s.y + 60), (on ? 2 : 1.3) + 1.6 * run, (on ? 0.8 : 0.4) + 0.2 * run, '#8fd0ff'); } }
      for (let i = 0; i < n; i++) { const g = R3.stop(i), next = R3.mode === 'comes' ? i === R3.k : i === R3.then, left = R3.mode === 'comes' ? R3.eta / R3.flies : 1; if (this.paint) { c.globalAlpha = 1; const al = a * (next ? 1 : R3.passes(i) ? 0.2 : 0.7); if (next) art.ring(c, X(g.x), Y(g.y) + 62 * k, 22, 22, left, t, al); else art.lamp(c, X(g.x), Y(g.y) + 62 * k, 7, al); continue; } c.globalAlpha = a * (next ? 1 : R3.passes(i) ? 0.18 : 0.55); c.strokeStyle = next ? C.gold : '#8fd0ff'; c.lineWidth = next ? 4 : 2; c.beginPath(); c.arc(X(g.x), Y(g.y) + 62 * k, next ? 20 : 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (next ? left : 1)); c.stroke(); }
    }
    const u = (t % 2) / 2; if (this.paint) { c.globalAlpha = 1; art.asleepHere(c, X(p.x), Y(p.y) - 40 * big, big, t, a); } else { c.globalAlpha = a * 0.6 * (1 - u); c.strokeStyle = C.light; c.lineWidth = 2; c.beginPath(); c.arc(X(p.x), Y(p.y) - 40 * big, (30 + u * 46) * big * 1.6, 0, 7); c.stroke(); }
    c.globalAlpha = a;
    c.save(); c.translate(X(p.x), Y(p.y)); c.scale(big, big); if (this.held !== null) { this.hung(c, { ...p, sleepy: { droop: 3, seat: null } }, t, 0, -92, 1); this.bird(c, 0, 8, this.side, host); } else { drawHeroSprite(c, { ...p, x: 0, y: 0, vx: 0, vy: 0, grounded: true, sleepy: { droop: 3, seat: null } }, t); this.bird(c, -p.facing * 3, -82, p.facing as 1 | -1, host); } c.restore();
    // (she folds her wings as he goes under, and then her page is out: she stays. Out of one breath's reach they stay open)
    const fold = m.out ? 1 : hung && m.reached ? Math.max(0, Math.min(1, (m.off - MONARCH.asleep + 0.35) / (MONARCH.folds + 0.35))) : 0;
    const B = this.beckons(), to = p.x < q.x ? -1 : 1;
    c.save(); c.translate(X(q.x), Y(q.y)); c.scale(big, big); if (B.k) { if (hung) c.rotate(-0.13 * to * B.k); else c.translate(to * 120 * B.k, 22 * Math.sin(Math.PI * B.k)); }
    if (R3) { if (R3.mode === 'hangs') this.upside(c, 0, 0, { open: 0.5, flap: 0, f: 1 }); else this.her(c, 0, 0, { open: 1, flap: t * 8, f: R3.faces }); }
    else if (m.over && m.mode === 'settles') this.her(c, 0, 0, { open: 1, flap: t * 9, f: m.perch!.x < m.x ? -1 : 1 });
    else if (hung && this.paint && !m.reached) { art.asleepHere(c, 0, 66, 0.8, 0, a * 0.8); this.upside(c, 0, 0, { wrapped: B.k < 0.4, open: 0, flap: 0, looks: to * B.k, f: to }); }
    else if (hung) this.upside(c, 0, 0, { wrapped: !m.reached, open: m.reached ? 0.85 * (1 - fold) : 0, flap: t * 3, reads: m.out ? m.gives : 0, turns: this.turning(m.off - MONARCH.asleep - 0.5), looks: to * B.k, f: to }); else this.her(c, 0, 0, { open: 1, flap: t * 5, reads: B.k > 0.3 ? 1 : 0, looks: to * B.k, f: to });
    if (B.pat > 0 && hung && m.reached && this.paint) art.lamp(c, to * MONARCH.apart, 12, 13, a * B.pat);
    if (m.out || R3) for (let i = 0; i < 3; i++) { const w = (t * 0.4 + i / 3) % 1; this.note(c, 52 + w * 34, 80 - w * 60, 26, 1 - w, a); }
    c.restore();
    // (the third page is one bough up: the lights run up the steps on his side)
    if (up) { for (let i = 0; i < 6; i++) point(X(up.x0 + ((i + 0.5) * (up.x1 - up.x0)) / 6), Y(up.y) - 7 - 2 * Math.sin(t * 4 + i), 3.6, 0.7 + 0.3 * Math.sin(t * 6 - i), C.gold); }
    // (ONCE: HOW ONE GETS TWO. He dreams himself at her ring, eyes open, Dot on him; her feathers go up, and white; right then his eyes go shut, and she is beside him, with two pages. Him, and no pointer)
    if (R3 && R3.how === 'on') {
      const g = R3.stop(R3.howAt), T = R3.howT, left = X(g.x) > v.w / 2, b1 = big * 1.5, x = X(g.x) + (left ? -46 : 46), y = Y(g.y), shut = T > -ROUND.dare + 0.2, n = T > -ROUND.dare ? 3 : ROUND.beats.filter((q) => T > -q).length, pop = Math.max(0, Math.min(1, (T - 0.05) / 0.25));
      c.save(); c.globalAlpha = 0.95; c.translate(x, y); c.scale(b1, b1); const side = this.side; this.side = left ? -1 : 1; this.hung(c, shut ? { ...p, sleepy: { droop: 3, seat: null } } : { ...p, sleepy: undefined }, t, 0, 0, 1);
      if (this.paint) for (const k of [-11, 11]) art.hisEye(c, k, shut ? 63 : 66, 21, shut);
      else if (!shut) for (const k of [-10, 10]) { this.el(c, k, 66, 9.5, 9.5, '#ffffff', C.ink); this.el(c, k - this.side * 2.5, 66, 4, 4.6, C.ink); } else for (const k of [-10, 10]) { c.strokeStyle = C.ink; c.lineWidth = 4.5; c.beginPath(); c.arc(k, 62, 7, Math.PI + 0.3, -0.3); c.stroke(); }
      this.bird(c, this.side * 44, 92, this.side, host, { /* (beside his head: his eyes are what this is about) */ n, white: T > -ROUND.dare }); this.side = side; c.restore();
      if (pop > 0) { const px = Math.max(52, Math.min(v.w - 52, X(g.x))), py = y + 62 * k + (tall ? 88 : 66); if (this.paint) { c.globalAlpha = 1; art.asleepHere(c, px, py, 0.75, 0, pop); art.lamp(c, px, py, 26 * pop, 0.7); } else { c.globalAlpha = 0.35 * pop; c.fillStyle = C.gold; c.beginPath(); c.arc(px, py, 42 * pop, 0, 7); c.fill(); } c.globalAlpha = 1; for (const s of [0, 1]) { c.save(); c.translate(px - 13 + s * 26, py - s * 5); c.scale(1.15 * pop, 1.15 * pop); this.sheet(c, 0, 0, s ? 0.18 : -0.14); c.restore(); } }
    }
    c.globalAlpha = 1;
  }

  // ---- the two of them, gray (SCOUT-W7's sketch, w8-boss-page/game.js, 752e8eb87)
  private el(c: Ctx, x: number, y: number, r: number, s: number, f: string, o?: string) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, s, 0, 0, 7); c.fill(); if (o) { c.strokeStyle = o; c.lineWidth = 2; c.stroke(); } }
  private poly(c: Ctx, ps: ReadonlyArray<readonly [number, number]>, f: string, o?: string) { c.fillStyle = f; c.beginPath(); ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); if (o) { c.strokeStyle = o; c.lineWidth = 2; c.stroke(); } }
  /** hanging from (x, y), head down */
  private upside(c: Ctx, x: number, y: number, o: Look) { if (this.paint) { art.her(c, x, y, o, true, this.now); return; } c.save(); c.translate(x, y); c.rotate(Math.PI); c.translate(-x, -y); this.her(c, x, y, { ...o, ears: -(o.ears ?? 0), looks: -(o.looks ?? 0), f: -o.f as 1 | -1 }); c.restore(); }
  /** upright, her feet at (x, y); `open`: her wings */
  private her(c: Ctx, x: number, y: number, o: Look) {
    if (this.paint) { art.her(c, x, y, o, false, this.now); return; }
    const s = o.open, Y = (h: number) => y - h;
    for (const k of [-1, 1]) {
      const r = 22 + s * 78, h = 70 + s * 18 * Math.sin(o.flap), m = (q: readonly [number, number]) => [x + k * q[0], Y(q[1])] as const;
      this.poly(c, (s > 0.05 ? [[0, 24], [22, 24 - 18 * s], [22 + 12 * s, 26], [22 + 36 * s, 26 - 16 * s], [22 + 48 * s, 34], [22 + 74 * s, 30], [r, h + s * 22], [16 + 40 * s, h + s * 8], [14, 88]] as const : [[0, 22], [12, 16], [r, 34], [r - 4, h], [14, 88]] as const).map(m), C.wing, C.ink);
    }
    this.el(c, x, Y(50), 22, 36, C.fur, C.ink);
    c.strokeStyle = '#3a3a4c'; c.lineWidth = 5; for (const k of [-7, 7]) { c.beginPath(); c.moveTo(x + k, Y(16)); c.lineTo(x + k, Y(1)); c.stroke(); }
    for (const k of [-1, 1]) this.poly(c, [[x + k * 6, Y(108)], [x + k * 20 + (o.ears ?? 0) * 20, Y(134 - 6 * Math.abs(o.ears ?? 0))], [x + k * 22, Y(100)]], C.fur, C.ink);
    this.el(c, x, Y(97), 22, 19, C.head, C.ink); this.el(c, x, Y(91), 11, 8, C.snout);
    if (o.yawn) this.el(c, x, Y(88), 6, 1 + 8 * o.yawn, C.ink);
    for (const k of [-8, 8]) {
      this.el(c, x + k, Y(101), 7, 7, C.eye, '#e9c46a');
      if (o.shut) { c.strokeStyle = C.ink; c.beginPath(); c.moveTo(x + k - 4, Y(101)); c.lineTo(x + k + 4, Y(101)); c.stroke(); } else this.el(c, x + k + (o.looks ? o.looks * 4 : o.f * 1.5), Y(100 + (o.reads ? 2 : 0)), 2.8, 3.2, C.ink);
    }
    if (o.wrapped) { // (from behind: a bundle, two ears; nothing looks at him, and nothing is in her hands)
      this.el(c, x, Y(97), 22, 19, C.fur, C.ink); for (const k of [-1, 1]) this.poly(c, [[x, Y(100)], [x + k * 27, Y(84)], [x + k * 30, Y(50)], [x + k * 14, Y(12)], [x, Y(8)]], C.wing, C.ink); c.strokeStyle = C.ink; c.lineWidth = 2; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * 5, Y(92)); c.quadraticCurveTo(x + k * 20, Y(60), x + k * 8, Y(18)); c.stroke(); } return;
    }
    // (two sheets, one behind the other, if she will read two; one turns over by itself now and then)
    for (let i = (o.reads ?? 0) - 1; i >= 0; i--) { c.save(); c.translate(x + i * 9, Y(72 - i * 8)); if (!i && o.turns) c.scale(Math.max(0.08, Math.abs(Math.cos(Math.PI * o.turns))), 1); this.sheet(c, 0, 0, i * 0.16); c.restore(); }
    if (o.tight) for (const k of [-1, 1]) { c.save(); c.translate(x + k * (30 - 17 * o.tight), Y(70)); c.rotate(k * 0.5); this.el(c, 0, 0, 11, 22, C.wing, C.ink); c.restore(); }
  }
  private sheet(c: Ctx, x: number, y: number, a: number) { if (this.paint) { art.sheet(c, x, y, a); return; } c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = C.page; c.strokeStyle = '#8a8468'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-17, -12, 34, 24, 3); c.fill(); c.stroke(); for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-11, -6 + i * 6); c.lineTo(i ? 11 : 4, -6 + i * 6); c.stroke(); } c.restore(); }
  /** Dot on his head, facing BACKWARD; her three feathers */
  private bird(c: Ctx, x: number, y: number, f: 1 | -1, host: PieceHost, /** as he dreams her: so many feathers up, and white */ as?: { n: number; white: boolean }) {
    const t = host.t, stop = this.feather[2] > 0.5, q = host.player, dares = as ? as.white : this.m.dares({ x: q.x, y: q.y, grounded: q.grounded }), shake = dares ? Math.sin(t * 55) * 4 : 0,
      // (as large to the eye sideways as upright)
      px = (c.canvas?.clientWidth || host.view.w) / host.view.w, big = this.dream > 0 ? 1 : Math.max(1, Math.min(1.8, 0.88 / px));
    if (this.paint) art.dot(c, x, y, f, as ? [0, 1, 2].map((i) => +(as.n > i)) : this.feather, big, dares, t, this.held !== null || !!as);
    else {
    for (let i = 0; i < 3; i++) {
      const u = as ? +(as.n > i) : this.feather[i], bx = x - f * (5 - i * 4) * big, lean = f * (i - 1) * (9 - 1 * u) + shake * (i % 2 ? -1 : 1), len = (5 + 37 * u) * big;
      c.strokeStyle = C.ink; c.lineWidth = (6 + 4 * u) * big; c.beginPath(); c.moveTo(bx, y - 22); c.lineTo(bx + lean, y - 22 - len); c.stroke();
      c.strokeStyle = dares ? '#ffffff' : u > 0.4 ? C.gold : C.dot; c.lineWidth = (3.4 + 3.6 * u) * big; c.beginPath(); c.moveTo(bx, y - 22); c.lineTo(bx + lean, y - 22 - len); c.stroke();
    }
    this.el(c, x, y - 7, 13, 11, C.dot, C.ink); this.el(c, x - f * 6, y - 18, 9, 8.5, C.dot, C.ink);
    // (so near that she looks no more: both wings over her eyes, and all three feathers shake)
    this.poly(c, [[x - f * 13, y - 20], [x - f * 24, y - 16], [x - f * 13, y - 14]], '#f0b04a', C.ink);
    if (dares) for (const k of [-1, 1]) this.el(c, x - f * 8 + k * 5, y - 19, 6.5, 8.5, '#3f93a3', C.ink);
    else { this.el(c, x - f * 8, y - 20, 3.4, 3.8, '#ffffff'); this.el(c, x - f * 9, y - 20, 1.8, 2.2, C.ink); }
    }
    // (she talks all the while, faster and faster; at the third feather she stops)
    if (this.m.mode === 'comes' && !stop && !this.word && this.dream <= 0) {
      const n = this.m.up, w = 52 + n * 12, bx = x - f * 6, by = this.held !== null ? y + 44 : y - 92;
      c.fillStyle = C.word; c.beginPath(); c.roundRect(bx - w / 2, by - 13, w, 26, 12); c.fill();
      c.strokeStyle = C.ink; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= w - 20; i++) { const q = by + Math.sin(i * 0.55 - t * (5 + n * 9)) * (3 + n); if (i) c.lineTo(bx - w / 2 + 10 + i, q); else c.moveTo(bx - w / 2 + 10, q); } c.stroke();
    }
  }
  private note(c: Ctx, x: number, y: number, s: number, a: number, all = 1) { c.globalAlpha = Math.max(0, a) * all; c.fillStyle = '#d9d2ff'; c.font = `700 ${s}px sans-serif`; c.textAlign = 'center'; c.fillText('♪', x, y); c.globalAlpha = all; }
  private pale = 1; private warm = false;
  /** the clock of this picture (s): she breathes and blinks by it */
  private now = 0;
  /** nothing of the wood is seen: his sleep lies over all of it */
  private shut = false;
  private bubble(c: Ctx, text: string, x: number, y: number, fill: string, v: PieceHost['view'], /** `y` is its foot, not its middle */ foot = false) {
    // (never under 17 px on the glass, both ways up)
    const s = Math.max(19, (17 * v.w) / (c.canvas?.clientWidth || v.w)), L = s * 1.26;
    c.font = `700 ${s.toFixed(1)}px 'Outfit', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const most = Math.min(v.w - 60, 15.3 * s), lines = art.lines(c, text, most);
    const w = Math.max(...lines.map((l) => c.measureText(l).width)) / 2 + 14, h = lines.length * L + 14; if (foot) y -= h / 2; const px = v.w / (c.canvas?.clientWidth || v.w); y = Math.min(Math.max(y, v.y + h / 2 + 8 * px), v.y + v.h - h / 2 - 8 * px); const high = y - h / 2 < v.y + 74 * px, /* (as high as the page windows and the menu, it stands clear of them) */ X = Math.max(v.x + w + (high ? 66 * px : 8), Math.min(v.x + v.w - w - (high ? 140 * px : 8), x));
    // (it opens and shuts, box and words as one: faded, the box was seen before its words)
    c.save(); c.translate(X, y); c.scale(this.pale, this.pale); c.translate(-X, -y);
    c.fillStyle = fill; c.strokeStyle = C.ink; c.lineWidth = 2.5; c.beginPath(); c.roundRect(X - w, y - h / 2, 2 * w, h, 12); c.fill(); c.stroke();
    c.fillStyle = C.ink; lines.forEach((l, i) => c.fillText(l, X, y - h / 2 + 7 + L * (i + 0.5)));
    c.restore();
  }
}
