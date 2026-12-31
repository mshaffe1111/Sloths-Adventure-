/**
 * WHAT WORLD 7'S THINGS ASK OF HIM WHILE HIS THUMB IS STILL OR HE WALKS ON (ENG-BOTS2, for wayPace.ts Doing; the lead, 12-24: "so that 'never 4 s with nothing to do' is read and not assumed"). Read off
 * each piece as it stands this step, never off a level's name or place:
 *
 *   deed    something has a clock on him now: the tile under him goes, a gate he has opened sags again and he is on his way to it, the slide has something ahead of him
 *   watch   a thing HE set going is on its way, and he waits for it: a stone he has asked, a stone he has rolled, his friends coming after him, the floor or the head that carries him, a chair. It counts as
 *           Watch counts everything he watches: for 4 s at the most between two real deeds. Longer is idle as ever
 *   null    nothing. A piece that only stands there, breathes or blinks is nothing
 */
import { BED, HOME } from '../../src/game/homeFlowers.ts';
import { GUARDIANS, type Guardian, type GuardHim } from '../../src/game/guardian.ts';

export type Stir = 'deed' | 'watch' | null;
type Him = { x: number; y: number; vx: number; grounded: boolean };
type Any = Record<string, never>;
/** how near a thing must be for him to have to do with it (px); how long before he comes to it a thing on the slide is something to do (s): his eye, and his thumb */
export const STIRS = { near: 900, slide: 2.2, /** a petal this far to the side of him on it he has to lean over to (m) */ lean: 0.6, /** what he has done counts as done this long (s) */ now: 0.1, /** an ear so far up has heard him (tiptoe.ts, 0 to 1); a gift is so long on its way and patted down (s) */ hears: 0.05, gift: 2.2, /** a coal so near runs at him (px) */ coal: 260 } as const;
type Doors = { at: number; babe: string; stare: unknown; gifts: readonly number[]; sleepers: ReadonlyArray<{ door: number; ear: number; eye: number }> };

