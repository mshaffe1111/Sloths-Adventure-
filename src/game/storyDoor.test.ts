/**
 * A STAGE'S LAST STORY LINE IS NEVER LOST AT THE EXIT (ENG-33N; engine.ts storyAtDoor, guideShown.ts guideDone, dotSay.ts keep).
 * A toy stage in the real engine: flat floor, two story lines its data lays (the first 2.4 s of running short of the door, the last
 * ONE second short of it, so it waits in her queue behind the first card), and the open door. Her guide is the real one's parts as
 * DotGuide.tsx runs them, with no page: the engine's line made a card line (dotLines.ts engineGuideLine), said through DotSay on the
 * real queue (dotGuide.ts GuideQueue: tick, on screen, keep), on a clock that runs with the engine's frames. A fast player runs
 * straight to the door. What must hold, Normal and Easy, on Tips and on Skip tips: the last line is on the card for its reading time
 * BEFORE the stage clears, he stands at the door meanwhile and nothing hurts him there, and the run's time is the time he reached
 * the door. And the door waits
 * for nothing it need not: with the lines long read, with the story switched off (her setting drops them), and with no card at all
 * (RealPlay as the bots and the tools run it), the stage clears as he reaches the door.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { GAIT_TOY, TOY, gaitCfg } from './direct/gaitHarness.ts';
import { withGaitToy } from './direct/gaitPlayHarness.ts';
import type { DirectLayout, DirectLevel } from './direct/lay.ts';
import { FADE_K, GuideQueue, readMs, type TickEnv } from './dotGuide.ts';
import type { DotHelp } from './dotGuideHelp.ts';
import { engineGuideLine } from './dotLines.ts';
import { DotSay } from './dotSay.ts';
import { PHYS } from './physics.ts';

const DOOR = 2600, FIRST = 'The first line the stage lays, a little way before its door.', LAST = 'And the last line of its story, one second short of the door.';
const AT = { first: DOOR - Math.round(2.4 * PHYS.maxRun), last: DOOR - PHYS.maxRun };
const layout = (): DirectLayout => ({
  width: 3200, height: TOY.height, spawn: { x: 300, floor: TOY.floor }, exit: { x: DOOR, floor: TOY.floor },
  beats: [{ name: 'the door', x0: 0, x1: 3200, floors: [{ x0: 0, x1: 3200, y: TOY.floor }], says: [{ x: AT.first, text: FIRST, story: 'Dot' }, { x: AT.last, text: LAST, story: 'Pokey' }] }],
});
const LEVEL: DirectLevel = { id: GAIT_TOY, layouts: [{ normal: layout(), easy: layout() }] };
const ENV: TickEnv = { danger: false, moveCount: () => 0 };
const FRAME_MS = 1000 / 30;

interface Opts { help: DotHelp; storyOn?: boolean; /** he stands this long short of the door, both lines said, before he goes on (s) */ dawdle?: number; /** no card: RealPlay as it is */ bare?: boolean }
function run(setting: 'normal' | 'easy', o: Opts) {
  setDifficulty(setting);
  try {
    return withGaitToy(() => {
      const sim = new RealPlay(GAIT_TOY, 1, gaitCfg);
      sim.useRealInput();
      // (he can be hurt, as in play: RealPlay's own player never is, and blinks hurt for good)
      sim.safe = false;
      const e = sim.e as unknown as Record<string, any>;
      const queue = new GuideQueue(true);
      queue.fadeK = FADE_K;
      queue.readDone = true;
      queue.tapHint = false;
      const dotSay = new DotSay(queue, o.help, new Set(), new Set(), o.storyOn ?? true);
      let clock = 0;
      const seen = { said: [] as string[], doorAt: -1, clearAt: -1, clearTime: NaN, up: new Map<string, number>(), xAtDoor: NaN, movedAtDoor: 0, hpAtDoor: NaN, hpLost: 0 };
      if (!o.bare) {
        // (the engine's own guide, not RealPlay's stand-in that counts every line shown and done at once: her guide reports here)
        e.guide = Object.getPrototypeOf(e).guide;
        e.callbacks.onGuide = (text: string, seconds: number, passed?: boolean, g?: { teach?: true; lock?: true; who?: 'Dot' | 'Pokey'; warn?: true; laid?: true }) => {
          if (!text || passed) return;
          seen.said.push(text);
          const l = engineGuideLine(text, GAIT_TOY, { dot: true, ms: seconds * 1000, teach: g?.teach, lock: g?.lock, who: g?.who, warn: g?.warn, laid: g?.laid });
          if (l) dotSay.say(l, clock);
        };
      }
      e.callbacks.onVictory = (_stars: number, timeSec: number) => { if (seen.clearAt < 0) { seen.clearAt = e.gameTime; seen.clearTime = timeSec; } };
      sim.stand(AT.first - 200, TOY.floor);
      let dawdled = 0;
      for (let f = 0; f < 30 * 90 && seen.clearAt < 0; f++) {
        const p = sim.p;
        // (a fast player: straight to the door at a run; `dawdle`: he stops 60 px short of it first)
        const hold = o.dawdle !== undefined && p.x >= DOOR - 60 && dawdled < o.dawdle * 30;
        if (hold) dawdled++;
        sim.frame(hold ? {} : { right: true });
        if (seen.doorAt < 0 && e.exitTotemReached) { seen.doorAt = e.gameTime; seen.xAtDoor = p.x; seen.hpAtDoor = p.hp; }
        if (seen.doorAt >= 0 && seen.clearAt < 0) {
          seen.movedAtDoor = Math.max(seen.movedAtDoor, Math.abs(p.x - seen.xAtDoor));
          // (something strikes at him every frame he stands at the door)
          e.damagePlayer(1);
          seen.hpLost = Math.max(seen.hpLost, seen.hpAtDoor - p.hp);
        }
        if (o.bare) continue;
        // (her guide's frame, as DotGuide.tsx runs it: its clock stands still while he blinks hurt; the queue's tick, the card on
        //  the screen, what has been read)
        if (!(p.invincibleTimer > 0)) clock += FRAME_MS;
        queue.tick(clock, ENV);
        queue.onScreen(clock);
        dotSay.keep(clock);
        queue.drain();
        const cur = queue.cur;
        if (cur && seen.clearAt < 0) seen.up.set(cur.line.text, (seen.up.get(cur.line.text) ?? 0) + FRAME_MS);
      }
      return seen;
    }, LEVEL);
  } finally {
    setDifficulty('normal');
  }
}

