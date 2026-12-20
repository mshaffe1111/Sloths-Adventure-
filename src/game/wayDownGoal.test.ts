// ENG-47FIX toys (the lead's brief 12-20): jobs 1-3, each RED on edbc43824 where the engine was wrong and GREEN on the head.
// Job 1: a trunk is a WAY DOWN (Dot's "Slide your thumb down to climb down.") only where its foot sets him on a floor that goes on further
//   along the stage's travel than the floor at its top (vinePair.ts wayDownTrunk). A one-way climb up a wall is not one: 4-7's last
//   floor asked it (sideways, it stayed up at the shrine and through the sail). RED on the base: its test took any trunk whose top is a floor.
// Job 2: the goal's lesson ("Reach the shrine to finish the stage.") is done once he is at the shrine: never picked or queued there, and
//   one up comes down (lessons.ts lessonDone, DotGuide.tsx stale -> dotGuide.ts). RED on the base: it stayed up at the shrine.
// Job 3: the clear card's time is the game time he reached the shrine (engine.ts onVictory), whatever the exit holds after. GREEN on the
//   base too: the engine was right; DIRECT-47B's stills read the card mid count-up (countUp.ts). Pinned here so it stays right.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { GameEngine } from './engine.ts';
import { floorTopTrunk, wayDownTrunk } from './vinePair.ts';
import { lessonDone, lessonStale } from './lessons.ts';
import { COUNT_MS, COUNT_START_MS, countProgress } from '../components/fx/countUp.ts';

type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const trunk = (x: number, topY: number, bottomY: number) => ({ x, topY, bottomY, vineType: 'tree_climb' });
const floor = (x0: number, x1: number, y: number) => ({ x: x0, y, width: x1 - x0 });

test('job 1 toy: a one-way climb up a wall (its floor behind it, the top floor ahead) is no way down on a run; a real one is', () => {
  // (4-7's shape: the floor he came along ends at the wall, the trunk climbs it, the top floor goes on to the right)
  const oneWay = [floor(0, 500, 600), floor(500, 1200, 300)];
  const v = trunk(526, 302, 590);
  assert.ok(floorTopTrunk(v, oneWay), 'its top is a floor (the dark still lights it)');
  assert.equal(wayDownTrunk(v, oneWay, 'right'), false, 'run right: climbing down only goes back');
  // (mirrored, on a run left)
  const oneWayL = [floor(500, 1000, 600), floor(-200, 500, 300)];
  assert.equal(wayDownTrunk(trunk(474, 302, 590), oneWayL, 'left'), false, 'run left, mirrored: climbing down only goes back');
  // (a real way down: the top is a short ledge, the trunk down to a floor that goes on past it)
  const real = [floor(0, 500, 300), floor(400, 3000, 600)];
  assert.equal(wayDownTrunk(trunk(480, 302, 590), real, 'right'), true, 'run right: the floor below goes on');
  assert.equal(wayDownTrunk(trunk(480, 302, 590), [floor(500, 1000, 300), floor(-2000, 600, 600)], 'left'), true, 'run left: the floor below goes on');
  // (a way down a tower: down is the way on, whatever the floors' ends; a climb up: down is back)
  assert.equal(wayDownTrunk(v, oneWay, 'down'), true, 'a way down: always');
  assert.equal(wayDownTrunk(trunk(480, 302, 590), real, 'up'), false, 'a climb up: never');
  // (no floor at its foot: he would drop off it, not stand)
  assert.equal(wayDownTrunk(trunk(480, 302, 590), [floor(0, 500, 300), floor(400, 3000, 900)], 'right'), false, 'no floor within reach under its foot');
});

/** 4-7 in the real engine, lessons live (its own lessonTick, the real camera), nothing hurts him */
function live47(): { rp: RealPlay; e: Any; asked: string[] } {
  try {
    localStorage.clear();
  } catch {
    /* none */
  }
  const rp = new RealPlay('4-7', 1);
  const e = rp.e as unknown as Any;
  e.lessonTick = (GameEngine.prototype as unknown as Record<string, () => void>).lessonTick.bind(e);
  rp.safe = false;
  e.damagePlayer = () => {};
  e.player.invincibleTimer = 0;
  e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
  e.resizeCanvas();
  const asked: string[] = [];
  e.callbacks.onLesson = (id: string) => asked.push(id);
  e.gameTime = Math.max(e.gameTime, 5);
  return { rp, e, asked };
}

