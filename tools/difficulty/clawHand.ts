/**
 * THE SHARED HAND ON THE CLAW (ENG-W6CLAW; hand.ts says of itself that it cannot do what he hangs from). The same three hands, by the same lateness
 * (hand.ts HANDS, HABITS), on each move of the toy (direct/clawRootHarness.ts) in the real engine: how many of `n` miss, and how.
 *   npx tsx tools/difficulty/clawHand.ts [--n 200] [--setting normal|easy]
 * READ IT AS ROUGH, like hand.ts: the habits are GUESSES, nobody's measured thumbs. LEAN below, how far off straight up a flick goes, is a guess of this
 * file's own: under a marked root a flick 35 degrees or more off (InputState.jumpSlant) hops him off that way, any straighter one is up on top. At 20
 * degrees, where a lean begins elsewhere, about 1 ordinary flick in 6 and 4 of a child's in 10 threw him off (12-23).
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { CLAW_ROOT_TOY, clawRow, clawRootToyLayout } from '../../src/game/direct/clawRootHarness.ts';
import { clawSpan } from '../../src/game/clawRoot.ts';
import { HABITS, HANDS, VERSION, type Who } from './hand.ts';

const DT = 1 / 30;
/** GUESS: a flick up leans 0 to this far off straight, either way (degrees), any lean as likely as another */
export const LEAN: Record<Who, number> = { sure: 12, ordinary: 24, child: 36 };
export type Move = 'under' | 'up' | 'round' | 'catch' | 'next';
export const MOVES: readonly Move[] = ['under', 'up', 'round', 'catch', 'next'];
export interface ClawHand { move: Move; who: Who; n: number; miss: number; how: Record<string, number>; seconds: number }

