/**
 * guardian — A GUARDIAN IS MET, NOT FOUGHT (ENG-W6HERD; the lead 12-26): the frame 7-10 and 8-10 each built for themselves, once, for the guardians that are made anew. Three rounds that turn one rule; one set of
 * hearts for all of them; a lost life goes back to the start of the round; his own words; a held thumb between rounds; Easy; the end, and the card "GOOD NIGHT · name".
 *
 * WHAT A BUILDER WRITES: one row (GuardianRow, plain data, in his level) and one cast (GuardianCast: for each round its rule, GuardRound, and the picture). Nothing here knows whose round it is.
 *   A round only says what happened: `tell.got()`, one more of what is counted; `tell.missed(x)`, he was seen, heard, touched. What that costs is settled here, and the same for every guardian.
 *   His row's faults are found by `guardianFaults`, in the builder's own test. pieces/guardianPiece.ts runs it in the engine, guardianPlay.ts plays it.
 * THREE KINDS OF ROOM (GuardRoundRow.comes): he is set down in the next one; he stays where he is, and only the rule turns; or it lies further along his way, and begins when he gets there.
 * WITHOUT HEARTS (`hearts: false`): the row at the top is away, and a miss is only a miss.
 * NEVER STUCK: on Easy a round ends by itself, in his favour, after so many misses or so long without getting on (`gives`).
 */
export const GUARD = {
  /** a hit can cost again after so long (s) */ safe: 1.2,
  /** so many in a row, nothing got between them, and the next is for nothing */ mercy: 2,
  /** the level's own card is up 6 s at the longest: nothing begins under it, for so long at the most (s) */ waits: 9,
  /** a round has him, and its rule begins so long after (s; GuardRoundRow.opens for its own) */ opens: 0.8,
  /** from round to round (s), and of that so long to go dark, and to be light again */ seam: 1.6, dims: 0.4, lights: 0.45, /** a word still up keeps the seam open, so long at the most (s) */ lingers: 4, /** and for what still goes on of the round (s) */ after: 40,
  /** the help line: after so many misses in this round, or so long without getting on (s) */ help: { misses: 3, secs: 17, /** and again, in every row and on both settings, as long as he gets nothing (the lead, 12-30): after so many more misses, or so long since. 17 s, the first too: a word of his own may be up and she waits for its end, and he has to have her before 20 s of nothing */ again: { misses: 3, secs: 17 } },
  /** on Easy the round is given him: so many misses, or so long without getting on (s). His hand on the glass or not: a child who only watches has none there, and that round went on for ever (4-10 by a cold reader, 12-30) */ gives: { misses: 6, secs: 60 }, /** no touch for so long, and nobody is playing (s) */ away: 8,
  /** a word stays: so long, and so long for each letter (s); and so long between two */ reads: { least: 2.2, whole: 1, letter: 0.055, gap: 0.35, /** and a word of Dot's so much longer: she flies up with her card first, and finds a free place for it (in the real 5-10 "The quick one first!" stood there 0.4 s, 12-30) */ flies: 1.4, /** and there each of hers stands so long at the least, before what he does may take it down (the lead, 12-30: a child needs 2.5) */ hers: 2.5 }, /** a word that could not be said for so long is not said (s) */ stale: 5,
  /** WHO TAPS IN VAIN (the lead, 12-31): at one without fists the third tap that nothing answers, each no longer after the last than `within` (s), brings Dot, once a fight. She waits her turn as with a help line, `waits` at the longest (s): later it is no answer any more, and he has to tap again */ vain: { taps: 3, within: 5, waits: 6, /** as he comes into the picture any other word has so long to be first (s): in 2-10 "Mind his mouth!" came after it, with his jaws open already */ lets: 1.5, text: 'No fists, Pokey. Not with this one.' },
  /** the card over the last picture, so long (s) */ card: 3, /** what it is worth: won, and for each heart left; without hearts as if he had them all */ worth: { won: 20000, heart: 2000, all: 5 },
} as const;

