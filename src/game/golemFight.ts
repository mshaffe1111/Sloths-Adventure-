/**
 * golemFight — HE FINISHES WHAT I BEGAN (7-10, the Golem; reference/design/v2/w7-10-minutes.md; DIRECT-65): the rune in the wall that only the giant can break, on top of the hand that does
 * what Pokey did a breath later (copyHand.ts). First a game that hurts nobody; then ring one: knock on it, and be gone. Pure of drawing and of the engine (pieces/golemPiece.ts does both).
 *   THE GAME: nothing can be lost. The rune wakes when two things he did have come back, whatever they were; the first knock on it that comes back cracks it, and the game is over.
 *   RING ONE: each knock that comes back sends a wave along the floor, away from the rune. The first of all only rolls him over (the lead, 12-23, 6:20 PM: nothing new costs a heart the first
 *   time). The next one goes by under the slab, and takes the slab with it; so the one after has to be hopped, and that hop comes back too. The last knock of the ring sends none.
 */
export const RUNE = {
  /** it wakes when so many of his deeds have come back */
  wakes: 2,
  /** the knocks it takes, after the one that ended the game */
  knocks: { normal: 3, easy: 2 },
  /** he knocks on it from no farther than this off its wall, facing it (px) */
  reach: 74,
  /** the wave: how high, how wide to each side, how fast (px, px/s) */
  wave: { /** what hurts is its crest, lower and narrower than it is drawn. It was 22 high and 36 wide at 230 px/s: a hop has 0.4 s over that and the wave took 0.2 of it, so the shared hand's ordinary thumb lost 45 to 89 of
   *  100 when it hopped at a wave that looked near, and READ-1 a heart in every play (tools/inspect/golemWave.ts, 12-23). Slower alone is worse: it is under him for longer */
    h: 12, half: 6, /** as it is drawn: to his knee, so wide to each side */ tall: 28, wide: 14, /** the floor trembles from the fist outward so long, so far, before it goes: nothing hurts that has not been shown (READ-1; s, px) */ swells: 0.6, trembles: 190, v: { normal: 170, easy: 150 } },
  /** hit twice running in one place, the third time he stops short for nothing */
  mercy: 2, same: 60,
  /** HE SLEEPS, AND IT ITCHES (the lead, 12-24: the level opens on him, asleep and scratching): from so long after the start, and again every so long, his hand goes up in his sleep, strains for the
   *  itch, does not reach it, and falls back (s) */
  dozes: { first: 0.8, every: 4.6, goes: 0.75, strains: 1.7, falls: 0.55 },
  /** HE ASKS HIM TO BEGIN: nothing done yet and he stands so long, the giant wakes, taps the floor twice and waits; and again so long after (s). The start card lies over his face for the first 4.5: he
   *  has to be seen asleep after it, once through */
  asks: { after: 9, again: 6, tap: 0.42 },
  /** HIS ITCH: so long after a copy he tries for it, for so long, and stops so far short of it; and at each crack a sigh, so long (s, px) */
  itch: { after: 0.45, for: 1.5, short: 74, sighs: 1.5 },
  /** what it is worth on his card, and every heart he has left: as the old fight was, 22 hits of 1,000 and up */
  worth: { won: 20000, heart: 2000 },
  /** the ring falls so long (s) */
  falls: 1.1,
  /** THE BIG WAVE (SCOUT-W7): so long after the ring is down it comes out of the wall and takes him along to where the second round begins, and hurts nobody (s, px/s, px) */
  sweep: { after: 0.55, v: 330, h: 40 },
  /** HE LIFTS HIM OUT: first he laughs, so long; over to the hole, up, and set down in the middle, while the slabs go back one by one, tidily (s) */
  lift: { waits: 1.4, over: 0.6, up: 0.9, sets: 0.5 },
  /** HIS END: he scratches, for real, so long; a second of nothing; and then he says it (s) */
  end: { waits: 0.6, scratches: 3.2, says: 4.8, for: 5,
    /** the rune on his chest comes off under his nails: behind it a hollow, and something in it wrapped in cloth (s) */ breaks: 3.4,
    /** AFTER IT (SCOUT-W7; the lead, 12-23): his hand comes, open, palm up; takes him; lifts him to the hollow; a look at it; and the level is won, and the built scenes begin (s) */
    offers: 9.4, comes: 0.8, takes: 0.35, up: 1.4, looks: 1.7 },
} as const;
/** WHAT POKEY SAYS, each once (SCOUT-W7's words; the lead's yes, 12-24): the one rule of it all as round one begins; and in round three, only for whoever does not find it: hit so often, or so long in
 *  it without one sentence said to its end (s). It is the first "still" of World 7, so nowhere before that. The Golem says nothing till his itch is gone */
