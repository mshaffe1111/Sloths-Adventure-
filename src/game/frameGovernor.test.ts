import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FrameGovernor, GOV_MAX_GAP_MS, GOV_UP_WINDOWS, GOV_WARMUP_MS, GOV_WINDOW_MS, GOV_STAND_MS } from './frameGovernor.ts';

function run(g: FrameGovernor, gap: number, ms: number): number {
  let steps = 0;
  for (let t = 0; t < ms; t += gap) if (g.feed(gap)) steps++;
  return steps;
}

test('a steady 30 fps never steps down', () => {
  const g = new FrameGovernor();
  assert.equal(run(g, 33.4, 30_000), 0);
});

test('a screen stuck at ~20 fps steps down, and keeps stepping while it stays slow', () => {
  const g = new FrameGovernor();
  const steps = run(g, 50, 12_000);
  assert.ok(steps >= 3, `expected repeated steps, got ${steps}`);
});

test('the first second of a stage is not judged', () => {
  const g = new FrameGovernor();
  assert.equal(run(g, 100, 900), 0);
});

test('after a step it settles before judging again', () => {
  const g = new FrameGovernor();
  let first = -1;
  let t = 0;
  while (first < 0 && t < 10_000) {
    if (g.feed(60)) first = t;
    t += 60;
  }
  assert.ok(first > 0);
  let second = -1;
  let u = 0;
  while (second < 0 && u < 10_000) {
    if (g.feed(60)) second = u;
    u += 60;
  }
  assert.ok(second >= 1500 + 1000, `a second step came after only ${second} ms`);
});

test('one huge gap (the app was in the background) cannot trigger a step by itself', () => {
  const g = new FrameGovernor();
  run(g, 33.4, 3000);
  let stepped = false;
  if (g.feed(8000)) stepped = true;
  assert.equal(stepped, false);
  assert.ok(GOV_MAX_GAP_MS < 1200);
});

test('a hiccup in a healthy run does not step down', () => {
  const g = new FrameGovernor();
  run(g, 33.4, 2000);
  let steps = 0;
  for (let i = 0; i < 300; i++) if (g.feed(i % 60 === 0 ? 200 : 33.4)) steps++;
  assert.equal(steps, 0);
});

test('the first four seconds of a stage are not judged (a slow start is start-up work)', () => {
  const g = new FrameGovernor();
  assert.equal(run(g, 60, 3800), 0);
});

test('steady frames after a step down bring the sharper picture back, once; slow again after that and it stays down', () => {
  const g = new FrameGovernor();
  run(g, 33.4, 5000);
  assert.ok(run(g, 60, 3000) >= 1, 'stepped down');
  let ups = 0;
  for (let t = 0; t < 20_000; t += 33.4) { g.feed(33.4); if (g.takeUp()) ups++; }
  assert.ok(ups >= 1, 'stepped back up');
  assert.ok(run(g, 60, 4000) >= 1, 'slow again: down');
  let again = 0;
  for (let t = 0; t < 30_000; t += 33.4) { g.feed(33.4); if (g.takeUp()) again++; }
  assert.equal(again, 0, 'no see-sawing');
});

test('a step up offered at full quality does not undo the next step down', () => {
  const g = new FrameGovernor();
  // warm up, then steady windows at full quality: a step up is offered but never taken (the engine only asks below full quality)
  for (let t = 0; t < GOV_WARMUP_MS + GOV_WINDOW_MS * (GOV_UP_WINDOWS + 1); t += 33) g.feed(33);
  // the phone slows: one step down
  let down = false;
  for (let t = 0; t < GOV_WINDOW_MS * 3 && !down; t += 60) down = g.feed(60);
  assert.ok(down);
  assert.equal(g.takeUp(), false);
});

test('the sharper picture waits until he stands, however long that is; it is not lost by waiting, and is dropped if the screen turns slow meanwhile', () => {
  const ready = () => {
    const g = new FrameGovernor();
    run(g, 33.4, 5000);
    assert.ok(run(g, 60, 3000) >= 1);
    run(g, 33.4, 20_000);
    return g;
  };
  const g = ready();
  for (let i = 0; i < 900; i++) { g.feed(33.4); assert.equal(g.takeUp(i % 10 * 33.4), false, 'he runs, with short halts'); }
  assert.equal(g.takeUp(GOV_STAND_MS), true, 'he stands');
  assert.equal(g.takeUp(GOV_STAND_MS), false, 'once');
  const slow = ready();
  run(slow, 60, 3000);
  assert.equal(slow.takeUp(5000), false);
});

test("the engine says how long he has stood on one spot, and asks with that", () => {
  const src = fs.readFileSync(new URL('./engine.ts', import.meta.url), 'utf8');
  assert.match(src, /this\.stillFor = !this\.isPaused && Math\.hypot\(x - was\.x, y - was\.y\) < 0\.5 \? this\.stillFor \+ elapsed : 0;/);
  assert.match(src, /this\.quality > 0 && this\.gov\.takeUp\(this\.stillFor\)/);
  assert.equal(src.split('gov.takeUp(').length, 2, 'nowhere else');
});
