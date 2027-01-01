/**
 * monarch — HOW NEAR DO YOU LET HER COME? (8-10, the Night-Wing Monarch; reference/design/v2/w8-boss.md, w8-picks.md; DIRECT-65). Eyes open he can move and cannot see her, and she comes. Eyes shut he
 * sees her, and she stops: she has never in her life touched anybody who was asleep. So he lets go when she is near, looks where she hangs, opens his eyes, and has ONE BREATH of hers to hang beside her.
 *   THE CLOCK: from the moment the thumb lifts she may not take him; after `half` his eyes are half shut, and she hangs herself up on the nearest perch; for `asleep`, and he sees her. A thumb opens them, and her breath begins.
 *   PAGE OUT = SHE STAYS (the lead, 12-24, after his own play). Her wings stay open till he sleeps; then she folds them and takes out her page, and only then has he the whole breath. Where one breath does
 *   not reach her she never takes it out: wings open, not yet. Let go too early, and she only comes on from there.
 *   WHO ONLY BLINKED has no breath to speak of: she had not yet folded her wings (`blink`).
 *   ONE BREATH, ONCE: shutting his eyes again does not give it back. Then she is off, and comes from the other side.
 *   THE NEARER SHE IS, THE MORE SHE READS (the lead, 12-24: daring must pay): one page; and two, one after the other, if she was as near as `dare` when his thumb lifted. Dot hides her eyes then, and the second page on the bar glows.
 *   WHERE SHE HANGS only shut eyes show: the first time ahead, where he expects her; from the second page on, on either side of him, whichever she came from.
 *   THE FIRST TIME cannot be lost: she stops right behind him, breathes, and goes away again.
 *
 * ROUND TWO (w8-picks.md: 8-2 again): a drop, and flowers over it. By each flower there is a perch, and nowhere else. He hangs on a flower and lets go: his eyes are shut as long as he dreams, she hangs
 * still and reads, `readsOn` s, and he crosses on the dream's boughs to where she hangs, between two flowers. In either he lets go again and wakes beside her. Let go early, and she hangs at the far end.
 *   WHICH FLOWER (the lead, 12-24, after W8-PITCH-1's play): her ears are to the side he comes from. The near flower is soon reached, and she stirs as he comes, a clock of `stirs` s: he is awake before it is out, or she
 *   looks up. The far one is behind her back, where she hears nothing: down the long road, past her, and up again. Once she stirs her ears go with him: there is no slipping by under her.
 *   SHE LOOKS UP: asleep she touches nobody, ever; she only goes on to the next place. But who opens his eyes just then has her coming at him, and near.
 * Pure: the rule and its places. pieces/monarchPiece.ts runs and draws it.
 */
import { ROOM_SEE } from './cameraFollow.ts';