export const POKEY_SAYS = { rule: 'He does what I did. Only later.', still: "He wants to finish. I'll stand still.", hits: 2, after: 12, /** nothing else may be said over it so long (s) */ reads: 5 } as const;
export interface FightRow { /** the wall the rune is in: -1 the left one, 1 the right one */ side: -1 | 1; /** its middle over the floor (px) */ high: number; /** the slab, of the beat's own floors: its two ends */ slab: { x0: number; x1: number }; /** the second ring (golemHoles.ts): its slabs, how far down the lower floor is, and the heap the big wave leaves (px) */ under?: import('./golemHoles.ts').HolesRow & { deep: number; heap: { x0: number; x1: number; h: number } } }
/** `broken`: ring one is down, the big wave; `after`: ring two is down, he lifts him out; `end`: the third too */
export type FightPart = 'game' | 'one' | 'broken' | 'two' | 'after' | 'three' | 'end';
export interface Wave { x: number; /** still swelling, for so long (s) */ wait: number; d: 1 | -1; v: number; /** it only rolls him over */ free: boolean; /** it takes the slab as it goes by */ takes: boolean; had: boolean }
export type FightEvent = { what: 'wakes' | 'crack' | 'slab' | 'over' | 'mercy' } | { what: 'hurt'; x: number; free: boolean; by: 'hand' | 'wave' };
export interface Landed { k: 'hop' | 'punch'; x: number; f: 1 | -1; hit: boolean; /** when he did it, and when it came back (s) */ did: number; at: number }

export class GolemFight {
  part: FightPart = 'game';
  awake = false;
  cracks = 0;
  /** since the ring broke (s) */
  over = 0;
  slab: 'whole' | 'cracked' | 'gone' = 'whole';
  waves: Wave[] = [];
  /** hearts can be lost from now: the first wave has gone by */
  hearts = false;
  private copied = 0;
  private last = { x: NaN, n: 0 };
  /** when a fist last came down on the rune (s) */
  private fist = -Infinity;
  readonly count = { hearts: 0, free: 0, knocks: 0 };
  readonly wall: number;
  constructor(readonly row: FightRow, readonly room: { x0: number; x1: number }, readonly easy: boolean) { this.wall = row.side < 0 ? room.x0 : room.x1; }
  /** ring one is off the wall */
  get down() { return this.part !== 'game' && this.part !== 'one'; }
  get need() { return RUNE.knocks[this.easy ? 'easy' : 'normal']; }
  /** is a knock at x, facing f, one on the rune */
  onRune(x: number, f: 1 | -1) { return f === this.row.side && Math.abs(x - this.wall) <= RUNE.reach; }

  /** one step: what of the hand has just landed, and where Pokey is (`feet`: over the floor, px; `safe`: nothing can touch him now) */
  step(dt: number, landed: readonly Landed[], him: { x: number; feet: number; safe: boolean }): FightEvent[] {
    const out: FightEvent[] = [];
    if (this.down) { this.over += dt; return out; }
    for (const q of landed) this.lands(q, out);
    const { h, half } = RUNE.wave, S = this.row.slab;
    for (const w of this.waves) {
      if (w.wait > 0) { w.wait -= dt; continue; }
      w.x += w.d * w.v * dt;
      if (!w.had && !him.safe && him.feet < h && Math.abs(him.x - w.x) < half + 6) { w.had = true; this.hurts(him.x, w.free, 'wave', out); }
      if (w.takes && this.slab === 'cracked' && (w.d > 0 ? w.x > S.x1 + half : w.x < S.x0 - half)) { this.slab = 'gone'; out.push({ what: 'slab' }); }
    }
    const was = this.waves.length;
    this.waves = this.waves.filter((w) => w.x > this.room.x0 - half && w.x < this.room.x1 + half);
    if (this.part === 'one' && was && !this.waves.length) this.hearts = true;
    return out;
  }
  private lands(q: Landed, out: FightEvent[]) {
    this.copied++;
    // (ONE KNOCK AT A TIME: one he made while another was still on its way does not count, or the first fist throws him clear and the second, right behind it, does the work)
    const rune = q.k === 'punch' && this.onRune(q.x, q.f), late = q.did < this.fist;
    if (rune) this.fist = q.at;
    const asleep = !this.awake;
    if (asleep && this.copied >= RUNE.wakes) { this.awake = true; out.push({ what: 'wakes' }); }
    if (q.hit) { // (something soft in the way: he stops short, and the knock does not count)
      if (!this.hearts) { this.count.free++; return; }
      this.last = Math.abs(q.x - this.last.x) < RUNE.same ? { x: q.x, n: this.last.n + 1 } : { x: q.x, n: 1 };
      const free = this.last.n > RUNE.mercy;
      if (free) { this.last = { x: NaN, n: 0 }; out.push({ what: 'mercy' }); }
      this.hurts(q.x, free, 'hand', out);
      return;
    }
    if (asleep || !rune || late) return;
    this.last = { x: NaN, n: 0 };
    this.count.knocks++;
    if (this.part === 'game') this.part = 'one';
    else if (++this.cracks >= this.need) { this.part = 'broken'; this.waves = []; out.push({ what: 'over' }); return; }
    out.push({ what: 'crack' });
    const first = this.count.knocks === 1 || this.cracks === 0;
    if (!first && !this.easy && this.slab === 'whole') this.slab = 'cracked';
    this.waves.push({ wait: RUNE.wave.swells, x: this.wall - this.row.side * 40, d: this.row.side < 0 ? 1 : -1, v: RUNE.wave.v[this.easy ? 'easy' : 'normal'], free: first, takes: !first, had: false });
  }
  private hurts(x: number, free: boolean, by: 'hand' | 'wave', out: FightEvent[]) { if (free) this.count.free++; else this.count.hearts++; out.push({ what: 'hurt', x, free, by }); }
  /** back at the flag: the ring from its beginning, the slab whole; what was a game stays over */
  again() { this.waves = []; this.last = { x: NaN, n: 0 }; if (this.part === 'one') { this.cracks = 0; this.slab = 'whole'; this.hearts = true; } }
}