export function clawHand(move: Move, who: Who, setting: 'normal' | 'easy', n = 200, seed = 58): ClawHand {
  const H = HANDS[who]; let s = seed;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296, late = () => rnd() * H.late;
  setDifficulty(setting);
  const r = new RealPlay(CLAW_ROOT_TOY, 1), T = clawRow(setting).clear, res: ClawHand = { move, who, n, miss: 0, how: {}, seconds: 0 };
  r.safe = true;
  const e = r.e as unknown as { input: { source: string; state: { jumpLean?: number; jumpSlant?: number } } }, hung = () => r.p.clawStill !== undefined;
  e.input.source = 'gesture';
  const play = (secs: number, pad: Pad | ((t: number) => Pad), until: () => boolean): boolean => { for (let t = 0; t < secs; t += DT) { if (until()) return true; r.frame(typeof pad === 'function' ? pad(t) : pad); res.seconds += DT; } return until(); };
  const under = (x: number, y: number) => { r.stand(x, y); play(2, { down: true }, hung); play(0.2, {}, () => false); };
  const flick = (): void => { const a = (rnd() * 2 - 1) * LEAN[who]; Object.assign(e.input.state, { jumpLean: Math.abs(a) >= 20 ? Math.sign(a) : 0, jumpSlant: Math.abs(a) >= 35 ? Math.sign(a) : 0 }); r.frame({ press: true, jump: true }); play(HABITS.hold, { jump: true }, () => false); Object.assign(e.input.state, { jumpLean: 0, jumpSlant: 0 }); };
  const wet = () => !!r.p.swim || r.p.y > T.d.y + 160;
  for (let i = 0; i < n; i++) {
    let bad = '';
    // (every try begins on his feet on the bank, holding nothing: left hanging from the last one's root, every second try was spoiled)
    Object.assign(r.p, { swim: undefined, hanging: false }); r.stand(T.bankA[0] + 200, T.a.y + 86); play(0.2, {}, () => false);
    if (!r.p.grounded || hung()) throw new Error(`try ${i} of ${move} begins off his feet`);
    if (move === 'under') {
      // he slides down; now and then a flick of the thumb where a hold was wanted: that try is a duck
      r.stand(T.a.x0 + 60 + rnd() * 60, T.a.y); play(late(), {}, () => false);
      const quick = rnd() < 1 / H.early; play(quick ? 0.08 + rnd() * 0.1 : 1, { down: true }, hung);
      if (!hung()) { play(0.3, {}, () => false); if (!hung()) bad = 'only ducked'; }
    } else if (move === 'up') {
      under(T.a.x1 - 120 + rnd() * 60, T.a.y); play(late(), {}, () => false); flick();
      play(1.2, {}, () => r.p.grounded || wet()); if (!r.p.grounded || Math.abs(r.p.y - T.a.y) > 2) bad = 'hopped off';
    } else if (move === 'round') {
      // the thumb simply stays; it wobbles off now and then
      under(T.b.x0 + 60, T.b.y); r.p.x = T.b.x1 - 120; (r.e as unknown as { claw: { x: number } }).claw.x = r.p.x;
      let off = rnd() * 1.5; play(8, (t) => (t > off && t < off + late() ? {} : { right: true }), () => r.p.grounded || wet()); if (!r.p.grounded || wet()) bad = 'not up';
    } else if (move === 'catch') {
      // off the lip at a run, late by his hand; the thumb kept up, as anyone who has the leaf keeps it, but let go early now and then
      const y = T.c.y + 80; r.stand(T.cliff - 200 - rnd() * 40, y); const edge = T.cliff - HABITS.edge + late() * HABITS.off * 4;
      play(3, { right: true }, () => r.p.x >= edge || !r.p.grounded); r.frame({ right: true, press: true, jump: true });
      const go = rnd() < 1 / H.early ? 0.5 + rnd() * 0.8 : 9; play(5, (t) => ({ right: true, jump: t < go }), () => hung() || wet()); if (!hung()) bad = go < 9 ? 'leaf shut early' : 'fell short';
    } else {
      // from under one, a slide down, his way held: some hold it as they slide, some a moment after
      const C = clawSpan({ ...T.c, id: 0, thick: 38 }); r.stand(T.cliff - 60, T.c.y + 80);
      Object.assign(r.p, { x: C[1] - 30, y: T.c.y + 100, vx: 0, vy: 60, grounded: false }); play(1, {}, hung); play(1.5, { right: true }, () => r.p.x >= C[1] - 0.5);
      if (!hung() || r.p.y > T.c.y + 130) throw new Error('not under the first root');
      play(0.1 + late(), {}, () => false); r.frame({ down: true }); const wait = rnd() < 0.5 ? 0 : late(); play(2, (t) => ({ right: t >= wait }), () => (hung() && r.p.y > T.d.y + 100) || wet());
      if (!hung()) bad = wait > 0 ? 'steered late' : 'missed it';
    }
    if (bad) { res.miss++; res.how[bad] = (res.how[bad] ?? 0) + 1; }
  }
  return res;
}
export function onClawToy<T>(fn: () => T): T {
  DIRECT_LEVELS[CLAW_ROOT_TOY] = { id: CLAW_ROOT_TOY, layouts: [{ normal: clawRootToyLayout('normal'), easy: clawRootToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(CLAW_ROOT_TOY), fn); } finally { delete DIRECT_LEVELS[CLAW_ROOT_TOY]; }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const n = Number(arg('--n') ?? 200), only = arg('--setting') as 'normal' | 'easy' | undefined;
  console.log(`the Claw by the shared hand (${VERSION}), ${n} tries each; the habits are guesses: say "about"`);
  onClawToy(() => { for (const setting of only ? [only] : (['normal', 'easy'] as const)) for (const move of MOVES) for (const who of ['sure', 'ordinary', 'child'] as const) {
    const q = clawHand(move, who, setting, n); console.log(`${setting} ${move.padEnd(6)} ${who.padEnd(9)} misses ${String(q.miss).padStart(3)} of ${n} (${Math.round((100 * q.miss) / n)}%) ${JSON.stringify(q.how)}`);
  } });
  console.log('EXIT 0');
}
