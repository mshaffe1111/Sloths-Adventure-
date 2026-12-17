/**
 * THE GENERAL'S COLLAR (ENG-48A; collarArt.ts; the lead's ruling 12-15: one painted piece at a per-frame neck anchor, tested): every pose a
 * collared capuchin can be drawn in either is one of the five painted 4-8 poses that wear the collar (keepArt.ts) or has its neck anchor,
 * inside its frame; and a level's capuchins are laid collared (cliffKeep.ts).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { COLLAR_AT } from './collarArt.ts';
import { monkeyDrawn, monkeyPose } from './w4Play.ts';
import { CAP, HORN, newCapuchin, type CapMode, type Capuchin } from './capuchin.ts';
import { isKeepPose } from './keepArt.ts';
import { layMonkeys } from './direct/cliffKeep.ts';

/** the modes each collared job's step can put it in (capuchin.ts stepLookout, stepGuard) */
const MODES: Record<'lookout' | 'guard' | 'horn', CapMode[]> = {
  lookout: ['sit', 'stare', 'screech', 'lured', 'eat'], guard: ['pace', 'blown'], horn: ['sit', 'stare', 'screech', 'lured', 'eat', 'fumble'],
};

test('every pose a collared lookout, horn lookout or guard is drawn in wears the collar: painted on, or drawn at a neck anchor in its frame', () => {
  const horn = { look: HORN.look, away: HORN.away, offset: 0, ground: 0, warn: HORN.warn, fumble: 40 };
  for (const kind of ['lookout', 'guard', 'horn'] as const) {
    const job = kind === 'guard' ? 'guard' : 'lookout';
    const m: Capuchin = { job, x: 0, y: 0, x0: -50, x1: 50, ...(kind === 'lookout' ? { stair: 40 } : kind === 'horn' ? { horn } : {}), collar: true };
    for (const mode of MODES[kind]) {
      for (const fumbled of kind === 'horn' ? [false, true] : [false]) {
      for (const t of [0, 0.3, 2]) {
        const s = { ...newCapuchin(m), mode, t, fumbled };
        const pose = monkeyDrawn(m, s, 0).pose;
        assert.equal(pose, mode === 'blown' && t < CAP.tumble ? 'capStartled' : monkeyPose(m, s), `${kind} ${mode}`);
        if (isKeepPose(pose)) continue;
        const a = COLLAR_AT[pose];
        assert.ok(a, `${job} ${mode}: its pose ${pose} has no collar anchor`);
        assert.ok(a.x > 0.05 && a.x < 0.95 && a.y > 0.05 && a.y < 0.95 && a.w > 0.1 && a.w < 0.5, `${pose}: anchor ${JSON.stringify(a)} off its frame`);
      }
      }
    }
  }
});

test('a level\'s capuchins are laid in the General\'s collar', () => {
  const { monkeys } = layMonkeys([{ job: 'guard', x: 100, floor: 500, x0: 50, x1: 150, beat: 'b' }], [], { platforms: [], zones: [], climbs: [], easy: false });
  assert.equal(monkeys[0].collar, true);
});
