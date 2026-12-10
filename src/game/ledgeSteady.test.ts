/**
 * ONE definition of "the score has shown" (the lead's ruling, 1:12 PM ET 12-09, option 2): the listening ledge's floor glow
 * (pieces/ledgePiece.ts, ENG-34P) holds STEADY from the very frame Dot's wings start the count-in (dotLight, ENG-34L: q.shownAt), and
 * not a frame before, on the hum toy's creep ledge, Normal and Easy, with a plain phrase and an all-gold one. Played on the real engine
 * (RealPlay), read where the page reads it (the ledge piece's alpha; the engine's guideView for her wings).
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import type { ThreadPiece } from './pieces/threadPiece.ts';
import { emptyGuideView, type GuideView } from './dotGuideView.ts';
import { HUM_FIXTURE_ID, HUM_TOY, humToyLayout, threadFixtureLevel } from './threadFixtureStage.ts';
import type { DotLight } from './dotLight.ts';
import { ledgeGlowShows } from './pieces/ledgePiece.ts';
import { LEDGE_GLOW } from './ledgeGlow.ts';

const view: GuideView = emptyGuideView();
const counting = (sim: RealPlay): boolean => {
  sim.e.guideView(view);
  return ((view as GuideView & { light?: DotLight }).light?.beatK ?? -1) >= 0;
};

test('the ledge glow is steady from the first frame of the wings\' count-in, never before (one definition: q.shownAt), Normal and Easy, a plain phrase and an all-gold one', () => {
  const id = HUM_FIXTURE_ID;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: humToyLayout('normal'), easy: humToyLayout('easy') }] };
  try {
    withFixtureConfig(threadFixtureLevel(id), () => {
      for (const setting of ['normal', 'easy'] as Setting[]) for (const gold of [false, true]) {
        setDifficulty(setting);
        const sim = new RealPlay(id, 1);
        const tp = (sim.e.pieces as Array<{ kind: string }>).find((p) => p.kind === 'thread') as unknown as ThreadPiece;
        if (gold) for (const r of tp.runs) if (r.hum && r.th.note?.phrase === 'creep') r.hum.gold = true;
        const ledge = (sim.e.currentStage.ledges as Array<{ id: string; x0: number; x1: number; floor: number; bars: number }>).find((l) => l.id === 'creep')!;
        const steady = () => ledgeGlowShows(ledge) === LEDGE_GLOW.steady;
        sim.stand(HUM_TOY.ledge[0] + 120, 770);
        let first = -1, n = 0;
        for (let i = 0; i < 500; i++) {
          sim.frame();
          const c = counting(sim);
          if (c && first < 0) first = i;
          assert.equal(steady(), c, `${setting}${gold ? ' all-gold' : ''}: frame ${i} (t ${sim.t.toFixed(3)}): the glow is ${steady() ? '' : 'not '}steady while the wings are ${c ? '' : 'not '}counting in`);
          if (first >= 0 && ++n > 120) break;
        }
        assert.ok(first >= 0, `${setting}${gold ? ' all-gold' : ''}: the count-in never started`);
        console.log(`LEDGE STEADY ${setting}${gold ? ' all-gold' : ''}: the count-in from frame ${first}; steady on the same frame and every frame after (${n} frames), never before`);
      }
    });
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
});