test('job 1 in the engine: standing on 4-7 at the top of its last trunk (a one-way climb up), the climb down is never asked', () => {
  const { rp, e, asked } = live47();
  const P = rp.platforms.filter((p) => !p.broken);
  // (the trunk nearest the shrine, and the floor at its top)
  const v = (e.vines as Array<Any>).filter((q) => floorTopTrunk(q as never, P)).sort((a, b) => Math.abs(a.x - e.currentStage.exitTotemX) - Math.abs(b.x - e.currentStage.exitTotemX))[0];
  assert.ok(v, "4-7's last trunk");
  const top = P.filter((p) => Math.abs(p.y - v.topY) <= 14 && v.x >= p.x - 54 && v.x <= p.x + p.width + 54).sort((a, b) => b.x + b.width - (a.x + a.width))[0];
  Object.assign(e.player, { x: Math.max(top.x + 4, v.x + 30 - e.player.width / 2), y: top.y - e.player.height, vx: 0, vy: 0 });
  for (let i = 0; i < 120; i++) rp.frame({});
  assert.ok(e.player.grounded && Math.abs(e.player.y - top.y) <= 3, `he stands on the last floor (y ${Math.round(e.player.y)})`);
  assert.ok(!e.exitTotemReached, 'not yet at the shrine');
  assert.ok(!asked.includes('climbdown'), `no climb-down lesson at a one-way climb's top (asked: ${asked.join(', ') || 'nothing'})`);
});

test('job 2 toy: the goal lesson is done once the shrine is touched (never picked, one waiting or up is stale)', () => {
  const at = { enemies: [], collectibles: [{ type: 'exit_totem', collected: false, touched: true }] };
  const before = { enemies: [], collectibles: [{ type: 'exit_totem', collected: false }] };
  assert.equal(lessonDone('shrine', before), false, 'before the shrine: still to be said');
  assert.equal(lessonDone('shrine', at), true, 'at the shrine: done');
  assert.equal(lessonStale('shrine', at), true, 'a card up or waiting is stale there (DotGuide.tsx stale -> it comes down at once)');
});

test('job 2 in the engine: at 4-7\'s shrine no lesson is asked (the goal\'s included), and the goal\'s is stale from the reach', () => {
  const { rp, e, asked } = live47();
  const st = e.currentStage;
  const P = rp.platforms.filter((p) => !p.broken);
  const fl = P.filter((p) => st.exitTotemX >= p.x && st.exitTotemX <= p.x + p.width && p.y >= st.exitTotemY - 60).sort((a, b) => a.y - b.y)[0];
  assert.ok(fl, 'the floor under the shrine');
  // (set down 140 px short of the door, walking right into it: the goal's lesson may come as the shrine shows, before the reach)
  Object.assign(e.player, { x: st.exitTotemX - 140, y: fl.y - e.player.height, vx: 0, vy: 0 });
  let reachedAt = -1;
  const after: string[] = [];
  for (let i = 0; i < 30 * 8; i++) {
    const n = asked.length;
    rp.frame(reachedAt < 0 ? { right: true } : {});
    if (reachedAt < 0 && e.exitTotemReached) reachedAt = i;
    else if (reachedAt >= 0 && asked.length > n) after.push(...asked.slice(n));
    if (e.isGameOver) break;
  }
  assert.ok(reachedAt >= 0, 'he reached the shrine');
  assert.deepEqual(after, [], `nothing asked once he is at the shrine (asked after: ${after.join(', ')}; before: ${asked.join(', ') || 'nothing'})`);
  assert.equal(lessonStale('shrine', { enemies: e.enemies, collectibles: e.collectibles }), true, "the goal's line is stale at the shrine");
});

test('job 3: the clear card\'s time is the game time at the shrine reach, the exit\'s hold after it not counted; the card counts up to it', () => {
  const { rp, e } = live47();
  const st = e.currentStage;
  const P = rp.platforms.filter((p) => !p.broken);
  const fl = P.filter((p) => st.exitTotemX >= p.x && st.exitTotemX <= p.x + p.width && p.y >= st.exitTotemY - 60).sort((a, b) => a.y - b.y)[0];
  Object.assign(e.player, { x: st.exitTotemX - 140, y: fl.y - e.player.height, vx: 0, vy: 0 });
  e.gameTime = 140.6;
  let reachG = -1;
  let sent: number | null = null;
  let atCall = -1;
  e.callbacks.onVictory = (_s: number, t: number) => {
    sent = t;
    atCall = e.gameTime;
  };
  for (let i = 0; i < 30 * 30 && sent === null; i++) {
    rp.frame(reachG < 0 ? { right: true } : {});
    if (reachG < 0 && e.exitTotemReached) reachG = e.gameTime;
  }
  assert.ok(reachG > 0 && sent !== null, 'reached and cleared');
  assert.equal(sent, Math.round(reachG), `the card's time is the reach's (${reachG.toFixed(2)} s), sent ${sent}, game time at the call ${atCall.toFixed(2)}`);
  // (the card counts up from 0 over COUNT_MS after COUNT_START_MS: its final number is the time sent, and a still mid-count reads less)
  assert.equal(Math.round(sent! * countProgress(COUNT_START_MS + COUNT_MS)), sent);
  assert.ok(Math.round(sent! * countProgress(COUNT_START_MS + COUNT_MS / 3)) < sent! - 10, 'a third of the way through the count it reads well short');
});

