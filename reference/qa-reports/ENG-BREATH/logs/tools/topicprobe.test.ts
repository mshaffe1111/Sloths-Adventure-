import test from 'node:test';
import '../../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../../src/game/realPlay.ts';
import { findTarget } from '../../../../../src/game/dotGuidePerch.ts';
import { emptyGuideView } from '../../../../../src/game/dotGuideView.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
test('probe', () => {
  for (const c of generateAllLevels().filter((c) => !c.secret)) {
    let r: any; try { r = new RealPlay(c.id, 1); } catch { continue; }
    const e = r.e; e.viewCssW = 412; e.viewCssH = 915; e.zoom = 1;
    const W = e.currentStage.config.levelWidth; const n: Record<string, number> = {};
    for (let x = 200; x < W; x += 157) { e.player.x = x; e.camera.x = x - 206; const v = e.guideView(emptyGuideView());
      for (const t of ['trunk', 'vine', 'rope', 'log', 'foe', 'ledge'] as const) if (findTarget(t, v)) n[t] = (n[t] ?? 0) + 1; }
    console.log(c.id, JSON.stringify(n));
  }
});
