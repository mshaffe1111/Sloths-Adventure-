/**
 * mudCoat — A COAT OF WET MUD, AND WHO WANTS IT (ENG-W9HEAT for 9-6, 12-25; direct/lay.ts Beat.coat lays it, pieces/coatPiece.ts plays it, coatArt.ts draws it).
 *
 *   A PUDDLE   he runs into it and has a coat: nothing warms him in it. He has it till somebody takes it.
 *   HE GIVES   beside anybody who is hot and has no coat he stands still for half a breath (COAT.give.wait), holds it out, and they take it. No other touch. Pushing on, on the spot, gives as well, after a
 *              second; and a hop beside them, as he lands: that is what a child does (SCOUT-W7, the lead, 12-26). Only who goes by does not give.
 *   BIG ONES ASK  they sit there without a coat, scratch an ear, look sideways, and never take and never hurt. He comes without mud: they look, see that there is none, and are sad. He stays, and does not know
 *              where to go: they point to the nearest mud.
 *   ONE FOLLOWS  a big one with `follows` gets up when Pokey comes by in a coat, and trots after him; he lies down where he gets it, and near the end of his way he shuffles up to the wall. So Pokey leads
 *              him to where a step is wanted. In the wrong place? Fresh mud goes by, and he gets up and follows again; and from then on a short stop on the way does not lay him down.
 *   THREE OTHER WAYS UP  each is somebody he has helped, who helps him in his own way (the lead, 12-26):
 *                (Pokey hopped over both and stands at the bare wall with his coat: they come up out of the ash and look after it, and the nearer one stretches a paw. The picture shows him)
 *      a TAIL    a big one with `tail` sits up on the ledge; Pokey holds the coat up to him from below; he falls asleep up there, and his tail slides down: a climb
 *      a PILE    little ones with `pile`: whoever has a coat trots to the wall and lies down, the second on top of the first: robbers make the stairs
 *      a LIFT    a big one with `lifts`: his small one has a coat now, he himself has none, and smiles: he cups his paws, and lifts Pokey up
 *   LITTLE ONES GRAB  a hump in the ash, there to see: ears and a nose. He comes near: it shivers (a warning), and out he pops, for a moment. In a coat: he has it. Bare: a bump: a fright, back to
 *              where he came from, and a heart (Easy: no heart). Easy: with nothing in his paws he waits, up, till Pokey is gone. A hop goes over him.
 *   WHO HAS IT  sighs, puts it on, lies down and sleeps for good.
 *   AND THEN   Pokey steps aside, to where he goes on (the best face of the level stays free), looks down at his shorts, and then at us. The first time he is held for it, after that only if he stands.
 *   WHO SLEEPS IS A STEP AND A PATCH OF SHADE, where he lay in the ash. So who gets the coat is a choice: jump over the greedy ones, and bring it to the one by the ledge.
 *   NOBODY IS STUCK: a puddle is never used up, whoever sleeps sleeps for good (lost lives too), so every coat given makes the way easier. Hurt often by the same one, he shivers longer.
 *   HANDED ON  a big one with `gives`: a small one lies there, too tired to grab. The big one takes the coat, looks back, brings it to him, comes home and sits; the next coat is his. Or Pokey gives it
 *              to the small one himself: the big one looks over to him and smiles, then at Pokey, and is not sad till Pokey has walked off.
 *
 * Pure: no drawing, no engine. It names no stage.
 */