export const MONARCH = {
  /** no thumb on the glass so long: half shut, and she stops; asleep, and he sees her (s) */
  half: 0.6, asleep: 2, /** a thumb back, and they are open (s) */ opens: 0.2,
  /** she sets out so far from him, comes so fast, and has him at so near (px, px/s) */
  far: 1350, pace: 300, touch: 40,
  /** DOT'S THREE FEATHERS: one goes up at each (px), and at `dare` they turn white: four beats, 0.8 s apart, like a count (the lead: so that a thumb can be on time without reading). In the plan 650, 480 and 330, at 200 px/s, with the hop at the end counted against him; in the real engine he hops as he runs, and got to her
   *  from the first feather every time: so all of it is half as far again, and as fast, and the feathers go up at the plan's own seconds */
  feathers: [1030, 790, 550],
  /** as near as this as his thumb lifts, and she reads two (px) */
  dare: 310, /* (0.9 s before she has him: a late thumb needs 0.3 of it; the lead, 12-24; and the three before it as much earlier, or the count is not even) */ /** his thumb off, she comes no nearer than this (px) */ stops: 100,
  /** her one breath, from his eyes open to her being off (s) */
  breath: { normal: 2, easy: 2.5 }, /** who only blinked: she had not even folded her wings (s). Played by hands: with the whole breath he ran and hopped on luck, and looking was worth nothing */ blink: { normal: 0.8, easy: 1.4 },
  /** never nearer to him than this does she hang herself up (px): he has to come to her */
  room: 90, /** so far he gets in one breath, and up so far from where he stands: further off she never takes her page out (px) */ reach: 480, up: 300, /** asleep, and she has folded her wings and has it out (s, after `asleep`) */ folds: 0.2,
  /** he is beside her: so near across, his feet so far under her bough (px) */
  beside: { across: 84, under: [36, 200] }, /** where he hangs, from her (px) */ apart: 66,
  /** her times (s): to her perch, off it, gone before she comes again; the first time, behind him; a page; he is carried */
  settles: 0.4, /** and where she has to go over his head for it (round two's last page), he sees her do it (s) */ crosses: 1.3, leaves: 0.8, gone: 0.35, stands: 1.8, reads: 3, carries: 1.5,
  /** round two: she reads so long by one flower, then she moves on to the next (s); never by a flower nearer to him than this (px); eyes open somewhere else, and she is off so soon (s) */
  readsOn: { normal: 18, easy: 24 }, /** so near her tree he is coming to her: she stays (px) */ nears: 450, other: 250, off: 0.7,
  /** she hears him so far from her head, on the side of her ears: half a round, and it is drawn just so (px); so long, and she looks up; quiet again, it is gone in `calms`; she looks round so long before she goes on (s); woken then, he has her so near (px) */
  hears: 300, head: 122, stirs: { normal: 2.8, easy: 4.4 }, /** from the second page on, not on Easy: the brave way through the flower in front of her is for the first page only, and behind her is the way (the lead, 12-26) */ sharp: 1.5, calms: 1.6, looks: 2, woken: 790,
  /** the third page: she stays away so much longer while he is not up there yet (s) */
  climbs: 2.4,
  /** she hums far off at the start till he has had time to look round (s) */
  begins: 3.4,
  /** pages a round (Easy: one fewer) */
  pages: { normal: 3, easy: 2 },
  /** HELP: so often running without a page, and her breath is that much longer till the next, and she stays away that much longer first: time to go up (s); at the third page fireflies show the way up
   *  after so many */
  help: { after: 3, more: 0.6, gone: 2.4, shows: 2, /** and she comes that much slower: a slow thumb has time too */ pace: 0.7 },
} as const;
/** what she reads: the nine pages (w8-journey.md, ruled 12-24, 4:20 PM); three a round. (8-7's and 8-9's are cut to the law's 12 words, nothing added: for the lead's yes) */
export const PAGES: readonly string[] = ['She held the light for him. He thought it was the sun.', 'He asked a tapir to move over. In its own dream.', 'They threw him. He said thank you each time.',
  'He put the jar down. The lights went up to bed.', 'He jumped on the moon. It was a moth. He said sorry.', 'He landed. I did not hear it. I am a bat.',
  'Seven walked over him, and then the bird.', 'He tucked them all in. One of them twice.', 'The bird slept, and he did not. I had nothing to write.'];
/** Dot (w8-boss.md: her whisper, ruled; "Now. Shut.", the lead after DIRECT-64's cold play; the tip, ruled) */
export const DOT_SAYS = { whisper: "I'm up. I'm up. Shut your eyes. I've got this one.", now: 'Now. Shut.', tip: 'She only stops when your eyes are shut.', /** round three, the first time he goes to where she is (the lead, 12-24) */ first: 'Be there first.', /** round two, the first time and every third: her page has gone out, for she heard him on the side she listens to (READ-1, 12-26) */ heard: 'She heard you. Go round behind her.' } as const;

