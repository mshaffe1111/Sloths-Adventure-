/**
 * A LEVEL'S LINE THAT GOES ONCE HE IS PAST A PLACE (ENG-W5T; direct/lay.ts Say.passX -> protoStage.ts StageHint.passX, which the engine
 * already honours): a line about one wide gap goes the moment he stands on the ground past it, done or not; in the air over it, it stays.
 * The real engine on the fall toy (5-97), both settings; and the lay check: a passX he has passed before the line can come is refused.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout, type Say, type Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FALL_ROW as R, FALL_TOY, fallToyLayout } from './direct/fallHarness.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const [LIP, FAR] = R.gaps.one;
const TEXT = 'A line about one gap';
const toy = (setting: Setting, say: Partial<Say>): DirectLayout => {
  const L = structuredClone(fallToyLayout(setting));
  L.beats[0].says = [{ x: LIP - 200, text: TEXT, story: 'Dot', ...say }];
  return L;
};

/** he runs at the first gap and jumps it; what became of the line, each frame it matters */
function cross(setting: Setting, say: Partial<Say>) {
  DIRECT_LEVELS[FALL_TOY] = { id: FALL_TOY, layouts: [{ normal: toy('normal', say), easy: toy('easy', say) }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(FALL_TOY), () => {
      const sim = new RealPlay(FALL_TOY, 1);
      const gone = () => sim.passed.some((l) => l.text === TEXT);
      const out = { said: 0, goneBefore: false, overGap: 0, landedAt: 0, goneAt: 0 };
      sim.stand(LIP - 260, R.y);
      let pressed = false;
      for (let i = 0; i < 30 * 6 && sim.p.x < FAR + 160; i++) {
        const jump: boolean = sim.p.x > LIP - 50 && !out.landedAt, press: boolean = jump && !pressed;
        pressed ||= press;
        sim.frame({ right: true, jump, press });
        if (!out.said && sim.said.some((l) => l.text === TEXT)) out.said = sim.p.x;
        if (sim.p.x > LIP && !sim.p.grounded && sim.p.x < FAR) out.overGap++;
        if (sim.p.x < FAR && gone()) out.goneBefore = true;
        if (!out.landedAt && sim.p.x >= FAR && sim.p.grounded) out.landedAt = sim.p.x;
        if (!out.goneAt && gone()) out.goneAt = sim.p.x;
      }
      return out;
    });
  } finally {
    delete DIRECT_LEVELS[FALL_TOY];
    setDifficulty('normal');
  }
}

test('said before the gap, up over it, gone the frame he lands past it; without passX it is not taken down there', () => {
  for (const s of SETTINGS) {
    const a = cross(s, { passX: FAR });
    assert.ok(a.said > 0 && a.said < LIP && a.overGap > 3 && a.landedAt > 0, `${s}: he heard it and crossed (${JSON.stringify(a)})`);
    assert.equal(a.goneBefore, false, `${s}: up until he is over`);
    assert.equal(a.goneAt, a.landedAt, `${s}: gone as he lands`);
    const b = cross(s, {});
    assert.ok(b.said > 0 && b.landedAt > 0 && b.goneAt === 0, `${s}: without it, it stays (${JSON.stringify(b)})`);
  }
});

test('a passX at or under its x, or short of its beforeX, is refused; a good one is laid', () => {
  const lay = (say: Partial<Say>) => layDirect(threadFixtureLevel(FALL_TOY), toy('normal', say), 'normal');
  const x = LIP - 200;
  assert.throws(() => lay({ passX: x }), /its passX 700 is not past its x 700/);
  assert.throws(() => lay({ passX: x - 50 }), /its passX 650 is not past its x 700/);
  assert.throws(() => lay({ beforeX: FAR + 50, passX: FAR }), /its passX 1060 is short of its beforeX 1110/);
  lay({ passX: FAR });
  lay({ beforeX: LIP, passX: FAR });
});
