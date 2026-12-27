/**
 * THE GOLEM'S WAVE BY THE SHARED HAND (7-10, round 1; the lead, 12-23: READ-1 lost a heart to the third one in every play): npx tsx tools/inspect/golemWave.ts [waves a hand] [h half v]
 * The slab is gone, he has knocked and walked off as each hand of golemRing.ts does, his fist comes down, the floor trembles, the wave runs. He means to hop when it is `cue` px from him, and does it
 * late by the shared hand's random bit (tools/difficulty/hand.ts HANDS; one in so many he goes the moment it starts). Every cue is tried, for nobody knows a person's: `best` is what he could learn, so a
 * wave that is lost at its best cue is lost by the wave. Three inputs, through the game's own: a flick on the glass, the Jump button's short press, and the bots' own bare press, a hop lower than any thumb makes (30 px up).
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { GOLEM_RING_TOY, RING_ROW, golemRingLayout } from '../../src/game/direct/golemRingHarness.ts';
import { RUNE } from '../../src/game/golemFight.ts';
import type { GolemPiece } from '../../src/game/pieces/golemPiece.ts';
import { HABITS, HANDS, VERSION, type Who } from '../difficulty/hand.ts';
import { realInputOf, type CastInput } from './castBots.ts';

const DT = 1 / 30, R = RING_ROW, FAR: Record<Who, number> = { sure: 230, ordinary: 150, child: 110 };
export const INPUTS: readonly CastInput[] = ['touch', 'pad', 'fake'];
export const CUES = [40, 55, 70, 85, 100, 120, 145] as const;
/** how many of `n` waves take a heart */
export function waves(who: Who, input: CastInput, cue: number, n: number, seed = 7): number {
  const H = HANDS[who], r = chairToy(GOLEM_RING_TOY, golemRingLayout, 'normal'), p = r.p, g = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'copyHand') as GolemPiece, f = g.fight, it = g.it, real = realInputOf(input);
  if (real !== undefined) r.useRealInput(typeof real === 'number' ? real : undefined);
  let s = seed, lost = 0;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let k = 0; k < 20; k++) rnd();
  for (let i = 0; i < n; i++) {
    Object.assign(f, { awake: true, part: 'one', cracks: 1, slab: 'gone', hearts: true, waves: [] });
    it.todo.length = it.prints.length = 0; it.rolled = 0; r.safe = false; p.hp = 5; p.invincibleTimer = 0;
    for (const q of (g as unknown as { slab: Array<{ broken?: boolean }> }).slab) q.broken = true;
    p.x = R.x0 + 34 + FAR[who] * (0.75 + 0.5 * rnd()); p.y = R.floor; p.vx = p.vy = 0;
    for (let k = 0; k < 3; k++) r.frame({});
    // (his fist has just come down on the rune)
    f.waves.push({ wait: RUNE.wave.swells, x: f.wall + 40, d: 1, v: RUNE.wave.v.normal, free: false, takes: false, had: false });
    const late = rnd() * H.late, blind = rnd() < 1 / H.early, was = f.count.hearts;
    let due = blind ? HABITS.see + late : Infinity, t = 0, held = 0;
    while (f.waves.length && t < 6) {
      const w = f.waves[0];
      if (due === Infinity && w.wait <= 0 && p.x - w.x <= cue) due = t + late;
      const go = t >= due && held === 0; if (go) held = 1; else if (held) held++;
      r.frame({ press: go, jump: input !== 'touch' ? go : held > 0 && held <= Math.round(HABITS.hold / DT) });
      t += DT;
    }
    if (f.count.hearts > was) lost++;
  }
  return lost;
}
if (process.argv[1]?.endsWith('golemWave.ts')) {
  const a = process.argv.slice(2).map(Number), n = a[0] || 100;
  if (a.length > 1) Object.assign(RUNE.wave as unknown as object, { h: a[1], half: a[2], v: { ...RUNE.wave.v, normal: a[3] } });
  console.log(`the shared hand, ${VERSION}; wave ${RUNE.wave.h} high, ${2 * RUNE.wave.half} wide, ${RUNE.wave.v.normal} px/s; hearts lost in ${n} waves`);
  for (const who of ['sure', 'ordinary', 'child'] as Who[]) for (const input of INPUTS) { const L = CUES.map((c) => waves(who, input, c, n)); console.log(who.padEnd(9), input.padEnd(6), 'best', String(Math.min(...L)).padStart(3), '| by cue', CUES.map((c, i) => `${c}: ${L[i]}`).join('  ')); }
}