/** ('Flicker': where Dot is away and he is by Pokey, World 6's end; ENG-W6BASKET) */
export type GuardSpeaker = 'guardian' | 'Dot' | 'Pokey' | 'Flicker';
export interface GuardWord {
  text: string;
  /** `opens`: the round begins; `free`: his first miss of it, that cost nothing; `help`: he gets nowhere; `given`: it is given him; `won`: he has all of it; `end`: with `at`, so long into the end (s) */
  when: 'opens' | 'free' | 'help' | 'given' | 'won' | 'end' | 'cue';
  /** with `cue`: the round itself says when (GuardTell.cue) */
  cue?: string;
  /** (ENG-W5G) it is for this very moment: whatever is being said, or waits to be, gives way to it */
  cuts?: true;
  /** (3-10, 12-30) a cue that may be said again, each time it is asked for, and is seen on the page each time (as a help is) */
  again?: true;
  /** (ENG-W6BASKET) only if the round has given this cue before (GuardTell.cue; it need not have words of its own) */
  after?: string;
  /** the round it belongs to (0 first); unset: every one, but said once */
  round?: number;
  at?: number;
  /** unset: the guardian himself */
  who?: GuardSpeaker;
}
export interface GuardRoundRow {
  /** he begins here, facing that way; and here he is put back */
  start: number; floor: number; faces?: 1 | -1;
  /** the first is where he comes in. `set`: set down there, unseen if the seam is dark; `stays`: he stays where he is, the rule alone turns; `walks`: it lies on his way, and begins when he is at `start` or past it. Unset: `set` */
  comes?: 'set' | 'stays' | 'walks';
  /** so many to get in this one, and on Easy, where the rounds are not alike. Unset: the row's */
  need?: number; easyNeed?: number;
  /** (ENG-W6BASKET) its rule begins so long after it has him, the first time (s). Unset: GUARD.opens */
  opens?: number;
  /** (ENG-W5F) s from this one to the next, where the seams are not alike. Unset: the row's */
  seam?: number;
  /** the view's room (GeneratedStage.room) */
  room?: { x0: number; x1: number; roams?: true };
}
export interface GuardianRow {
  /** whose cast plays it (GUARDIANS), and his name on the card */
  cast: string; name: string;
  rounds: readonly GuardRoundRow[];
  /** so many to get in each round; on Easy so many (unset: the same) */
  need: number; easyNeed?: number;
  /** false: this one has no hearts at all */
  hearts?: false;
  /** on Easy a miss takes a heart too. Unset: never */
  easyHearts?: true;
  /** (every row has it now, 12-30: GUARD.help.again. It asks for nothing any more, and goes out with the rows that still say it) */
  helpAgain?: true;
  /** (ENG-W6BASKET) 'hers': the cast shows by itself which miss costs nothing (GuardTell.missed soft), and every other one costs a heart: no first one free, no third, none right after another. One can see the rule then */
  mercies?: 'hers';
  /** false: the first miss of a round costs as any other */
  firstFree?: false;
  /** s from round to round; dark: the picture goes dark in it (it must, where he is `set` down) */
  seam?: { secs?: number; dark?: true };
  words: readonly GuardWord[];
  /** the end scene: when each of its moments comes, by name, and how long it is (s) */
  end: { moments: ReadonlyArray<readonly [at: number, what: string]>; lasts: number };
  /** his or her own line on the card at the end (GuardianPiece.endCard, GuardCard.tsx; storyBosses.ts then has `won: ''`, so that the talk after it says the name alone). Unset: no card in the game */
  won?: string;
  /** the little windows beside his hearts: what lies in them (PageWindows.tsx). false: none */
  windows?: false;
  gives?: { misses: number; secs: number } | false;
}
export const guardCard = (r: Pick<GuardianRow, 'name' | 'won'>): string => `${r.won ?? 'GOOD NIGHT'} · ${r.name.toUpperCase()}`;