/** an animal is close (wayPace.ts PACE.foe) */
const PACE_FOE = 260;
/** by a piece's kind. `dir`: the way his thumb pushes; `on`: the platform he stands on */
const OF: Record<string, (q: never, p: Him, dir: number, on: number) => Stir> = {
  // a stone with a face: asked, it takes a breath and moves; a gate stands open for a while (faceStone.ts)
  face: (q: { rows: ReadonlyArray<{ ask: number; stone: number; gate?: unknown }>; runs: ReadonlyArray<{ phase: string; on: boolean; t: number }>; xOf?: (id: number) => number | undefined }, p, dir, on) => {
    let out: Stir = null;
    q.rows.forEach((l, i) => {
      const r = q.runs[i];
      if (r.phase === 'shut') return;
      // (he has trodden on it this very moment: he has asked)
      if (r.phase === 'breath' && r.t < STIRS.now) { out = 'deed'; return; }
      if (on === l.ask && (r.phase === 'breath' || r.phase === 'move')) out ??= 'watch';
      const x = l.gate ? q.xOf?.(l.stone) : undefined;
      if (x !== undefined && dir && r.phase !== 'breath' && (x - p.x) * dir > 0 && Math.abs(x - p.x) < STIRS.near * 2) out = 'deed';
    });
    return out;
  },
  // the great door: he treads on its doorstep, its eye opens, it yawns (greatDoor.ts)
  greatDoor: (q: { runs: ReadonlyArray<{ phase: string; t: number }> }) => { const r = q.runs.find((k) => k.phase === 'breath' || k.phase === 'eye' || k.phase === 'yawn'); return !r ? null : r.phase === 'breath' && r.t < STIRS.now ? 'deed' : 'watch'; },
  // a cracked tile under his feet (crackTile.ts: the engine lets it go)
  crack: (q: { rows: ReadonlyArray<{ tile: number }> }, _p, _d, on) => (q.rows.some((c) => c.tile === on) ? 'deed' : null),
  // his friends, on their way to where he is (sentryMan.ts)
  sentry: (q: { men: { men: ReadonlyArray<{ x: number; y: number; goes: boolean; row: { comes?: unknown } }> } }, p) => (q.men.men.some((m) => m.row.comes && m.goes && Math.abs(m.x - p.x) < STIRS.near && Math.abs(m.y - p.y) < 400) ? 'watch' : null),
  // a stone he has rolled, till it lies again; home in its hollow is a moment of the level, and then the wall goes down (roller.ts)
  roller: (q: { stones: ReadonlyArray<{ row: number; r: { phase: string; t: number; x: number; y: number } }>; ways?: ReadonlyArray<{ k: number }> }, p) => (q.stones.some((s) => (s.r.phase === 'think' || s.r.phase === 'in') && s.r.t < STIRS.now) ? 'deed' : q.stones.some((s) => s.r.phase === 'in' && (q.ways?.[s.row]?.k ?? 1) < 1 && Math.abs(s.r.x - p.x) < STIRS.near) || q.stones.some((s) => s.r.phase !== 'sleep' && !(s.r.phase === 'in') && !(s.r.phase === 'bed') && Math.abs(s.r.x - p.x) < STIRS.near && Math.abs(s.r.y - p.y) < 500) ? 'watch' : null),
  // the head under him, on its way (headPiece.ts)
  head: (q: { on: string; carries(): boolean }) => (q.carries() ? 'watch' : null),
  // the two bodies at the bottom, from the moment a head he has brought clicks home till they stand (twoBodies.ts)
  twoBodies: (q: { log: ReadonlyArray<{ what: string }> }) => { const w = q.log.at(-1)?.what; return w && w !== 'stands' ? 'watch' : null; },
  // the hand that carries all four, and the three on their way on to it (hall.ts)
  hall: (q: { now: number; runs: ReadonlyArray<{ ride: unknown; three: ReadonlyArray<{ goes: boolean }> }>; palms?: { lifts?: unknown } }) => (q.runs[q.now]?.ride || q.palms?.lifts || q.runs[q.now]?.three.some((t) => t.goes) ? 'watch' : null),
  // the chairs of a wall on their way out, or the one under him about to go (chairWall.ts)
  chairWall: (q: { walls: ReadonlyArray<{ laid: { row: { x: number } }; run: { seats: ReadonlyArray<{ k: number; trod: number }> } }>; lone: ReadonlyArray<{ run: { seat: { trod: number } } }> }, p) =>
    (q.walls.some((w) => w.run.seats.some((s) => s.trod >= 0)) || q.lone.some((l) => l.run.seat.trod >= 0) ? 'deed' : q.walls.some((w) => Math.abs(w.laid.row.x - p.x) < STIRS.near && w.run.seats.some((s) => s.k > 0 && s.k < 1)) ? 'watch' : null),
  // the Golem (copyHand.ts, golemFight.ts, golemSentence.ts): while the giant says his sentence the deed is to hold still, as under the basket's ears (wayPace.ts watched); a wave that runs at him; and
  // what he did himself comes back to him, or the round he has won gives way to the next
  copyHand: (q: { it: { todo: readonly unknown[] }; fight: { part: string; waves: ReadonlyArray<{ x: number; d: number }> }; said?: { mode: string; knocks: readonly unknown[] } | null }, p) =>
    (q.fight.part === 'three' && q.said?.mode === 'says') || q.fight.waves.some((w) => (p.x - w.x) * w.d > 0 && Math.abs(p.x - w.x) < STIRS.near / 2) ? 'deed' : q.it.todo.length || q.fight.part === 'broken' || q.fight.part === 'after' || (q.fight.part === 'three' && !!q.said?.knocks.length) ? 'watch' : null,
  // the sleepwalkers (sleepwalk.ts): while somebody walks over him he has to hold still, and whoever lets go drops them: that is the deed, as it is under the giant's sentence; near him they are on their
  // way to where he has sent them or waits for them. Hanging there with nobody on him, or with one who has gone to sleep on him, is nothing (the lead, 12-25). And
  // where two rows stand nose to nose on him, holding on is the wrong thing: they try again and again, and whoever is stuck there is not busy (ENG-BOTS2)
  sleepwalk: (q: { run: { hangs: unknown; over(): ReadonlyArray<{ nap?: boolean }>; walkers: ReadonlyArray<{ x: number; y: number; how: string }>; noses?: number; shuts?: unknown } }, p) =>
    (q.run.hangs && q.run.over().some((w) => !w.nap) ? (q.run.noses && !q.run.shuts ? 'watch' : 'deed') : q.run.walkers.some((w) => ['walks', 'climbs', 'hops', 'floats'].includes(w.how) && Math.abs(w.x - p.x) < STIRS.near / 2 && Math.abs(w.y - p.y) < 320) ? 'watch' : null),
  // the offended moth (oneMothPiece.ts; 8-5, ENG-W5F): while she has him over a flower, round a light or behind the firefly she steers, and WHEN he lets go is all of it: that is the deed. What he has set going is on
  // its way: she falls to a flower and comes back up to him, lifts him, is after a firefly with him in tow, comes to the light he threw; he says he is sorry and she looks at him. Walking under her is nothing
  moth: (q: { leg?: { kind: string; has?: boolean | string; on?: { mode: string } | null; stand?: unknown; jar?: string; moths?: ReadonlyArray<{ mode: string }> }; stops?(): boolean }) => {
    const l = q.leg; if (!l) return null; const m = l.on?.mode ?? l.moths?.[0]?.mode ?? '';
    if (l.kind !== 'along' && l.kind !== 'mothQuiet' && (l.has === true || m === 'held' || l.stand)) return 'deed';
    return q.stops?.() || l.has === 'tows' || l.has === 'hangs' || ['lifts', 'drop', 'bud', 'thrown'].includes(m) || l.jar === 'flies' || l.jar === 'hooked' ? 'watch' : null;
  },
  // the night tree (nightTree.ts, tiptoe.ts; ENG-W6LIGHTS). By the three doors, the little one on his back: an ear that has heard him goes up while he moves, and he has to stand before it is all the way up, or
  // an eye is open on him, or he is looked at: that is the deed, as it is under the basket's ears; what a sleeper gives the little one is on its way. In a tree: all of them are in bed, and the last bed is lit
  // for him (Dot comes, he lies down). Nobody hears him, everybody strolls far off: nothing
  nightTree: (q: { doors?: { run: Doors } | null; tree?: { calm: number } }, p) => {
    const t = q.doors?.run; if (!t) return (q.tree?.calm ?? -1) >= 0 ? 'watch' : null;
    const own = t.sleepers.filter((s) => s.door === t.at); if (t.babe !== 'back') return null;
    if (t.stare || own.some((s) => s.eye >= 0 || (s.ear > STIRS.hears && Math.abs(p.vx) > 40))) return 'deed';
    return t.gifts[t.at] >= 0 && t.gifts[t.at] < STIRS.gift ? 'watch' : null;
  },
  // the wood where whoever speaks is heard (woodVoice.ts; 8-9, ENG-W6BASKET). His call is his deed, as a punch is elsewhere. Whom he has called is on the way to him, or the moth is, or she flies home with
  // him on her back: that he watches. A moth asleep, a little one that sits and waits, or one asleep on his back is nothing
  woodVoice: (q: { wood: { words: ReadonlyArray<{ t: number; dot: boolean; low?: true; text: string }>; kids: ReadonlyArray<{ mode: string; x: number; asleep: boolean }>; moths: ReadonlyArray<{ at: string; x: number }>; ride: unknown }; /** the last picture: they are home, and who sleeps there opens her wings over them (s) */ over?: number }, p) => {
    if ((q.over ?? 0) > 0) return 'watch'; const w = q.wood; if (w.words.some((k) => !k.dot && !k.low && k.t < STIRS.now)) return 'deed';
    return w.ride || w.kids.some((k) => k.mode === 'comes' && Math.abs(k.x - p.x) < STIRS.near) || w.moths.some((m) => (m.at === 'feelers' || m.at === 'flies') && Math.abs(m.x - p.x) < STIRS.near) ? 'watch' : null;
  },
  // the last sun (sunLeaves.ts LastSun): it asks him to stand still in it, thumb off, till it goes: that is the deed, as it is under the giant's sentence; then the star comes and the first leaf is opened for
  // him: on its way because he stood there (ENG-W5T). Walking up to it, or standing beside it, is nothing
  sun: (q: { sun: { last?: { stood: number; out: number; at: number } } }) => { const l = q.sun.last; return !l ? null : l.out < 0 ? (l.stood > 0 ? 'deed' : null) : l.at < 0 ? 'watch' : null; },
  // the stick he bounces on (stick.ts; 9-1, ENG-W6LEAF). On it, over hot ground or right before it, under a low rock, or over one of them who lies there: where he comes down is what he plays for, and it is
  // his at every landing: the deed. What he has set going he waits for: a tree that grows, one of them who rolls, one who fills with breath beside him. Bouncing on over cool stone is nothing
  stick: (q: { run: { on: boolean }; asksOf?(x: number, y: number): boolean; trees: ReadonlyArray<{ t: number }>; big: ReadonlyArray<{ x: number; t: number; snug: boolean }>; home?: unknown }, p) =>
    (q.run.on && q.asksOf?.(p.x, p.y) ? 'deed' : q.trees.some((t) => t.t < 0.6) || q.big.some((b) => b.t >= 0 && !b.snug && Math.abs(b.x - p.x) < STIRS.near / 2) ? 'watch' : null),
  // the night monkeys (troop.ts, chain.ts, tug.ts; ENG-W5E): somebody holds out her hands to him, or two pull at him: now is his moment. Held, or in the air between two of them, he sees it come: that is
  // watching, and for 4 s at the most. Walking on under them with nobody's hands on him is nothing
  troop: (q: { by: number; cue: boolean; fly?: unknown; tug?: unknown }) => (q.cue || (q.by >= 0 && q.tug) ? 'deed' : q.by >= 0 || q.fly ? 'watch' : null),
  // ... and his turn (babies.ts): a mother opens her eyes for the one in his hands; it flies; it holds on to him and will not be thrown
  babies: (q: { part: string; asks: boolean }) => (q.part === 'throws' ? (q.asks ? 'deed' : 'watch') : q.part === 'climb' || q.part === 'slows' ? 'watch' : null),
  // the flowers (homeFlowers.ts; DIRECT-68): the cold one in the dark asks him to sit still with it till it is warm: that is the deed, as it is in the last sun. At the great tree his lights are on their way to
  // bed because he brought them, and the whole tree goes out after them: that is watching. Dark, it is nothing any more; nor is standing by any other flower, or by the cold one without holding still
  homeFlowers: (q: { at: number; sat: number; rows: ReadonlyArray<{ foot?: unknown }>; runs: ReadonlyArray<{ phase: string; bedT: number; warm: number }> }) => {
    const r = q.runs[q.at]; if (r.phase === 'home') return q.sat > 0 && r.warm < 1 ? 'deed' : null;
    return r.phase === 'bed' && r.bedT < (q.rows[q.at].foot ? BED.dark : HOME.bed) ? 'watch' : null;
  },
  // the Monarch (monarch.ts, monarchRound.ts, monarchNights.ts; 8-10). She comes to him, and HOW NEAR HE LETS HER COME is all of it: from her first feather on he picks his moment, that is the deed; so is keeping his eyes shut till
  // he has seen where she hangs, as it is under the giant's sentence, and getting to her in the one breath she gives him. On her way with no feather up yet, reading him the page he has got her, carrying him off, or him into the next
  // wood: he watches. While she only waits, or goes, or he sleeps on though her page is out, it is nothing
  monarch: (q: { m: { mode: string; up: number; off: number; out: boolean }; round?: number; rows?: readonly unknown[]; now?: { brings: number | null }; brings?: number | null }) => {
    const m = q.m; if (m.mode === 'breath' || ((m.mode === 'comes' || m.mode === 'settles' || m.mode === 'hangs') && !m.out && (m.off > 0 || (m.mode === 'comes' && m.up > 0)))) return 'deed';
    return ['comes', 'reads', 'carries', 'stands', 'won'].includes(m.mode) || typeof (q.now ?? q).brings === 'number' ? 'watch' : null;
  },
  // a guardian of the shared frame (guardian.ts; ENG-W5F). His cast says at every moment what one does who knows the round (GuardianCast.knows): wants it something of his thumb, that is the deed. Wants it nothing, he watches,
  // and that counts for 4 s at the most between two deeds, as everywhere; so it is between the rounds
  guardian: (q: { g: Guardian }, p) => { if (q.g.part !== 'plays') return q.g.part === 'over' ? null : 'watch'; const d = GUARDIANS[q.g.row.cast]?.knows?.(q.g, { vy: 0, facing: 1, thumb: true, pushes: 0, ...p } as GuardHim); return d && (d.goes || d.jump || d.holds || d.punch || d.pull || d.ducks || d.off) ? 'deed' : 'watch'; },
  // the coat of mud (mudCoat.ts; 9-6, ENG-W9HEAT): whatever happens to it this step (he has it, somebody takes it), he holds it out to somebody, or a greedy one comes up before him: that is the deed. Whoever has it puts
  // it on, trots off with it, brings it to his small one, or lifts him; or comes after him, and he waits: watching. To walk along with it, or before one who follows, is nothing
  coat: (q: { now: readonly unknown[]; run: { on: boolean; hold: number; asks: number; hunters: ReadonlyArray<{ phase: string; x: number }> }; laid: { hunters: ReadonlyArray<{ y: number }> } }, p) => {
    const near = (i: number, far: number) => Math.abs(q.run.hunters[i].x - p.x) < far && Math.abs(q.laid.hunters[i].y - p.y) < 320, some = (far: number, ...ph: string[]) => q.run.hunters.some((h, i) => ph.includes(h.phase) && near(i, far));
    if (q.now.length || q.run.hold > 0 || q.run.asks > 0 || some(PACE_FOE, 'shivers', 'up')) return 'deed';
    return some(STIRS.near, 'puts', 'trots', 'looks', 'brings', 'comes', 'lifts', 'follows') ? 'watch' : null;
  },
  // a thing in each hand (twoHands.ts; 9-9, ENG-W6MUD). Which two of three he takes, where he lays one down, into which hole it goes and when it comes out again is all the level asks: each of these, the moment it is done, is the
  // deed, and so is a coal that runs at him. What he has set going he waits for: a coal on its way to roll his stick out of the pipe. The walk between them, a hook that takes his things off him, a gate that goes up by
  // itself, a hot floor he only stands before: nothing
  twoHands: (q: { now: { told: ReadonlyArray<{ t: number; what: string }>; it: { t: number; things: ReadonlyArray<{ rolls?: number; is: string }> }; tools: { coals?: ReadonlyArray<{ x: number; y: number; vx: number }> } } }, p) => {
    const r = q.now, w = r.told.at(-1); let k = r.told.length - 1; for (; k >= 0 && r.it.t - r.told[k].t < STIRS.now; k--) if (['takes', 'puts', 'throws', 'fits', 'out'].includes(r.told[k].what)) return 'deed';
    if (r.tools.coals?.some((c) => Math.abs(c.y - p.y) < 60 && (p.x - c.x) * c.vx > 0 && Math.abs(p.x - c.x) < STIRS.coal)) return 'deed';
    return w && r.it.things.some((s) => s.rolls !== undefined && s.is === 'falls') ? 'watch' : null;
  },
  // ... and its last door (visit.ts): the page he has got, or gives back, and his knock are deeds; the page on its way out to him, the breath before the knock, the speech that falls down and the door that goes open he waits
  // for. The room before it, however much there is to see in it, is a walk: nothing
  visit: (q: { it: { page: string; auto: number; knocked: number; opened: number; t: number; took: number } }) => { const v = q.it; return v.t - v.took < STIRS.now || (v.knocked >= 0 && v.knocked < STIRS.now) ? 'deed' : v.page === 'out' || v.auto >= 0 || (v.knocked >= 0 && v.opened < 1) ? 'watch' : null; },
  // a carving, before it begins for him and after it is done
  picture: (q: { run?: unknown }) => (q.run ? 'watch' : null),
};
/** the strongest of them all this step */
export function stirs(pieces: readonly { kind: string }[], p: Him, dir: number, on: number, xOf: (id: number) => number | undefined, slide?: { sliding: boolean; sim: { z: number; x: number; c: { speed: number; obstacles: ReadonlyArray<{ z: number }>; petals: ReadonlyArray<{ z: number; x: number }> } } } | null): Stir {
  // (on the slide: something to get by, or a petal to lean over to. One in his own line he slides through, as he walks through one on a floor: that is nothing)
  if (slide?.sliding) { const { z, x, c } = slide.sim, ahead = (o: { z: number }) => o.z > z && o.z < z + STIRS.slide * c.speed; if (c.obstacles.some(ahead) || c.petals.some((q) => ahead(q) && Math.abs(q.x - x) > STIRS.lean)) return 'deed'; }
  let out: Stir = null;
  for (const q of pieces) {
    const s = OF[q.kind]?.(q.kind === 'face' ? ({ rows: (q as unknown as Any).rows, runs: (q as unknown as Any).runs, xOf } as never) : (q as never), p, dir, on) ?? null;
    if (s === 'deed') return s;
    out ??= s;
  }
  return out;
}
/** the level is over and shows him its last picture by itself: from here on it is no play (7-9: the brow lies level, and he opens his eyes; 7-10: the giant is won; 8-4: he is home at the gate, it opens, and he looks into the jar; 8-6: he is down on the last bed and gives the leaf away, till he stands at the foot of the wood and walks again; 8-10: she has read the last page of the last round; 9-5: he stands on the top ledge, and the lava goes down) */
export const closing = (pieces: readonly { kind: string }[]): boolean => pieces.some((q) => (q.kind === 'hall' && !!(q as unknown as { brow?: { run: { done: unknown } } }).brow?.run.done) || (q.kind === 'copyHand' && (q as unknown as { fight?: { part: string } }).fight?.part === 'end') || (q.kind === 'sleepwalk' && (q as unknown as { run: { done: boolean } }).run.done) || (q.kind === 'homeFlowers' && (q as unknown as { runs: ReadonlyArray<{ phase: string }> }).runs.at(-1)?.phase === 'done')
  || (q.kind === 'guardian' && ['end', 'over'].includes((q as unknown as { g: { part: string } }).g.part))
  || (q.kind === 'monarch' && ((n: { m: { mode: string }; round?: number; rows?: readonly unknown[] }) => n.m.mode === 'won' && (n.round ?? 0) === (n.rows?.length ?? 1) - 1)(q as never))
  || (q.kind === 'flip' && !Number.isNaN((q as unknown as { over: number }).over))
  || (q.kind === 'swoop' && ((s: { part: string; home: number }) => s.part === 'lays' || (s.part === 'flies' && !Number.isNaN(s.home)))(q as never)));
/** the kinds it knows (for its test) */
export const KNOWN = Object.keys(OF);
