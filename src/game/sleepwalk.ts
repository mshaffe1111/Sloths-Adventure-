/**
 * sleepwalk — "STAND, THEY TURN. HANG, THEY CROSS!" (8-7, a gray toy; ENG-W6HERD). Little ones walk in their sleep, straight on, and never stop. His own body is every tool:
 *   the bridge   whichever way he comes down into a gap (off its edge at a run, or out of a leap that falls short) his hands and feet have both its edges, and he hangs there, belly up. No button.
 *                A flick takes him off it, the way he leans; whoever is on him then falls. A leap from the edge still clears the gap: he may go on ahead
 *   from bridge to bridge   gaps stand over one another: a flick straight up springs him a whole floor up, into the one above, a pull down lets him fall into the one below
 *   the wall     standing still on their way he is one: they bump his tummy and turn round. At a run he goes by between them, and turns nobody
 * A little one that falls is caught by fireflies. They carry it back to where it came on to that floor and hold it there, asleep in the air, till he is on that floor again: so whoever falls waits for him, and
 * they make a bunch once more. (Set down at once they fell again every three seconds, on three floors, and nobody could ever catch up.) Nothing here hurts anybody; a fall costs its time.
 * Pure: no canvas, no engine, no stage. pieces/sleepwalkPiece.ts runs it.
 */
export const WALK = {
  /** px/s (Normal, Easy); from one to the next; half its width; its height; what it steps up without turning */
  speed: [120, 98], apart: 35, /** up its pegs, times its pace */ climb: 0.6, half: 11, tall: 30, step: 28, /** Dot, the eighth, is in the bed so long, and has settled: only then her last line (s) */ settled: 0.5,
  /** so far it falls (px) before the fireflies have it; how long they take to bring it back (s) */
  drop: 120, back: 1.4, /** and first it sits on its leaf a moment, sound asleep (s) */ rest: 0.6, g: 1500,
  /** he stands still under this (px/s); how near his middle they bump him; how long his tummy shakes */
  still: 45, bump: 31, shake: 0.35,
  /** he has to have settled so long where they wait for him, hanging or standing: one who only comes by lets nobody fall again (s) */
  calm: 0.45,
  /** who has just come over him goes by him this long: he hops off, stops for breath a step on, and was a wall to the last of them, who turned and walked back into the gap (s) */
  by: 2.2,
  /** on Easy a turned row sleeps so much longer (s) */ ease: 0.8,
  /** he was a wall to the other bunch: so long after the last of those has turned (s: he has the whole floor to run) */ dash: 1.2,
  /** a row answers him when he stands so near one of it (px); and having turned, stands so far nearer the wall */ beside: 54, away: 18,
  /** where two rows sleep: the first so far from the gap (px) */ door: 64,
  /** they walk into him and into one another, and stand there, squashed: from one to the next (px); so long after the last bump (s); then they peel off, the hindmost first, one every so often (s) */ pile: 16, beat: 0.7, /** two bunches nose to nose on him: so long */ nose: 1.3, peel: 0.24,
  /** nobody there: they sit down so far from a gap, and from a bough's end (px); from one to the next */ off: [16, 66], seat: 22,
  /** the fireflies take one that fell up to its own, when most of them are over (s) */ join: 1.3,
} as const;
export const BRIDGE = {
  /** from under its edge to this far down his hands still have it (px) */
  deep: 90, /** from below his hands reach its edges out of a second hop that ends so far under it (px); out of a single one they do not: it would hold him whenever he hops by underneath */ reach: 62,
  /** how long he takes to be stretched right across (s) */ take: 0.13,
  /** how far his middle hangs: alone, and for each one on him (px); and how he gives: spring and drag; a foot set down on him pushes so hard (px/s) */
  sag: 9, each: 5, spring: 190, drag: 13, foot: 46, dent: 5,
  /** nobody there: at the edge it stops, one foot in the air, so long (Normal, Easy: s); then it backs off and sits down. Nobody ever steps out */ teeter: [0.4, 0.7],
  /** he lets go: whoever has come this far over him (0..1) gets to the edge with a hop */
  safe: 0.62,
} as const;

/** HE HOLDS THE DOOR FOR THE SLOW ONE: one gap, a bunch from the one side, and the last of it, the smallest, in a cap too long for it, can hardly keep its eyes open. The others are over and up, and look back for it. When it
 *  is nearly over a whole row comes from the other side, and they stand nose to nose on his tummy. He lets go: the hole keeps the row off, and the small one slips over; he drops back, and the row walks over him.
 *  From his middle on a flick lets it through, whether they have met or not; before that it only hops back, and nobody falls for it */
export const DOOR = {
  /** the row's pace, and the small one's (Normal, Easy): times their pace */ slow: 0.6, tired: [0.46, 0.44], /** he lets go: from so far over it slips across; before that it hops back */ safe: 0.5,
  /** there it meets the first of the row: so far over */ meet: 0.8, /** and nose to nose they stand so long (Normal, Easy: s) */ nose: [1.8, 2.2],
  /** he has to hang so long before they get up (s) */ wait: 0.3, /** the first of the row sleeps so far from the gap (px) */ row: 96, /** up in the tree, where there is less room */ up: 84, /** they have bumped, and sit at their edges again: so long, and they get up once more (s) */ again: 0.5, /** they have met the first time: so long nobody tells him anything, he may find it himself (s) */ hint: 4, /** the small one has stood on him so long and nobody has come, for whatever reason: he is told all the same (s) */ alone: 6,
  /** the row steps back so far behind the pegs, one so far behind the other (px) */ back: [66, 28],
  /** it stops for a great yawn: so far before the gap (px), so long (s) */ yawn: [46, 1],
} as const;
export interface Box { x0: number; x1: number; y: number; /** its underside */ bottom: number }
export interface Gap { x0: number; x1: number; y: number }
/** where they come out: one every `apart` px of their way, the first `wait` s from the start */
export interface Den { x: number; y: number; dir: 1 | -1; n: number; wait?: number; /** the first comes so much ahead of the others (s); should it fall, they wait till it is back */ first?: number; /** they come when he is on their floor and the other bunch is over, as from the pegs */ waits?: boolean; /** they come once so many have crossed this gap (`wait` counts from then) */ after?: { gap: number; n: number }; /** they come once he has turned that bunch, or it is off the ground */ up?: number }
/** pegs in the bark they climb in their sleep: from the floor at y0 to the one at y1, and on from there `dir`; 0: back out to the side it came from */
export interface Ladder { x: number; /** its top, if the pegs slant */ x1?: number; y0: number; y1: number; dir: 1 | -1 | 0; /** only who walks that way finds them */ from?: 1 | -1; /** only who has come over him on this floor */ over?: boolean }
/** where one of them has got to, and what it does there: butts against a stone, goes round a stump, walks for the water (when he comes near) */
export interface Stray { x: number; y: number; does: 'butts' | 'rounds' | 'strays'; /** it is not on the way: nobody tells him of it */ hidden?: boolean; /** round so far (px); from where in its round (rad); how high the stump is (px) */ r?: number; tall?: number; from?: number; /** it sets out as soon as he is this near (px) */ near?: number; /** on its way home it cannot pass the stump of that one: round it goes, once */ falls?: number }
export interface SleepRow { /** gaps (their places in `gaps`) where a petal comes down on to his tummy once all of them are over (pieces/sleepwalkPiece.ts); laid hidden, giftAt */ gifts?: readonly number[]; /** in its own paint (sleepArt.ts), not in gray */ painted?: true; boxes: readonly Box[]; gaps: readonly Gap[]; ladders?: readonly Ladder[]; dens: readonly Den[]; /** their bed: whoever comes to it is in it */ nest: { x: number; y: number }; /** so many in bed open the way */ enough: number; /** the eighth, when enough are in bed: she comes out of this den by herself */ last?: Den; /** so many he did not find: when the others are in bed the fireflies bring them, one after the other, and only then comes the eighth. In bed there are always all of them */ late?: number; /** the tree's two sides: the view keeps to them */ tree?: { x0: number; x1: number }; /** boughs that end in the air, `dir` the way out: his claws hold there, nobody else's do */ ends?: readonly { x: number; y: number; dir: 1 | -1 }[]; /** floors (y) where the two bunches come at one gap from both sides: they stand asleep in a row, `apart` from one to the next, and set out when he hangs there. Where they meet they turn each other round, go back to their places and sleep on. He touches a sleeping row or stands beside it: it turns to the wall, goes to the wall first, and comes second */ meets?: readonly number[]; /** of those floors, the ones where the bridge is a door (DOOR); the bunches come in the order of `dens` */ doors?: readonly number[]; /** they have walked off, over land (sleepGround.ts) */ ground?: { home: { x: number; y: number }; strays: readonly Stray[]; water?: readonly { x0: number; x1: number; y: number }[]; /** in this gap, on the way home, the last of them lies down on him and sleeps */ dozes?: number; /** their door stands at the foot of this tree: when he goes up into it, whom he has brought sleep there in its two lowest doors (sleepGround.ts upstairs) */ up?: SleepRow; /** a curtain of leaves before a hidden one */ leaves?: readonly { x: number; y: number }[] } }

