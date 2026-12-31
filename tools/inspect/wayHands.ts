/**
 * THE HAND-MADE LEVELS A BOT CANNOT READ, PLAYED WHOLE BY THEIR OWNERS' OWN HANDS (ENG-BOTS2; the lead, 12-24: "until a bot can read a level, its owner's recorded hand through the whole level is
 * the proof, played by the test with its time in it"). One place for all who ask how long a level is: handMadePace.test.ts (wayPace.ts) and stageQuality.test.ts.
 *
 *   quick     the owner's sure hand, who knows the way and never waits for himself
 *   typical   his ordinary one
 *
 * Each plays the level in its OWN PLACE in the world, from its start to its door, by the game's own touch, hearts and all: chairToy (direct/chairsToy.ts) hands him that in place of the toy.
 * A level leaves this list the day the bots can play it (castBots.ts). 7-3 and 7-8 never stood on it: their bots play them.
 *
 *   npx tsx tools/inspect/wayHands.ts --stage 7-1 [--who quick|typical] [--setting normal|easy] [--seed 1] [--json]
 */
import { pathToFileURL } from 'node:url';
import '../../src/game/headlessDom.ts';
import { chairToy, inPlace } from '../../src/game/direct/chairsToy.ts';
import { type Pad, RealPlay } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { HALL75_TOY, hall75Layout, MARKS_75 } from '../../src/game/direct/hall75Harness.ts';
import { pilot } from '../engine/d75pilot.mjs';
import { HANDS } from '../difficulty/hand.ts';
import { fightPlay } from './golemRing.ts';
import { play72 } from '../difficulty/climb72.ts';
import { play79 } from '../difficulty/hall79Hand.ts';
import { ride74 } from '../difficulty/level74Hand.ts';
import { play76 } from '../difficulty/level76Hand.ts';
import { playHeavy } from '../difficulty/heavyHand.ts';
import { playRoad } from '../difficulty/road71Hand.ts';
import { playMothLevel } from '../difficulty/mothLevelHand.ts'; // (8-5)
import { dreamWalk } from '../../src/game/dreamPlays.ts';
import { playCatch } from '../difficulty/catchHand.ts';
import { playSleep } from '../difficulty/sleepWalkHand.ts';
import { playTree } from '../difficulty/nightTreeHand.ts';
import { playWood } from '../difficulty/woodHand.ts';
import { sunPlay } from './sunGames.ts';
import { monarchLevel } from '../../src/game/monarchPlays.ts';

import { playGlide } from '../difficulty/glideHand.ts';
import { playHome } from '../difficulty/homeHand.ts';
import { playAsh } from '../difficulty/coatHand.ts';
import { play92 } from '../difficulty/riseHand.ts';
import { playPepper } from '../difficulty/pepperHand.ts';
import { playThread } from '../difficulty/threadHand.ts';
import { GUARD_HANDS, guardianPlay } from '../../src/game/guardianPlay.ts';
import { playFlip } from '../difficulty/flipHand.ts';
import { playTrees } from '../difficulty/bentHand.ts';
import { playHoard } from '../difficulty/hoardHand.ts'; // (ENG-W6MUD)

