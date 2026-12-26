/**
 * pieces/troopPiece — the night monkeys who play catch with him (8-3 in gray; troop.ts has the rule), on the piece hook. From the catch to the landing he is the piece's own (`places`): his thumbs say two
 * things, a flick up (let go) and a side held (lean the swing). Drawn in gray: rounds, two arms, and the eyes. No stage id, world number or x of its own.
 */
import { FONT_UI } from '../fonts.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { WaterCover } from '../protoArt.ts';
import type { Collectible } from '../types.ts';
import { HANG_DROP } from '../rope.ts';
import { drawMonkey } from '../troopArt.ts';
import { drawCollectible, drawHeroSloth } from '../vectorArt.ts';
import { sound } from '../audio.ts';
import { CHAIN, beatOf } from '../chain.ts';
import { TUG, TugRun } from '../tug.ts';
import { ChainRun, drawLink, holdsAt } from './chainRun.ts';
import { HOLDS, paintBank, paintHis, paintLog, paintNight, nightStands, paintShade, paintTroop, paintSitter, paintTrunk, paintWood, painted } from '../troopPaint.ts';
import { LongHold } from './longHold.ts';
import { LINGERS, TEACH, TROOP, catchNote, caughtBy, eyesOpen, flown, hurl, landsOn, onward, flyStep, leanIn, openFor, handsAt, hangAt, throwAt, wayAt, whirlAt, type Fly, type MonkeyRow, type TroopRow } from '../troop.ts';

/** what happened, for the toy's page and the tests */
export interface TroopLog { t: number; what: 'joins' | 'pale' | 'catch' | 'throw' | 'miss' | 'down' | 'asks' | 'back' | 'set' | 'heave' | 'yank' | 'wins' | 'spared'; who: number }
const BOX = { x0: 0, x1: 0, y0: 0, y1: 0, wide: 1.6 };

/** (in paint) just where his two paws are, for her who has him: in her own turned px */
const hisPaws = (m: { x: number; y: number }, a: number, h: { x: number; y: number }, off: { x: number; y: number }): [{ x: number; y: number }, { x: number; y: number }] => {
  const c = Math.cos(a), s = Math.sin(a), at = (e: number) => { const x = h.x + off.x + e * HOLDS * c - m.x, y = h.y + off.y - e * HOLDS * s - m.y; return { x: x * c - y * s, y: x * s + y * c }; }; return [at(-1), at(1)];
};

export const TROOP_SAYS = { first: 'Flick up: they let go!' } as const;
export class TroopPiece implements StagePiece {
  readonly kind = 'troop'; /** (a fall costs nothing on Easy) */ readonly neverOnEasy = true;
  readonly layers: readonly PieceLayer[] = ['world'];
  /** who has him (-1 none), the swing's phase, how far it leans */
  by = -1;
  phase = 0;
  lean = 0;
  /** in the air: where his hands are */
  fly: Fly | null = null;
  from = -1;
  readonly log: TroopLog[] = [];
  private freeAt: number[];
  /** what is left between its hands and his as it draws him in */
  private off = { x: 0, y: 0 };
  /** who would catch him, let go about now (-1 nobody): it opens its eyes wide and holds up its hands */
  next = -1;
  /** ... and one of the other troop, who holds up its hands too */
  private bait = -1;
  private up: number[];
  private pressed = false;
  private turn = 0;
  private fresh = false;
  /** falls since he last got on, and the furthest he has got */
  private falls = 0;
  /** nobody he may go to is in reach of a plain swing: that one rocks herself from side to side (lean!) */
  private rocks = -1;
  private gloat = 0;
  /** she shows him how to lean (TEACH): how far into it now (s; -1 not), how often she has, and since when he has hung here without leaning */
  private shows = -1;
  private shown = 0;
  private idle = 0;
  /** since when she has him (s): from TEACH.fidgets on she grows impatient, and gives him a shake */
  private held = 0;
  /** how far into a shake she is (s; -1 not) */
  private get shaking(): number { const u = (this.held - TEACH.fidgets) % TEACH.fidgets; return this.by >= 0 && this.held > TEACH.fidgets && u < 0.6 && this.shows < 0 && !this.row.monkeys[this.by].back ? u : -1; }
  private shakes(): number { const u = this.shaking; return u < 0 ? 0 : 0.17 * Math.sin(u * 38) * Math.sin((u / 0.6) * Math.PI); }
  /** he has got on by leaning */
  private knows = false;
  /** what is left of a lean he has let go of (s) */
  private lingers = 0;
  private steer: -1 | 0 | 1 = 0;
  private walked: -1 | 0 | 1 = 0;
  private thumb: -1 | 0 | 1 = 0;
  /** the other troop has had him once: the first throw towards them they always get, whatever the flick (the lead, 12-24) */
  robbed = false;
  private away = 1e9;
  /** still going round over the bough (s left), and which way */
  private whirl = 0;
  private round: 1 | -1 = 1;
  private goesRound = false;
  /** the first of the climb he is on */
  private begun = -1;
  /** how far up the tune of this climb he is (troop.ts catchNote), and who had him last */
  private rung = 0;
  /** (in paint) where he looks */
  private way: 1 | -1 = 1;
  private last = -1;
  /** the last bough he stood on */
  private home: NonNullable<TroopRow['rests']>[number] | undefined;
  /** how high he was a step ago */
  private high = Infinity;
  private seenAt = Infinity;
  private easy = false;
  /** he has flicked a little too soon: it holds on to him till this time at the most, for the moment */
  kept = 0;
  private best = -1;
  private t = 0;
  private readonly least = { up: 1e9, side: 1e9 };
  private cam = { x: 0, y: 0, t: -9 };
  constructor(readonly row: TroopRow, private readonly tall: number, /** (in paint) the way out, drawn over our night */ private readonly out?: { item: Collectible; world: number; mini: number }) { row.monkeys.forEach((m, i) => { if (m.chain) this.chains.set(i, new ChainRun(m, m.chain, 1)); }); this.freeAt = row.monkeys.map(() => -9); this.up = row.monkeys.map(() => 0); }

  private get has(): boolean { return this.by >= 0 || !!this.fly; }
  // (set back with the thumb still down he stands till a fresh one moves him: the engine's own, freshThumb.ts)
  /** the petals on the way of a throw are his (TroopRow.petals) */
  picks(): boolean { return this.has; }
  holdsHim(): boolean { return this.has; }
  carries(): boolean { return this.has; }
  respawn() { this.by = -1; this.tug = null; this.fly = null; this.next = -1; this.home = undefined; }