export interface Walker { den: number; x: number; y: number; dir: 1 | -1; vy: number; how: 'in' | 'walks' | 'climbs' | 'hops' | 'falls' | 'floats' | 'joins' | 'home' | 'lost' | 'waits' | 'drops' | /** nobody was there: it has backed off from the edge and sat down, asleep, till he is */ 'sits'; /** s since that began */ t: number; from: { x: number; y: number }; /** its feet, for the picture (px walked) */ way: number; /** falls so far */ fell: number; /** so long yet it goes by him, whether he stands there or not (s) */ by: number; /** where the fireflies bring it: the way on to this floor */ back: { x: number; y: number; dir: 1 | -1 }; ladder: number; /** which way it walked when it came to the vine */ side: 1 | -1; /** how many floors it has climbed; it holds on at the pegs and waits for the rest of its bunch */ rung: number; nap?: boolean; waits: number; /** s since the way was clear; how many floors it had climbed when it last came over him */ clear: number; across: number; /** he turned it just before its pegs: it finds them from this side too */ freed?: boolean; /** he touched it from behind: it starts (s since) */ start?: number; /** its place in the row, where the two bunches meet; it is on its way back there */ slot?: number; goes?: boolean; /** which way it stepped on to him */ came?: 1 | -1; /** the fireflies brought it at the end */ late?: boolean; /** where it sits down (x) */ seat?: number; /** it hops back to the side it came from */ aback?: boolean; /** it stands and yawns (s to go; undefined: not yet) */ yawn?: number; /** so long it has stood over the edge (s) */ edge: number; teeters?: boolean; /** so long it has stood flat against him, or against the one before it (s; 0: it does not) */ turn: number }
/** where such a petal comes to lie: in his hands' reach as he hangs there */
export const giftAt = (g: Gap): { x: number; y: number } => ({ x: (g.x0 + g.x1) / 2, y: g.y - 14 });
export interface Him { x: number; y: number; vx: number; vy: number; grounded: boolean; /** hops he has left in the air */ jumpsLeft?: number }
export type SleepEvent = { t: number; what: 'takes' | 'leaves' | 'on' | 'off' | 'bump' | 'falls' | 'back' | 'home' | 'eighth' | 'dozes' | 'sits' | 'yawns'; who?: number; n?: number };

/** the belly under x while he hangs in gap g (its middle `s` px down) */
export const belly = (g: Gap, s: number, x: number): number => { const u = Math.max(0, Math.min(1, (x - g.x0) / (g.x1 - g.x0))); return g.y + s * 4 * u * (1 - u); };

export class Sleepwalk {
  t = 0; walkers: Walker[] = [];
  /** the gap he hangs in, or null; since when (s); his middle, how far down and how fast */
  hangs: { gap: number; t: number; s: number; v: number; from: { x: number; y: number } } | null = null;
  shook = 0; /** how long he has hung in one gap, or stood still on one floor (s) */ calm = 0; readonly log: SleepEvent[] = [];
  /** how many have crossed each gap; the gap he has just let go of downward (it does not take him again on his way past) */
  /** who stands squashed against him, in the order they came; s since the last bump, and since one peeled off */ piles: Array<{ who: Walker[]; t: number; off: number; /** against the other bunch, not against him */ nose: boolean; /** they peel off: nobody joins it any more */ open?: boolean }> = [];
  /** so long somebody has waited for him, asleep on a leaf, on its pegs or in its door, with nobody else on the move and him not there (s) */ idle = 0;
  readonly crossed: number[]; skip = -1; /** the eighth is on her way; she is in bed too */ eighth: Walker | null = null; /** so many of the late ones the fireflies have brought */ brought = 0;
  constructor(readonly row: SleepRow, readonly easy = false) {
    this.crossed = row.gaps.map(() => 0);
    row.dens.forEach((d, k) => { for (let i = 0; i < d.n; i++) this.walkers.push({ back: { x: d.x, y: d.y, dir: d.dir }, ladder: -1, rung: 0, waits: 0, clear: 0, across: -1, edge: 0, turn: 0, side: d.dir, den: k, x: d.x, y: d.y, dir: d.dir, vy: 0, how: 'in', t: -(d.wait ?? 0) - (i ? d.first ?? 0 : 0) - (i * WALK.apart) / this.speed, from: { x: d.x, y: d.y }, way: 0, fell: 0, by: 0 }); });
    this.rows();
  }
  private meets(y: number): boolean { return !!this.row.meets?.some((q) => Math.abs(q - y) < 4); }
  /** it sleeps in its row on a floor where the two bunches meet */
  private inRow(w: Walker): boolean { return w.how === 'in' && w.slot !== undefined; }
  /** so often they have met; and on which floors (y) */ met = 0; private readonly metAt = new Set<number>(); /** rows that answer him now */ stirs: Array<{ den: number; t: number; x: number; front: boolean }> = [];
  get speed(): number { return WALK.speed[this.easy ? 1 : 0]; }
  /** the rows where they meet */
  private rows() { this.row.dens.forEach((d, k) => { if (this.row.meets?.some((y) => Math.abs(y - d.y) < 4)) this.walkers.filter((w) => w.den === k).forEach((w, i) => { w.slot = w.x = d.x - d.dir * WALK.apart * (this.isDoor(d.y) ? 0.9 : 0.6) * i; w.back = { x: this.isDoor(d.y) ? w.slot + d.dir * (DOOR.row - WALK.off[0] - WALK.seat - 4) : w.slot, y: d.y, dir: d.dir }; w.t = 0; }); }); }
  get home(): number { return this.walkers.filter((w) => w.how === 'home').length; }
  get done(): boolean { return this.row.last ? this.eighth?.how === 'home' : this.home >= this.row.enough; }
  /** who walks over him now */
  over(): Walker[] { const g = this.hangs && this.row.gaps[this.hangs.gap]; return g ? this.walkers.filter((w) => w.how === 'walks' && w.x > g.x0 && w.x < g.x1 && Math.abs(w.y - g.y) < 60) : []; }
  protected say(what: SleepEvent['what'], who?: number, n?: number) { this.log.push({ t: this.t, what, ...(who === undefined ? {} : { who }), ...(n === undefined ? {} : { n }) }); }