export const COAT = {
  /** he shivers when Pokey is this near (px: at a run he is just past the middle of him as he pops out, so to stop, to hop, or to stand there is his choice) */
  near: 150, easyNear: 235, shiver: 0.6, easyShiver: 0.9, up: 0.9, rest: 1.6,
  /** after a bump he stays under this much longer (s): time to see what he wants, and to go */
  sorry: 2.6,
  /** he gives: this near beside a big one, a small one (px from their middles); still for so long (s); he holds it out from `shows` on */
  give: { big: 165, /** (one who follows: a short stop ahead of him gives nothing) */ follows: 128, /** beside one who lifts: he need not stand on his paws (DIRECT-65 stood beside and ran off again) */ lifts: 175, small: 92, wait: 0.8, shows: 0.22, /** pushing on the spot, so long; the spot is so wide to each side (px) */ busy: 1, spot: 46, /** who follows and has lain down in the wrong place once: from then on, away from the wall, he takes it only after this many times as long */ again: 2 },
  /** who follows: he sees a coat from this far; keeps this far off (a short stop gives him nothing), and comes this near once Pokey has stood so long (s); so fast (px/s); from this near to the end of his way he shuffles up to it */
  /** he sleeps where no step is wanted, and Pokey, with nothing on, is this near or stands at the wall: he smells the mud over there, an eye opens, one time every so long (s); after so long of it (s) somebody says it; and when he has lain there so long, with Pokey on his ground (s), he gets up and goes to the wall by himself (DIRECT-53, the lead, 12-30: nobody is to look for it longer) */ nose: { near: 300, every: 2.4, says: 3.5, rolls: 10 },
  /** a big sleeper's belly is soft: who hops off it goes up so much faster (a slow swipe went up a hand too little, over and over; the lead's child, 12-30). Not the pile, nor the small ones */ springs: 1.22,
  sees: 440, wakes: 120, heels: 146, close: 96, stood: 0.7, trots: 215, shuffles: 150,
  /** Pokey has walked off when he is this far (px); a big one whose small one Pokey was kind to looks over to him so long (s), and then at Pokey */
  walked: 330, over: 1.7,
  /** he has stood by a sad one so long (s): he points to the nearest mud, up to so far below him (px) */
  points: 1.6, below: 300, /** his small one has a coat now, he has none, and Pokey waits by him with nothing: after so long he points as well, and is not sad (s) */ bides: 2.4,
  /** (Easy) who pops out and gets nothing stays up till Pokey is this far (px) */
  waits: 230,
  /** so many bumps from one, and he shivers this many times as long */
  kind: 3, longer: 1.6,
  /** he puts it on (s); walks with it (px/s); looks at the small one before he goes, and rubs his neck after (s) */
  puts: 1, walks: 130, looks: 0.8,
  /** (a pile) he stands at the bare wall, this near (px), still in his coat: they come up and beg; till he is this far from it again; so far off at most, to be in an upright picture with him */
  begs: { from: 130, till: 420, seen: 390 }, /** who lifts shows it while Pokey is this near and not beside him: paws up, and down again; one such every so long (s) */ calls: { far: 480, every: 2.6, /** he goes off without having been lifted: she calls him, no sooner than so long after the last time (s), and is in the picture as far as an upright one goes (px) */ again: 5, seen: 385, /** as she calls the picture goes over to her, face and paws, for so long (s), so far past her middle (px) */ looks: 1.6, whole: 92 }, /** one with `shown`: from so far off he is in the picture (px): an upright one is 440 wide */ shown: 400,
  /** a little one gets hold of a coat this much further off than he bumps (px) */
  grabs: 26,
  /** he steps aside in so long (s), so far from the middle of a small one, a big one (px); looks down till then, and at us till then (s) */
  steps: 0.24, aside: { small: 78, big: 68 }, down: 1, us: 1.9,
  /** coat gone: nothing hurts him for so long (s) */
  safe: 1.4, /** robbed on hot ground: what is left in his fur keeps him cool so long (s), and no longer than till he stands on cool ground: he gets out of where he was robbed, over no other (DIRECT-53, the lead, 12-30) */ damp: 3,
  /** the one at the end: a paw comes up and gives him mud (s) */
  paw: 1.5, plop: 0.8,
} as const;
/** each kind: how far to each side and how high he reaches when he pops out; how long and how high he lies */
/** (`h`: asleep. A slow swipe hops lower than a quick one and missed every ledge from a back of 98 by a hand, 13 to 29 s in one place (the lead's child, 12-30): 106 and the pile's 104 are as high as one hop still gets on to) */
export const HUNTER = { small: { reach: 46, tall: 74, w: 112, h: 52 }, big: { reach: 62, tall: 112, w: 172, h: 106 } } as const;
export type HunterKind = keyof typeof HUNTER;
/** a pile: the one on the ground, long and flat, and the one on him, rolled up: how long, how high, and so far from the wall his middle is */
export const PILE = [{ w: 150, h: 42, off: 77 }, { w: 104, h: 104, off: 54 }] as const;
/** a tail comes down in so long (s); a lift: he steps on in `on`, is up at `up`, and set down at `down` (s) */
export const HELP = { tail: 0.7, on: 0.25, up: 0.95, down: 1.25 } as const;
/** how high a sleeper lies over his floor's line, from his feet, and how high and long he is */
export const bedOf = (row: HunterRow, h: Pick<HunterRun, 'nth'>): { lift: number; w: number; h: number } => (h.nth < 0 ? { lift: 0, w: HUNTER[row.who].w, h: HUNTER[row.who].h } : { lift: h.nth ? PILE[0].h : 0, w: PILE[h.nth].w, h: PILE[h.nth].h });

