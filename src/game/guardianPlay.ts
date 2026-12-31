/**
 * guardianPlay — THE TEST HAND FOR ANY GUARDIAN (guardian.ts; ENG-W6HERD): on the real engine, round by round from its own flag, or all three in one go. The cast says what somebody does who KNOWS the round
 * (GuardianCast.knows); the hand here makes a person of that: late, uneven, sometimes wrong, a second flick, a thumb that will not come off. It reports time, misses, hearts and lives of each round.
 */
import { chairToy } from './direct/chairsToy.ts';
import type { DirectLayout, Setting } from './direct/lay.ts';
import { GUARDIANS, type GuardCount, type GuardDoes, type GuardHim } from './guardian.ts';
import type { GuardianPiece } from './pieces/guardianPiece.ts';
import type { Pad, RealPlay } from './realPlay.ts';

export interface GuardHand {
  /** he does it so long after it is right (s), more or less by so much */
  late: number; wobble?: number; seed?: number;
  /** so often (0..1) he does not see that it has turned, and goes on as he was, for `wrongFor` s */
  wrong?: number; wrongFor?: number;
  /** a flick more, so long after every one of his (s): a small child's */
  twice?: number;
  /** his thumb lies on the glass even while he stands, and does not come off */
  rests?: true;
  /** he does this and nothing else: who never understands it */
  only?: GuardDoes;
  /** (ENG-W6BASKET) for his first so many seconds of every round he only goes to and fro, 1.1 s each way, and then he does what is right (guardhands.mjs `lost`) */
  lost?: number;
}
/** three people, for every guardian's numbers to be measured by the same (ASSUMED, as 8-10's: nobody has measured a hand on these) */
export const GUARD_HANDS: Record<'knows it' | 'ordinary' | 'child', GuardHand> = {
  'knows it': { late: 0.18, wobble: 0.04 }, ordinary: { late: 0.3, wobble: 0.08, wrong: 0.12, wrongFor: 0.5 }, child: { late: 0.5, wobble: 0.15, wrong: 0.3, wrongFor: 0.9, twice: 0.2, rests: true },
};
export interface GuardRun { won: boolean; /** s in all, to the end scene's last moment */ t: number; hp: number; rounds: GuardCount[]; words: string[]; /** two words up at once, ever */ sim: RealPlay; q: GuardianPiece }
export function guardianToy(id: string, lay: (s: Setting) => DirectLayout, setting: Setting, /** he can be hurt */ mortal = true) {
  const sim = chairToy(id, lay, setting), q = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((k) => k.kind === 'guardian') as unknown as GuardianPiece;
  if (mortal) { sim.safe = false; sim.p.invincibleTimer = 0; }
  return { sim, q, glass: (on: boolean) => { (sim.e as unknown as { input: { touchesDown: number } }).input.touchesDown = on ? 1 : 0; } };
}
/** plays till it is over, or (`one`) till the round he begins in is won, or `most` s are gone */
export function guardianPlay(id: string, lay: (s: Setting) => DirectLayout, setting: Setting, h: GuardHand, o: { from?: number; one?: boolean; most?: number; watch?: (sim: RealPlay, q: GuardianPiece, pad: Pad) => void; /** (ENG-W5H) not a toy of its own but this one, as it stands: the real level */ on?: ReturnType<typeof guardianToy> } = {}): GuardRun {
  const { sim, q, glass } = o.on ?? guardianToy(id, lay, setting), g = q.g, p = sim.p, cast = GUARDIANS[g.row.cast], from = o.from ?? 0;
  if (!cast.knows) throw new Error(`the cast '${g.row.cast}' does not say what one does who knows it (GuardianCast.knows)`);
  if (from && !o.on) q.resume((sim.e as unknown as { pieceHost: Parameters<GuardianPiece['resume']>[0] }).pieceHost, [from]);
  let s = (h.seed ?? 1) * 7919; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; rnd();
  const key = (d: GuardDoes) => `${d.goes ?? 0}${+!!d.off}${+!!d.punch}${+!!d.pull}${+!!d.ducks}${+!!d.holds}`, line: Array<{ at: number; d: GuardDoes }> = [];
  let now: GuardDoes = {}, was = '', hit = -9, pulled = -9, hop = 0, hold = 0, keeps = 0, again = -1; const words: string[] = [];
  let t = 0; for (; t < (o.most ?? 240) && g.part !== 'over' && !(o.one && (g.i !== from || g.part === 'end' || g.part === 'seam')); t += 1 / 30) {
    const him: GuardHim = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0, hangs: !!p.hanging, still: p.clawStill ?? 0 }, lost = !!h.lost && g.part === 'plays' && g.count[g.i].t < h.lost, d = h.only ?? (lost ? { goes: Math.floor(t / 1.1) % 2 ? 1 as const : -1 as const } : cast.knows(g, him)), k = key(d);
    // (what is right has turned: he does it, late; now and then he has not seen it, and later still)
    if (k !== was) { was = k; const at = t + Math.max(0.05, h.late + (h.wobble ?? 0) * (rnd() + rnd() - 1) * 2) + (rnd() < (h.wrong ?? 0) ? h.wrongFor ?? 0.6 : 0); while (line.length && line.at(-1)!.at >= at) line.pop(); line.push({ at, d }); }
    while (line.length && line[0].at <= t) now = line.shift()!.d;
    // (it is his place he goes to, and he sees when he is there)
    const goes = now.goes && d.goes && now.goes !== d.goes ? 0 : now.goes;
    if (d.jump && p.grounded && !hop && again < 0) { hop = 5; hold = 6; keeps = d.holds ? 1 : 0; if (h.twice) again = t + h.twice; }
    if (again > 0 && t >= again) { hop = 5; hold = 4; again = -1; }
    let pad: Pad = goes ? (goes > 0 ? { right: true } : { left: true }) : {};
    if (hop > 0 && --hop === 4) pad = { ...pad, press: true, jump: true, up: true }; if (hold > 0) { hold--; pad = { ...pad, jump: true }; }
    // (flicked up, and the thumb stays there till he is down again: one thing, not two. ENG-W5G)
    if (keeps && !p.grounded) keeps = 2; if (p.grounded && (keeps === 2 || (keeps && !hop))) keeps = 0; if (now.holds || (keeps && hop < 4)) pad = { ...pad, jump: true };
    if (now.punch && t - hit > 0.5) { hit = t; pad = { ...pad, punch: true }; }
    if (now.pull && d.pull && p.grounded && t - pulled > 0.35) { pulled = t; pad = { ...pad, down: true }; } // (ENG-W6BASKET)
    if (now.ducks && p.grounded) pad = { down: true }; // (ENG-W5F)
    glass(!!(pad.left || pad.right || pad.jump) || !!h.rests || (!now.off && !!now.goes));
    sim.frame(pad); if (g.word && words.at(-1) !== g.word.word.text) words.push(g.word.word.text); o.watch?.(sim, q, pad);
  }
  return { won: g.part === 'over' || (!!o.one && (g.i !== from || g.part === 'seam' || g.part === 'end')), t, hp: p.hp, rounds: g.count, words, sim, q };
}
