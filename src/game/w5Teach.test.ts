/**
 * The soft seat's wiggle line is said the moment he sits (ENG-W5A; w5Kit.ts SOFT, the lead's words 12-21): stopped in a soft chair's seat
 * on 5-3 and 5-5, Dot's "Wiggle!" comes within half a second of the sit, and in the new look's queue (dotGuide.ts) it is urgent: it breaks
 * in over whatever she is saying then (a lesson's info line, a tip), so a player held in the seat is told how to get out at once.
 * (Replaces the stillness rule's "warned before the wrap" test: the wrap and its heart retired with it.)
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay } from './realPlay.ts';
import { W5_TEACH, type W5Extras } from './w5Kit.ts';
import { GuideQueue, classifyLine, isUrgent, type GuideLine } from './dotGuide.ts';
import { swapLine } from './dotLines.ts';
import { GARDEN } from './w5FindHarness.ts';

/** the line as the new look's guide builds it from the engine's words (DotGuide.tsx engineLine) */
function asGuideLine(text: string, stage: string): GuideLine {
  const c = classifyLine(text);
  const sw = swapLine(text, stage);
  return { key: `engine:${sw?.line.id ?? text}`, text: sw?.text ?? text, kind: c.kind, who: 'Dot', move: c.move, topic: c.topic, source: 'engine' };
}

for (const stage of [GARDEN]) {
  test(`${stage}: stopped in a soft chair's seat, Dot's wiggle line comes at once, and in the new look it breaks in`, () => {
    const sim = new RealPlay(stage, 1);
    sim.safe = false;
    const w5 = (sim.stage as unknown as { proto: { w5: W5Extras } }).proto.w5;
    const chair = w5.chairs!.find((c) => !c.wrapped)!;
    sim.stand(chair.x - 40, chair.y);
    for (let i = 0; i < 6 && sim.p.x < chair.x - 4; i++) sim.frame({ right: true });
    let satAt = -1;
    for (let i = 0; i < 60 && satAt < 0; i++) {
      sim.frame();
      if ((sim.e as unknown as { w5: { held: boolean } }).w5.held) satAt = sim.e.gameTime;
    }
    assert.ok(satAt > 0, 'he sat in the seat');
    for (let i = 0; i < 20; i++) sim.frame();
    const said = sim.said.find((s) => s.text === W5_TEACH.sat);
    assert.ok(said && said.t - satAt < 0.5, `the wiggle line came ${said ? (said.t - satAt).toFixed(2) : 'never'} s after the sit`);
    const sat = asGuideLine(W5_TEACH.sat, stage);
    assert.ok(isUrgent(sat), `the wiggle line is urgent (${sat.kind})`);
    const q = new GuideQueue();
    const env = { danger: false, moveCount: () => 0 };
    q.push({ key: 'lesson:fruit', text: 'Run through petals to pick them up.', kind: 'info', who: 'Dot', source: 'lesson' }, 0);
    q.tick(0, env);
    q.push(sat, 500);
    assert.equal(q.cur?.line.key, sat.key, 'it is up the moment he sits');
  });
}