/** who sits up on a ledge has it from down here: his tail's end is so far over that floor (px) */
const TAIL_OVER = 18;
const askAt = (row: HunterRow, h: { x: number }) => (row.tail ? { x: row.tail.x, y: row.tail.bottom + TAIL_OVER } : { x: h.x, y: row.y });

export interface PuddleRow { x: number; w: number; y: number }
export interface HunterRow { /** he is there on Normal only */ normal?: true; x: number; y: number; who: HunterKind; /** a small tired one lies here: he gets the first coat */ gives?: number; /** he trots after a coat, between these two (his middle) */ follows?: readonly [number, number]; /** (with `follows`) wherever he gets it, he trots on to the end of his way and lies down there: to his friend on the shelf over it */ goes?: true; /** he sits on a ledge: his tail comes down here, from his floor to this height (its end) */ tail?: { x: number; bottom: number }; /** (a little one) he lies down here: the wall's x; the first on the ground, the next on top of him */ pile?: number; /** (with `gives`) he lifts Pokey up to here */ lifts?: { x: number; y: number }; /** who comes in under him in a coat is shown him (pieces/coatPiece.ts) */ shown?: true; /** he sleeps with his head to the left (his back to a wall on his right) */ left?: true }
export interface CoatRow { puddles: PuddleRow[]; hunters: HunterRow[]; /** the end: here a big paw comes up behind him and gives him mud, and a cloud comes over */ paw?: { x: number; y: number } }
/** as the stage holds it: each hunter's step (a platform, there once he sleeps), and the tired one's */
export interface CoatLaid extends CoatRow { ids: number[]; tired: number[]; /** each tail's climb, or -1 */ tails: number[] }

export type HunterPhase = 'ash' | 'shivers' | 'up' | 'sinks' | 'puts' | 'looks' | 'brings' | 'comes' | 'shy' | 'follows' | 'begs' | 'trots' | 'offers' | 'lifts' | 'sleeps';
export interface HunterRun { phase: HunterPhase; t: number; /** his middle now */ x: number; bumps: number; /** he has just bumped him */ sorry: boolean; /** the tired one behind him sleeps */ given: boolean; /** (a big one) Pokey is beside him without a coat: so long now (s) */ sad: number; /** his small one has just had a coat: he is not sad now, till Pokey has walked off; `glad`: Pokey gave it himself, so long ago (s); -1: not so */ calm: boolean; glad: number; /** (a pile) which one he is in it, from the ground: 0, 1; -1: not in it */ nth: number; way: 1 | -1; /** (one who follows) so often he was woken where no step is wanted */ woken: number; /** he lies there, and smells mud: so long now (s; 0: not), and so long in all since he lay down */ nosed: number; smelt: number; /** so long he has lain there, with Pokey on the same ground (s) */ lain: number; /** his small one is helped, and Pokey stays by him with nothing in his paws: so long now (s) */ bides: number; /** (begging) no other one begs nearer to Pokey: he stretches a paw */ first: boolean }
/** `on`: he has a coat; `bare`: he had one, and it is gone; `safe`: nothing hurts him so long */
export interface CoatRun { on: boolean; bare: boolean; safe: number; /** wet from a robbery: so long still (s) */ damp: number; hunters: HunterRun[]; paw: number; /** he holds it out: for so long now (s), to whom (which way: 1 or -1) */ hold: number; to: 1 | -1; /** where he has been staying */ at: number; /** how long he has stood, or pushed or hopped on one spot */ stays: number; spot: number; /** in the air: where he hopped off; NaN: on the ground */ off: number; /** he stays by one who lifts him: so long now (s) */ asks: number; /** who he holds it out to sits over him, on a ledge */ high: boolean; /** and he takes it after so long (s, pushing) */ need: number }
export const newCoatRun = (l: CoatRow): CoatRun => ({ on: false, bare: false, safe: 0, damp: 0, hold: 0, to: 1, at: -1e9, stays: 0, spot: -1e9, off: NaN, asks: 0, high: false, need: COAT.give.busy, hunters: l.hunters.map((h) => ({ phase: h.who === 'big' ? 'shy' : 'ash', t: 0, x: h.x, bumps: 0, sorry: false, given: false, sad: 0, calm: false, glad: -1, nth: -1, way: 1, woken: 0, nosed: 0, smelt: 0, lain: 0, bides: 0, first: false })), paw: -1 });
export type CoatEvent = { what: 'mud' | 'shivers' | 'pops' | 'takes' | 'given' | 'wakes' | 'nosed' | 'rolls' | 'follows' | 'lies' | 'lifts' | 'bump' | 'gives' | 'sleeps' | 'paw' | 'plop'; who: number };

