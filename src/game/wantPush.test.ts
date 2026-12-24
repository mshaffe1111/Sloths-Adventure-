/**
 * A WANT'S SOFT PUSH NEVER SETS HIM INTO A WALL (ENG-W6HERD's find, 12-23): 3-9's bat hangs 47 px before the gate it opens. Whoever was past its middle was put clear of it on the gate's side,
 * 15 px into the gate, and from inside a wall is no wall. He goes out of its other side.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { inWall } from './physics.ts';
import type { Platform } from './types.ts';
import { blockBox } from './wantPlay.ts';

type E = { wants: { runs: Array<Parameters<typeof blockBox>[0] & { s: { phase: string; wrong: number } }> }; platforms: Platform[]; player: { x: number; y: number; vx: number; vy: number; grounded: boolean; height: number }; stop(): void };

for (const setting of ['normal', 'easy'] as const) {
  test(`3-9 ${setting}: wherever he comes to the bat, standing, jumping or falling, he is never in its gate, and never behind it while the bat waits`, () => {
    setDifficulty(setting);
    const r = new RealPlay('3-9', 1), e = r.e as unknown as E, run = e.wants.runs[0], b = blockBox(run)!, p = e.player, gate = e.platforms.find((q) => q.type === 'solid' && q.height > 200 && q.x > run.row.x && q.x < run.row.x + 120)!;
    r.safe = true;
    try {
      assert.ok(gate.x < b.x + b.w + 40, 'its gate leaves no room behind it');
      let pushed = 0;
      for (let x = b.x - 30; x <= gate.x - 19; x += 3) for (const [up, vy] of [[0, 0], [60, 0], [120, 300]] as const) for (const pad of [{}, { right: true }, { left: true }]) {
        Object.assign(p, { x, y: run.row.floor - up, vx: 0, vy, grounded: up === 0 });
        const was = run.s.wrong;
        for (let i = 0; i < 24; i++) {
          r.frame(pad);
          assert.ok(!inWall(e.platforms, p.x, p.y, p.height), `from x ${x}, ${up} px up, ${JSON.stringify(pad)}: at x ${p.x.toFixed(0)} he is in the gate (x ${gate.x})`);
          assert.ok(p.x < gate.x, 'he is not past it');
        }
        if (run.s.wrong > was) pushed++;
      }
      assert.equal(run.s.phase !== 'calm', true, 'the bat still waits');
      assert.ok(pushed > 0, 'it did push him');
    } finally { e.stop(); setDifficulty('normal'); }
  });
}

test('a want in the open pushes to the side he stands on, as ever', () => {
  const walls = [{ x: 500, y: 0, width: 60, height: 400, type: 'solid' }];
  assert.equal(inWall(walls, 470, 300, 80), false);
  assert.equal(inWall(walls, 500, 300, 80), true);
  assert.equal(inWall(walls, 480, 300, 80), false, 'the 2 px a wall pushes back by itself');
  assert.equal(inWall([{ ...walls[0], broken: true }], 500, 300, 80), false, 'a gate that is up is none');
  assert.equal(inWall(walls, 500, 700, 80), false, 'it stands over his head');
});