/** which of the nine she reads as the `i`th of a round that begins with `from`: on Easy, one fewer, the first is left out of rounds two and three, so that each ends on its own last line, and the last of all is always read (the lead, 12-24); round one keeps its first, where the story begins */
export const pageAt = (from: number, i: number, easy: boolean): string => PAGES[from + i + (easy && from ? MONARCH.pages.normal - MONARCH.pages.easy : 0)];
/** a place under a bough where she can hang: its middle, the bough's underside, which row (0 the lower) */
export interface Perch { x: number; y: number; row: number }
/** can he be beside her as she hangs there, from this floor: standing, or with one hop (dreamCheck.ts; his feet in `beside.under`, 120 px of a hop's 128) */
export const besideHer = (p: { x: number; y: number; width: number }, q: Perch): boolean => q.x >= p.x - MONARCH.beside.across && q.x <= p.x + p.width + MONARCH.beside.across && p.y >= q.y + MONARCH.beside.under[0] && p.y - 120 <= q.y + MONARCH.beside.under[1];
export interface MonarchRow {
  /** the wood's two ends, its floor, where he begins and is carried back to */
  x0: number; x1: number; floor: number; start: number;
  /** every bough over the floor: its ends, its top, how thick, its row; row 2 is only a way up */
  boughs: ReadonlyArray<{ x0: number; x1: number; y: number; thick: number; row: number }>;
  perches: readonly Perch[];
  /** round two: so many flowers to a perch, in their order from the left (dream.ts blooms) */
  flowers?: number;
  /** round three (monarchRound.ts): she flies from perch to perch in this order, always the same; on Easy these */
  round?: { normal: readonly number[]; easy: readonly number[] };
  /** the first of her pages this round */
  from: number;
  /** in paint (pictures/monarchArt.ts); unset, gray. It changes no rule */
  painted?: boolean;
}
/** what the view keeps in there: the wood and the 60 px of trunk at each end of it, never more (cameraFollow.ts roomXRange) */
export const roomOf = (r: MonarchRow): { x0: number; x1: number; roams: true } => ({ x0: r.x0 - 60 + ROOM_SEE, x1: r.x1 + 60 - ROOM_SEE, roams: true });
/** what his dream is doing, in round two: he dreams (his eyes are shut whatever his thumb does); the flower he has just woken at, this step */
export interface Dreams { on: boolean; /** he hangs on a flower */ hangs: boolean; /** which */ at?: number | null; woke: number | null }
export type Mode = 'waits' | 'comes' | 'stands' | 'settles' | 'hangs' | 'breath' | 'leaves' | 'reads' | 'carries' | 'won';
export type MonarchEvent = 'comes' | 'feather' | 'stands' | 'half' | 'hangs' | 'asleep' | 'folds' | 'breath' | 'leaves' | 'beside' | 'page' | 'taken' | 'down' | 'help' | 'moves' | 'stirs' | 'looks' | 'won';
export interface Him { x: number; y: number; grounded: boolean }

/** a coin out of a number */
const coin = (n: number): boolean => { let h = n | 0; h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) & 1) === 1; };

