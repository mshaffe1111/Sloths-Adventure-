// R-165.664 (3-1, the lead's play 12-02, seed 4: at the first trunk-down the grab line held Dot's bubble, and standing still the
// climb-down line came 11 s later). Planted on the real listed 3-1 in the REAL engine (realPlay.ts, its own lessonTick): a fresh device,
// Pokey set standing on the floor at the first way-down trunk's top; within 3 s (a petal there is taught first, a second apart) the lesson the engine asks for is the climb DOWN, and
// the grab ("Flick up into the trunk to grab it.") is never asked there (pickLesson asked the grab first wherever a trunk was in reach).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { wayDownTrunk } from './vinePair.ts';

for (const layout of [0, 3]) {
  test(`3-1 layout ${layout}: standing at the first trunk-down's top, the lesson asked is the climb down, never the grab`, () => {
    try {
      localStorage.clear();
    } catch {
      /* none */
    }
    const rp = new RealPlay('3-1', layout);
    const e = rp.e as unknown as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    e.lessonTick = (GameEngine.prototype as unknown as Record<string, () => void>).lessonTick.bind(e);
    // (the harness's no-harm blink reads as hurt, when no lesson starts: off, and nothing hurts him instead, as teachFirstScan does)
    rp.safe = false;
    e.damagePlayer = () => {};
    e.player.invincibleTimer = 0;
    // (and the real camera, which follows him: the harness's stands still, and a trunk just off its edge is not on screen)
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    e.resizeCanvas();
    const asked: string[] = [];
    e.callbacks.onLesson = (id: string) => asked.push(id);
    const P = rp.platforms.filter((p) => !p.broken);
    const v = (e.vines as Array<{ x: number; topY: number; bottomY: number; vineType?: string }>).filter((q) => wayDownTrunk(q, P, e.mode.travel)).sort((a, b) => a.topY - b.topY)[0];
    assert.ok(v, 'a way-down trunk is laid');
    // (the floor at its top nearest the trunk: the trunk stands on it or just off its end, within the grab's reach)
    const off = (p: { x: number; width: number }) => Math.max(0, p.x - v.x, v.x - (p.x + p.width));
    const floor = P.filter((p) => Math.abs(p.y - v.topY) <= 14).sort((a, b) => off(a) - off(b))[0];
    assert.ok(floor, "a floor at the trunk's top");
    // (on that floor, his middle 30 px from the trunk, on the floor's side; nothing else said first)
    const cx = Math.min(Math.max(v.x + (v.x - floor.x > floor.x + floor.width - v.x ? -30 : 30), floor.x + 10), floor.x + floor.width - 10);
    e.gameTime = Math.max(e.gameTime, 5);
    // (set down once on that floor, then left to rest there, no thumbs: the engine grounds him, as towerTipPass.test stands him)
    Object.assign(e.player, { x: cx - e.player.width / 2, y: floor.y - e.player.height, vx: 0, vy: 0 });
    for (let i = 0; i < 90; i++) rp.frame({});
    // (grounded, the engine keeps his y at the floor's top)
    assert.ok(e.player.grounded && Math.abs(e.player.y - floor.y) <= 2, `he stands on that floor (y ${Math.round(e.player.y)}, floor ${Math.round(floor.y)})`);
    assert.ok(!asked.includes('climb'), `the grab is never asked at a trunk-down's top (asked: ${asked.join(', ') || 'nothing'})`);
    assert.ok(asked.includes('climbdown'), `the climb down is asked within 3 s of standing there (asked: ${asked.join(', ') || 'nothing'}; trunk ${Math.round(v.x)} top ${Math.round(v.topY)}, floor ${Math.round(floor.x)}-${Math.round(floor.x + floor.width)} y ${Math.round(floor.y)})`);
  });
}