export const inPuddle = (q: PuddleRow, x: number, y: number): boolean => Math.abs(x - q.x) < q.w / 2 - 6 && Math.abs(y - q.y) < 8;
const go = (h: HunterRun, phase: HunterPhase) => { h.phase = phase; h.t = 0; };

/** one step; what happened goes into `out` */
export function stepCoat(l: CoatRow, r: CoatRun, dt: number, him: { x: number; y: number; grounded: boolean; /** he stands, and no thumb steers him */ still?: boolean }, easy: boolean, out: CoatEvent[]): void {
  r.safe = Math.max(0, r.safe - dt); r.damp = r.on ? 0 : Math.max(0, r.damp - dt);
  if (him.grounded && l.puddles.some((q) => inPuddle(q, him.x, him.y))) {
    if (!r.on) out.push({ what: 'mud', who: -1 });
    r.on = true; r.bare = false;
  }
  if (Math.abs(him.x - r.spot) > COAT.give.spot) { r.spot = him.x; r.stays = 0; }
  r.stays += dt;
  // (a hop on the spot, just landed)
  const hopped = him.grounded && Math.abs(him.x - r.off) < COAT.give.spot;
  r.off = him.grounded ? NaN : r.off === r.off ? r.off : him.x;
  // he stays beside somebody who has none: he holds it out, and they take it (standing, pushing on there, or a hop on the spot; going by, never)
  const near = r.on ? whoAsks(l, r, him.x, him.y, !him.grounded) : null;
  if (!near) { r.hold = 0; r.at = -1e9; }
  else {
    const nr = l.hunters[near.i], nh = r.hunters[near.i];
    r.high = !!nr.tail && !near.tired;
    // (a short stop beside one who follows laid him down in the wrong place, and fresh mud got him up: he is not so quick to take it there again)
    r.need = COAT.give.busy * (nr.follows && !nr.goes && !near.tired && nh.woken > 0 && nr.follows[1] - nh.x >= COAT.shuffles ? COAT.give.again : 1);
    if (Math.abs(him.x - r.at) > COAT.give.spot) { r.at = him.x; r.hold = 0; }
    r.hold += dt * (him.still && him.grounded ? COAT.give.busy / COAT.give.wait : 1); r.to = near.x >= him.x ? 1 : -1;
    if ((r.hold >= r.need || (hopped && r.need === COAT.give.busy)) && him.grounded) {
      const h = r.hunters[near.i];
      r.hold = 0; r.at = -1e9;
      r.on = false; r.bare = true; r.safe = COAT.safe;
      if (near.tired) { h.given = true; h.calm = true; h.glad = 0; if (l.hunters[near.i].lifts) go(h, 'offers'); out.push({ what: 'given', who: near.i }); } else { h.way = him.x >= h.x ? 1 : -1; go(h, 'puts'); out.push({ what: 'takes', who: near.i }); }
    }
  }
  // he stays, with nothing in his paws, by one who lifts him
  const by = r.on ? -1 : l.hunters.findIndex((row, i) => r.hunters[i].phase === 'offers' && Math.abs(r.hunters[i].x - him.x) < COAT.give.lifts && Math.abs(him.y - row.y) < (him.grounded ? 8 : 230) && r.hunters[i].t > 0.8);
  r.asks = by < 0 ? 0 : r.asks + dt * (him.still ? COAT.give.busy / COAT.give.wait : 1);
  if (by >= 0 && him.grounded && (r.asks >= COAT.give.busy || hopped)) { r.asks = 0; r.hunters[by].way = him.x > r.hunters[by].x ? 1 : -1; go(r.hunters[by], 'lifts'); out.push({ what: 'lifts', who: by }); }
  l.hunters.forEach((row, i) => {
    const h = r.hunters[i], K = HUNTER[row.who], dx = him.x - h.x, level = him.y <= row.y + 8 && him.y > row.y - K.tall;
    h.t += dt;
    const takes = () => { r.on = false; r.bare = true; r.safe = COAT.safe; r.damp = COAT.damp; h.way = dx >= 0 ? 1 : -1; go(h, 'puts'); out.push({ what: 'takes', who: i }); };
    // (a pile: he stands at the bare wall, and would not let go of his coat: whoever could lie there asks for it)
    if (row.pile !== undefined && r.on && (h.phase === 'ash' || h.phase === 'up' || h.phase === 'sinks') && row.pile - him.x < COAT.begs.from && dx > K.reach && Math.abs(him.y - row.y) < 190) go(h, 'begs');
    switch (h.phase) {
      case 'ash':
        // (only for who is down there with him, not for who walks over him on a ledge)
        if (Math.abs(dx) < (easy ? COAT.easyNear : COAT.near) && Math.abs(him.y - row.y) < 190) { go(h, 'shivers'); out.push({ what: 'shivers', who: i }); }
        break;
      case 'shivers': if (h.t >= (easy ? COAT.easyShiver : COAT.shiver) * (h.bumps >= COAT.kind ? COAT.longer : 1)) { h.way = dx >= 0 ? 1 : -1; h.sorry = false; go(h, 'up'); out.push({ what: 'pops', who: i }); } break;
      case 'up':
        // (a coat he reaches for further than he bumps: stood right behind him, in fresh mud, he had not noticed Pokey)
        if (level && Math.abs(dx) < K.reach + (r.on ? COAT.grabs : 0)) {
          if (r.on) { takes(); break; }
          if (r.safe <= 0) { h.bumps++; h.sorry = true; r.safe = COAT.safe; out.push({ what: 'bump', who: i }); go(h, 'sinks'); break; }
        }
        if (h.t >= COAT.up && !(easy && Math.abs(dx) < COAT.waits && Math.abs(him.y - row.y) < 190)) go(h, 'sinks');
        break;
      // (he never bumps from here: he only asks. With the coat back at his side, he has it)
      case 'begs':
        h.way = dx >= 0 ? 1 : -1; h.first = !l.hunters.some((q, k) => k !== i && r.hunters[k].phase === 'begs' && q.pile === row.pile && Math.abs(r.hunters[k].x - him.x) < Math.abs(dx));
        if (level && Math.abs(dx) < K.reach + COAT.grabs && r.on) { takes(); break; }
        if (!r.on || row.pile! - him.x > COAT.begs.till && dx < 0 || Math.abs(him.y - row.y) > 240) go(h, 'sinks');
        break;
      case 'sinks': if (h.t >= COAT.rest + (h.sorry ? COAT.sorry : 0)) go(h, 'ash'); break;
      case 'puts':
        // (near the end of his way he shuffles up to the wall, before he lies down)
        if (row.goes) { if (h.t < COAT.puts) break; go(h, 'trots'); break; }
        if (row.follows && (row.gives === undefined || h.given) && row.follows[1] - h.x < COAT.shuffles) h.x = Math.min(row.follows[1], h.x + COAT.trots * dt);
        if (row.follows && (row.gives === undefined || h.given) && row.follows[1] - h.x < COAT.shuffles && row.follows[1] - h.x > 0.5) break;
        if (h.t < COAT.puts) break;
        if (row.pile !== undefined) { h.nth = r.hunters.filter((q, k) => q.nth >= 0 && l.hunters[k].pile === row.pile).length; h.way = 1; go(h, 'trots'); break; }
        if (row.gives !== undefined && !h.given) go(h, 'looks'); else { go(h, 'sleeps'); out.push({ what: 'sleeps', who: i }); }
        break;
      case 'looks': if (h.t >= COAT.looks) { h.way = row.gives! >= h.x ? 1 : -1; go(h, 'brings'); } break;
      case 'brings': case 'comes': {
        const to = h.phase === 'brings' ? row.gives! - Math.sign(row.gives! - row.x) * 74 : row.x, d = to - h.x;
        if (Math.abs(d) > COAT.walks * dt) { h.x += Math.sign(d) * COAT.walks * dt; break; }
        h.x = to;
        if (h.phase === 'brings') { h.given = true; out.push({ what: 'gives', who: i }); h.way = h.way === 1 ? -1 : 1; go(h, 'comes'); } else { h.calm = true; go(h, row.lifts ? 'offers' : 'shy'); }
        break;
      }
      // (in his coat to the wall, and down he lies, or on top of who lies there)
      case 'trots': { const to = row.pile === undefined ? row.follows![1] : row.pile - PILE[h.nth].off, d = to - h.x; h.way = d >= 0 ? 1 : -1; if (Math.abs(d) > COAT.trots * dt) h.x += Math.sign(d) * COAT.trots * dt; else { h.x = to; go(h, 'sleeps'); out.push({ what: 'lies', who: i }); } break; }
      // (smiling, over to his small one and then to Pokey; the paws are cupped)
      case 'offers': if (h.glad >= 0) h.glad += dt; break;
      case 'lifts': if (h.t >= HELP.down) go(h, 'offers'); break;
      case 'follows': {
        // (a coat goes by: after it; there is none any more: he sits down where he is)
        const off = r.stays > COAT.stood ? COAT.close : COAT.heels, want = Math.min(row.follows![1], Math.max(row.follows![0], him.x - Math.sign(dx) * off));
        if (!r.on || Math.abs(him.y - row.y) > 340) { go(h, 'shy'); break; } // (once he follows he never loses him, however far ahead he runs: 12-29)
        if (Math.abs(dx) > off && Math.abs(want - h.x) > 3) { h.way = want > h.x ? 1 : -1; h.x += Math.sign(want - h.x) * Math.min(COAT.trots * dt, Math.abs(want - h.x)); }
        break;
      }
      // (he sits there and asks; he sees there is no mud, and is sad)
      case 'shy': {
        // (or he stands at the end of her way in his coat, however far: he had run ahead while she handed his on, and waited there for ever)
        if (row.follows && r.on && (Math.abs(dx) < COAT.sees || row.follows[1] - him.x < COAT.begs.from) && Math.abs(him.y - row.y) < 130 && h.t > 0.3) { go(h, 'follows'); out.push({ what: 'follows', who: i }); break; }
        const ask = askAt(row, h), by = Math.abs(him.x - ask.x) < (h.calm ? COAT.walked : COAT.give.big + 20) && Math.abs(him.y - ask.y) < 240;
        if (h.glad >= 0) h.glad += dt;
        h.bides = h.calm && !r.on && Math.abs(him.x - ask.x) < COAT.give.big + 20 && Math.abs(him.y - ask.y) < 240 ? h.bides + dt : 0;
        if (!by) { h.calm = false; h.glad = -1; }
        h.sad = by && !h.calm && !r.on && him.y <= ask.y + 8 && him.y > ask.y - (him.grounded ? 8 : 230) ? h.sad + dt : 0;
        break;
      }
      // (one who follows, asleep where no step is wanted: fresh mud goes by, and he is up again)
      case 'sleeps':
        if (row.follows && !row.goes) {
          const wrong = row.follows[1] - h.x > 4 && him.y <= row.y + 8 && row.y - him.y < 200, smells = !r.on && h.t > 2 && wrong && (Math.abs(dx) < COAT.nose.near || row.follows[1] - him.x < COAT.begs.from);
          h.nosed = smells ? h.nosed + dt : 0; if (smells) { h.smelt += dt; if (h.smelt >= COAT.nose.says && h.smelt - dt < COAT.nose.says) out.push({ what: 'nosed', who: i }); }
          if (wrong) h.lain += dt; if (h.lain >= COAT.nose.rolls) { h.nosed = h.smelt = h.lain = 0; go(h, 'trots'); out.push({ what: 'rolls', who: i }); break; }
        }
        if (row.follows && r.on && him.grounded && row.follows[1] - h.x > 4 && (Math.abs(dx) < COAT.wakes || row.follows[1] - him.x < COAT.begs.from) && him.y <= row.y + 8 && him.y >= row.y - K.h - 8 && h.t > 1) { h.woken++; h.nosed = h.smelt = h.lain = 0; go(h, 'follows'); out.push({ what: 'wakes', who: i }); } break;
    }
  });
  if (l.paw && r.paw < 0 && him.grounded && Math.abs(him.y - l.paw.y) < 8 && Math.abs(him.x - l.paw.x) < 24) { r.paw = 0; out.push({ what: 'paw', who: -1 }); }
  if (l.paw && r.paw >= 0) { const was = r.paw; r.paw += dt; if (was < COAT.plop && r.paw >= COAT.plop) { r.on = true; r.bare = false; out.push({ what: 'plop', who: -1 }); } }
}