export class Monarch {
  mode: Mode = 'waits';
  /** since this began (s) */
  t = 0;
  x: number; y: number;
  /** which side she comes from: -1 the left; and out of the boughs overhead */
  side: -1 | 1 = 1; above = false;
  perch: Perch | null = null;
  /** no thumb on the glass for so long (s) */
  off = 0;
  /** he has seen where she hangs, since his eyes last shut */
  seen = false;
  /** she has folded her wings and has her page out: she stays */
  out = false;
  /** one breath reaches her where she hangs */
  reached = true;
  /** how near she was as his thumb lifted (px) */
  protected lift = Infinity;
  pages = 0;
  /** misses running: too far, or taken */
  misses = 0;
  spared = false;
  /** ROUND TWO: how far she is woken by him (0 to 1), which side her ears are to, and she has looked up */
  stir = 0; ear: -1 | 1 = -1; looks = false;
  /** he has touched her, and she is showing him the flower: so long she does not stir (s) */
  calm = 0;
  /** the feathers up now, and the most of this coming */
  up = 0;
  /** the pages she will read this time */
  gives = 1;
  readonly count = { taken: 0, far: 0, comes: 0, dared: 0 };
  protected begun = false;
  /** all its time (s): which side she takes is by when he let go, to the hundredth: nobody can learn it */
  protected age = 0;
  protected from = { x: 0, y: 0 };
  constructor(readonly row: MonarchRow, readonly easy: boolean) { this.x = row.x1; this.y = row.floor - 300; }
  get need() { return MONARCH.pages[this.easy ? 'easy' : 'normal']; }
  get half() { return this.off >= MONARCH.half; }
  get asleep() { return this.off >= MONARCH.asleep; }
  get breath() { return (this.out ? MONARCH.breath : MONARCH.blink)[this.easy ? 'easy' : 'normal'] + (this.misses >= MONARCH.help.after ? MONARCH.help.more : 0); }
  /** the third page's: out of the boughs, and one bough up */
  private get high() { return !this.row.flowers && this.pages >= 2; }
  /** HER HUM as he hears it: how loud, how near (0 to 1), and from which side (-1 to 1). Softer the further off she is, close and kind once he sleeps. Where she HANGS it never tells before he has seen her:
   *  only shut eyes show that */
  hum(him: Him): { level: number; close: number; side: number } {
    const d = this.near(him), u = this.mode === 'waits' || this.mode === 'leaves' ? 0 : Math.max(0, Math.min(1, 1 - (d - 120) / 1180)), hangs = this.mode === 'settles' || this.mode === 'hangs' || this.mode === 'breath', hid = hangs && !this.seen, side = hid ? 0 : Math.max(-1, Math.min(1, (this.x - him.x) / 400));
    // (she reads: nobody hums and reads. Asleep, wherever she is, she is close)
    if (this.mode === 'reads') return { level: 0, close: 1, side };
    const s = Math.max(0, Math.min(1, (this.off - MONARCH.half) / (MONARCH.asleep - MONARCH.half)));
    const level = hid ? 0.5 : 0.3 + 0.46 * u * u, close = hid ? 0.5 : u;
    return { level: level + (1 - level) * s, close: close + (1 - close) * s, side };
  }
  /** her wings, as he hears them: only while she is on them, and near (0 to 1). They tell no more than her hum does */
  wings(him: Him): number { return ['comes', 'stands', 'settles', 'leaves', 'carries'].includes(this.mode) ? Math.max(0, Math.min(1, 1 - (this.near(him) - 120) / 900)) : 0; }
  /** he is hers, or beside her: nothing his thumb does moves him */
  get has() { return this.mode === 'carries' || this.mode === 'reads' || this.mode === 'won'; }
  near(him: Him): number { return Math.hypot(this.x - him.x, this.y - (him.y - 45)); }
  /** he goes on missing her up there: the way up is shown */
  get showsUp() { return this.high && this.misses >= MONARCH.help.shows; }
  /** she is so near now that, let go this moment, he gets two: seen on Dot, and on the bar */
  dares(him: Him): boolean { return this.mode === 'comes' && (this.off > 0 ? this.lift : this.near(him)) <= MONARCH.dare; }
  /** so many pages may still be read this round */
  get rest() { return this.need - this.pages; }
  /** a tap turns the page: nobody has to wait for it */
  turn() { if (this.mode === 'reads' && this.t > 0.9) this.t = MONARCH.reads; }
  protected go(mode: Mode) { this.mode = mode; this.t = 0; }