// Job 2, the lead's ruling 3:41 PM: the goal's lesson is asked by his DISTANCE to the door (within GOAL_ASK_PX, never inside GOAL_FLOOR_PX),
// the same whatever the view shows: upright the shrine first showed ~200 px out and the card blinked at the reach.
test('job 2 toy: the goal lesson is asked at the same distance upright and sideways, and never inside the floor', async () => {
  const { pickLesson, GOAL_ASK_PX, GOAL_FLOOR_PX } = await import('./lessons.ts');
  const door = { type: 'exit_totem', x: 5000, y: 500, collected: false };
  const at = (px: number, view: { x0: number; x1: number; y0: number; y1: number }) =>
    pickLesson({ px, py: 500, view, enemies: [], collectibles: [door], vines: [], platforms: [], checkpoints: [], rivers: [] }, new Set());
  // (an upright phone sees ~390 px of the world across, sideways ~844: around him)
  const upright = (px: number) => ({ x0: px - 150, x1: px + 240, y0: 0, y1: 900 });
  const sideways = (px: number) => ({ x0: px - 250, x1: px + 594, y0: 200, y1: 800 });
  for (const v of [upright, sideways]) {
    const name = v === upright ? 'upright' : 'sideways';
    assert.equal(at(5000 - (GOAL_ASK_PX + 40), v(5000 - (GOAL_ASK_PX + 40))), null, `${name}: not yet, further than GOAL_ASK_PX`);
    assert.equal(at(5000 - (GOAL_ASK_PX - 20), v(5000 - (GOAL_ASK_PX - 20))), 'shrine', `${name}: asked within GOAL_ASK_PX, shrine on screen or not`);
    assert.equal(at(5000 - (GOAL_FLOOR_PX - 20), v(5000 - (GOAL_FLOOR_PX - 20))), null, `${name}: never inside the floor`);
  }
  assert.ok(GOAL_FLOOR_PX > 590 && GOAL_FLOOR_PX < 610 && GOAL_ASK_PX > 740 && GOAL_ASK_PX < 760, `the floor ${GOAL_FLOOR_PX}, the ask ${GOAL_ASK_PX}`);
});

test('job 2 toy: the goal line waiting behind a card while he walks inside the floor never starts (TickEnv.late)', async () => {
  const { GuideQueue, GUIDE } = await import('./dotGuide.ts');
  const { lessonDotLine, lessonOfLine } = await import('./lessons.ts');
  const goal = lessonDotLine('shrine', 'screen')!;
  assert.equal(lessonOfLine(goal), 'shrine');
  const other = { key: 'story:x', text: 'A long story line that takes its time to read, as wayside cards do, and it is up now.', kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 } as const;
  for (const late of [false, true]) {
    const q = new GuideQueue(true, 30000);
    q.readDone = true;
    q.fadeK = 3;
    q.seesScreen = true;
    const starts: string[] = [];
    for (let t = 0; t <= 30000; t += 1000 / 30) {
      if (Math.abs(t - 1000) < 17) q.push(other as never, t);
      if (Math.abs(t - 1000 - GUIDE.minShowMs) < 17) q.push(goal, t);
      q.tick(t, { danger: false, moveCount: () => 0, late: (l) => late && lessonOfLine(l) === 'shrine' });
      for (const ev of q.drain()) if (ev.type === 'start') starts.push(ev.show.line.key);
      if (q.cur && !q.cur.onScreen) q.onScreen(t);
      if (q.cur && t - q.cur.startedAt > 6000) q.tap(t);
    }
    assert.equal(starts.includes(goal.key), !late, `late ${late}: the goal line ${late ? 'never starts' : 'starts after the card'} (${starts.join(', ')})`);
  }
});