/** the nearest mud to one of them: on the floor under Pokey as he asks him, or else on the one below it; in what direction, and is it below. null: there is none */
export function mudFrom(l: CoatRow, i: number, /** where he is now */ x = l.hunters[i].x): { way: 1 | -1; below: boolean; x: number; y: number } | null {
  const ask = askAt(l.hunters[i], { x }), foot = ask.y;
  const near = (y0: number, y1: number) => l.puddles.filter((q) => q.y > y0 && q.y <= y1).sort((a, b) => Math.abs(a.x - ask.x) - Math.abs(b.x - ask.x))[0];
  const here = near(foot - 10, foot + 10), q = here ?? near(foot + 10, foot + COAT.below); return q ? { way: q.x >= ask.x ? 1 : -1, below: !here, x: q.x, y: q.y } : null;
}
/** who beside him has no coat and wants one: the nearest; a tired small one too */
export function whoAsks(l: CoatRow, r: CoatRun, x: number, y: number, /** in a hop, beside him: beside him */ hops = false): { i: number; x: number; tired: boolean } | null {
  let best: { i: number; x: number; tired: boolean } | null = null, least = Infinity;
  l.hunters.forEach((row, i) => {
    const h = r.hunters[i], ask = askAt(row, h), under = ask.y;
    if (y > under + 8 || y < under - (hops ? 230 : 8)) return;
    const look = (at: number, reach: number, tired: boolean) => { const d = Math.abs(at - x); if (d < reach && d < least) { least = d; best = { i, x: at, tired }; } };
    if (h.phase === 'shy' || h.phase === 'follows' || h.phase === 'offers') look(ask.x, row.follows ? COAT.give.follows : COAT.give.big, false);
    if (row.gives !== undefined && !h.given && (h.phase === 'shy' || h.phase === 'follows')) look(row.gives, COAT.give.small, true);
  });
  return best;
}