  /** how far he hangs out now */
  private angle(): number { return this.shows >= 0 ? this.side() * TEACH.far * Math.sin((this.shows / TEACH.slow) * Math.PI) : this.whirl > 0 ? this.round * whirlAt(1 - this.whirl / TROOP.whirl, (Math.PI * 2) / this.beat) : hangAt(this.phase, this.lean) + this.shakes(); }
  /** which side the one he has to reach is */
  private side(): 1 | -1 { return this.rocks >= 0 && this.row.monkeys[this.rocks].x < this.row.monkeys[this.by].x ? -1 : 1; }
  /** the chain she is the first of (chain.ts): each that has been begun, by her place in the row; the one he hangs from now; and the one that has let go of the bough with him, whole */
  private readonly chains = new Map<number, ChainRun>();
  private get chain(): ChainRun | undefined { return this.by >= 0 && this.row.monkeys[this.by].chain ? this.chains.get(this.by) : undefined; }
  private fullAt = -1;
  private whole: { n: number; a: number } | null = null;
  /** ... and on without him, once he has come down: where the hands of the first of them were then, how fast they went, and where the others hung behind them (t: when) */
  private gone: { x: number; y: number; vx: number; vy: number; way: Array<{ x: number; y: number }>; n: number; t: number } | null = null;
  /** the picture goes over to where the whole chain will come down, once, and back (s since) */
  private sees = -1;
  /** somebody holds up her hands, or reaches, for him: the one thing to flick at */
  get tease(): boolean { return !!this.chain?.tease; }
  get cue(): boolean { return this.by >= 0 && (this.next >= 0 || !!this.chain?.asks || !!this.tug?.asks); }
  /** the lean that belongs to a flick kept; and she has held on to him once already, this time */
  private keptLean: -1 | 0 | 1 = 0;
  private spared = 0;
  /** thrown without a lean by one from whom only a lean gets him on; and how often that ended in nothing, by whom */
  private plain = false;
  private nothing: Record<number, number> = {};
  /** the jump that brought him into her hands is no flick (SCOUT-W7, 12-25: it used up her one patience before he had done anything) */
  private jumped = 0;
  /** when he flicked last, and the flick that brought him to who has him (TROOP.second) */
  private flicked = -9;
  private brought = -9;
  private readonly longHold = new LongHold();
  /** THE PALE ONE HAS HAD HIM SO OFTEN THAT SHE CAN NOT ANY MORE: from then on she laughs, both hands over her mouth, and he goes by (the chain's pale ones do it too, chain.ts tires). Nobody says so */
  private readonly had: number[] = [];
  private rowsNow: MonkeyRow[] | null = null;
  private tired(i: number): boolean { return !!this.row.monkeys[i].back && !this.row.monkeys[i].tugs && (this.had[i] ?? 0) >= TROOP.tires && this.by !== i; }
  /** everybody as they are now: who laughs too hard catches nobody */
  private get rows(): readonly MonkeyRow[] { return this.rowsNow ?? this.row.monkeys; }
  /** the friend he is to go to hangs far across, or only a lean gets him there: which way (0: neither). Who has fallen in this climb, or been thrown back, has it so on every one of them */
  private wideTo(on: readonly number[]): -1 | 0 | 1 { const m = this.row.monkeys[this.by], k = on.find((q) => !this.row.monkeys[q].back); if (k === undefined) return 0; const dx = this.row.monkeys[k].x - m.x; return Math.abs(dx) >= TROOP.far || this.rocks >= 0 || this.falls > 0 ? (dx < 0 ? -1 : 1) : 0; }
  /** where only his own lean gets him on: how, said while he only hangs there, and at once if he has fallen from here or she has just held on to him. In words: nothing is ever drawn on the glass (Matt, 10-26) */
  get tells(): string | null { const m = this.row.monkeys[this.by]; return m?.does && this.row.help && this.rocks >= 0 && !this.thumb && this.idle <= m.does && (this.idle >= TEACH.fidgets || this.falls > 0 || this.spared > 0) ? this.row.help : null; }
  /** two have him at once (tug.ts); and whose tugs he has won */
  private tug: TugRun | null = null;
  private readonly won = new Set<number>();
  private say(what: TroopLog['what'], who: number) { this.log.push({ t: this.t, what, who }); }
  private take(i: number, hx: number, hy: number, dir: number) {
    const m = this.row.monkeys[i];
    this.by = i; this.fly = null; this.next = -1; this.fresh = true; this.gloat = 0; this.walked = this.thumb; this.kept = 0; this.spared = 0; if (m.back) this.had[i] = (this.had[i] ?? 0) + 1; this.lean = 0; this.shows = -1; this.shown = 0; this.idle = this.held = 0; this.lingers = 0; this.phase = dir > 0 ? 0 : Math.PI;
    const then = this.row.monkeys[onward(this.row.monkeys, i)[0]];
    this.round = dir > 0 ? 1 : -1; this.whirl = then && !m.first && !m.back && Math.sign(then.x - m.x) === this.round && Math.abs(then.x - m.x) > 300 ? TROOP.whirl : 0;
    this.goesRound = this.whirl > 0;
    if (m.chain) this.chains.set(i, new ChainRun(m, m.chain, dir));
    this.tug = m.tug && !this.won.has(i) ? new TugRun(m, this.row.monkeys[i + 1].x > m.x ? 1 : -1, m.tug, this.easy ? 1.2 : 1) : null;
    this.sees = this.fullAt = -1;
    const h = this.tug?.at() ?? this.chain?.at() ?? handsAt(m, hangAt(this.phase, 0));
    const on = onward(this.row.monkeys, i), far = on.find((k) => !this.row.monkeys[k].back && !this.row.monkeys[k].sits);
    this.rocks = far !== undefined && !Array.from({ length: 40 }, (_, k) => flown(this.rows, i, throwAt(m, (k / 40) * Math.PI * 2, 0), 0).by).some((q) => on.includes(q)) ? far : -1;
    this.off.x = hx - h.x; this.off.y = hy - h.y;
    if (m.first) this.begun = i;
    // (what he has missed counts for the whole of this climb, and is forgotten at the next)
    if (i > this.best) { this.best = i; if (m.first) this.falls = 0; }
    // (her hands have him: the next note up; back at one he had, a step down; and the pale one laughs)
    this.rung = m.first ? 0 : Math.max(0, this.rung + (i > this.last ? 1 : -1)); this.last = i;
    this.say('catch', i); if (m.back) sound.playKnock(); else sound.playRoadStep(catchNote(this.rung));
  }