export type Pace2 = 'quick' | 'typical';
/** he is at the door, or where he was when he stopped */
type Played = { out: boolean; at: string };
const who = (w: Pace2) => (w === 'quick' ? 'sure' : 'ordinary') as 'sure' | 'ordinary';
/** 7-5 by DIRECT-63's pilot, which plays the page and the engine alike (d75pilot.mjs): it wants to see where the sentries are, and says what the thumb does */
function play75(s: Setting, w: Pace2, seed: number): Played {
  const r = chairToy(HALL75_TOY, hall75Layout, s), e = r.e as unknown as { exitOn: boolean; pieces: Array<{ kind: string }> }, M = MARKS_75[s], p = r.p;
  const k = e.pieces.find((q) => q.kind === 'sentry') as unknown as { halls?: unknown[]; hall?: unknown; men: { men: Array<{ x: number; phase: string; moss: number; given: number; row: { id: string; dust?: unknown; comes?: unknown } }> } };
  let z = seed * 7919; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, late = HANDS[who(w)].late;
  const go = pilot(M as never, { rnd, sloppy: late, looks: w === 'quick' ? 0 : 2 }) as (q: object) => Pad;
  for (let n = 0; n < 420 * 30 && !e.exitOn; n++) r.frame(go({ x: p.x, y: p.y, vy: p.vy, g: p.grounded, heavy: !!k.halls?.length || !!k.hall, doors: k.halls ?? (k.hall ? [k.hall] : []), men: k.men.men.map((m) => ({ x: m.x, id: m.row.id, dust: m.row.dust, comes: !!m.row.comes, phase: m.phase, moss: m.moss, given: m.given })) }));
  return { out: e.exitOn, at: `x ${Math.round(p.x)}, y ${Math.round(p.y)}` };
}
/** a guardian of the shared frame (guardian.ts) by the shared hand that plays them all, who does what his cast says one does who knows it (ENG-W5F), in the real level (handRun puts it in its place: no toy is asked for) */
const guard = (s: Setting, w: Pace2, seed: number): Played => { const q = guardianPlay('', null as never, s, { ...GUARD_HANDS[w === 'quick' ? 'knows it' : 'ordinary'], seed }, { most: 420 }); return { out: q.won, at: `round ${q.q.g.i + 1}, ${q.q.g.part}, ${q.q.g.have} of ${q.q.g.need}` }; };
/** EVERY LEVEL WITH ONE, in every world, found by his piece: a new one is asked the day it is laid, and nobody writes him on a list (ENG-W5H) */
const levels = generateAllLevels(), known = new Map<string, boolean>();
/** (one level is built to look at him, and only when it is asked for: all of them at the import asked for World 7's pictures in every other level's picture check, waitedFor.ts; ENG-W6MUD) */
const guarded = (id: string): boolean => { if (!known.has(id)) { const l = levels.find((q) => q.id === id); known.set(id, !!l && !l.secret && l.objectiveType === 'boss_lair' && !!DIRECT_LEVELS[id] && !!(new RealPlay(id, 1).e as unknown as { pieces?: ReadonlyArray<{ kind: string }> }).pieces?.some((q) => q.kind === 'guardian')); } return known.get(id)!; };
export const guardedLevels = (): readonly string[] => levels.map((l) => l.id).filter(guarded);
type Hand = (setting: Setting, w: Pace2, seed: number) => Played;
const OWN: Readonly<Record<string, Hand>> = {
  '7-1': (s, w, n) => { const q = playRoad(s, who(w), n); return { out: q.done, at: q.at }; },
  '7-2': (s, w, n) => { const q = play72(s, who(w), n); return { out: q.done, at: q.at }; },
  '7-4': (s, w, n) => ride74(s, w === 'quick' ? 'sure' : 'late', true, n),
  '7-5': play75,
  '7-6': (s, w, n) => play76(s, who(w), n),
  '7-7': (s, w, n) => { const q = playHeavy(s, who(w), n); return { out: q.done, at: q.log.join('; ') }; },
  '7-9': (s, w, n) => { const q = play79(s, who(w), n); return { out: q.done, at: q.at }; },
  '7-10': (s, w, n) => { const q = fightPlay(w === 'quick' ? 'knows it' : 'ordinary', s, n); return { out: q.home, at: q.at }; },
  // (ENG-W5T's, sunHand.ts: he reads how near the shadow is at every tree. The sure one sees it 0.2 s late and never stops on a leaf; the ordinary one 0.4 s, and looks 0.3 s on every leaf before he hops on)
  '8-1': (s, w, n) => { const q = w === 'quick' ? sunPlay('level', 6, 'read', n, 420, false, s) : sunPlay('level', 12, 'read', n, 420, false, s, 9); return { out: q.home, at: `tree ${q.P.sun.tree}, x ${Math.round(q.p.x)}, y ${Math.round(q.p.y)}, ${q.falls} falls` }; },
  '8-5': (s, w, n) => playMothLevel(s, w, n), // (ENG-W5F's hand)
  // (two worlds in one tree, asleep and awake by turns: no bot knows a flower. Quick goes straight on past the find; the ordinary one flicks as people do)
  '8-2': (s, w, n) => { const q = dreamWalk(w === 'quick' ? { late: 0.15, off: 10, seed: n } : { late: 0.35, off: 25, loose: true, fork: 'waits', past: 'high', seed: n }, s, 400, 'level'); return { out: q.won, at: `${q.log.at(-1) ? JSON.stringify(q.log.at(-1)) : 'the start'}, ${q.t.toFixed(0)} s in` }; },
  '8-4': playHome, // (DIRECT-68's hand)
  '8-6': playGlide, // (ENG-SWIM's hand)
  '8-3': playCatch, // (ENG-W5E's hand)
  '8-7': playSleep, // (ENG-W6HERD's hand)
  '8-8': playTree, // (ENG-W6LIGHTS's hand)
  '9-7': playTrees, // (ENG-STEPFOOT's hand)
  '9-8': playThread, // (ENG-W5D's hand)
  '9-9': playHoard, // (ENG-W6MUD's hand)
  '8-9': playWood, // (ENG-W6BASKET's hand)
  '9-6': playAsh, // (ENG-W9HEAT's hand: whom to give his coat to no bot knows)
  // (her three rounds, by the hands of the Monarch's own tests: monarchPlays.ts. A bot walks, and nobody walks to her: she carries him from wood to wood)
  // (ENG-W6LEAF's: on the stick, belly to belly, a tree where one is wanted, low under the low rocks. The sure one does what it sees 0.13 s late, the ordinary one 0.27 s)
  '9-1': (s, w) => { const q = playPepper(s, [0, 1, 2], 300, undefined, w === 'quick' ? 4 : 8); return { out: q.won, at: `x ${Math.round(q.sim.p.x)}, y ${Math.round(q.sim.p.y)}` }; },
  '8-10': (s, w, n) => { const q = monarchLevel(s, w, n); return { out: q.won, at: q.at }; },
  '9-5': playFlip, // (ENG-W5H's hand)
  '9-2': (s, w, n) => play92(s, w === 'quick' ? 'sure' : 'child', n), // (ENG-W5G's hand)
};
/** the level's own hand, or the shared one where a guardian stands */
export const WAY_HANDS: Readonly<Record<string, Hand>> = new Proxy(OWN, {
  get: (o, k) => o[k as string] ?? (typeof k === 'string' && guarded(k) ? guard : undefined), has: (o, k) => k in o || (typeof k === 'string' && guarded(k)),
  ownKeys: (o) => [...new Set([...Object.keys(o), ...guardedLevels()])], getOwnPropertyDescriptor: (o, k) => { const value: Hand | undefined = (o as Readonly<Record<string, Hand | undefined>>)[k as string] ?? (typeof k === 'string' && guarded(k) ? guard : undefined); return value && { value, enumerable: true, configurable: true }; },
});
/** the hand's run: at the door or not, the hearts it cost, and the level in play */
export interface HandRun extends Played { hearts: number; seconds: number }
export function handRun(stage: string, setting: Setting, w: Pace2, seed = 1, onFrame?: (sim: RealPlay) => void): HandRun {
  const play = WAY_HANDS[stage];
  let sim: RealPlay | undefined, frames = 0;
  const q = inPlace(stage, seed, (r) => {
    sim = r; r.useRealInput(undefined, true); r.safe = false;
    const step = r.frame.bind(r); r.frame = (pad) => { step(pad); frames++; onFrame?.(r); };
  }, () => play(setting, w, seed));
  // (his last steps to the door, if his owner's hand stops before it)
  const e = sim!.e as unknown as { exitOn: boolean; fightWon?: boolean; statHeartsLost: number }, there = () => e.exitOn || !!e.fightWon; // (a guardian's level is won, and ends by itself)
  for (let k = 0; q.out && !there() && k < 1500; k++) sim!.frame(k < 240 ? { right: true } : {});
  return { out: q.out && there(), at: q.out && !there() ? `he stands before the door (x ${Math.round(sim!.p.x)}, y ${Math.round(sim!.p.y)})` : q.at, hearts: e.statHeartsLost, seconds: frames / 30 };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  for (const id of arg('--stage') ? [arg('--stage')!] : Object.keys(WAY_HANDS)) for (const s of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Setting[]) for (const w of (arg('--who') ? [arg('--who')] : ['quick', 'typical']) as Pace2[]) {
    const q = handRun(id, s, w, Number(arg('--seed') ?? 1));
    console.log(process.argv.includes('--json') ? JSON.stringify({ stage: id, setting: s, who: w, ...q }) : `${id} ${s} ${w}: ${q.out ? 'at the door' : `NOT at the door: ${q.at}`}, ${q.seconds.toFixed(0)} s, ${q.hearts} hearts`);
  }
}
