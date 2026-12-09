// npx tsx --test src/game/dotLightClock.test.ts
/**
 * THE JOIN: ONE CLOCK (the lead's ruling, plans/3-4-PIECES.md) for Dot's wings (ENG-34L, dotLight.ts wingFlash) and the listening
 * ledges' floor glow (ENG-34P, ledgeGlow.ts / pieces/ledgePiece.ts), built apart, read together here. On the real engine, the hum toy,
 * Normal and Easy's stretch: he stands on the creep's ledge after its score has shown, 16 bars. Her wings count in (GuideView.light:
 * the beat k she flashes and whether it is ONE); that ledge's own glow holds STEADY while he stands on it (34P's rule), so the glow that
 * breathes is the OTHER ledge's (the climb's), on the stage beat. Every frame for 16 bars:
 *   - each beat the glow starts (its alpha rises: it only fades within a beat) is a beat her wings start on the SAME frame, and none of
 *     hers starts without it: the same beat indices, k = floor(t / B) of the stage's beat B (tempoBeat, by index);
 *   - ONE agrees: the glow's ONE pulse (brighter) is her ONE flash;
 *   - the listened-on ledge is steady the whole time.
 * Nothing drifts because nothing else ticks: a glow or a flash on a clock of its own (a phrase's, a timer's) would part from the other.
 * (in src/game: ciTests.test.ts)
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { tempoBeat } from './tempo.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { HUM_FIXTURE_ID, HUM_TEMPO, HUM_TOY, humToyLayout, threadFixtureLevel } from './threadFixtureStage.ts';
import type { DotLight } from './dotLight.ts';
import { ledgeGlowShows } from './pieces/ledgePiece.ts';
import { LEDGE_GLOW } from './ledgeGlow.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const view: GuideView = emptyGuideView();
const light = (sim: RealPlay): DotLight => {
  sim.e.guideView(view);
  return (view as GuideView & { light: DotLight }).light;
};

for (const setting of SETTINGS) {
  test(`hum toy ${setting}: her wings' count-in and the breathing ledge's glow start the same beats, by index, ONE with ONE, for 16 bars`, () => {
    const id = HUM_FIXTURE_ID;
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
    setDifficulty(setting);
    try {
      withFixtureConfig(threadFixtureLevel(id), () => {
        const sim = new RealPlay(id, 1);
        const B = tempoBeat(HUM_TEMPO, setting === 'easy');
        const beats = HUM_TEMPO.beats;
        const ledges = sim.stage.ledges ?? [];
        const stood = ledges.find((l) => l.id === 'creep');
        const other = ledges.find((l) => l.id !== 'creep');
        assert.ok(stood && other, 'the toy lays two listening ledges');
        sim.stand(HUM_TOY.ledge[0] + 120, 770);
        // the score shows (a still sloth, then the threads wake): then her count-in is on
        let i = 0;
        for (; i < 400 && !(light(sim).flash > 0); i++) sim.frame();
        assert.ok(i < 400, `${setting}: her wings never counted in while he listened`);
        // (the frame her count-in comes on is the frame the ledge he listens on holds steady: one moment, the score shown)
        assert.equal(ledgeGlowShows(stood), LEDGE_GLOW.steady, `${setting}: the first frame of her count-in (t ${sim.t.toFixed(4)}), the ledge he listens on still breathes (${ledgeGlowShows(stood)})`);
        const wingK: number[] = [], glowK: number[] = [], wingOne: boolean[] = [], glowOne: boolean[] = [];
        let lastWing = light(sim).beatK, lastGlow = ledgeGlowShows(other) ?? NaN, frames = 0, notSteady = 0;
        const kEnd = lastWing + 16 * beats;
        for (i = 0; i < 3000 && lastWing < kEnd; i++) {
          sim.frame();
          frames++;
          const L = light(sim);
          const g = ledgeGlowShows(other);
          assert.ok(g !== undefined, `${setting}: the other ledge has no glow`);
          if (ledgeGlowShows(stood) !== LEDGE_GLOW.steady) notSteady++;
          assert.ok(L.beatK >= 0, `${setting}: her count-in went off while he stood listening (t ${sim.t.toFixed(3)})`);
          // (a beat starts: hers when her k moves on, the glow's when it brightens: it only fades within a beat)
          const wingStarts = L.beatK !== lastWing, glowStarts = g > lastGlow + 1e-9;
          assert.equal(glowStarts, wingStarts, `${setting}: t ${sim.t.toFixed(4)}: the glow ${glowStarts ? 'starts' : 'does not start'} a beat and her wings ${wingStarts ? 'do' : 'do not'} (her k ${L.beatK})`);
          if (wingStarts) {
            wingK.push(L.beatK);
            wingOne.push(L.one);
            // (the glow's beat by the stage's beat, by index, at this frame; ONE is its brighter pulse: rest + one x pulse, over rest + beat)
            glowK.push(Math.floor(sim.t / B + 1e-9));
            glowOne.push(g > LEDGE_GLOW.rest + LEDGE_GLOW.beat + 0.02);
          }
          lastWing = L.beatK;
          lastGlow = g;
        }
        console.log(`ONE CLOCK ${setting}: B ${B.toFixed(4)} s; ${frames} frames; ${wingK.length} beats started together, k ${wingK[0]}..${wingK[wingK.length - 1]}; ONEs ${wingOne.filter(Boolean).length} (glow ${glowOne.filter(Boolean).length}); the listened-on ledge steady every frame: ${notSteady === 0}`);
        assert.ok(wingK.length >= 16 * beats, `${setting}: ${wingK.length} beats in 16 bars`);
        assert.deepEqual(glowK, wingK, `${setting}: the same beat indices`);
        assert.deepEqual(wingK, wingK.map((_, j) => wingK[0] + j), `${setting}: one beat after another, none skipped`);
        assert.deepEqual(glowOne, wingOne, `${setting}: ONE with ONE`);
        assert.deepEqual(wingOne, wingK.map((k) => k % beats === 0), `${setting}: ONE is k a whole bar`);
        assert.equal(notSteady, 0, `${setting}: the ledge he listens on holds steady`);
      });
    } finally {
      delete DIRECT_LEVELS[id];
      setDifficulty('normal');
    }
  });
}