  /** in the level Dot says the few words, each as its moment comes: the first catch, a lean she has not seen him try, the pale one's second time */
  private readonly told = new Set<string>();
  private spoke: string | null = null;
  private speaks(host: PieceHost) {
    const say = this.tells ?? (this.by === 0 && !this.log.some((l) => l.what === 'throw') ? TROOP_SAYS.first : this.by >= 0 ? this.sayNow() : null), again = say !== null && say === this.tells;
    if (say && say !== this.spoke && (again || !this.told.has(say))) { this.told.add(say); host.say?.(say); }
    this.spoke = say;
  }
  /** the few words that belong to whoever has him now */
  private sayNow(): string | null { return (this.row.words ?? []).find((w) => this.by === w.at && (!w.robbed || this.robbed) && (this.rocks < 0 || this.knows || this.shown >= TEACH.times))?.text ?? null; }
  step(dt: number, host: PieceHost) {
    if (this.row.level) this.speaks(host);
    this.t = host.t; this.easy = host.easy;
    this.high = this.seenAt; this.seenAt = host.player.y;
    const p = host.player, rows = this.rows, thumb = host.held ?? { steer: 0, jump: false }, flick = thumb.jump && !this.pressed && this.jumped <= 0; this.jumped = Math.max(0, this.jumped - dt);
    this.pressed = thumb.jump; this.thumb = thumb.steer; if (flick) this.flicked = host.t;
    // (who only hangs there is told; not where two pull at him: there every flick counts)
    if (this.row.level) this.longHold.step(dt, host, this.by >= 0 && !this.tug ? `m${this.by}` : null, this.chain?.on ?? 0, flick);
    for (const [i, c] of this.chains) if (i !== this.by && c.on) c.phase += c.w * dt;
    if (this.by >= 0) {
      const m = rows[this.by], w = (Math.PI * 2) / this.beat;
      if (this.chain) return this.chainStep(this.chain, dt, host, flick);
      if (this.tug) {
        const g = this.tug, had = g.asks, what = g.step(dt, flick), k = Math.exp(-TROOP.draw * dt); this.off.x *= k; this.off.y *= k; this.next = this.bait = -1;
        if (g.asks && !had) this.log.push({ t: host.t, what: 'asks', who: this.by });
        if (what) { this.say(what, this.by); if (what === 'heave') sound.playRoadStep(catchNote(this.rung + g.heaves)); else sound.playKnock(); }
        // (the pale one lets go: he is hers, and swings over to her side first)
        if (g.won) { const q = g.at(), i = this.by; this.won.add(i); this.tug = null; this.say('wins', i); this.rung = Math.max(0, this.rung - 1); this.take(i, q.x, q.y, -g.dir); }
        return this.hold(host, dt);
      }
      // (she has to show him, or do it for him; TEACH)
      // (a catch ends the old lean, and the thumb he walked under her with is none: where a plain throw does it, a thumb still held to the side counts again once it has been let go)
      if (this.walked && (thumb.steer !== this.walked || this.rocks >= 0)) this.walked = 0;
      const side = this.walked ? 0 : thumb.steer || (this.kept > 0 ? this.keptLean : 0); // (a flick that waits for its moment keeps the lean it was made with: his thumb has done its part)
      if (side || this.rocks < 0) { this.idle = 0; if (this.shows >= 0) { this.phase = this.side() > 0 ? 0 : Math.PI; this.shows = -1; } } else this.idle += dt;
      this.held += dt;
      // (whoever has been thrown into nothing from her twice, his thumb never on that side: she leans out for him at once. A thumb that flicks without waiting never saw her do it, and was lost here again and again)
      const hers = this.shows < 0 && this.idle > ((this.nothing[this.by] ?? 0) >= TROOP.twice ? 0.3 : m.does ?? TEACH.does);
      if (side) this.lingers = LINGERS; else this.lingers = Math.max(0, this.lingers - dt);
      this.steer = side || (hers ? this.side() : 0);
      // (the lean `s` from now: it grows while a thumb holds it, stays a little after, and goes)
      const later = (s: number) => (this.steer ? leanIn(this.lean, 1, s) : leanIn(this.lean, 0, Math.max(0, s - this.lingers)));
      if (this.shows >= 0 && (this.shows += dt) >= TEACH.slow) { this.shows = -1; this.shown++; this.phase = this.side() > 0 ? Math.PI : 0; }
      if (this.shows >= 0) { this.next = this.bait = -1; if (!flick) return this.hold(host, dt); this.shows = -1; this.phase = this.side() > 0 ? 0 : Math.PI; }
      const before = this.phase;
      this.lean = later(dt);
      const ph = (s: number) => this.phase + w * Math.max(0, s - this.whirl);
      if (this.whirl > 0) this.whirl = Math.max(0, this.whirl - dt); else this.phase = (this.phase + w * dt) % (Math.PI * 2);
      // (as he comes through the middle on his way to that side)
      const mid = this.side() > 0 ? this.phase < before : before < Math.PI && this.phase >= Math.PI;
      if (this.rocks >= 0 && mid && !this.knows && this.shown < TEACH.times && this.idle > 0.3 && !hers && this.lean < 0.1) { this.shows = 0; this.phase = this.side() > 0 ? 0 : Math.PI; }
      const k = Math.exp(-TROOP.draw * dt);
      this.off.x *= k; this.off.y *= k;
      const heard = this.next;
      // (the other troop: it has its fun, and back he goes; his thumb has no say)
      if (m.back) {
        if ((this.gloat += dt) < TROOP.gloats) return this.hold(host, dt);
        const up = m.lifts && this.steep > TROOP.high && this.log.some((l) => l.what === 'back' && l.who === this.by) ? m.lifts : undefined;
        const to = rows[this.from], a = handsAt(m, hangAt(this.phase, 0)), s = up ? TROOP.liftIn : TROOP.backIn, x = up?.x ?? to.x, y = up ? up.y - HANG_DROP : to.y + TROOP.L;
        this.fly = { x: a.x, y: a.y, vx: (x - a.x) / s, vy: (y - a.y) / s - (TROOP.g * s) / 2 };
        const me = this.by; this.freeAt[me] = host.t + 1.2; this.freeAt[this.from] = 0; this.woken = { i: this.from, till: host.t + 1.6 }; this.by = -1; this.next = -1; this.turn = 0; this.from = me; this.falls++; if ((this.had[me] ?? 0) >= TROOP.tires) this.rowsNow = this.row.monkeys.map((q, k) => (k === me || (q.back && this.tired(k)) ? { ...q, asleep: true } : q)); this.say('back', me); sound.playWhoosh();
        return this.hold(host, dt);
      }
      // (only one further on asks for him: the one he came from still catches him, and says nothing)
      this.next = this.bait = -1;
      const on = onward(rows, this.by), goes = (s: number) => hurl(rows, this.by, ph(s), later(s), host.t + s);
      let soon = 1;
      for (const u of [0, 0.25, 0.5, 0.75, 1]) {
        const s = (u * this.warns * this.beat) / TROOP.T;
        if (s < this.whirl) continue;
        const by = goes(s).by;
        if (by < 0 || !on.includes(by)) continue;
        // (and it lasts: she does not call for one that is over before a thumb is there, as her eyes shut again)
        if (rows[by].back) this.bait = by; else if (this.next < 0 && (!rows[by].dozes || goes(s + 0.07).by === by)) { this.next = by; soon = u; }
      }
      // (he is caught in the very middle of a moment: nobody holds up hands for that one, there is no time to see them; whoever is quick may have it all the same)
      // (nor for one that has come up at short notice, as his lean grows or eyes open: a slow thumb was late for it every time)
      if (this.next < 0) this.fresh = false; else if (this.fresh || (heard < 0 && soon < 0.9)) { this.fresh = true; this.next = -1; }
      if (this.next >= 0 && heard < 0) this.log.push({ t: host.t, what: 'asks', who: this.next });
      const now = hurl(rows, this.by, this.phase, this.lean, host.t), nowTo = this.whirl > 0 ? -1 : now.by, lands = on.includes(nowTo) && !rows[nowTo].back;
      const wide = this.wideTo(on);
      if (flick && !lands && !on.includes(nowTo)) {
        // (is there a moment coming, soon enough? then: wait ... now. On a WIDE throw anywhere in this half swing, on the way there: Matt flicked through the bottom of it, and flew off sideways)
        const half = wide ? ((((wide > 0 ? Math.PI / 2 : Math.PI * 1.5) - this.phase) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) : 9, there = this.falls > 0 ? (Math.PI * 2) / w + 0.05 : half <= Math.PI ? (half + TROOP.late * Math.PI * 2) / w : 0; // (who has fallen in this climb already: the next moment, whenever it comes)
        const keeps = Math.max(there, this.next >= 0 ? Math.max(TROOP.keeps, (this.warns * this.beat) / TROOP.T + 0.05) : TROOP.keeps); /* (whoever has been called may answer at once, however slowly they swing by now) */
        for (let s = 0.05; s <= keeps && !this.kept; s += 0.05) { if (s < this.whirl) continue; const q = goes(s).by; if (on.includes(q) && !rows[q].back) { this.kept = host.t + s + 0.1; this.keptLean = side; } }
      }
      // (kept: not on the very first edge of the moment, but a twentieth of a second into it)
      const well = lands && goes(0.05).by === nowTo;
      const late = this.kept > 0 && !well && host.t > this.kept && !this.whirl, goesNow = this.kept ? well || late : flick && !this.whirl;
      // (who really has him then: the pale one who laughs too hard catches nobody, he flies by her)
      const who = goesNow && nowTo >= 0 && this.tired(nowTo) ? landsOn(rows.map((q, k) => (this.tired(k) ? { ...q, asleep: true as const } : q)), this.by, now.fly, host.t) : nowTo;
      // (a wide one, and it would go into nothing, or down to those of the climb he has come from (SCOUT-W7, 12-26: the reckoning called them somebody, and he fell): the first time she holds on to him and swings on, a little wider for his trouble; the second time he has his way; who has fallen here already, the third)
      const nobody = goesNow && !(on.includes(who) || (who > this.by && rows[who]?.back)); // (a pale one of the climb below is nobody: SCOUT-W7, from the 36th)
      // (the second half of the flick that brought him: nothing. Nor does she let go at a moment she has waited for with him and that did not come: his flick was only too early)
      if (nobody && (this.kept > 0 || this.flicked - this.brought < (host.easy ? TROOP.secondEasy : TROOP.second))) this.kept = 0;
      else if (nobody && wide && this.spared < (this.falls > 0 ? 2 : 1)) { this.spared++; this.kept = 0; this.brought = this.flicked; sound.playWhoosh(); this.say('spared', this.by); }
      else if (goesNow) {
        this.kept = 0;
        this.fly = now.fly;
        // (from where he hangs, still a little off her hands if she has only just taken him; but never if just that would cost him the catch)
        const from = { ...now.fly, x: now.fly.x + this.off.x, y: now.fly.y + this.off.y }; if (nobody || landsOn(rows, this.by, from, host.t) === nowTo) this.fly = from;
        if (this.rocks >= 0 && lands && (side || this.lingers > 0)) this.knows = true;
        this.brought = this.flicked; this.away = 1e9; this.from = this.by; this.freeAt[this.by] = host.t + TROOP.after; this.by = -1; this.next = -1; this.turn = 0;
        this.plain = this.rocks >= 0 && !side; // (only a lean gets him on from her, and there was none)
        this.steep = Math.abs(hangAt(this.phase, this.lean)); this.say('throw', this.from); sound.playWhoosh();
      }
    } else if (this.fly) {
      const q = this.fly, y0 = q.y + HANG_DROP;
      // (in the same small steps as it is foretold in, troop.ts flown)
      this.turn += dt;
      let by = -1;
      for (let k = Math.max(1, Math.round(dt * 60)), n = k; n > 0 && by < 0; n--) { flyStep(q, dt / k); by = caughtBy(rows, q, (i) => host.t >= this.freeAt[i] && this.awake(i, host.t)); }
      if (q.x < 30) { q.x = 30; q.vx = Math.abs(q.vx) * 0.3; }
      // (their first: he goes by, low and early as he may, and a very long arm comes down)
      const pale = this.robbed ? -1 : onward(rows, this.from).find((k) => rows[k].back) ?? -1;
      if (pale >= 0 && Math.sign(q.vx) === Math.sign(rows[pale].x - rows[this.from].x)) { const d = Math.hypot(q.x - rows[pale].x, q.y - rows[pale].y - TROOP.L); if (by === pale || d > this.away) by = pale; this.away = d; }
      if (by >= 0 && rows[by].back) this.robbed = true;
      const y1 = q.y + HANG_DROP, floor = q.vy > 0 ? host.platforms.find((f) => !f.broken && q.x > f.x && q.x < f.x + f.width && f.y >= y0 - 1 && f.y <= y1) : undefined;
      if (by >= 0) this.take(by, q.x, q.y, q.vx);
      // (never while somebody or a bough further on still has him: leaned, he comes down faster than that, and was given up a tenth of a second too soon; ENG-BOTS2, 12-26)
      else if (floor || (q.vy > 900 && landsOn(rows, this.from, q, host.t) < 0)) {
        // (down: on something, or past every hand: he falls as ever from here)
        Object.assign(p, { x: q.x, y: floor ? floor.y - 1 : y1, vx: floor ? 0 : q.vx, vy: floor ? 40 : q.vy, hanging: false });
        if (floor && rows.some((m) => m.sits && Math.abs(q.x - m.x) <= m.sits + 40 && Math.abs(floor.y - m.y) < 4)) this.falls = 0; else this.falls++;
        if (this.whole && floor) this.gone = { x: q.x, y: q.y, vx: q.vx, vy: q.vy, way: this.strung(q.x, q.y, this.wholeAt(), this.whole.n, host.t).at, n: this.whole.n, t: host.t };
        this.whole = null;
        this.fly = null; this.say(floor ? 'down' : 'miss', this.from);
        if (this.plain) this.nothing[this.from] = (this.nothing[this.from] ?? 0) + 1;
        const h = floor ? undefined : this.home;
        if (h) return this.sets(h, host);
      }
    } else {
      // (lost: back at once to the last bough he stood on)
      if (p.grounded) this.home = (this.row.rests ?? []).find((q) => Math.abs(q.y - p.y) < 6 && p.x > q.x0 - 24 && p.x < q.x1 + 24) ?? this.home;
      // (put down far below by something else, a flag or a fresh start: nobody falls so far in one step. The bough he had is not his any more, or he would be lifted up to it)
      if (p.y - this.high > TROOP.lost + 200) this.home = undefined;
      const h = this.home;
      if (h && !p.grounded && p.y > h.y + TROOP.lost) { this.fly = null; return this.sets(h, host); }
      // (the first of them reaches down for him as he comes under it)
      const i = rows.findIndex((m, k) => m.first && host.t >= this.freeAt[k] && eyesOpen(m, host.t) && Math.hypot(p.x - m.x, p.y - HANG_DROP - (m.y + TROOP.L)) < TROOP.scoop && Math.abs(p.x - m.x) < 46);
      // (it winds up first: back, and then on)
      if (i >= 0) { this.take(i, p.x, p.y - HANG_DROP, rows[i + 1] && rows[i + 1].x < rows[i].x ? 1 : -1); this.walked = host.steer ?? 0; this.jumped = TROOP.jumped; }
    }
    this.hold(host, dt);
  }
  /** in the chain: a flick grabs the next one on; and when they are all on, it lets go */
  private chainStep(c: ChainRun, dt: number, host: PieceHost, flick: boolean) {
    const rows = this.row.monkeys, k = Math.exp(-TROOP.draw * dt), full = c.full, t = host.t;
    this.off.x *= k; this.off.y *= k;
    const heard = this.cue;
    const got = c.step(dt, flick && !full, t);
    if (got === 'on') sound.playRoadStep(catchNote(++this.rung)); else if (got) { this.rung = Math.max(0, this.rung - 1); sound.playKnock(); }
    if (got) this.log.push({ t, what: got === 'on' ? 'joins' : 'pale', who: got === 'on' ? c.on : c.on + 1 });
    // (over to where they will come down, and back, while the last one is still climbing on)
    if (c.row.all && c.on === c.row.joins.length && this.sees < 0) this.sees = 0; else if (this.sees >= 0) this.sees += dt;
    this.next = -1;
    if (full) {
      const on = onward(rows, this.by), to = (s: number) => flown(rows, this.by, c.throwIn(s), t + s, 4.5).by;
      const looks = this.sees >= 0 && this.sees < CHAIN.looks;
      if (!looks) for (const s of [0, 0.25, 0.5, 0.75, 1]) { const by = to(s * TROOP.sees); if (on.includes(by)) { this.next = by; break; } }
      // (nobody asks for a moment that is half gone as she grabbed on, or as the picture came back: whoever is quick may have it all the same)
      if (this.fullAt !== this.by) { this.fullAt = this.by; this.fresh = true; }
      if (looks) this.fresh = true; else if (this.next < 0) this.fresh = false; else if (this.fresh) this.next = -1;
      const lands = on.includes(to(0));
      // (a chain never drops him: a flick at the wrong moment is one more push, and they swing wider)
      if (flick && !lands) { if (this.next >= 0) this.kept = t + (TROOP.sees * 1.25 * beatOf(c.on + 1)) / TROOP.T; else if (!looks) for (let s = 0.05; s <= TROOP.keeps && !this.kept; s += 0.05) if (on.includes(to(s))) this.kept = t + s + 0.12; if (!this.kept) c.pump(); }
      if (this.kept && t > this.kept) this.kept = 0;
      if (!looks && lands && (this.kept ? on.includes(to(0.05)) : flick)) {
        this.kept = 0;
        this.fly = c.throwIn(0); this.fly.x += this.off.x; this.fly.y += this.off.y;
        if (c.row.all) { this.whole = { n: c.on + 1, a: c.at().a }; c.gone = true; }
        this.away = 1e9; this.from = this.by; this.freeAt[this.by] = t + TROOP.after; this.by = -1; this.next = -1; this.turn = 0;
        this.steep = Math.abs(hangAt(this.phase, this.lean)); this.say('throw', this.from); sound.playWhoosh();
      }
    }
    if (this.cue && !heard) this.log.push({ t, what: 'asks', who: this.next >= 0 ? this.next : c.on });
    this.hold(host, dt);
  }
  /** whose hands are up, and the picture */
  private hold(host: PieceHost, dt: number) {
    const rows = this.rows;
    rows.forEach((_, i) => { const want = (i === this.next || i === this.bait) && this.by >= 0 || (this.fly && i !== this.from && flown(rows, this.from, this.fly, host.t, this.fly.g ? 4.5 : 1.6).by === i) ? 1 : 0; this.up[i] += (want - this.up[i]) * Math.min(1, dt * 14); });
    this.look(host);
  }

  /** one swing there and back, for him now (s) */
  get beat(): number { return TROOP.T * (this.easy ? TROOP.easy : 1) * Math.min(TROOP.slowest, TROOP.slow ** this.falls); }

  /** how long before the moment they ask for him (s) */
  private get warns(): number { return this.falls > 0 || this.easy ? TROOP.sees : this.row.monkeys[this.begun]?.sees ?? TROOP.sees; }

  /** the picture holds him, the bough he hangs from, and whoever is a throw away */
  private look(host: PieceHost) {
    if (!this.has) return;
    const rows = this.row.monkeys, m = rows[this.by >= 0 ? this.by : this.from], p = host.player;
    BOX.x0 = m.x - 226; BOX.x1 = m.x + 226; BOX.y0 = Math.min(m.y - 10, p.y - 110); BOX.y1 = Math.max(m.y + TROOP.L + 95, p.y + 6);
    const c = this.chain, open = c || this.whole ? 2.1 : 1.6;
    if (c) {
      const R = (Math.min(c.row.joins.length + 1, c.on + 1.8)) * CHAIN.link;
      BOX.x0 = m.x - Math.max(226, R * 0.84 + 72); BOX.x1 = m.x + Math.max(226, R * 0.84 + 72); BOX.y0 = m.y - 30; BOX.y1 = m.y + R + 110;
    }
    if (this.tug) { const e = m.x + (this.tug.dir * TUG.apart) / 2; BOX.x0 = e - 250; BOX.x1 = e + 250; }
    if (this.whole) { BOX.x0 = p.x - 330; BOX.x1 = p.x + 330; BOX.y0 = p.y - 420; BOX.y1 = p.y + 330; }
    // (over to where they will come down, and back: a leap may be hard, never blind)
    if (c && this.sees > 0.35 && this.sees < CHAIN.looks - 0.55) { const q = rows[onward(rows, this.by)[0]]; BOX.x0 = q.x - 260; BOX.x1 = q.x + 260; BOX.y0 = q.y - 420; BOX.y1 = q.y + 120; }
    BOX.wide = open;
    // (round over the bough with him: there is room over it from the first)
    if (this.goesRound) BOX.y0 = Math.min(BOX.y0, m.y - 215);
    // (everyone he may go on to from here)
    if (!(c && (c.row.all || !c.full)) && !this.whole) for (const k of onward(rows, rows.indexOf(m))) { const q = rows[k]; BOX.x0 = Math.min(BOX.x0, q.x - (q.sits ? q.sits : 60)); BOX.x1 = Math.max(BOX.x1, q.x + 70); BOX.y0 = Math.min(BOX.y0, q.y - (q.sits ? 110 : 16)); }
    if (this.fly) { BOX.x0 = Math.min(BOX.x0, p.x - 50); BOX.x1 = Math.max(BOX.x1, p.x + 50); }
    // (upright he is never smaller than fifty px of the phone: where they reach out further than that lets the picture open, it goes with him between them. The lead, 12-25)
    const most = 640; if (host.view.h > host.view.w && BOX.x1 - BOX.x0 > most) { const x = Math.max(BOX.x0 + most / 2, Math.min(BOX.x1 - most / 2, p.x)); BOX.x0 = x - most / 2; BOX.x1 = x + most / 2; }
    host.frame(openFor(BOX, host.view, this.least));
  }
  /** the picture stands on the two of them, and he moves in it: it goes over to them slowly, and never swings with him */
  layView(host: PieceHost, cam: { x: number; y: number }) {
    if (!this.has) return;
    const v = host.view, dt = Math.min(0.1, Math.max(0, host.t - this.cam.t));
    if (host.t - this.cam.t > 0.3) { this.cam.x = cam.x; this.cam.y = cam.y; }
    this.cam.t = host.t;
    const x = (BOX.x0 + BOX.x1) / 2 - v.w / 2, y = v.h > v.w ? BOX.y0 - (v.h - (BOX.y1 - BOX.y0)) * 0.4 : (BOX.y0 + BOX.y1) / 2 - v.h / 2, k = 1 - Math.exp(-5 * dt);
    this.cam.x += (x - this.cam.x) * k; this.cam.y += (y - this.cam.y) * k;
    cam.x = Math.max(0, this.cam.x); cam.y = Math.min(this.tall - v.h, this.cam.y);
  }

  /** after the engine's own step: he is where the hands are */
  places(host: PieceHost): boolean {
    const p = host.player;
    if (this.by >= 0) {
      const q = this.tug?.at() ?? this.chain?.at(), a = q?.a ?? this.angle(), h = q ?? handsAt(this.row.monkeys[this.by], a);
      p.x = h.x + this.off.x + Math.sin(a) * HANG_DROP; p.y = h.y + this.off.y + Math.cos(a) * HANG_DROP;
      p.facing = wayAt(this.phase);
    } else if (this.fly) { p.x = this.fly.x; p.y = this.fly.y + HANG_DROP; if (Math.abs(this.fly.vx) > 20) p.facing = this.fly.vx > 0 ? 1 : -1; }
    else return false;
    p.vx = p.vy = 0; p.grounded = false;
    return true;
  }

  /** lost over the dark: back at once to the last bough he stood on. In a level it costs him a heart, once at each bough; on Easy nothing, as every fall there (fallPrice.ts) */
  private sets(h: NonNullable<TroopRow['rests']>[number], host: PieceHost): void {
    const pays = this.row.hearts && !host.easy && !this.paid.has(h); if (pays) { this.paid.add(h); this.due = true; }
    host.setBack(h.at, h.y, 'loss', pays); this.say('set', this.begun);
  }
  /** she to whom the pale one tosses him back is woken by his shout: her eyes fly open, however they were (nobody is lost for what another did) */
  private woken = { i: -1, till: 0 };
  private awake(i: number, t: number): boolean { return !this.tired(i) && eyesOpen(this.row.monkeys[i], t) || (this.woken.i === i && t < this.woken.till && !this.tired(i)); }
  /** how far out she who threw him let him go (rad) */
  private steep = 0;
  private readonly paid = new Set<object>();
  private due = false;
  hurts(host: PieceHost): PieceHurt | null { if (!this.due) return null; host.player.invincibleTimer = 0; this.due = false; return { amount: 1, fromX: host.player.x, hold: true }; }

  /** hung from its hands, he swings as they do; thrown, he turns over once, slowly, looking exactly as calm */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.has) return false;
    const p = host.player, was = { hanging: p.hanging, x: p.x, y: p.y, vx: p.vx };
    const a = this.by >= 0 ? this.tug?.at().a ?? this.chain?.at().a ?? this.angle() : this.whole ? this.wholeAt() : 0, hx = p.x - Math.sin(a) * HANG_DROP, hy = p.y - Math.cos(a) * HANG_DROP;
    if (painted()) {
      const to = this.by >= 0 ? this.row.monkeys[onward(this.row.monkeys, this.by)[0]] : undefined; if (to && this.by >= 0 && !this.chain) this.way = to.x >= this.row.monkeys[this.by].x ? 1 : -1; else if (this.chain || this.whole) this.way = 1;
      const u = Math.min(1, this.turn / 0.62), spin = this.by >= 0 || this.whole ? undefined : this.way * Math.PI * 2 * (this.row.monkeys[this.from]?.back ? -2 : 1) * (u * u * (3 - 2 * u));
      if (this.tug) this.way = this.tug.gains;
      paintHis(ctx, { x: hx, y: hy }, a, this.tug ? 31 : HOLDS * (this.chain || this.whole ? CHAIN.size : 1), host.t, this.way, spin, this.tug ? 13 + 5 * Math.abs(this.tug.jerk) : 0); return true;
    }
    ctx.save();
    if (this.whole) { ctx.translate(p.x, p.y - HANG_DROP); ctx.rotate(-a); Object.assign(p, { hanging: true, x: 0, y: HANG_DROP, vx: 0 }); drawHeroSloth(ctx, p, host.t); Object.assign(p, was); ctx.restore(); return true; }
    if (this.by >= 0) { ctx.translate(hx, hy); ctx.rotate(-a); ctx.translate(-hx, -hy); }
    else { const u = Math.min(1, this.turn / 0.62), s = p.facing * Math.PI * 2 * (this.row.monkeys[this.from]?.back ? -2 : 1) * (u * u * (3 - 2 * u)); ctx.translate(p.x, p.y - 45); ctx.rotate(s); ctx.translate(-p.x, -(p.y - 45)); }
    Object.assign(p, { hanging: true, x: hx, y: hy + HANG_DROP, vx: 0 });
    drawHeroSloth(ctx, p, host.t);
    Object.assign(p, was);
    ctx.restore();
    return true;
  }

  /** how the whole chain lies in the air: he goes first, and they trail after him */
  private wholeAt(): number { const u = Math.min(1, this.turn / 1.7); return this.whole!.a + 1.1 * u * u * (3 - 2 * u); }

  /** the old one on the last bough: round, slow, both arms up when he can come */
  private sitter(ctx: CanvasRenderingContext2D, m: MonkeyRow, up: number, p: { x: number; y: number }, t: number) {
    const x = m.x + 34, y = m.y;
    if (painted()) { paintSitter(ctx, x, y, up, { x: p.x - x, y: p.y - 45 - (y - 60) }, t, Math.round(m.x) % 7); return; }
    ctx.strokeStyle = ctx.fillStyle = '#857b8a'; ctx.lineCap = 'round'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.ellipse(x, y - 24, 25, 25, 0, 0, 7); ctx.fill();
    ctx.beginPath(); for (const d of [-1, 1]) { ctx.moveTo(x + d * 18, y - 34); ctx.lineTo(x + d * (30 + 6 * up), y - 14 - (62 + 6 * Math.sin(t * 9)) * up); } ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - 58, 23, 0, 7); ctx.fill();
    const lx = p.x - x, ly = p.y - 45 - (y - 60), n = Math.hypot(lx, ly) || 1;
    for (const d of [-1, 1]) { ctx.fillStyle = '#f29a2e'; ctx.beginPath(); ctx.arc(x + d * 12.5, y - 60, 12.5 + 3.5 * up, 0, 7); ctx.fill(); ctx.fillStyle = '#1c1a20'; ctx.beginPath(); ctx.arc(x + d * 12.5 + (lx / n) * 5, y - 60 + (ly / n) * 5, 5.5, 0, 7); ctx.fill(); }
  }

  /** ... and what he must see, the flags, a find, the way out, is drawn after it; and no ground of the world's under our boughs */
  get paintsOver(): 'world' | undefined { return nightStands() ? 'world' : undefined; }
  covers(host: PieceHost, out: WaterCover[]): void { const v = host.view; if (nightStands()) out.push({ x0: v.x - 400, x1: v.x + v.w + 400, top: v.y - 400, foot: v.y + v.h + 400, floors: true }); }
  /** (our night is all of the view: the world's own scenery is not painted under it) */
  hides(v: { x0: number; x1: number; y0: number; y1: number }) { return nightStands() ? v : null; }
  /** the wood by night, in its own paint: the sky, what lies far below, and every floor as a bough or a bank, just where it is */
  private paintPlace(ctx: CanvasRenderingContext2D, host: PieceHost, moon?: { x: number; y: number; r: number }) {
    const v = host.view, low = Math.max(...host.platforms.map((f) => f.y)); paintNight(ctx, v, moon); paintWood(ctx, v, moon ? moon.y + 780 : low + 420, moon ? this.row.monkeys.find((m) => m.chain)!.x - 900 : undefined); // (up there, over the tops; not over the ground he came from)
    for (const q of this.row.trunks ?? []) if (q.x > v.x - 170 && q.x < v.x + v.w + 170 && (q.y === undefined || q.y > v.y - 40)) paintTrunk(ctx, q.x, q.y ?? this.tall + 700, v.y, v.y + v.h);
    // (her shadow goes over the trunks too, and under everybody: it hides no hands)
    { const sh = this.row.shade, q = host.player; if (sh && q.x > sh.x0 && q.x < sh.x1 && q.y > sh.y0 && q.y < sh.y1) paintShade(ctx, v, (((host.t - sh.at) % sh.every) + sh.every) % sh.every / sh.lasts); }
    for (const f of host.platforms) if (!f.broken && f.x < v.x + v.w + 60 && f.x + f.width > v.x - 60 && f.y < v.y + v.h + 80) { if (f.height > 100) paintBank(ctx, f.x, f.x + f.width, f.y); else paintLog(ctx, f.x, f.x + f.width, f.y); }
    const e = this.out; if (e && e.item.x > v.x - 260 && e.item.x < v.x + v.w + 260 && e.item.y > v.y - 260 && e.item.y < v.y + v.h + 260) drawCollectible(ctx, { ...e.item, touched: true }, host.t, e.world, e.mini); // (`touched`: it does not call out. Who has come so far knows a door)
  }
  /** where the joints of the chain in the air are: his hands first, then the feet of each, the lowest first; and how each lies */
  private strung(x: number, y: number, a: number, n: number, t: number): { at: Array<{ x: number; y: number }>; a: number[] } {
    const at = [{ x, y }], as: number[] = [];
    for (let i = n - 1; i >= 0; i--) { const b = a - (n - 1 - i) * 0.16 + 0.12 * Math.sin(t * 5 + i), q = at[at.length - 1]; at.push({ x: q.x - Math.sin(b) * CHAIN.link, y: q.y - Math.cos(b) * CHAIN.link }); as.push(b); }
    return { at, a: as };
  }
  /**
   * HE IS DOWN, AND THEY GO ON (READ-1: "where did they go?"): the first of them swings on over the log and up, and the others after her, each along the very way of the one before; out of the picture. Each looks round at him and waves
   */
  private farewell(ctx: CanvasRenderingContext2D, o: NonNullable<TroopPiece['gone']>, host: PieceHost) {
    const t = host.t - o.t, p = host.player, v = host.view, vy = Math.max(60, o.vy), dip = 22, td = (2 * dip) / vy, rise = 560;
    // (her hands: hardly lower than they were; then up, faster and faster, to a steady pace)
    const hers = (s: number) => { const e = Math.max(0, s - td); return { x: o.x + 380 * s + (o.vx - 380) * 0.3 * (1 - Math.exp(-s / 0.3)), y: o.y + (s < td ? vy * s - (dip * s * s) / (td * td) : dip) - rise * (e < 0.5 ? e * e : e - 0.25) }; };
    const way = [hers(t)]; for (let s = Math.floor(t * 30 - 1e-6) / 30; s > 0; s -= 1 / 30) way.push(hers(s)); way.push(...o.way);
    // (so far back along that way)
    let k = 0, q = way[0]; const on = () => { let left: number = CHAIN.link; while (k < way.length - 1) { const z = way[k + 1], d = Math.hypot(z.x - q.x, z.y - q.y); if (d >= left) { q = { x: q.x + ((z.x - q.x) * left) / d, y: q.y + ((z.y - q.y) * left) / d }; break; } left -= d; q = z; k++; } return q; };
    let hand = way[0], last = NaN, seen = false;
    for (let i = o.n - 1; i >= 0; i--) {
      const feet = on(), b = Math.atan2(hand.x - feet.x, hand.y - feet.y), u = Math.min(1, Math.max(0, (t - 0.25 - (o.n - 1 - i) * 0.12) / 0.25)), w = u * u * (3 - 2 * u), hold = holdsAt(feet, b, hand, Number.isNaN(last) ? b : last, i === o.n - 1);
      const f = host.t * 13 + i * 1.7, wave = { x: 70 + 16 * Math.sin(f), y: 78 + 10 * Math.cos(f) };
      drawLink(ctx, feet.x, feet.y, b, host.t, i, 1, [hold[0], { x: hold[1].x + (wave.x - hold[1].x) * w, y: hold[1].y + (wave.y - hold[1].y) * w }], { x: p.x, y: p.y - 60 }); hand = feet; last = b;
      if (feet.x > v.x - 200 && feet.x < v.x + v.w + 200 && feet.y > v.y - 200 && feet.y < v.y + v.h + 200) seen = true;
    }
    if (!seen && t > 1 || t > 8) this.gone = null;
  }
  draw(ctx: CanvasRenderingContext2D, l: PieceLayer, host: PieceHost) {
    const v = host.view, p = host.player, paint = painted(), great = this.row.monkeys.find((m) => m.chain?.all);
    if (paint) this.paintPlace(ctx, host, great && { x: great.x + 830, y: great.y - 240, r: 330 });
    // (the moon the whole chain flies across)
    else for (const m of this.row.monkeys) if (m.chain?.all) { ctx.fillStyle = '#e9e3cc'; ctx.beginPath(); ctx.arc(m.x + 830, m.y - 240, 330, 0, 7); ctx.fill(); }
    // (a toy's few words, where they belong; over the one who has him)
    ctx.font = `700 23px ${FONT_UI}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fffbe8';
    const say = this.row.level ? null : this.sayNow(); if (say) { const m = this.row.monkeys[this.by]; ctx.fillText(say, m.x, m.y - 34); }
    if (this.tells && !this.row.level) { const m = this.row.monkeys[this.by]; ctx.fillText(this.tells, m.x, m.y - 34); }
    this.row.monkeys.forEach((m, i) => {
      if (m.x < v.x - 260 || m.x > v.x + v.w + 260 || m.y > v.y + v.h + 60 || m.y < v.y - 320) return;
      if (m.sits) return this.sitter(ctx, m, this.up[i], p, host.t);
      if (m.chain) { const c = this.chains.get(i); if (c) c.draw(ctx, p, host.t, i === this.by); else if (paint) paintLog(ctx, m.x - 120, m.x + 120, m.y - 14); else { ctx.fillStyle = '#4a4a55'; ctx.fillRect(m.x - 95, m.y - 18, 190, 18); } return; }
      // (the two who both have him: each leans out to him, and holds him by the paw on her side)
      const g = this.tug, his = g && (i === this.by || i === this.by + 1) ? g.at() : undefined;
      if (g && his) {
        const mine = i === this.by, e = mine ? -g.dir : g.dir, px = his.x + this.off.x + e * 31 * Math.cos(his.a) - m.x, py = his.y + this.off.y - e * 31 * Math.sin(his.a) - m.y, a = Math.atan2(px, 150) * 0.62, c = Math.cos(a), s = Math.sin(a), at = (d: number) => { const x = px + d * 7, y = py - Math.abs(d) * 2; return { x: x * c - y * s, y: x * s + y * c }; };
        drawMonkey(ctx, m, { a, up: mine && g.asks ? 1 : 0.3, open: true, has: !(mine && g.asks), lx: px, ly: py - 78, back: m.back, rest: 0, t: host.t, i, laughs: 0, hold: [at(-1), at(1)] }); return;
      }
      const has = i === this.by, a = has ? this.angle() : i === this.rocks && this.by >= 0 && this.lean < 0.5 ? 0.55 * Math.sin(host.t * 4.2) : 0.05 * Math.sin(host.t * 1.3 + i * 2), up = has ? 1 : this.up[i], open = has || this.tired(i) || this.awake(i, host.t);
      let lx = p.x - m.x, ly = p.y - 60 - (m.y + 78);
      if (has) { const f = throwAt(m, this.phase, this.lean); lx = f.vx; ly = f.vy; if (this.shows >= 0 && this.shows < TEACH.slow * 0.6) { const q = this.row.monkeys[this.rocks]; lx = q.x - m.x; ly = q.y - m.y; } else if (this.kept || this.shows >= 0 || this.shaking >= 0) { lx = p.x - m.x; ly = p.y - m.y; } }
      drawMonkey(ctx, m, { a, up, open, has, lx, ly, ox: has ? this.off.x : 0, oy: has ? this.off.y : 0, back: m.back, rest: has || this.by >= 0 || this.fly ? 0 : m.first ? 8 : -26, laughs: m.tugs ? (this.won.has(i - 1) ? 2 : 1) : this.tired(i) ? 2 : 0, t: host.t, i, ...(paint && has ? { hold: hisPaws(m, a, handsAt(m, a), this.off) } : {}) });
      // (impatient: she looks at him, and shakes him so that it is to be seen)
      if (has && this.shaking >= 0 && !paint) {
        const h = handsAt(m, a); ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(-a); ctx.strokeStyle = '#f4ead0'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
        for (const d of [-1, 1]) for (const k of [0, 1]) { const x = d * (50 + 20 * k), l = 26 + 10 * k; ctx.moveTo(x, 34 - l); ctx.quadraticCurveTo(x + d * 9, 34, x, 34 + l); }
        ctx.stroke(); ctx.restore();
      }
    });
    // the whole chain in the air, from his hands back
    if (this.whole && this.fly) {
      const c = this.strung(p.x, p.y - HANG_DROP, this.wholeAt(), this.whole.n, host.t), n = this.whole.n;
      for (let i = n - 1; i >= 0; i--) { const k = n - 1 - i, f = c.at[k + 1]; drawLink(ctx, f.x, f.y, c.a[k], host.t, i, 1, holdsAt(f, c.a[k], c.at[k], k ? c.a[k - 1] : c.a[0], i === n - 1)); }
    }
    if (this.gone) this.farewell(ctx, this.gone, host);
  }
}
export const TROOP_PIECE: PieceKind = { id: 'troop', start: (stage) => (stage.troop ? (stage.troop.level && paintTroop(true), new TroopPiece(stage.troop, stage.config.levelHeight, ((q) => q && { item: q, world: stage.config.worldIndex, mini: stage.config.miniIndex })(stage.collectibles?.find((c) => c.type === 'exit_totem')))) : null) };
