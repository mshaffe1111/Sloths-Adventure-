/**
 * DOT'S CARD NEVER COVERS THE STORY (ENG-CAM39 job 15; ENG-W4's 4-84 stills): what the engine hands Dot's guide (GuideView).
 *  - while a story panel holds play, `storyPanel` is up (her tips wait under it, hidden, their clock still: DotGuide.tsx; the panel's own
 *    box is a never-cover keep-out too, StagePanel.tsx data-hud-keepout), and down again the frame it closes;
 *  - while the story's feather drifts, its box (turned to its tilt, FEATHER_KEEP of air) is in `wants`, the set her card must keep off
 *    (dotGuidePerch.ts placeBubble `must`): the thing the stage is about. Not before it lets go, not once it lies.
 * In the real engine, the feather toy 4-84 (direct/featherHarness.ts), both settings, as featherRow.test.ts flies it.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FEATHER_ROW as T, FEATHER_TOY, featherToyLayout } from './direct/featherHarness.ts';
import { FEATHER_KEEP, type featherAt } from './pieces/featherPiece.ts';
import { FEATHER_ART } from './featherArt.ts';

type Box = { x0: number; y0: number; x1: number; y1: number };
for (const s of ['normal', 'easy'] as const) {
  test(`${s}: the guide is told a story panel is up on exactly its frames, and keeps the drifting feather's box in her must set`, () => {
    setDifficulty(s);
    DIRECT_LEVELS[FEATHER_TOY] = { id: FEATHER_TOY, layouts: [{ normal: featherToyLayout('normal'), easy: featherToyLayout('easy') }] };
    try {
      withFixtureConfig(threadFixtureLevel(FEATHER_TOY), () => {
        const r = new RealPlay(FEATHER_TOY, 1);
        r.safe = false;
        (r.e as unknown as { player: { invincibleTimer: number } }).player.invincibleTimer = 0;
        const e = r.e as unknown as { pieces: Array<{ kind: string; where(i: number): ReturnType<typeof featherAt> }>; panelHolding: string | null; hurryPanel(): void; guideView(o: object): { storyPanel?: boolean; wants: readonly Box[] } };
        const piece = e.pieces.find((p) => p.kind === 'feather')!;
        let pressed = false, panelFrames = 0, storyOn = 0, storyOff = 0, playFrames = 0, drift = 0, kept = 0, lyingFrames = 0, lyingKept = 0;
        for (let i = 0; i < 30 * 40 && r.p.x < T.sovereignAt + 100; i++) {
          const atEdge = r.p.x > T.edge - 40 && r.p.grounded && r.p.y < T.far;
          r.frame({ right: true, ...(atEdge && !pressed ? { press: true, jump: true } : pressed ? { jump: true } : {}) });
          if (atEdge) pressed = true;
          const v = e.guideView({});
          if (e.panelHolding) { panelFrames++; if (v.storyPanel) storyOn++; } else { playFrames++; if (v.storyPanel) storyOff++; }
          const w = piece.where(0);
          const holds = (b: Box) => w && b.x0 <= w.x - FEATHER_ART.w / 2 * Math.abs(Math.cos(w.rot)) && b.x1 >= w.x + FEATHER_ART.w / 2 * Math.abs(Math.cos(w.rot)) && b.y0 < w.y && b.y1 > w.y && b.x1 - b.x0 <= FEATHER_ART.w + FEATHER_ART.h + 2 * FEATHER_KEEP + 1;
          if (w && !w.lying) { drift++; if (v.wants.some(holds)) kept++; }
          if (w?.lying) { lyingFrames++; if (v.wants.some(holds)) lyingKept++; }
          if (e.panelHolding) e.hurryPanel();
        }
        assert.ok(panelFrames > 0 && storyOn === panelFrames, `storyPanel up on every frame a panel holds play (${storyOn}/${panelFrames})`);
        assert.equal(storyOff, 0, `and on no frame of play (${storyOff} of ${playFrames})`);
        assert.ok(drift > 30 && kept === drift, `the drifting feather's box in her must set on every frame it drifts (${kept}/${drift})`);
        assert.ok(lyingFrames > 0 && lyingKept === 0, `and not once it lies (${lyingKept}/${lyingFrames})`);
      });
    } finally {
      delete DIRECT_LEVELS[FEATHER_TOY];
      setDifficulty('normal');
    }
  });
}
