/**
 * THE GENERAL'S COLLAR (ENG-48A; collarArt.ts; the lead's ruling 12-15: one painted piece at a per-frame neck anchor, tested): every pose a
 * collared capuchin can be drawn in has its neck anchor, inside its frame; and a level's capuchins are laid collared (cliffKeep.ts).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { COLLAR_AT } from './collarArt.ts';
import { monkeyDrawn, monkeyPose } from './w4Play.ts';
import { newCapuchin, type CapMode, type Capuchin } from './capuchin.ts';
import { layMonkeys } from './direct/cliffKeep.ts';

/** the modes each collared job's step can put it in (capuchin.ts stepLookout, stepGuard) */
const MODES: Record<'lookout' | 'guard', CapMode[]> = { lookout: ['sit', 'stare', 'screech', 'lured', 'eat'], guard: ['pace', 'blown'] };

test('every pose a collared lookout or guard is drawn in has a neck anchor inside its frame', () => {
  for (const job of ['lookout', 'guard'] as const) {
    const m: Capuchin = { job, x: 0, y: 0, x0: -50, x1: 50, ...(job === 'lookout' ? { stair: 40 } : {}), collar: true };
    for (const mode of MODES[job]) {
      for (const t of [0, 0.3, 2]) {
        const s = { ...newCapuchin(m), mode, t };
        const pose = monkeyDrawn(m, s, 0).pose;
        assert.equal(pose, mode === 'blown' ? 'capStartled' : monkeyPose(m, s), `${job} ${mode}`);
        const a = COLLAR_AT[pose];
        assert.ok(a, `${job} ${mode}: its pose ${pose} has no collar anchor`);
        assert.ok(a.x > 0.05 && a.x < 0.95 && a.y > 0.05 && a.y < 0.95 && a.w > 0.1 && a.w < 0.5, `${pose}: anchor ${JSON.stringify(a)} off its frame`);
      }
    }
  }
});

test('a level\'s capuchins are laid in the General\'s collar', () => {
  const { monkeys } = layMonkeys([{ job: 'guard', x: 100, floor: 500, x0: 50, x1: 150, beat: 'b' }], [], { platforms: [], zones: [], climbs: [], easy: false });
  assert.equal(monkeys[0].collar, true);
});