test('the last story line, triggered one second before the door and waiting behind another card: it is on the card for its reading time before the stage clears, he stands at the door meanwhile, and the run\'s time is the time he reached the door (Normal and Easy, Tips and Skip tips)', () => {
  for (const setting of ['normal', 'easy'] as const) for (const help of ['reminders', 'quiet'] as const) {
    const s = run(setting, { help }), name = `${setting}, ${help === 'quiet' ? 'Skip tips' : 'Tips'}`;
    assert.deepEqual(s.said, [FIRST, LAST], `${name}: the engine said both lines`);
    assert.ok(s.doorAt > 0 && s.clearAt > 0, `${name}: he reached the door (${s.doorAt.toFixed(2)} s) and the stage cleared (${s.clearAt.toFixed(2)} s)`);
    assert.ok((s.up.get(LAST) ?? 0) >= readMs(LAST) - FRAME_MS, `${name}: the last line was on the card ${((s.up.get(LAST) ?? 0) / 1000).toFixed(2)} s before the clear; it reads in ${(readMs(LAST) / 1000).toFixed(1)} s`);
    assert.ok((s.up.get(FIRST) ?? 0) >= readMs(FIRST) - FRAME_MS, `${name}: the first line was on the card ${((s.up.get(FIRST) ?? 0) / 1000).toFixed(2)} s; it reads in ${(readMs(FIRST) / 1000).toFixed(1)} s`);
    assert.ok(s.clearAt - s.doorAt > 1 && s.clearAt - s.doorAt < 20, `${name}: the door waited ${(s.clearAt - s.doorAt).toFixed(2)} s for it (never its 20 s cap)`);
    assert.ok(s.movedAtDoor < 1, `${name}: he stood at the door while it waited (moved ${s.movedAtDoor.toFixed(1)} px)`);
    assert.equal(s.hpLost, 0, `${name}: nothing hurt him while the door waited (struck every frame)`);
    assert.equal(s.clearTime, Math.round(s.doorAt), `${name}: the run's time is the time he reached the door`);
  }
});

test('the door waits for nothing it need not: with both lines long read, with the story switched off (her setting drops them), and with no card at all (RealPlay), the stage clears as he reaches the door', () => {
  for (const setting of ['normal', 'easy'] as const) {
    const cases: Array<[string, Opts]> = [['both lines read before he goes on', { help: 'reminders', dawdle: 16 }], ['the story switched off', { help: 'reminders', storyOn: false }], ['no card (RealPlay)', { help: 'reminders', bare: true }]];
    for (const [what, o] of cases) {
      const s = run(setting, o);
      assert.ok(s.doorAt > 0 && s.clearAt >= s.doorAt && s.clearAt - s.doorAt <= 0.11, `${setting}, ${what}: the door at ${s.doorAt.toFixed(2)} s, the clear at ${s.clearAt.toFixed(2)} s`);
    }
  }
});