/** what a round may know of him this step */
export interface GuardHim { x: number; y: number; vx: number; vy: number; grounded: boolean; facing: number; /** a thumb is on the glass, and pushes that way */ thumb: boolean; pushes: -1 | 0 | 1; /** (ENG-W5F) his blows so far, and which one is going on, for a cast with `fists` */ swings?: number; blow?: string; /** (ENG-W5F) he ducks */ ducks?: boolean; /** (ENG-W6BASKET) he hangs by his hands; and for so long he has hung still (s) */ hangs?: boolean; still?: number }
export interface GuardTell {
  /** he has one more (or so many) */
  got(n?: number): void;
  /** seen, heard, touched, from x. What it cost him: nothing at all while the last one is just past */
  missed(x: number, /** it costs nothing this time, whatever the count says: the round has its reason */ soft?: boolean): 'heart' | 'free' | 'nothing';
  /** now is the moment for the row's words of this name (`when: 'cue'`) */
  cue(name: string, /** (ENG-W5F) this very moment: what is being said breaks off (a row says it of one word: GuardWord.cuts) */ now?: boolean): void;
  /** (ENG-W5F) the n-th of those words has been begun: for a round that waits for an answer */
  told(name: string, n?: number): boolean;
  /** (ENG-W5F) the round itself sees that he does not know what to do: its help line, now (said once; `again`: once more, he still does not) */
  help(again?: true): void;
  /** (W8-PITCH-2) what is being said is over, and what waits to be: something else begins. `help` (ENG-W6HERD): only a help line, for it is wrong from now on */
  hush(only?: 'help'): void;
}
/** ONE ROUND'S RULE: all a builder writes of it */
export interface GuardRound {
  /** (3-10, 12-30) what it asks cannot be done yet, for he is not where it is to be done: its help line would be wrong, and waits; no time without getting on is counted */
  readonly notYet?: boolean;
  step(dt: number, him: GuardHim, tell: GuardTell): void;
  /** the rule from its beginning (a lost life). What HE has learned he keeps: so what it knows of that, it keeps too */
  again(): void;
  /** he tapped: a round that has a use for it. Nobody is struck, and no arm goes up. `false`: this time nothing came of it (GUARD.vain) */
  tap?(): void | boolean;
  /** (W8-PITCH-2) the same tap the moment the finger comes down (a bite must be quick), and that it was a flick after all (StagePiece.tapBegins). `tap` still follows */
  tapBegins?(): void; tapUndone?(): void;
  /** the time in which it is not played (it opens, it is won, the end): what goes on in the picture all the same */
  rests?(dt: number, him: GuardHim): void;
  /** it is won, and something of it still goes on: the seam waits for that (at the most GUARD.after) */
  readonly goesOn?: boolean;
  /** so many would be his for doing it right now (the windows glow) */
  readonly glows?: number;
  /** it is given him: what is to be seen of that */
  given?(): void;
  /** nobody can read now: his eyes are shut, or the picture is */
  readonly blind?: boolean;
  /** it has him in its hands this step, and puts him there */
  places?(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean;
  /** asked once a step: it turns him round, that way; null: as he is */
  turn?(): 1 | -1 | null;
  /** his thumb does nothing now */
  readonly holds?: boolean;
  /** (ENG-W6BASKET) Dot is out in its own picture, drawn by it: no second one beside him (StagePiece.dotOut) */
  dotOut?(): boolean;
  /** (ENG-W5G) is there rising air of its own at (x, y): the open leaf is carried up in it (StagePiece.lifts) */
  lifts?(x: number, y: number): boolean;
  /** (ENG-W5F) he has seen the turn after this round before: it lasts only so long (s), nobody waits for its words, and a tap ends it. Unset: whole */
  readonly brief?: number;
  /** (ENG-W5F) a new touch ends the word that is up, in the turn after this round and in its end scene (while that wants nothing of his thumb): so long a word stands at the least (s). Unset: words stand their time */
  readonly hurries?: number;
  /** (ENG-W5F) the last round's own end, which he plays himself: the row's `end` waits for it */
  readonly scene?: GuardScene;
  /** its help line would be wrong this moment (S-1: "Run in!" while there is no way in): it waits till this is false (W8-PITCH-2) */
  readonly helpWaits?: boolean;
}
/** (ENG-W5F) nothing can be lost in it. `silent`: nobody speaks, and nobody is about to. `open`: his thumb is his */
export interface GuardScene { readonly over: boolean; readonly open: boolean; step(dt: number, him: GuardHim, cue: (name: string) => void, silent: boolean): void }
export type GuardPart = 'waits' | 'walks' | 'opens' | 'plays' | 'seam' | 'end' | 'over';
export type GuardEvent = { what: 'round'; i: number; how: 'set' | 'stays' | 'walks' | 'back' } | { what: 'begins' | 'got' | 'given' | 'won' | 'end' | 'wins' } | { what: 'miss'; x: number; cost: 'heart' | 'free' } | { what: 'moment'; name: string } | { what: 'word'; word: GuardWord };
export interface GuardCount { misses: number; hearts: number; lives: number; given: boolean; t: number }

export class Guardian {
  i = 0; part: GuardPart = 'waits'; /** s in this part */ t = 0; have = 0; rounds: readonly GuardRound[];
  /** so many in each round */
  readonly needs: readonly number[];
  /** a miss can cost a heart in this play */
  readonly hearts: boolean;
  /** what became of each round, for the tests, the hand and the builder's own numbers */
  readonly count: GuardCount[];
  word: { word: GuardWord; left: number; t: number; secs: number } | null = null;
  private safe = 0; /** misses one after the other, nothing got between them */ private running = 0; private stuck = 0; private idle = 0; private tries = 0; private gap = 0; /** the help line in this round: so often; so many misses there were then, and so long since (s) */ private helps = { n: 0, tries: 0, t: 0 };
  private readonly freed = new Set<number>(); private readonly said = new Set<string>(); private readonly heard = new Set<string>(); /** every cue there was */ private readonly cued = new Set<string>(); private waiting: Array<{ word: GuardWord; t: number }> = []; private moments = 0; private lingers = 0; private busy = 0; private thumb = true; /** he was set down in the dark: it gets light again */ private dawns = false;
  private out: GuardEvent[] = []; /** (ENG-W5F) his blows, as a short turn began */ private taps: number | null = null;
  constructor(readonly row: GuardianRow, readonly easy: boolean, rounds: readonly GuardRound[]) {
    this.rounds = rounds; this.needs = row.rounds.map((q) => (easy ? q.easyNeed ?? q.need ?? row.easyNeed : undefined) ?? q.need ?? row.need); this.hearts = row.hearts !== false && (!easy || !!row.easyHearts); this.count = row.rounds.map(() => ({ misses: 0, hearts: 0, lives: 0, given: false, t: 0 }));
  }
  get need() { return this.needs[this.i]; }
  get round() { return this.rounds[this.i]; }
  get at() { return this.row.rounds[this.i]; }
  private get seam() { return this.round.brief ?? this.at.seam ?? this.row.seam?.secs ?? GUARD.seam; }
  /** how dark the picture is (0..1): into the seam's end, and out of it again */
  get dims(): number {
    if (!this.row.seam?.dark) return 0;
    return this.part === 'seam' ? Math.max(0, Math.min(1, (this.t - this.seam + GUARD.dims) / GUARD.dims)) : this.part === 'opens' && this.dawns ? Math.max(0, 1 - this.t / GUARD.lights) : 0;
  }
  /** the whole of it, 0 to 1 */
  get far() { return this.part === 'end' || this.part === 'over' ? 1 : Math.min(1, (this.i + (this.part === 'seam' ? 1 : this.have / this.need)) / this.rounds.length); }
  private readonly tell: GuardTell = {
    got: (n = 1) => { if (this.part !== 'plays') return; this.have = Math.min(this.need, this.have + n); this.running = 0; this.stuck = 0; this.helps.t = 0; this.helps.tries = this.tries; this.helpDone(); this.out.push({ what: 'got' }); },
    missed: (x, soft) => this.missed(x, soft),
    cue: (name, now) => { this.cued.add(name); const n = this.waiting.length; this.speak('cue', (w) => w.cue === name); if (now && this.waiting.length > n) { this.waiting = this.waiting.splice(n); this.word = null; this.gap = 0; } },
    told: (name, n = 1) => { const w = this.row.words.filter((q) => q.when === 'cue' && q.cue === name && (q.round ?? this.i) === this.i)[n - 1]; return !w || this.heard.has(w.text); },
    help: (again) => { if (again || !this.helps.n) this.helpNow(); },
    hush: (only) => { this.waiting = only ? this.waiting.filter((w) => w.word.when !== only) : []; if (!only || this.word?.word.when === only) this.word = null; },
  };
  private missed(x: number, soft = false): 'heart' | 'free' | 'nothing' {
    const own = this.row.mercies === 'hers'; if (this.part !== 'plays' || (this.safe > 0 && !own)) return 'nothing';
    const C = this.count[this.i], first = !own && this.row.firstFree !== false && !this.freed.has(this.i); C.misses++; this.tries++; this.safe = GUARD.safe; this.freed.add(this.i);
    let cost: 'heart' | 'free' = this.hearts && !first && !soft ? 'heart' : 'free';
    if (cost === 'heart' && !own && ++this.running > GUARD.mercy) { cost = 'free'; this.running = 0; }
    if (cost === 'heart') C.hearts++;
    this.out.push({ what: 'miss', x, cost }); if (first && this.hearts) this.speak('free');
    return cost;
  }
  /** the next round has him, or this one again */
  private opening: number = GUARD.opens;
  private goes(i: number, how: 'set' | 'stays' | 'walks' | 'back') {
    this.opening = how === 'back' ? GUARD.opens : this.row.rounds[i].opens ?? GUARD.opens;
    this.helps = { n: how === 'back' ? this.helps.n : 0, tries: 0, t: 0 }; this.i = i; this.have = 0; this.safe = 0; this.running = 0; this.stuck = 0; this.idle = 0; this.tries = 0; this.lingers = 0; this.busy = 0; this.waiting = []; this.word = null; this.dawns = how === 'set'; this.to(how === 'walks' ? 'walks' : 'opens'); this.out.push({ what: 'round', i, how });
  }
  private to(p: GuardPart) { this.part = p; this.t = 0; }
  /** his last heart: the round from its beginning; who got nowhere is helped once more */
  life(): GuardEvent[] {
    if (this.part !== 'plays' && this.part !== 'opens') return []; // (fallen on the way to it, or after it: nothing of it is lost)
    this.count[this.i].lives++; const learns = this.stuck;
    const t = this.tries, since = this.helps.t; this.round.again(); this.goes(this.i, 'back'); this.tries = t; this.stuck = learns; this.helps.t = since; return this.take();
  }
  /** a play cut off goes on in this round. False: there is none such */
  resume(i: number): GuardEvent[] | null { if (!(i > 0 && i < this.rounds.length)) return null; for (const w of this.row.words) if ((w.round ?? 9) < i) this.said.add(w.text); this.goes(i, 'set'); return this.take(); }
  private take() { const o = this.out; this.out = []; return o; }
  private isUp(w: GuardWord) { return this.word?.word === w || this.waiting.some((q) => q.word === w); }
  private speak(when: GuardWord['when'], pick?: (w: GuardWord) => boolean) {
    for (const w of this.row.words) if (w.when === when && (w.round ?? this.i) === this.i && (!this.said.has(w.text) || (w.again && !this.isUp(w))) && (!w.after || this.cued.has(w.after)) && (!pick || pick(w))) { this.said.add(w.text); if (w.cuts) { this.word = null; this.gap = 0; this.waiting = []; } this.waiting.push({ word: w, t: 0 }); }
  }
  /** `up`: the level's own card stands before the picture */
  step(dt: number, him: GuardHim, up = false): GuardEvent[] {
    if (this.part === 'waits') { this.t += dt; if (up && this.t < GUARD.waits) return this.take(); this.goes(0, 'stays'); }
    const was = this.part; this.t += dt; this.safe = Math.max(0, this.safe - dt); this.idle = him.thumb ? 0 : this.idle + dt; const C = this.count[this.i];
    if (this.part === 'walks') { const s = this.at.start, f = this.at.faces ?? 1; if ((him.x - s) * f >= 0 && him.grounded) this.goes(this.i, 'stays'); }
    else if (this.part === 'opens') { if (this.t >= this.opening) { this.to('plays'); this.speak('opens'); this.out.push({ what: 'begins' }); } }
    else if (this.part === 'plays') {
      C.t += dt; /* (on Easy he counts as there, whatever his thumb does and wherever he stands) */ if (this.easy || (this.idle < GUARD.away && !this.round.notYet)) this.stuck += dt;
      this.round.step(dt, him, this.tell);
      this.helped(dt);
      const G = this.row.gives === false || !this.easy ? null : this.row.gives ?? GUARD.gives;
      if (G && this.have < this.need && (this.tries >= G.misses || this.stuck >= G.secs)) { C.given = true; this.have = this.need; this.round.given?.(); this.out.push({ what: 'given' }); this.waiting = []; this.word = null; this.speak('given'); }
      if (this.have >= this.need) { this.out.push({ what: 'won' }); if (!C.given) this.speak('won'); const last = this.i === this.rounds.length - 1; this.to(last ? 'end' : 'seam'); if (last) this.out.push({ what: 'end' }); }
    } else if (this.part === 'seam') {
      // (ENG-W5F: he knows this turn: one word of it at the most, and a tap is enough)
      if (this.round.brief !== undefined) { this.waiting.length = Math.min(this.waiting.length, 1); this.lingers = GUARD.lingers; const n = him.swings ?? 0; if (this.t > 0.4 && this.taps !== null && n !== this.taps) this.t = this.seam; this.taps = n; } else this.taps = null;
      if (this.round.goesOn && this.busy < GUARD.after) { this.busy += dt; this.t = Math.min(this.t, this.seam - GUARD.dims - 0.001); }
      // (what he says is read to its end before it goes dark, or on: at the most so long)
      /* (it waits for a word to be read, not for the while Dot took to fly up with it) */ const still = this.word && this.word.left > (this.word.word.who === 'Dot' ? GUARD.reads.flies : 0);
      if ((still || this.waiting.length) && this.t > this.seam - GUARD.dims - 0.001 && this.lingers < GUARD.lingers) { this.lingers += dt; this.t = this.seam - GUARD.dims - 0.001; }
      if (this.t >= this.seam) this.goes(this.i + 1, this.row.rounds[this.i + 1].comes ?? 'set'); }
    else if (this.part === 'end' && this.round.scene && !this.round.scene.over) { this.t = 0; this.round.scene.step(dt, him, this.tell.cue, !this.word && !this.waiting.length); }
    else if (this.part === 'end') {
      const E = this.row.end; for (; this.moments < E.moments.length && this.t >= E.moments[this.moments][0]; this.moments++) this.out.push({ what: 'moment', name: E.moments[this.moments][1] });
      this.speak('end', (w) => this.t >= (w.at ?? 0)); if (this.t >= E.lasts) { this.to('over'); this.word = null; this.waiting = []; this.out.push({ what: 'wins' }); }
    }
    if (was !== 'plays') this.round.rests?.(dt, him);
    if (him.thumb && !this.thumb && this.word && (this.part === 'seam' || (this.part === 'end' && !this.round.scene?.open)) && this.word.t >= (this.round.hurries ?? Infinity)) this.word.left = 0; this.thumb = him.thumb; // (ENG-W5F)
    this.words(dt, up || this.dims > 0 || !!this.round.blind);
    return this.take();
  }
  /** he gets nowhere: the help line, and again as long as he still gets nothing, a thumb on the glass or none */
  private helped(dt: number) {
    this.vainly(dt);
    if (this.round.notYet) return; const H = this.helps, A = H.n ? GUARD.help.again : GUARD.help; H.t += dt;
    if (this.tries - H.tries < A.misses && H.t < A.secs) return;
    if (this.round.helpWaits) return;
    this.helpNow();
  }
  /** a tap that nothing answered (guardianPiece.ts): at a guardian without fists. The third in a row, and Dot says so, once in the fight (GUARD.vain) */
  inVain() { const V = this.vain; if (this.part !== 'plays' || V.said) return; V.n = V.since <= GUARD.vain.within ? V.n + 1 : 1; V.since = 0; if (V.n >= GUARD.vain.taps) V.due = GUARD.vain.waits; }
  /** his head is in the picture (guardianPiece.ts, every step): "this one" is said of one who can be seen, and is kept till then (the lead, 12-31) */ sight = true;
  private readonly vain = { n: 0, since: Infinity, due: 0, lets: 0, kept: false, twice: false, said: false, /** as she says it: so long already (s) */ up: null as number | null };
  /** ... as soon as it is her turn: nobody speaks or is about to, and nothing of his is on its way (a help line would wait there too) */
  private vainly(dt: number) {
    const V = this.vain; V.since += dt; if (V.up !== null) { if (this.word?.word.text === GUARD.vain.text) V.up = this.word.t; else if (!this.waiting.some((w) => w.word.text === GUARD.vain.text)) { /* (a word for that very moment cut her off, and nobody had read her: once more) */ /* (seen a step late, so 0.1 s less; and once more only, whatever comes) */ if (V.up < GUARD.reads.flies + GUARD.reads.hers - 0.1 && !V.twice) { V.twice = true; V.said = false; V.due = GUARD.vain.waits; } V.up = null; } }
    if (V.due <= 0) return; if (!this.sight) { V.kept = true; V.lets = GUARD.vain.lets; return; } /* (kept once, it is kept till it is said: a help of hers and a tip of his took all its time, 2-10) */ if (!V.kept) V.due -= dt; if ((V.lets -= dt) > 0) return; if (this.word || this.waiting.length || this.gap > 0 || this.round.helpWaits || this.round.blind) return;
    V.due = 0; V.said = true; V.up = 0; this.waiting.push({ word: { when: 'help', who: 'Dot', text: GUARD.vain.text }, t: 0 }); this.helps.t = 0;
  }
  /** the round's help line, or where it has more than one the next of them by turns. Never while one is up */
  private helpNow() {
    const H = this.helps, L = this.row.words.filter((w) => w.when === 'help' && (w.round ?? this.i) === this.i), w = L[H.n % L.length]; if (!w || L.some((q) => this.word?.word === q || this.waiting.some((k) => k.word === q))) return;
    this.said.delete(w.text); const n = this.waiting.length; this.speak('help', (q) => q === w); if (this.waiting.length > n) this.helps = { n: H.n + 1, t: 0, tries: this.tries };
  }
  /** he has done it: she stops, as soon as what she says has been read (her flight up was not counted: on 1-10's page "Go round the log!" was gone 1.6 to 2.2 s after its last letter had come; the lead, 12-31) */
  private helpDone() { this.waiting = this.waiting.filter((w) => w.word.when !== 'help'); const W = this.word; if (W?.word.when === 'help') W.left = Math.min(W.left, Math.max(0, (W.word.who === 'Dot' ? GUARD.reads.flies + GUARD.reads.hers : GUARD.reads.least) - W.t)); }
  /** each once, never two at a time, none that nobody can read */
  private words(dt: number, blind: boolean) {
    if (this.word) { if (blind) return; this.word.t += dt; if ((this.word.left -= dt) <= 0) { this.word = null; this.gap = GUARD.reads.gap; } return; }
    this.gap = Math.max(0, this.gap - dt); for (const w of this.waiting) w.t += dt; this.waiting = this.waiting.filter((w) => w.t < GUARD.stale);
    if (blind || this.gap > 0 || !this.waiting.length) return;
    const { word } = this.waiting.shift()!, secs = readsFor(word.text) + (word.who === 'Dot' ? GUARD.reads.flies : 0); this.word = { word, left: secs, t: 0, secs }; this.heard.add(word.text); this.out.push({ what: 'word', word });
  }
  /** has this been said (the tests) */
  hasSaid(text: string) { return this.heard.has(text); }
}
export const readsFor = (text: string): number => Math.max(GUARD.reads.least, GUARD.reads.whole + GUARD.reads.letter * text.length);

/** WHO PLAYS THEM: a cast makes its rounds, and draws. The level's own file sets it here; the row names it */
export interface GuardianCast {
  rounds(row: GuardianRow, easy: boolean): GuardRound[];
  /** all that is to be seen, in every part of it */
  draw(c: CanvasRenderingContext2D, layer: import('./stagePiece.types.ts').PieceLayer, host: import('./stagePiece.types.ts').PieceHost, g: Guardian): void;
  /** where his words come from, over his head (world px); and his head, from side to side and how high its middle is: where there is no room over it they stand beside it, never over his face (sideways) */
  mouth(g: Guardian): { x: number; y: number; head?: { x0: number; x1: number; y: number }; /** (ENG-W6BASKET) beside his head: on the other side from here. Unset: from Pokey */ off?: number; /** (ENG-W6LIGHTS) the middle of the bubble, where it must not stand over its own tail: what lies beside him stays to be seen. Unset: x */ mid?: number; /** (ENG-W6BASKET) he looks up out of the water: his words stand UNDER his face, their tail up to (x, y); where there is no room, beside it */ under?: true };
  /** what the view keeps in, each step; null: the level's own view */
  look?(g: Guardian, him: { x: number; y: number }, view: { readonly w: number; readonly h: number; /** css px to one of the world's */ readonly zoom?: number }): import('./stagePiece.types.ts').FocusBox | null;
  /** (ENG-W6BASKET) what Dot's card must leave to be seen (world px): his face, and what the round is about. Unset: her card knows of nothing here, and lay over the Queen's face in the real 5-10, 12-30 */
  wants?(g: Guardian): ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }>;
  /** (ENG-W6BASKET) where Flicker, Dot or Pokey is in the cast's own picture (world px, the middle of the face): the words stand by him or her there, as the guardian's do by him, and no card is laid for them. null, or unset: they go to the page */
  voice?(g: Guardian, who: 'Flicker' | 'Pokey' | 'Dot'): { x: number; y: number } | null;
  /** (ENG-W6BASKET) where Dot hovers while her card is up (world px), for who asks for the whole room by `wants`: beside Pokey there is no place then, and she hung on the Queen's brow. Unset: beside him */
  stand?(g: Guardian): { x: number; y: number };
  /** the side of the screen that is emptiest for Dot's card, where it is always the same one (4-10: on the right hangs the nest). Her card chooses its place once for each line and stays there (dotGuidePerch.ts guardianCorner); unset, it looks for itself */
  corner?: 'left' | 'right';
  /** he only winds up, or shows what is coming, and nothing he does can cost a heart yet. Every guardian of a level says it, and guardianAll.test.ts holds him to it: nobody is hurt in a wind-up, nor by touching him */
  winds?(g: Guardian): boolean;
  /** nobody gets to him: he sits behind lava, or water. Said only of one it is true of: guardianAll.test.ts asks another whether he can be stood against, and this one whether he really cannot */
  readonly outOfReach?: true;
  /** (ENG-W6LIGHTS) Dot is out in the picture now, drawn by the cast: no second one hovers by him (StagePiece.dotOut) */
  dotOut?(g: Guardian): boolean;
  /** (ENG-W6BASKET) every step BEFORE the rule, with the engine's own things in its hand: a floor that lets him through at a pull */
  steps?(dt: number, host: import('./stagePiece.types.ts').PieceHost, g: Guardian): void;
  /** (W8-PITCH-2, ENG-W5F) every step AFTER the rule, in every part of it: what it does to him or to the floors by its own hand, the picture's own life, what is heard in between */
  runs?(host: import('./stagePiece.types.ts').PieceHost, g: Guardian, dt: number): void;
  /** what is to be heard and felt of it */
  hears?(e: GuardEvent, host: import('./stagePiece.types.ts').PieceHost, g: Guardian): void;
  /** (ENG-W6BASKET) a tug down means something here (PieceHost.tug) */
  readonly tugs?: true;
  /** (ENG-W6BASKET) a miss is not a blow (a cup breaks across the room): the heart goes, and he runs on as he was */
  readonly unstruck?: true;
  /** (ENG-W5F) his fist is his: a tap is a blow, and the round sees it (GuardHim.swings). Unset: nobody is struck, and a tap is the round's `tap` */
  readonly fists?: true;
  /** (DIRECT-64) THE COUNTRY GOES BY while he is carried: so far till now (px of the world); the painted backdrop drifts by it, slowly behind, faster near. It stands while he does. Unset: never */
  drifts?(g: Guardian): number;
  /** he is drawn by it now, and not as ever */
  hero?(c: CanvasRenderingContext2D, host: import('./stagePiece.types.ts').PieceHost, g: Guardian): boolean;
  /** THE HAND'S: what somebody does who knows the round, this moment (guardianPlay.ts makes a person of it) */
  knows?(g: Guardian, him: GuardHim): GuardDoes;
}
export interface GuardDoes { goes?: -1 | 0 | 1; jump?: boolean; /** (ENG-W5G) and the thumb stays up there: the leaf */ holds?: boolean; punch?: boolean; /** (ENG-W6BASKET) a pull down */ pull?: boolean; /** (ENG-W5F) */ ducks?: boolean; /** both thumbs off */ off?: boolean }
export const GUARDIANS: Record<string, GuardianCast> = {};