  step(dt: number, him: Him, thumb: boolean, facing: 1 | -1, dream?: Dreams): MonarchEvent[] {
    const out: MonarchEvent[] = [], was = this.off;
    this.t += dt; this.age += dt;
    // (awake at a flower: his eyes are open, though no thumb is on the glass: that was the letting go)
    this.off = this.has || typeof dream?.woke === 'number' ? 0 : thumb && !dream?.on ? 0 : this.off + dt;
    if (!was && this.off > 0) this.lift = this.near(him);
    if (was < MONARCH.half && this.half) out.push('half');
    if (was < MONARCH.asleep && this.asleep) out.push('asleep');
    if (this.asleep && (this.mode === 'hangs' || this.mode === 'settles')) this.seen = true;
    if (this.mode === 'hangs' && this.reached && this.off >= MONARCH.asleep + MONARCH.folds && !this.out) { this.out = true; out.push('folds'); }
    switch (this.mode) {
      case 'waits':
        // (his eyes shut, she only waits: she sets out once they are open, and never at a sleeper)
        // (round two: whoever dreams has somebody to go to)
        if (this.row.flowers && this.half) { this.gives = 1; this.hangsUp(him, dream); break; }
        if (!this.half && this.t >= (!this.begun ? MONARCH.begins : MONARCH.gone + (this.misses >= MONARCH.help.after ? MONARCH.help.gone : 0) + (this.high && him.y > this.row.boughs[0].y + 4 ? MONARCH.climbs : 0))) { this.sets(him, facing); out.push('comes'); }
        break;
      case 'comes': {
        if (this.half) { this.gives = this.lift <= MONARCH.dare ? Math.min(2, this.rest) : 1; if (this.hangsUp(him, dream)) break; }
        // (his thumb off: she may not take him, she only comes a little nearer)
        if (this.off > 0 && this.near(him) <= MONARCH.stops) break;
        const d = this.near(him), k = Math.min(1, (MONARCH.pace * (this.misses >= MONARCH.help.after ? MONARCH.help.pace : 1) * dt) / Math.max(1, d));
        this.x += (him.x - this.x) * k; this.y += (him.y - 45 - this.y) * k;
        const n = MONARCH.feathers.filter((f) => this.near(him) < f).length;
        if (n > this.up) { this.up = n; out.push('feather'); }
        if (this.near(him) >= MONARCH.touch) break;
        // (WHITE FEATHERS SAY STOP, and the first time they cost nothing, whether or not she has read to him by then: who learned to shut his eyes early met them first with a heart. 12-26)
        if (!this.spared) { this.spared = true; this.go('stands'); out.push('stands'); break; }
        this.count.taken++; this.misses++; this.from = { x: him.x, y: him.y }; this.go('carries'); out.push('taken');
        if (this.misses === MONARCH.help.after) out.push('help');
        break;
      }
      case 'stands': if (this.t >= MONARCH.stands) this.away(out); break;
      case 'settles': {
        if (this.over && this.half && dream?.hangs && !dream.on) this.t = 0; // (she sets out over him only once his dream is open: he is to see it from the start. His eyes open again before that: no dream, and she does not wait for one)
        const u = Math.min(1, this.t / (this.over ? MONARCH.crosses : MONARCH.settles)), e = u * u * (3 - 2 * u), q = this.perch!;
        this.x = this.from.x + (q.x - this.from.x) * e; this.y = this.over ? this.from.y + (q.y - this.from.y) * (1 - (1 - e) ** 5) - 25 * Math.sin(Math.PI * e) /* (up over his flower at once, and then along under the page windows) */ : this.from.y + (q.y - this.from.y) * e;
        if (u >= 1) { this.go('hangs'); out.push('hangs'); }
        break;
      }
      case 'hangs':
        // (ASLEEP IN A FLOWER OF HERS he is where she wants him (the one before her: only while her ear is gentle): she looks up no more and goes nowhere, she takes her page out again and waits till he wakes. She had moved on while he was waking, and he
        //  dropped out of the flower with nobody there: DIRECT-54, 12-26)
        if (this.row.flowers && dream?.on && typeof dream.at === 'number' && Math.floor(dream.at / this.row.flowers) === this.row.perches.indexOf(this.perch!) && !(this.sharp && (dream.at % this.row.flowers ? 1 : -1) === this.front)) { this.looks = false; this.stir = 0; this.t = Math.min(this.t, MONARCH.readsOn.normal - 2); break; }
        if (this.row.flowers && this.hears(dt, him, dream, out)) break;
        // (he is at her tree, on his way up to her: she reads on, however long he takes. She went eight times running just as he had climbed the low stair: 4 minutes, 12-26)
        if (this.row.flowers && dream?.on && !this.looks && Math.abs(him.x - this.perch!.x) < MONARCH.nears) this.t = Math.min(this.t, MONARCH.readsOn.normal - 6);
        if (!this.half) {
          if (this.row.flowers && typeof dream?.woke === 'number' && Math.floor(dream.woke / this.row.flowers) === this.row.perches.indexOf(this.perch!)) { this.misses = 0; if (this.gives > 1) this.count.dared++; this.go('reads'); out.push('beside'); break; }
          // (he let go too early: nothing lost, she comes on from where she is; but one bough up from him, he is let go first)
          if (!this.reached && !this.row.flowers && this.perch && him.y - this.perch.y <= MONARCH.up) { this.up = MONARCH.feathers.filter((f) => this.near(him) < f).length; this.count.far++; this.go('comes'); out.push('comes'); break; }
          this.go('breath'); out.push('breath');
        } else if (this.row.flowers && (this.looks ? this.t >= MONARCH.looks : this.t >= MONARCH.readsOn[this.easy ? 'easy' : 'normal'] + (this.misses >= MONARCH.help.after ? 6 : 0))) {
          // (she turns the page and moves on, to the next flower along)
          const P = this.row.perches, i = P.indexOf(this.perch!), to = P[i + 1] && Math.abs(P[i + 1].x - him.x) >= MONARCH.other && (!P[i - 1] || P[i + 1].x > him.x) ? P[i + 1] : P[i - 1] ?? P[i + 1];
          this.misses++; this.gives = 1; this.from = { x: this.x, y: this.y }; this.perch = this.kept = to; this.over = true; /* (he sees where to: she was gone in half a second. DIRECT-54, 12-26) */ this.listens(him); this.go('settles'); out.push('moves');
        }
        break;
      case 'breath':
        if (!this.row.flowers && this.beside(him)) { this.misses = 0; if (this.gives > 1) this.count.dared++; this.go('reads'); out.push('beside'); break; }
        if (this.t >= (this.row.flowers ? MONARCH.off : this.breath)) { this.count.far++; this.misses++; this.away(out); if (this.misses === MONARCH.help.after) out.push('help'); }
        break;
      case 'leaves': if (this.t >= MONARCH.leaves) { this.up = 0; this.go('waits'); } break;
      case 'reads':
        if (this.t < MONARCH.reads) break;
        this.pages++; this.kept = null; out.push('page');
        if (this.pages >= this.need) { this.go('won'); out.push('won'); } else if (--this.gives > 0) { this.go('reads'); out.push('beside'); } else this.away(out);
        break;
      case 'carries': if (this.t >= MONARCH.carries) { out.push('down'); this.away(out); } break;
    }
    return out;
  }
  /** her ears: to the side he is on, till she stirs */
  private listens(him: Him) { this.stir = this.calm = 0; this.looks = false; this.ear = this.front = him.x < this.perch!.x ? -1 : 1; }
  /** the side she looks to as she hangs herself up: his */
  private front: 1 | -1 = 1;
  /** round two, from the second page on, not on Easy */
  get sharp() { return !!this.row.flowers && !this.easy && this.pages > 0; }
  /** ROUND TWO: he comes near in his dream, and she stirs, and looks up; true: he woke as she did, and she comes at him */
  private hears(dt: number, him: Him, dream: Dreams | undefined, out: MonarchEvent[]): boolean {
    if (this.looks) {
      if (this.half) return false;
      const s = him.x < this.perch!.x ? 1 : -1; this.side = s; this.x = him.x + s * MONARCH.woken; this.y = him.y - 45; this.misses++; this.perch = null; this.out = this.looks = false; this.stir = 0; this.count.comes++;
      this.up = MONARCH.feathers.filter((f) => this.near(him) < f).length; this.go('comes'); out.push('comes'); return true;
    }
    if (this.calm > 0) { this.calm -= dt; this.stir = 0; return false; }
    if (!dream?.on) return false;
    const dx = him.x - this.perch!.x, near = Math.hypot(dx, him.y - 45 - this.perch!.y - MONARCH.head) <= MONARCH.hears && (this.stir > 0 || (dx < 0 ? -1 : 1) === this.ear), was = this.stir;
    this.stir = Math.max(0, Math.min(1, this.stir + (near ? dt / (this.sharp && him.y < this.row.floor + 60 ? MONARCH.sharp : /* (on the low road and its stairs her ear stays gentle) */ MONARCH.stirs[this.easy ? 'easy' : 'normal'] + (this.misses >= MONARCH.help.after ? 1 : 0)) : -dt / MONARCH.calms)));
    if (this.stir > 0) { this.ear = dx < 0 ? -1 : 1; if (!was) out.push('stirs'); }
    if (this.stir >= 1) { this.looks = true; this.t = 0; this.gives = 1; out.push('looks'); }
    return false;
  }
  /** WHAT HE HAS SEEN WITH HIS EYES SHUT IS TRUE: where she hung then she hangs again, and comes from there, till her page is read (she had come back to the other side of him, on round two's last page: READ-1, 12-26) */
  kept: Perch | null = null;
  /** she flies to her place from where she was, slowly, where he sees it: across his head, or on to the next tree */
  over = false;
  /** she hangs herself up, where she is; false: there is no place for her where he is, and she goes on as she was */
  private hangsUp(him: Him, dream?: Dreams): boolean {
    const to = this.take(him); if (!to) return false;
    this.perch = to; this.kept = this.perch; this.out = false; this.over = !!this.row.flowers && (this.perch.x - him.x) * (this.x - him.x) < 0;
    // (round two: only from a flower is there a way to her)
    this.reached = this.row.flowers ? !!(dream?.hangs || dream?.on) : (Math.abs(this.perch.x - him.x) <= MONARCH.reach && him.y - this.perch.y <= MONARCH.up && this.noGap(him, this.perch)); this.from = { x: this.x, y: this.y }; this.seen = false; this.listens(him); this.go('settles'); return true;
  }
  protected away(out: MonarchEvent[]) { this.go('leaves'); out.push('leaves'); }
  /** she sets out: the first time from ahead, then from behind him, then from above; where the wood ends at once on that side, from the other */
  private sets(him: Him, facing: 1 | -1) {
    const R = this.row, open = (s: number) => (s < 0 ? him.x - R.x0 : R.x1 - him.x) > 760;
    let s: -1 | 1 = !this.begun ? facing : this.pages === 1 ? (-facing as -1 | 1) : (-this.side as -1 | 1);
    if (!open(s) && open(-s)) s = -s as -1 | 1;
    // (round two: out of the middle of the wood, so that his way is not twice the one he knows)
    if (R.flowers) s = this.kept && Math.abs(this.kept.x - him.x) >= MONARCH.other ? (this.kept.x < him.x ? -1 : 1) : him.x < (R.x0 + R.x1) / 2 ? 1 : -1;
    this.begun = true; this.side = s; this.above = this.high; this.perch = null; this.out = this.seen = false; this.up = 0; this.count.comes++;
    this.x = him.x + s * MONARCH.far * (this.above ? 0.7 : 1); this.y = him.y - 45 - (this.above ? 0.714 * MONARCH.far : 0);
    this.go('comes');
  }
  /** the perch she takes: nearest to where she is, on the bough over his head (the third page: the upper one), never so near that he need not move; null: none is there (he is up where all of them are beside him or under him) */
  take(him: Him): Perch | null {
    if (this.row.flowers) {
      if (this.kept && Math.abs(this.kept.x - him.x) >= MONARCH.other) return this.kept;
      const all = this.row.perches.filter((q) => Math.abs(q.x - him.x) >= MONARCH.other), s = Math.sign(this.x - him.x), ahead = all.filter((q) => (q.x - him.x) * s > 0), some = ahead.length ? ahead : all, early = this.mode === 'comes' && this.lift > MONARCH.feathers[1], far = (q: Perch) => Math.abs(q.x - him.x);
      // (THE LAST PAGE: she flies over his head, and he sees it (`over`), and hangs on the side she did not come from; who runs off without looking loses his way, never a heart)
      const behind = this.rest === 1 && this.pages ? all.filter((q) => (q.x - him.x) * s < 0) : [];
      if (behind.length) return behind.reduce((a, b) => (Math.abs(b.x - him.x) < Math.abs(a.x - him.x) ? b : a));
      // (let go in time, and she takes the next place on her side; too early, and it is the far end)
      if (!some.length) return null;
      return some.reduce((a, b) => (early ? far(b) > far(a) : far(b) < far(a)) ? b : a);
    }
    const over = (q: Perch) => him.y - q.y > 100, row = this.high ? 1 : Math.min(...this.row.perches.filter(over).map((q) => q.row)), all = this.row.perches.filter((q) => q.row === row && Math.abs(q.x - him.x) >= MONARCH.room);
    // (let go at the last feather there is always one he can get to: never across a gap of the lower bough from him)
    const near = this.up < 3 ? [] : all.filter((q) => Math.abs(q.x - him.x) <= MONARCH.reach && this.noGap(him, q)), d = Math.abs(this.x - him.x),
      // (and never further off than she is, or who lets go too early by a gap would send her back over it for ever)
      by = all.filter((q) => Math.abs(q.x - him.x) <= d + 60), some = near.length ? near : by.length ? by : all;
    const to = this.pages && coin(Math.floor(this.age * 100) + Math.floor(him.x * 8) * 4099 + this.count.comes * 7919) ? -1 : 1, side = some.filter((q) => Math.sign(q.x - him.x) === to * Math.sign(this.x - him.x)), from = side.length ? side : some;
    if (!from.length) return null;
    return from.reduce((a, b) => (Math.abs(b.x - this.x) < Math.abs(a.x - this.x) ? b : a));
  }
  /** THE THIRD PAGE hangs over the bough he stands on, or no further out than a hop off its end: over a gap her page never comes out (a cold player stood 44 s before one: DIRECT-54, 12-26). Not up there yet, on a step or the floor: not yet */
  private noGap(him: Him, q: Perch): boolean { if (!this.high) return true; const on = this.row.boughs.find((b) => b.row === 0 && him.y <= b.y + 4 && him.x >= b.x0 - 20 && him.x <= b.x1 + 20); return !!on && q.x > on.x0 - 60 && q.x < on.x1 + 60; }
  /** he has hopped up beside her */
  beside(him: Him): boolean {
    const q = this.perch, B = MONARCH.beside; if (!q || him.grounded) return false;
    const under = him.y - q.y;
    return Math.abs(him.x - q.x) < B.across && under > B.under[0] && under < B.under[1];
  }
  /** back at his flag: what has been read stays read */
  again() { this.off = 0; this.stir = 0; this.looks = false; this.perch = null; this.up = 0; this.misses = Math.min(this.misses, MONARCH.help.after); this.go('waits'); }
}