  /** the highest he was in this leap (y): a gap whose edge he never got above does not take him from below */
  protected peak = -Infinity;
  /** the gap he comes down into now, or -1 */
  into(p: Him): number { return p.grounded || p.vy <= 0 ? -1 : this.row.gaps.findIndex((g, i) => i !== this.skip && this.peak <= g.y + (p.jumpsLeft === 0 ? BRIDGE.reach : 6) && p.x > g.x0 - 6 && p.x < g.x1 + 6 && p.y > g.y + 1 && p.y < g.y + BRIDGE.deep); }
  take(gap: number, p: Him) { this.skip = -1; this.hangs = { gap, t: 0, s: 0, v: Math.min(260, Math.max(80, p.vy * 0.4)), from: { x: p.x, y: p.y } }; this.say('takes', undefined, gap); }
  /** all of them are over this gap, and nobody is on him (the late ones never come this way); `nearly`: but for the last, who is past his middle */
  allOver(k: number, nearly = false): boolean {
    const g = this.row.gaps[k], own = this.walkers.filter((w) => w.den >= 0 && !w.late), on = own.filter((w) => w.how === 'walks' && w.x > g.x0 && w.x < g.x1 && Math.abs(w.y - g.y) < 60);
    if (this.crossed[k] < 1 || (on.length && !(nearly && on.length === 1 && !on[0].turn && on[0].dir === on[0].back.dir && this.share(on[0], g) > 0.5))) return false;
    return own.every((w) => on.includes(w) || w.how === 'home' || w.y < g.y - 60 || (w.y < g.y + 30 && w.across >= w.rung && w.how !== 'hops'));
  }
  /** he lets himself fall */
  drop() { const k = this.hangs?.gap ?? -1; this.leave(); this.skip = k; }
  leave() {
    const h = this.hangs; if (!h) return; const g = this.row.gaps[h.gap], on = this.over();
    // (one who is nearly over gets there: it is his timing that is asked, never the last toe)
    const S = this.isDoor(g.y) ? this.slowest(g.y) : null; let slipped = false;
    if (this.isDoor(g.y)) for (const w of on) {
      // (from his middle on it slips over, noses met or not; before that it hops back to its edge, as does the row: nobody falls for a flick)
      const own = w.dir === w.back.dir, far = own ? this.share(w, g) : 0, over = w.den === 0 && own && far >= DOOR.safe; if (w === S && over) { slipped = true; this.shuts++; }
      { const u = this.piles.findIndex((q) => q.who.includes(w)); if (u >= 0) this.piles[u].who = this.piles[u].who.filter((m) => m !== w); Object.assign(w, { how: 'hops', t: 0, turn: 0, dir: w.back.dir, aback: !over, from: { x: w.x, y: w.y } }); }
    } else
    for (const w of on) if ((w.dir > 0 ? w.x - g.x0 : g.x1 - w.x) / (g.x1 - g.x0) >= BRIDGE.safe) Object.assign(w, { how: 'hops', t: 0, from: { x: w.x, y: w.y } });
    // (whoever still stands nose to nose with one foot on the bank steps back too)
    if (this.isDoor(g.y)) for (const q of this.piles) if (q.nose) { for (const w of q.who) { w.turn = 0; w.dir = w.back.dir; this.sit(w, this.walkers.indexOf(w), w.dir > 0 ? g.x0 : g.x1); } q.who = []; }
    if (this.isDoor(g.y) && S) this.stepBack(g); this.slipped = slipped; this.piles = this.piles.filter((q) => q.who.length);
    this.say('leaves', undefined, on.filter((w) => w.how === 'walks').length); this.hangs = null;
  }