/** WHAT IS WRONG WITH A ROW, in plain words; none: []. `story`: his entry in storyBosses.ts, for the card */
export function guardianFaults(r: GuardianRow, story?: { won?: string }): string[] {
  const out: string[] = [], n = r.rounds.length, seen = new Set<string>();
  if (n !== 3) out.push(`${n} rounds: a guardian's rule turns twice, so three`);
  if (r.need < 1 || (r.easyNeed ?? 1) < 1) out.push('nothing to get in a round'); if ((r.easyNeed ?? r.need) > r.need) out.push('more to get on Easy than on Normal');
  r.rounds.forEach((q, i) => {
    if (i && (q.comes ?? 'set') === 'set' && !r.seam?.dark) out.push(`round ${i + 1}: he is set down there in plain sight (seam.dark)`);
    if (q.comes === 'walks' && i && (q.start - r.rounds[i - 1].start) * (q.faces ?? 1) <= 0) out.push(`round ${i + 1}: it does not lie on his way`);
    if (q.room && (q.start < q.room.x0 || q.start > q.room.x1)) out.push(`round ${i + 1}: he begins outside its room`);
    if (!r.words.some((w) => w.when === 'opens' && (w.round ?? i) === i)) out.push(`round ${i + 1}: nobody says what has turned`);
    if (!r.words.some((w) => w.when === 'help' && (w.round ?? i) === i)) out.push(`round ${i + 1}: no help line for who gets nowhere`);
  });
  if ((r.seam?.secs ?? GUARD.seam) < 0.8) out.push('the seam is too short to see that it is another round');
  for (const w of r.words) { if (seen.has(w.text)) out.push(`said twice: "${w.text}"`); seen.add(w.text); if (w.text.length > 60) out.push(`too long to read in play (${w.text.length} letters): "${w.text}"`); if (w.when === 'end' && (w.at ?? 0) + readsFor(w.text) > r.end.lasts) out.push(`the end is over before it is read: "${w.text}"`); }
  let was = 0; for (const [at, what] of r.end.moments) { if (at < was) out.push(`the end's moment "${what}" comes before the one before it`); if (at >= r.end.lasts) out.push(`the end's moment "${what}" comes after the end`); was = at; }
  if (r.end.lasts > 12) out.push('an end scene of more than 12 s');
  if (r.hearts === false && r.easyHearts) out.push('no hearts, and yet they go on Easy');
  // (who has a line of his own has it on the card at the end of the level, and the talk after it says his name alone: nobody reads it twice)
  if (story && r.won && story.won !== '') out.push(`"${r.won}" stands on the card at the end: the talk after it says his name alone (storyBosses.ts won: ''), and not "${story.won ?? 'VICTORY'}"`);
  if (story && !r.won && (story.won ?? 'VICTORY') !== 'GOOD NIGHT') out.push(`the talk says "${story.won ?? 'VICTORY'}" (storyBosses.ts won), and he has no line of his own: GOOD NIGHT`);
  return out;
}