/** what is wrong with one, in words */
export function coatFaults(l: CoatRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [], on = (x: number, half: number, y: number) => floors.find((f) => Math.abs(f.y - y) < 1 && f.x0 <= x - half && f.x1 >= x + half);
  for (const q of l.puddles) { if (q.w < 90) out.push(`the mud at ${q.x}: ${q.w} px, under 90: he runs over it`); if (!on(q.x, q.w / 2, q.y)) out.push(`the mud at ${q.x}: no floor under all of it at ${q.y}`); }
  l.hunters.forEach((h, i) => {
    const at = `the hump at ${h.x}`, K = HUNTER[h.who], f = on(h.x, K.w / 2, h.y);
    if (!f) { out.push(`${at}: no floor under all of him as he sleeps, at ${h.y}`); return; }
    // (a gap beside him that Pokey fits in, with a wall over it: whoever drops in there jumps at the wall for ever)
    const gap = f.x1 - ((h.follows?.[1] ?? h.x) + K.w / 2); if (gap > 12 && gap < 110 && floors.some((q) => Math.abs(q.x0 - f.x1) < 1 && q.y < h.y - 60)) out.push(`${at}: ${Math.round(gap)} px between him as he sleeps and the wall at ${f.x1}: a pocket; 12 or less, or 110 or more`);
    if (h.follows && (h.who !== 'big' || !on(h.follows[0], K.w / 2, h.y) || !on(h.follows[1], K.w / 2, h.y) || h.x < h.follows[0] || h.x > h.follows[1])) out.push(`${at}: his way ${h.follows[0]}..${h.follows[1]} is not all on his floor, or he does not sit on it, or he is a small one`);
    if (h.tail) { const foot = floors.find((q) => q.x0 < h.tail!.x && q.x1 > h.tail!.x && q.y > h.y && Math.abs(q.y - h.tail!.bottom - TAIL_OVER) < 6); if (h.who !== 'big' || !foot || Math.abs(h.x - h.tail.x) > COAT.give.big) out.push(`${at}: his tail at ${h.tail.x} does not come down before a floor under him, near enough to hold a coat up to him`); }
    if (h.pile !== undefined && (h.who !== 'small' || Math.abs(f.x1 - h.pile) > 1 || l.hunters.filter((q) => q.pile === h.pile).length !== 2)) out.push(`${at}: a pile is two little ones, at the wall where their floor ends`);
    if (h.pile !== undefined && !l.hunters.some((q) => q.pile === h.pile && h.pile! - q.x <= COAT.begs.seen)) out.push(`${at}: who stands at the bare wall at ${h.pile} does not see whom to go back for: the nearer one ${COAT.begs.seen} px off at most`);
    if (h.lifts && (h.gives === undefined || !on(h.lifts.x, 20, h.lifts.y) || Math.abs(h.lifts.x - h.x) > 200)) out.push(`${at}: he lifts to ${h.lifts.x}, ${h.lifts.y}: no floor there, or too far, or he has no small one to be glad about`);
    if (h.gives !== undefined && h.who !== 'big') out.push(`${at}: a small one hands nothing on`);
    if (h.gives !== undefined && !on(h.gives, HUNTER.small.w / 2, h.y)) out.push(`${at}: the small one at ${h.gives} does not lie on his floor`);
    // (or at the foot of it: on the floor that ends where his begins, or goes on under his shelf)
    const has = (p: { x0: number; x1: number; y: number }) => l.puddles.some((q) => Math.abs(q.y - p.y) < 1 && q.x >= p.x0 && q.x <= p.x1);
    if (!has(f) && !floors.some((p) => p.x0 < f.x0 && p.x1 >= f.x0 - 1 && p.y > f.y && p.y - f.y < 260 && has(p))) out.push(`${at}: no mud on his floor, nor at the foot of it: he can never be given any`);
    if (h.who === 'small' && l.puddles.some((q) => Math.abs(q.y - h.y) < 1 && Math.abs(q.x - h.x) < q.w / 2 + COAT.easyNear)) out.push(`${at}: mud nearer than he feels him come (${COAT.easyNear}, on Easy): he pops out over the puddle`);
    for (const o of l.hunters.slice(i + 1)) if (Math.abs(o.y - h.y) < 1 && Math.abs(o.x - h.x) < K.w / 2 + HUNTER[o.who].w / 2 + 60) out.push(`${at}: the one at ${o.x} is too near: both take hold of him at once`);
  });
  return out;
}
/** the names of its moments (Say.on) */
export const COAT_MOMENTS = { mud: 'coat:mud', takes: 'coat:taken', sleeps: 'coat:sleeps', /** he smells mud in his sleep, for a while now */ nosed: 'coat:nosed', wakes: 'coat:wakes' } as const;