  /** the first of a bunch may set out on the floor at y: he hangs in the gap on its way (else it sleeps on), or the other bunch is just over its own there: then this one is next, and he has to be quick */
  private may(w: Walker, y: number, dt: number, him: Him): boolean {
    const here = (q: { y: number }) => Math.abs(q.y - y) < 40, others = this.walkers.filter((m) => m.den !== w.den && m.den >= 0 && here({ y: m.how === 'climbs' ? this.row.ladders![m.ladder].y0 : m.y }));
    if (this.row.meets?.some((q) => Math.abs(q - y) < 4)) { w.clear += dt; if (!this.hangs || !here(this.row.gaps[this.hangs.gap])) w.clear = 0; // (he has to come anew: while he only goes on hanging there they sleep on; and never one row while the other is still on its way to bed)
      const rows = this.walkers.filter((m) => m.slot !== undefined && here(m) && m.across < m.rung); const Y = this.row.meets.find((q) => Math.abs(q - y) < 4)!, anew = this.metAt.has(Y) && new Set(rows.map((m) => m.den)).size > 1; if (!this.metAt.has(Y) && this.walkers.some((m) => m.den >= 0 && m.how !== 'home' && (m.how === 'climbs' ? this.row.ladders![m.ladder].y0 : m.y) > y + 40)) return false; // (the first time neither goes without the other)
       return w.clear >= (this.met ? 0.35 : 0.05) && !this.stirs.length && rows.every((m) => this.inRow(m) && m.t >= (anew ? this.hangs!.t : 0)); }
    // (over his middle is as good as over: the next bunch is on its way while he still holds the last of this one)
    const g = this.hangs && this.row.gaps[this.hangs.gap], turned = (m: Walker) => m.how === 'walks' && (m.turn > 0 || m.dir !== m.back.dir), past = (m: Walker) => m.across >= m.rung || turned(m) || m.how === 'hops' || (!!g && here(g) && m.x > g.x0 && m.x < g.x1 && (m.x - (g.x0 + g.x1) / 2) * m.dir > 0);
    if (others.some((m) => (m.how === 'walks' || m.how === 'hops') && !past(m))) { w.clear = 0; return false; }
    w.clear += dt; w.waits += dt;
    // (a bough's end: they set out only when he stands on that floor, and further on than they are. Nothing else sends them, not the other bunch, not the time)
    const way = this.heads(w), open = this.ahead({ x: w.x, y, dir: way }) < 0; if (open && w.how === 'climbs' && !this.endless({ y, dir: way })) return true; // (neither gap nor end that way: nobody needs him)
    if (open && this.endless({ y, dir: way })) { if (!this.stands({ x: w.x, y, dir: way }, him)) { w.clear = 0; return false; } return w.clear >= 0.15; }
    const next = this.ahead({ x: w.x, y, dir: this.heads(w) }); // (a wall has to stand: while he hangs in the other gap it sleeps on)
    if (!here(him) || (next < 0 ? !!this.hangs || !him.grounded : this.hangs?.gap !== next)) { w.clear = 0; return false; }
    return w.clear >= (w.how === 'in' ? 0.6 : 0.2); // (out of their door only when he has really come to stay: he hops by it on his way up)
  }
  /** by his last letting go the small one got over */ slipped = false;
  private isDoor(y: number): boolean { return !!this.row.doors?.some((q) => Math.abs(q - y) < 46); }
  /** s since they bumped noses and are all back at their edges (-1: they have not): he only hangs on, and in a while they try again, and he sees how it goes; how often that was; the small one has slipped over */ private jammed = -1; noses = 0; private nosed = -1; shuts = 0; /** the small one stands on him at the place where they meet, and nobody comes: so long (s) */ private stood = 0;
  /** he has seen them meet and go back, a while ago; now the small one comes over him again: this is when he is told */
  get told(): boolean { const g = this.hangs && this.row.gaps[this.hangs.gap], w = g && this.slowest(g.y); return !!w && ((this.nosed >= 0 && this.t - this.nosed >= DOOR.hint) || this.stood >= DOOR.alone) && !this.shuts && w.how === 'walks' && w.dir === w.back.dir && this.share(w, g) > 0; }
  /** the eighth is on her way: to him, over his tummy, and on till she has settled in the bed */
  get rides(): Walker | null { const e = this.eighth, g = this.hangs && this.row.gaps[this.hangs.gap]; if (e && (e.how === 'walks' ? e.across >= e.rung : e.how === 'home' ? e.t <= WALK.settled : e.how !== 'falls' && e.how !== 'floats' && e.across >= e.rung)) return e; return e && g && e.how === 'walks' && Math.abs(e.y - g.y) < 60 && ((e.dir > 0 ? g.x1 : g.x0) - e.x) * e.dir > 0 && ((e.dir > 0 ? g.x0 : g.x1) - e.x) * e.dir < 200 ? e : null; }
  /** those who have still to get over him at this door, bunch by bunch, in their order */
  turns(y: number): Walker[][] { return this.row.dens.map((_, k) => this.walkers.filter((w) => w.den === k && w.slot !== undefined && w.across < w.rung && Math.abs(w.back.y - y) < 4)).filter((q) => q.length); }
  /** the small one: the last of the first bunch (and he is still on this side) */
  slowest(y: number): Walker | null { const own = this.walkers.filter((w) => w.den === 0 && !w.late), w = own[own.length - 1]; return w && w.slot !== undefined && this.isDoor(y) && w.across < w.rung && Math.abs(w.back.y - y) < 46 ? w : null; }
  private share(w: Walker, g: Gap): number { return (w.dir > 0 ? w.x - g.x0 : g.x1 - w.x) / (g.x1 - g.x0); }
  /** now he can let it through: it is far enough over, and the row is there */
  now(): boolean {
    const g = this.hangs && this.row.gaps[this.hangs.gap], w = g && this.slowest(g.y); if (!g || !w || w.how !== 'walks' || w.dir !== w.back.dir || this.share(w, g) < DOOR.safe) return false;
    return this.walkers.some((m) => m.den !== w.den && m.den >= 0 && m.how === 'walks' && m.across < m.rung && m.dir !== w.dir && Math.abs(m.y - w.y) < 46);
  }
  private door(y: number, dt: number) {
    const k = this.row.gaps.findIndex((q) => Math.abs(q.y - y) < 4), g = this.row.gaps[k], T = this.turns(y), rest = (w: Walker) => this.inRow(w) || (w.how === 'sits' && w.t > 0.4); if (this.hangs?.gap !== k) { this.jammed = -1; return; }
    if (this.jammed >= 0 && !this.piles.some((q) => q.nose)) this.stepBack(g);
    if (this.jammed >= 0) { this.jammed = T.every((q) => q.every(rest)) ? this.jammed + dt : 0; if (this.jammed > DOOR.again) this.jammed = -1; }
    // (nobody goes before all of them are up here)
    if (this.jammed >= 0 || !T.length || this.hangs.t < DOOR.wait || this.stirs.length || this.walkers.some((w) => w.den >= 0 && w.how !== 'home' && (w.how === 'climbs' ? this.row.ladders![w.ladder].y0 : w.y) > y + 60 && w.how !== 'falls' && w.how !== 'floats')) return;
    const rise = (q: Walker[]) => { for (const w of q) if (!rest(w)) { if (w.how !== 'walks') break; /* (in their order: nobody before the one before it) */ } else Object.assign(w, { how: 'walks', t: 0, nap: false, goes: false, clear: 0, waits: 0, dir: w.back.dir }); }, S = this.slowest(y), edge = (d: number) => (d > 0 ? g.x0 : g.x1);
    if (!S) { T.forEach(rise); return; } const own = this.walkers.filter((w) => w.den === S.den && w !== S), B = T.find((q) => q[0].den !== S.den); if (own.some((w) => w.across < w.rung) || rest(S)) rise(T[0]); if (!B || !B.every(rest) || S.how !== 'walks' || S.dir !== S.back.dir || (S.yawn ?? 0) > 0) return;
    // (the row gets up when the others are over and up on their pegs, and so that its first meets the small one just there)
    if (own.some((w) => w.across < w.rung || (w.how === 'climbs' && w.y > this.row.ladders![w.ladder].y1 + 40))) return;
    const v = this.speed * DOOR.slow, b = B[0].back.dir, first = Math.min(...B.map((w) => (edge(b) - w.x) * b)) / v, S1 = (edge(S.dir) + S.dir * DOOR.meet * (g.x1 - g.x0) - S.x) * S.dir / this.tread(S); if (first >= S1) rise(B);
  }
  /** one of the row at a door */
  private behind(w: Walker): boolean { return w.den > 0 && w.slot !== undefined && this.isDoor(w.y) && w.across < w.rung; }
  /** the row steps back: the pegs are free */
  private stepBack(g: Gap) { for (const w of this.walkers) if (w.how === 'walks' && this.behind(w) && !w.turn && w.dir === w.back.dir && this.floor(w.x, w.y) !== undefined) this.sit(w, this.walkers.indexOf(w), w.dir > 0 ? g.x0 : g.x1); }
  /** its pace on this floor (px/s) */
  private tread(w: Walker): number { return this.speed * (w.slot !== undefined && this.isDoor(w.y) && w.across < w.rung && w.dir === w.back.dir ? (w === this.slowest(w.y) ? DOOR.tired[this.easy ? 1 : 0] : w.den ? DOOR.slow : 1) : 1); }
  /** the way it sets out from the pegs it is on */
  private heads(w: Walker): 1 | -1 { return w.how === 'climbs' ? this.row.ladders![w.ladder].dir || (-w.side as 1 | -1) : w.dir; }
  /** he is where one who sets out there has need of him: in the next gap on its way, if there is one */
  private kept(d: Walker['back'], him: Him): boolean { const k = this.ahead(d); return k < 0 ? !this.endless(d) || this.stands(d, him) : this.hangs?.gap === k; }
  /** that way the bough ends in the air */
  private endless(d: { y: number; dir: 1 | -1 }): boolean { return !!this.row.ends?.some((e) => Math.abs(e.y - d.y) < 20 && e.dir === d.dir); }
  /** he has come to stand there, further on than they are (not on his way by to a gap: they walked off it lap after lap, while he hung elsewhere on that floor) */
  private stands(d: { x: number; y: number; dir: 1 | -1 }, him: Him, far = 24): boolean { return !this.hangs && him.grounded && Math.abs(him.vx) < WALK.still && Math.abs(him.y - d.y) < 40 && this.past(d, him, far); }
  /** he is further on than who stands at `d`, and than the pegs they find on the way back */
  private past(d: { x: number; y: number; dir: 1 | -1 }, him: Him, far = 24): boolean { return (him.x - d.x) * d.dir >= far && !this.row.ladders?.some((l) => l.from === -d.dir && !l.over && Math.abs(l.y0 - d.y) < 20 && (him.x - l.x) * d.dir < 12); }
  /** it is over its gap, and goes to (or sits at) a bough's end behind that gap */
  private outward(w: Walker): boolean { return (w.how === 'walks' || w.how === 'sits') && w.den >= 0 && w.slot === undefined && !w.turn && w.across >= w.rung && this.endless(w) && this.ahead(w) < 0; }
  /** the openings that want a wall, till he stands in one: somebody is on its way there, or asleep over it on the pegs, and has not been turned there yet */
  openings(him: Him): Array<{ x: number; y: number; dir: 1 | -1 }> {
    return (this.row.ends ?? []).filter((e) => !(this.stands({ x: e.x - 60 * e.dir, y: e.y, dir: e.dir }, him, 4)) && this.walkers.some((w) => (this.outward(w) && w.dir === e.dir && Math.abs(w.y - e.y) < 20) || (w.den >= 0 && w.slot === undefined && w.how !== 'home' && (w.how === 'climbs' ? w.nap && Math.abs(this.row.ladders![w.ladder].y1 - e.y) < 20 && this.heads(w) === e.dir && this.ahead({ x: this.row.ladders![w.ladder].x, y: e.y, dir: e.dir }) < 0 : Math.abs(w.y - e.y) < 40 && Math.abs(w.back.y - e.y) < 20 && w.back.dir === e.dir && w.across < w.rung && this.ahead(w.back) < 0))));
  }
  /** he is there already (at a bough's end: past the first of them; in their middle he is no wall, and they sleep on: READ-2, 12-25) */
  at(q: { gap: number; x: number; y: number; first?: { x: number; y: number; dir: 1 | -1 } }, him: Him): boolean { return q.gap >= 0 ? this.hangs?.gap === q.gap : Math.abs(him.y - q.y) < 20 && (q.first ? this.past(q.first, him) : Math.abs(him.x - q.x) < 90); }
  /** whom he is told to turn (which row) */ team = -1;
  /** where he is needed next: the gap (or the bough's end) before the bunch lowest down, and of two on one floor the nearer. `waits`: it stands still till he comes. Null: nobody asks for him */
  want(him: Him): { gap: number; x: number; y: number; who: Walker; waits: boolean; /** at a bough's end: where the first of them is, and its way */ first?: { x: number; y: number; dir: 1 | -1 } } | null {
    const out: Array<NonNullable<ReturnType<Sleepwalk['want']>>> = [];
    // (they have met, and both rows face the gap still: he is shown one row, the one that was nearer when they lay down, and always that one)
    const rows = this.walkers.filter((w) => this.inRow(w) && w.nap); if (this.met >= 1 && rows.length === 2 && !this.isDoor(rows[0].y) && rows.every((w) => w.dir === w.back.dir)) { if (!rows.some((w) => w.den === this.team)) this.team = rows.sort((a, b) => Math.abs(a.x - him.x) - Math.abs(b.x - him.x))[0].den; const w = rows.find((q) => q.den === this.team)!; return { gap: -1, x: w.x + w.dir * 20, y: w.y, who: w, waits: true }; }
    // (Dot at the edge of her gap)
    const e = this.eighth; if (e && e.how === 'walks' && e.across < e.rung) { const k = this.ahead({ x: e.x, y: e.y, dir: e.dir }), g = this.row.gaps[k]; if (g) return { gap: k, x: (g.x0 + g.x1) / 2, y: g.y, who: e, waits: !!e.teeters }; }
    for (const w of this.walkers) {
      if (w.den < 0) continue; const own = this.walkers.filter((m) => m.den === w.den && m !== w), behind = own.some((m) => m.how !== 'home' && m.how !== 'climbs' && m.rung <= w.rung);
      const first = w.how === 'climbs' && !behind && !own.some((m) => m.how === 'climbs' && m.ladder === w.ladder && m.y < w.y) && !own.some((m) => m.rung > w.rung), held = (w.how === 'floats' && w.t > WALK.rest + WALK.back) || (w.how === 'sits' && this.foremost(w)), door = w.how === 'in' && !!w.nap, /* (not asked for yet, but nowhere else either: the next thing is there) */ goes = w.how === 'walks' && this.outward(w);
      if (!first && !held && !door && !goes) continue;
      const from = first ? { x: w.x, y: this.row.ladders![w.ladder].y1, dir: this.heads(w) } : w.how === 'sits' || goes ? w : w.back, gap = this.ahead(from), g = this.row.gaps[gap], end = this.row.ends?.find((e) => Math.abs(e.y - from.y) < 20 && e.dir === from.dir);
      if (!g && !end) continue; // (nobody needs him there)
      out.push({ gap, x: g ? (g.x0 + g.x1) / 2 : end ? end.x - 30 * end.dir : from.x, y: from.y, who: w, waits: held || door || (first && !!w.nap), ...(!g && end ? { first: { x: from.x, y: from.y, dir: from.dir } } : {}) });
    }
    // (one thing at a time: on one floor the opening that wants a wall comes before the gap)
    return out.sort((a, b) => (Math.abs(a.y - b.y) > 20 ? b.y - a.y : +(b.gap < 0) - +(a.gap < 0) || Math.abs(a.x - him.x) - Math.abs(b.x - him.x)))[0] ?? null;
  }
  /** of those who sit there, the first */
  private foremost(w: Walker): boolean { return !this.walkers.some((m) => m !== w && m.how === 'sits' && m.den === w.den && m.dir === w.dir && Math.abs(m.y - w.y) < 20 && (m.x - w.x) * w.dir > 0); }
  /** it backs off from the edge, and sits down behind whoever sits there already: at a bough's end further off, so that he can stand before them */
  private sit(w: Walker, i: number, edge: number) {
    // (at a door they keep their order: the last stays the last)
    const n = w.slot !== undefined && this.isDoor(w.y) ? this.walkers.filter((m) => m.den === w.den && m.across < m.rung).indexOf(w) : this.walkers.filter((m) => m !== w && m.how === 'sits' && m.den === w.den && m.dir === w.dir && Math.abs(m.y - w.y) < 20).length;
    Object.assign(w, { how: 'sits', t: 0, edge: 0, turn: 0, teeters: false, goes: false, from: { x: w.x, y: w.y }, seat: edge - w.dir * ((this.behind(w) ? DOOR.back[0] : this.endless(w) && this.ahead(w) < 0 ? WALK.off[1] : WALK.off[0]) + (this.behind(w) ? DOOR.back[1] : WALK.seat) * n) }); this.say('sits', i);
  }
  /** the next gap on its way, or -1 */
  private ahead(d: Walker['back']): number { let k = -1; this.row.gaps.forEach((g, i) => { if (Math.abs(g.y - d.y) < 20 && (g.x0 - d.x) * d.dir > 0 && (k < 0 || Math.abs(g.x0 - d.x) < Math.abs(this.row.gaps[k].x0 - d.x))) k = i; }); return k; }

