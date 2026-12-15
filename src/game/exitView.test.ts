/**
 * The open shrine stays in view at the exit, whatever aims the camera (cameraFollow.ts EXIT_VIEW; ENG-CAM39 job 22). On a stage laid as
 * one puzzle room over all of it (3-8 today), the room's camera leaned to the puzzle and kept only him in, so at the exit the shrine was
 * wholly off the right edge, upright and sideways. The stage is found by what it lays (the first, in the game's order, whose puzzle room
 * covers its exit), never by its id. Real engine, real camera. (Imports nothing of the fix: it runs on the build before, red there.)
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { generateAllLevels } from './worldsData.ts';

type Ex = { x: number; y: number; type: string; isLocked?: boolean };

/** the first stage whose puzzle room covers its exit: its id */
function roomOverExit(): string | null {
  for (const c of generateAllLevels().filter((l) => !l.secret)) {
    const r = new RealPlay(c.id, 1);
    const e = r.e as unknown as { kit?: { rooms: Array<{ box: { x0: number; x1: number } }> } | null; collectibles: Ex[] };
    const ex = e.collectibles.find((q) => q.type === 'exit_totem');
    if (ex && (e.kit?.rooms ?? []).some((rm) => rm.box.x0 <= ex.x - 200 && rm.box.x1 >= ex.x)) return c.id;
  }
  return null;
}

test('at the open exit of a stage laid as one puzzle room, the shrine is in view with him, upright and sideways', () => {
  const id = roomOverExit();
  assert.ok(id, 'some stage lays a puzzle room over its exit');
  for (const [w, h] of [[390, 844], [412, 915], [844, 390]] as const) {
    const r = new RealPlay(id, 1);
    const e = r.e as unknown as Record<string, unknown> & { zoom: number; camera: { x: number; viewportWidth: number }; collectibles: Ex[]; platforms: Array<{ x: number; y: number; width: number; broken?: boolean }>; applyZoom(): void };
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    Object.assign(e, { viewCssW: w, viewCssH: h, introT: 99 });
    e.applyZoom();
    const ex = e.collectibles.find((q) => q.type === 'exit_totem')!;
    ex.isLocked = false;
    const x = ex.x - 160;
    const floor = e.platforms.filter((q) => !q.broken && x >= q.x && x <= q.x + q.width && q.y >= ex.y - 40).sort((a, b) => a.y - b.y)[0];
    for (let i = 0; i < 150; i++) {
      ex.isLocked = false;
      r.stand(x, floor ? floor.y : ex.y);
      Object.assign(r.p, { facing: 1, vx: 0 });
      r.frame();
    }
    const v0 = e.camera.x, v1 = v0 + e.camera.viewportWidth;
    // (the gate's painted width: ~90 px each side of its middle)
    assert.ok(ex.x - 90 >= v0 && ex.x + 90 <= v1, `${id} ${w}x${h}: the shrine at x ${Math.round(ex.x - 90)}..${Math.round(ex.x + 90)}, the view ${Math.round(v0)}..${Math.round(v1)}`);
    assert.ok(r.p.x - 20 >= v0 && r.p.x + 20 <= v1, `${id} ${w}x${h}: and he is in it`);
  }
});