  /** the floor under it where it stands, one step up or down; undefined: none */
  protected floor(x: number, y: number): number | undefined { let best: number | undefined; for (const b of this.row.boxes) if (x >= b.x0 && x <= b.x1 && b.y >= y - WALK.step && b.y <= y + 10 && (best === undefined || b.y < best)) best = b.y; return best; }
  private rock(x: number, y: number): boolean { return this.row.boxes.some((b) => x > b.x0 && x < b.x1 && b.y < y - WALK.step && b.bottom > y - WALK.tall); }

  /** his own part of a step: the clock, how high he leapt, the gap he let go of, how he hangs */
  protected holds(dt: number, him: Him) {
    const { gaps } = this.row; this.t += dt; this.peak = him.grounded || this.hangs ? him.y : Math.min(this.peak, him.y); this.shook = Math.max(0, this.shook - dt);
    if (this.skip >= 0 && (him.grounded || him.y > gaps[this.skip].y + BRIDGE.deep || him.y < gaps[this.skip].y - 4)) this.skip = -1;
    if (this.hangs) { const h = this.hangs, to = BRIDGE.sag + BRIDGE.each * this.over().length; h.t += dt; h.v += ((to - h.s) * BRIDGE.spring - h.v * BRIDGE.drag) * dt; h.s += h.v * dt; }
  }
  step(dt: number, him: Him): SleepEvent[] {
    const n0 = this.log.length, { gaps, dens, nest } = this.row; this.holds(dt, him);
    if (this.brought < (this.row.late ?? 0) && this.home >= this.row.enough && this.walkers.every((w) => w.how === 'home' && w.t > (this.brought ? 0.25 : 1))) {
      const side = this.brought++ % 2 ? 1 : -1, x = nest.x + side * 190, y = nest.y - 230; this.walkers.push({ late: true, den: 0, x, y, dir: -side as 1 | -1, vy: 0, how: 'joins', t: 0, from: { x, y }, way: 0, fell: 0, by: 0, back: { x, y, dir: -side as 1 | -1 }, ladder: -1, rung: 0, waits: 0, clear: 0, across: -1, edge: 0, turn: 0, side: 1 });
    }
    if (this.row.last && !this.eighth && this.brought >= (this.row.late ?? 0) && this.home >= this.row.enough && this.walkers.every((w) => w.how === 'home' && w.t > 1.6)) { const l = this.row.last, h = this.hangs && this.row.gaps[this.hangs.gap], over = l.x < nest.x ? 2 * nest.x - l.x : l.x; // (she comes from the side he hangs on; he hangs nowhere there: from her own)
      const d = h && Math.abs(h.y - l.y) < 4 && (h.x0 - nest.x) * (l.x - nest.x) < 0 ? { ...l, x: over, dir: -l.dir as 1 | -1 } : l; this.eighth = { den: -1, x: d.x, y: d.y, dir: d.dir, vy: 0, how: 'walks', t: 0, from: { x: d.x, y: d.y }, way: 0, fell: 0, by: 0, back: { x: d.x, y: d.y, dir: d.dir }, ladder: -1, rung: 0, waits: 0, clear: 0, across: -1, edge: 0, turn: 0, side: d.dir }; this.walkers.push(this.eighth); this.say('eighth'); }
    const g = this.hangs && gaps[this.hangs.gap], wall = !this.hangs && him.grounded && Math.abs(him.vx) < WALK.still;
    this.calm = this.hangs ? this.hangs.t : wall ? this.calm + dt : 0;
    // (they peel off the way they came, the hindmost first, nose to tail; sooner, if he is gone from under them; never before all of them are there)
    for (const P of this.piles) {
      P.t += dt; P.off += dt; const front = P.who[0], beat = P.nose ? (this.isDoor(front.y) ? DOOR.nose[this.easy ? 1 : 0] : WALK.nose) : WALK.beat, come = this.walkers.some((m) => m.how === 'walks' && !m.turn && m.den === front.den && m.dir === front.dir && Math.abs(m.y - front.y) < 45 && (front.x - m.x) * m.dir > 0 && (front.x - m.x) * m.dir < 170);
      if (come && !P.open && !(P.nose && this.isDoor(front.y))) P.t = Math.min(P.t, beat - 0.3); else if (!P.nose && (Math.abs(him.x - front.x) > 60 || Math.abs(him.y - front.y) > 40)) P.t = Math.max(P.t, beat);
      if (P.t >= beat && P.off >= WALK.peel) { P.open = true; const w = P.who.pop()!; P.off = 0; w.turn = 0; w.by = Math.max(w.by, 1); if (P.nose) w.goes = true;
        // (turned before it had come as far as its pegs: they are a step on, so it goes up there and not back)
        if (!P.nose && this.row.ladders?.some((l) => l.from === -w.dir && Math.abs(l.y0 - w.y) < 12 && (l.x - w.x) * w.dir >= 0 && (l.x - w.x) * w.dir < 75)) w.freed = true; else w.dir = -w.dir as 1 | -1; }
    }
    this.piles = this.piles.filter((P) => P.who.length); for (const y of this.row.doors ?? []) this.door(y, dt);
    const want = this.want(him); this.idle = want?.waits && !this.at(want, him) && !this.piles.length && !this.walkers.some((w) => w.den >= 0 && ((w.how === 'walks' && w.across < w.rung && w.dir === w.back.dir) || w.how === 'falls')) ? this.idle + dt : 0;
    this.walkers.forEach((w, i) => {
      w.t += dt; w.by = Math.max(0, w.by - dt); const d = w.back;
      if (this.inRow(w)) {
        const own = this.walkers.filter((m) => m.den === w.den && this.inRow(m)); w.nap = w === own[0]; if (!w.nap) return;
        // (he touches it, or stands beside it: it answers. From the front they shuffle up and squash against him, as anywhere; from behind they start. Then one after another they turn to the wall and take a step.
        //  Once turned they stay so till they have been asleep again: he runs back through them and undoes nothing)
        const st = this.stirs.find((q) => q.den === w.den), facing = own.every((m) => m.dir === m.back.dir && m.t > 0.2);
        if (!st && facing && this.met >= 1 && him.grounded && !this.hangs && own.some((m) => Math.abs(him.y - m.y) < 24 && Math.abs(him.x - m.x) < (Math.abs(him.vx) < WALK.still ? WALK.beside : 24))) {
          this.stirs.push({ den: w.den, t: 0, x: him.x, front: (him.x - own[0].x) * w.dir > 0 }); this.shook = WALK.shake; this.say('bump', i, 3);
        } else if (st) {
          st.t += dt; const hug = st.front ? Math.max(0, Math.min(44, Math.abs(st.x - own[0].slot!) - 27)) : 0, on = Math.min(1, st.t / 0.25);
          own.forEach((m, k) => {
            const at = (st.front ? 0.75 : 0.3) + 0.13 * (own.length - 1 - k), u = Math.max(0, Math.min(1, (st.t - at) / 0.3)), face = m.back.dir, near = m.slot! + face * hug * on + (st.front ? face * 6 * k * on : 0);
            m.x = near + (m.slot! - face * WALK.away - near) * u; m.way += u > 0 && u < 1 ? this.speed * dt : 0; m.turn = st.front && st.t > 0.2 && u === 0 ? m.turn + dt : 0; m.start = !st.front && st.t < at ? st.t : 0; if (st.t >= at) m.dir = -face as 1 | -1;
          });
          if (st.t > 1.5) this.stirs = this.stirs.filter((q) => q !== st);
        }
        if (this.isDoor(w.y)) return;
        if (this.may(w, w.y, dt, him)) for (const m of this.walkers.filter((q) => this.inRow(q) && Math.abs(q.y - w.y) < 20)) Object.assign(m, { how: 'walks', t: 0, nap: false, goes: false, clear: 0, waits: 0 });
        return;
      }
      if (w.how === 'in') {
        const D = dens[w.den], q = D.after, lead = this.walkers.find((m) => m.den === w.den)!;
        if ((q && this.crossed[q.gap] < q.n) || (D.up !== undefined && this.walkers.some((m) => m.den === D.up && !m.rung && m.how !== 'climbs' && !(m.how === 'walks' && m.dir !== m.back.dir))) || (D.first && lead.how === 'floats') || (D.waits && (w === lead ? w.t >= 0 && !this.may(w, w.y, dt, him) : lead.how === 'in' && lead.t >= 0))) { w.t -= dt; w.nap = !!D.waits && w === lead && w.waits > 0; return; }
        w.nap = false; if (w.t >= 0) { w.how = 'walks'; w.t = 0; } return;
      }
      if (w.how === 'hops') {
        const gap = gaps.find((q) => w.from.x > q.x0 && w.from.x < q.x1 && Math.abs(q.y - w.from.y) < 60)!, to = w.dir > 0 !== !!w.aback ? gap.x1 + (w.aback && this.behind(w) ? DOOR.back[0] : 8) : gap.x0 - (w.aback && this.behind(w) ? DOOR.back[0] : 8), u = Math.min(1, w.t / 0.32);
        w.x = w.from.x + (to - w.from.x) * u; w.y = w.from.y + (gap.y - w.from.y) * u - Math.sin(Math.PI * u) * 20; if (u >= 1 && w.aback) { w.aback = false; w.y = gap.y; this.sit(w, i, w.dir > 0 ? gap.x0 : gap.x1); return; } if (u >= 1) { w.how = 'walks'; w.t = 0; w.y = gap.y; w.by = WALK.by; w.across = w.rung; this.crossed[gaps.indexOf(gap)]++; }
        return;
      }
      if (w.how === 'falls') {
        w.vy += WALK.g * dt; w.y += w.vy * dt; w.x += w.dir * this.speed * 0.6 * dt;
        if (w.y - w.from.y > WALK.drop) Object.assign(w, { how: 'floats', t: 0, from: { x: w.x, y: w.y } });
        return;
      }
      if (w.how === 'floats') {
        const u = Math.max(0, Math.min(1, (w.t - WALK.rest) / WALK.back)), e = u * u * (3 - 2 * u); w.x = w.from.x + (d.x - w.from.x) * e; w.y = w.from.y + (d.y - w.from.y) * e - Math.sin(Math.PI * u) * 70;
        if (w.den < 0) { if (u >= 1) Object.assign(w, { how: 'walks', t: 0, x: d.x, y: d.y, dir: d.dir, vy: 0, edge: 0, turn: 0 }); return; }
        // (most of its own are over already: it is taken up to them. Nobody comes after the others alone, for him to wait for)
        const own = this.walkers.filter((m) => m !== w && m.den === w.den), sleeps = w.slot !== undefined && this.meets(d.y), over = own.filter((m) => m.how === 'home' || m.rung > w.rung || (m.how === 'climbs' && m.rung === w.rung));
        if (u >= 1 && over.length && over.length * 2 > own.length && w !== this.slowest(d.y)) { Object.assign(w, { how: 'joins', t: 0, from: { x: w.x, y: w.y } }); return; }
        if (u >= 1 && sleeps && this.isDoor(d.y)) { const z = gaps.find((q) => Math.abs(q.y - d.y) < 20)!; Object.assign(w, { x: d.x, y: d.y, dir: d.dir, vy: 0, goes: false }); this.sit(w, i, d.dir > 0 ? z.x0 : z.x1); return; }
        if (u >= 1 && sleeps) { Object.assign(w, { how: 'in', t: 0, x: w.slot, y: d.y, dir: d.dir, goes: false, turn: 0, edge: 0, clear: 0, waits: 0 }); return; }
        // (he hangs where it walks to next, or, on a floor with no gap that way, he stands there; and nobody is set down on another)
        if (u >= 1 && this.calm > WALK.calm && Math.abs(him.y - d.y) < 40 && this.kept(d, him) && !this.walkers.some((q) => q !== w && q.how === 'walks' && Math.abs(q.x - d.x) < WALK.apart * 0.9 && Math.abs(q.y - d.y) < 20)) { Object.assign(w, { how: 'walks', t: 0, x: d.x, y: d.y, dir: d.dir, vy: 0, edge: 0, turn: 0 }); this.say('back', i); }
        return;
      }
      if (w.how === 'sits') {
        const u = Math.min(1, w.t / 0.4); w.x = w.from.x + (w.seat! - w.from.x) * u; w.nap = u >= 1 && this.foremost(w); w.way += u < 1 ? this.speed * dt * 0.7 : 0; if (u < 1) return;
        if (w.slot !== undefined && this.isDoor(w.y)) return; // (whose turn it is: door())
        const k = this.ahead(w); if (k >= 0 ? this.hangs?.gap !== k || this.hangs.t < 0.2 : this.endless(w) && !this.stands(w, him, 4)) return;
        if (this.walkers.some((m) => m !== w && m.den === w.den && m.dir === w.dir && Math.abs(m.y - w.y) < 60 && (m.how === 'sits' || m.how === 'walks') && (m.x - w.x) * w.dir > 0 && (m.x - w.x) * w.dir < WALK.apart * 0.9)) return;
        Object.assign(w, { how: 'walks', t: 0, nap: false }); this.say('back', i); return;
      }
      if (w.how === 'joins') {
        const own = this.walkers.filter((m) => m !== w && m.den === w.den), low = own.filter((m) => m.how === 'climbs').sort((a, b) => b.y - a.y)[0], to = low ? { x: low.x, y: low.y + WALK.apart * WALK.climb } : own.some((m) => m.how === 'walks') ? null : nest; if (!to) { w.t = 0; return; }
        const u = Math.min(1, w.t / WALK.join), e = u * u * (3 - 2 * u); w.x = w.from.x + (to.x - w.from.x) * e; w.y = w.from.y + (to.y - w.from.y) * e - Math.sin(Math.PI * u) * 40; if (u < 1) return;
        if (low) Object.assign(w, { how: 'climbs', t: 0, ladder: low.ladder, side: low.side, dir: low.dir, rung: low.rung, across: low.across, waits: 0, clear: 0, edge: 0 }); else { w.how = 'home'; w.t = 0; this.say('home', i, this.home); }
        return;
      }
      if (w.how === 'climbs') {
        // (a bunch stays one: with any of its own still behind, whoever is first holds on at the top peg, asleep, and the others under it)
        const l = this.row.ladders![w.ladder], mates = this.walkers.filter((m) => m !== w && m.den === w.den && m.how !== 'home'), over = mates.filter((m) => m.how === 'climbs' && m.ladder === w.ladder && (m.y < w.y || (m.y === w.y && this.walkers.indexOf(m) < i)));
        w.nap = over.length ? over.some((m) => w.y - m.y < WALK.apart * WALK.climb) : w.y - l.y1 < 16 && mates.some((m) => m.rung <= w.rung && m.how !== 'climbs'); 
        if (!w.nap && !over.length && w.y - l.y1 < 16 && !mates.some((m) => m.rung > w.rung) && !this.meets(l.y1) && !this.may(w, l.y1, dt, him)) w.nap = true;
        if (w.nap) return; w.x = l.x + ((l.x1 ?? l.x) - l.x) * Math.max(0, Math.min(1, (l.y0 - w.y) / (l.y0 - l.y1)));
        w.y -= this.speed * WALK.climb * dt; w.way += this.speed * WALK.climb * dt;
        if (w.y <= l.y1) { const dir = l.dir || (-w.side as 1 | -1); Object.assign(w, { how: 'walks', t: 0, y: l.y1, dir, x: l.x1 ?? l.x, back: { x: l.x1 ?? l.x, y: l.y1, dir }, slot: undefined, goes: false, by: 0, rung: w.rung + 1, waits: 0, clear: 0, edge: 0 }); 
          // (on to a floor where they meet: to its place in the row, the first nearest to the gap)
          const m = this.meets(l.y1) ? gaps[this.ahead({ x: w.x, y: l.y1, dir })] : undefined; if (m) { const n = this.walkers.filter((q) => q !== w && q.den === w.den && q.slot !== undefined && q.back.y === l.y1).length; w.slot = (dir > 0 ? m.x0 : m.x1) - dir * (this.isDoor(l.y1) ? (w.den ? DOOR.up : WALK.door) + 28 * this.walkers.filter((q) => q.den === w.den).indexOf(w) : WALK.door + WALK.apart * 0.6 * n); w.goes = true; w.back = { x: w.slot, y: l.y1, dir }; }
        }
        return;
      }
      if (w.how !== 'walks') return;
      // (turned about, on the floor it came up to: at the edge it turns again, whoever hangs there. Its own way is over the other side; nobody gets by a wall across his tummy)
      const to = w.x + w.dir * (this.speed * dt + 1);
      if (w.den >= 0 && !w.turn && w.dir !== w.back.dir && w.across < w.rung && Math.abs(w.back.y - w.y) < 20 && !(w.slot !== undefined && this.meets(w.back.y)) && this.floor(w.x, w.y) !== undefined && this.floor(to, w.y) === undefined && gaps.some((q) => Math.abs(q.y - w.y) < 12 && to > q.x0 && to < q.x1)) { w.dir = w.back.dir; w.edge = 0; w.teeters = false; return; }
      const x0 = w.x, was = !!g && x0 > g.x0 && x0 < g.x1 && Math.abs(w.y - g.y) < 60, pace = this.tread(w); let x = x0 + w.dir * pace * dt;
      if (w.slot !== undefined && this.isDoor(w.y) && w.across < w.rung && w.dir === w.back.dir && !w.turn) {
        const z = gaps.find((q) => Math.abs(q.y - w.back.y) < 20)!, S = w === this.slowest(w.y); if (S) {
          // (a great yawn; and at the place where they meet it waits for the first of the row: nobody gets by there alone)
          if (w.yawn === undefined && ((w.dir > 0 ? z.x0 : z.x1) - x) * w.dir < DOOR.yawn[0]) { w.yawn = DOOR.yawn[1]; this.say('yawns', i); } if ((w.yawn ?? 0) > 0) { w.yawn! -= dt; return; }
          if (was && this.share({ ...w, x }, z) >= DOOR.meet && this.walkers.some((m) => m.den !== w.den && m.den >= 0 && m.across < m.rung)) { x = x0; this.stood += dt; } else this.stood = 0;
        } else if (w.den) { // (the row: one behind the other, never one in the other; and with the small one still on this way only the first steps on him)
          const S1 = this.slowest(w.y), room = (m: Walker) => m !== w && m.den === w.den && m.across < m.rung && Math.abs(m.y - w.y) < 60 && (m.x - x0) * w.dir > 0 && (m.x - x) * w.dir < 29 && (m.turn > 0 || m.how === 'sits' || m.how === 'hops' || m.teeters || !!S1); if (!w.goes && this.walkers.some(room)) return; /* (on the way to its own place in the row there is room: the places lie 28 px apart, and held to 29 three of the four stood 3 px short of them for ever, and no row ever got up) */
        }
      }
      // (it stands flat against him, or against the one before it; then it turns about)
      if (w.turn > 0) { w.turn += dt; return; }
      // (they have bumped noses at a door: back on its own side it sits down by the edge)
      if (w.slot !== undefined && w.dir !== w.back.dir && this.isDoor(w.y) && w.across < w.rung && !was && this.floor(x0, w.y) !== undefined) { const z = gaps.find((q) => Math.abs(q.y - w.y) < 20)!; w.dir = w.back.dir; w.y = z.y; this.sit(w, i, w.dir > 0 ? z.x0 : z.x1); return; }
      // (he stands on its way: it bumps his tummy; and whoever comes after it bumps into that one)
      const inBed = Math.abs(him.x - nest.x) < 44 && Math.abs(him.y - nest.y) < 24; // (he lies in their bed: that is always in the way)
      const open = this.piles.some((q) => q.open && q.who[0].den === w.den), pile = !open && this.walkers.some((q) => q !== w && q.how === 'walks' && q.turn > 0 && q.dir === w.dir && q.den === w.den && Math.abs(q.y - w.y) < 45 && (q.x - x0) * w.dir > 0 && (q.x - x) * w.dir < WALK.pile);
      // (one of the other bunch, coming the other way, and neither is over yet: nose to nose, and both turn)
      const on = (u: number) => !!g && u > g.x0 && u < g.x1, nose = !pile && !open && w.across < w.rung && (!this.isDoor(w.y) || on(x)) && !!this.row.meets?.some((q) => Math.abs(q - w.y) < 45) && this.walkers.some((q) => q.den !== w.den && q.den >= 0 && q.how === 'walks' && q.across < q.rung && q.dir !== w.dir && Math.abs(q.y - w.y) < 45 && (q.x - x0) * w.dir > 0 && (q.x - x) * w.dir < (this.isDoor(w.y) ? 24 : 16) && (!this.isDoor(w.y) || on(q.x)));
      if (pile || nose || (wall && !open && (w.by <= 0 || inBed) && Math.abs(him.y - w.y) < 24 && (him.x - x0) * w.dir > 0 && Math.abs(him.x - x) < WALK.bump)) { w.turn = dt; const P = this.piles.find((q) => q.who[0].den === w.den); if (P) { P.who.push(w); P.t = 0; } else { if (nose) { this.met += this.isDoor(w.y) ? 1 : 0.5;
        // (at a door both turn about, at once: it was all but over)
        if (this.isDoor(w.y)) { this.jammed = 0; if (!this.noses++) this.nosed = this.t; const q = this.walkers.find((m) => m.den !== w.den && m.den >= 0 && m.how === 'walks' && !m.turn && m.across < m.rung && m.dir !== w.dir && on(m.x) && Math.abs(m.y - w.y) < 45); if (q) { q.x = x0 + w.dir * 30; q.y = belly(g!, this.hangs!.s, q.x); q.turn = dt; this.piles.push({ who: [q], t: 0, off: 0, nose }); this.say('bump', this.walkers.indexOf(q), 2); } } this.row.meets!.forEach((q) => { if (Math.abs(q - w.y) < 45) this.metAt.add(q); }); } this.piles.push({ who: [w], t: 0, off: 0, nose }); } if (!pile && !nose) this.shook = WALK.shake; this.say('bump', i, pile ? 1 : nose ? 2 : 0); return; }
      if (this.rock(x + w.dir * WALK.half, w.y)) { w.dir = -w.dir as 1 | -1; x = x0; }
      // (a gap and nobody in it, or the bough's end: one foot over the edge, it wavers; and those behind it stop)
      const out = !was && !(g && x > g.x0 && x < g.x1 && Math.abs(w.y - g.y) < 60) && this.floor(x, w.y) === undefined;
      // (beside the bed: he lies in it, and turned it round; at the edge it turns once more, and comes again)
      if (out && w.across >= w.rung && Math.abs(w.y - nest.y) < 4 && this.floor(x0, w.y) !== undefined) { w.dir = -w.dir as 1 | -1; return; }
      // (Dot never steps out: she wavers there, and says the number she has got to, till he comes)
      if (out && w.den < 0) { w.edge += dt; w.teeters = true; return; }
      const over = this.floor(x0, w.y) === undefined; // (he has let go of it: it falls)
      if (out && !over && w.edge < BRIDGE.teeter[this.easy ? 1 : 0]) { w.edge += dt; w.teeters = true; return; } w.teeters = false;
      // (nobody there. From a row it goes back to its place in it; else it backs off and sits down, and whoever comes after it behind it)
      if (out && !over && w.slot !== undefined && this.meets(w.back.y) && !(this.isDoor(w.y) && w.dir === w.back.dir)) { w.edge = 0; w.goes = true; w.dir = -w.dir as 1 | -1; return; }
      // (he had turned it, and it has come to the others' edge: it turns again, back on its own way)
      if (out && !over && w.dir !== w.back.dir && Math.abs(w.back.y - w.y) < 20 && w.across < w.rung) { w.edge = 0; w.dir = w.back.dir; return; }
      if (out && !over) { this.sit(w, i, x0); return; }
      const before = this.walkers.find((q) => q !== w && q.how === 'sits' && q.den === w.den && q.dir === w.dir && Math.abs(q.y - w.y) < 4 && (q.x - x0) * w.dir > 0 && (q.x - x0) * w.dir < 40 && this.foremost(q)); if (before) { this.sit(w, i, before.seat! + w.dir * (this.endless(w) && this.ahead(w) < 0 ? WALK.off[1] : WALK.off[0])); return; }
      if (this.walkers.some((q) => q !== w && q.how === 'walks' && q.teeters && q.dir === w.dir && Math.abs(q.y - w.y) < 4 && (q.x - x0) * w.dir > 0 && (q.x - x0) * w.dir < 24)) return;
      // (back in its place: it sleeps on, facing the gap)
      if (w.goes && w.slot !== undefined && (w.slot - x0) * (w.slot - x) <= 0) { Object.assign(w, { how: 'in', t: 0, x: w.slot, dir: w.back.dir, goes: false, clear: 0, waits: 0 }); return; }
      w.x = x; w.way += Math.abs(x - x0);
      const up = (this.row.ladders ?? []).findIndex((l) => (l.x - x0) * (l.x - x) <= 0 && Math.abs(w.y - l.y0) < 12 && ((l.from ?? w.dir) === w.dir || w.freed) && (!l.over || w.across >= w.rung) && (!l.from || l.over || w.back.dir === -l.from));
      if (up >= 0) { Object.assign(w, { how: 'climbs', t: 0, x: this.row.ladders![up].x, ladder: up, side: w.dir, freed: false, waits: 0, clear: 0 }); return; }
      if (g && x > g.x0 && x < g.x1 && Math.abs(w.y - g.y) < 60) {
        if (!was) { w.came = w.dir; this.hangs!.v += BRIDGE.foot; this.say('on', i, this.over().length); }
        w.y = belly(g, this.hangs!.s, x); return;
      }
      if (was) { this.say('off', i, this.over().length); w.y = g!.y; w.by = WALK.by; if (w.dir === w.came) { this.crossed[this.hangs!.gap]++; w.across = w.rung; } }
      const y = this.floor(x, w.y);
      if (y === undefined) { Object.assign(w, { how: 'falls', t: 0, vy: 0, turn: 0, from: { x, y: w.y } }); w.fell++; this.say('falls', i); return; }
      w.y += Math.max(-150 * dt, Math.min(150 * dt, y - w.y));
      if (Math.abs(x - nest.x) < 12 && Math.abs(w.y - nest.y) < 30) { w.how = 'home'; w.t = 0; this.say('home', i, this.home); }
    });
    return this.log.slice(n0);
  }
}
