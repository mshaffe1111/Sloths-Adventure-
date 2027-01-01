/**
 * A FIRST-TIME LESSON WAITS WHERE A LEVEL IS QUIET (engine.ts lessonTick; direct/lay.ts Beat.lessonsWait; ENG-W6A): "Reach the shrine to finish the stage." came on a new save over 7-3's ten
 * chairs, seven seconds of it (the lead's play, DIRECT-61's cause: it is asked 599 to 748 px from the door as the crow flies). RealPlay.teaches() lets the lessons land as on a new save.
 *   npx tsx --test src/game/lessonsWait.test.ts
 * THE HAND CAN BE HURT (ENG-W6HERD, 12-31): RealPlay's own cannot, so the engine took him for one who has just been hit, for ever, and no lesson that waits for a safe moment was ever said to it; only the shrine's was. 3-10's
 * "Flick up to hop up or over." over his first line was heard on the real page, and not here.
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { setDifficulty } from './difficulty.ts';
import { everyLevel, laidRow } from './everyLevel.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { RealPlay } from './realPlay.ts';
import type { LevelConfig } from './types.ts';

const SETTINGS = ['normal', 'easy'] as const;
const WAITS = everyLevel().filter((l) => laidRow(l) && generateStage(l).lessonsWait), play = (l: LevelConfig) => new RealPlay(l.id, 1, l);
/** those whose own row asks (lay.ts Beat.lessonsWait); the others have it from the frame: a guardian's room, or a ferry's, whatever stands in it */
const OWN = WAITS.filter((c) => laidRow(c)!.layouts.some((l) => SETTINGS.some((s) => l[s].beats.some((b) => b.lessonsWait)))).map((c) => c.id);

/** a new save, he stands 2 s at every `by` px of every floor between x0 and x1: what is said, and where */
function said(sim: RealPlay, x0: number, x1: number, by = 90): string[] {
  const got = sim.teaches(), e = sim.e, out: string[] = []; sim.safe = false; sim.p.invincibleTimer = 0;
  for (let i = 0; i < 100; i++) sim.frame({});
  for (const f of sim.platforms.filter((p) => p.type === 'solid' && !p.broken && p.x < x1 && p.x + p.width > x0)) for (let x = Math.max(f.x, x0) + 20; x < Math.min(f.x + f.width, x1); x += by) {
    if (sim.platforms.some((q) => q !== f && q.x < x + 14 && q.x + q.width > x - 14 && q.y < f.y - 2 && q.y + q.height > f.y - 70)) continue;
    Object.assign(e, { lessonSeen: new Set(), lessonWaiting: null, lessonQuietUntil: 0, lessonAt: -99, exitTotemReached: false, isGameOver: false });
    got.length = 0; sim.stand(x, f.y);
    for (let i = 0; i < 60; i++) { Object.assign(sim.p, { x, y: f.y, vx: 0, vy: 0, grounded: true, hp: sim.p.maxHp }); sim.frame({}); }
    for (const g of got) out.push(`${g.id} at ${Math.round(x)}, ${Math.round(f.y)}`);
  }
  return out;
}

test('no first-time lesson is said where its level asks for a quiet moment, on any level that asks, both settings; and without the asking one is', () => {
  assert.ok(OWN.includes('7-3'), 'the ten chairs ask for it'); assert.ok(WAITS.length > OWN.length, 'no guardian\'s room is asked'); assert.ok(WAITS.some((l) => l.secret), 'the secret room is not asked');
  for (const s of SETTINGS) {
    setDifficulty(s);
    try {
      let planted = 0;
      for (const l of WAITS) {
        const id = l.id, sim = play(l), rows = sim.stage.lessonsWait!, by = l.secret ? 30 : 90; // (S-1's shrine would be told of at 690 to 820 alone, half of it under the hedge: 90 px steps pass it by)
        assert.deepEqual(rows.flatMap((q) => said(sim, q.x0, q.x1, by)), [], `${id} ${s}`);
        const open = play(l); (open.stage as { lessonsWait?: unknown }).lessonsWait = undefined;
        const would = rows.flatMap((q) => said(open, q.x0, q.x1, by)).length > 0; if (OWN.includes(id)) assert.ok(would, `${id} ${s}: nothing would be said there anyway: the word does nothing`); else if (l.secret) assert.ok(!would, `${id} ${s}: a secret level teaches no first-time lesson, quiet or not (engine.ts lessonTick)`);
      }
      // (a room that has it from the frame need not have a lesson to keep quiet: 1-10's and 3-10's was the hop's, said where there was nothing to hop, and it is not picked there any more, hopAhead.ts. So a rock is set down in
      //  each guardian's room, a true thing to hop: it is said of it, and with the quiet it is not; or the frame's line does nothing)
      for (const l of WAITS.filter((q) => !OWN.includes(q.id))) { const id = l.id, heard = [false, true].map((quiet) => { const sim = play(l), q = sim.stage.lessonsWait![0], f = sim.platforms.filter((p) => p.type === 'solid' && !p.broken && p.width > 500 && p.x < q.x1 && p.x + p.width > q.x0).sort((a, b) => b.width - a.width)[0]; if (!quiet) (sim.stage as { lessonsWait?: unknown }).lessonsWait = undefined;
        if (f) { const x = Math.max(f.x, q.x0) + 330; (sim.e as unknown as { platforms: object[] }).platforms.push({ id: 987654, x, y: f.y - 60, width: 90, height: 60, type: 'solid' }); return said(sim, x - 200, x - 30).filter((w) => w.startsWith('gap ')).length > 0; } return null; }); assert.notEqual(heard[1], true, `${id} ${s}: a rock to hop in his room, and the quiet does not hold its lesson`); if (heard[0]) planted++; }
      assert.ok(planted >= 3, `${s}: without the quiet the rock is spoken of in ${planted} of the rooms only`);
    } finally { setDifficulty('normal'); }
  }
});

test('it waits, and is not lost: the same lesson comes at the next place outside the quiet', () => {
  // (the quiet moved to before the ten: he comes out of it, and there the lesson is to be had. A play of its own for each: standing him about in a carving's place sets the carving going)
  const rows = new RealPlay('7-3', 1).stage.lessonsWait!, moved = () => { const sim = new RealPlay('7-3', 1); (sim.stage as unknown as { lessonsWait: unknown }).lessonsWait = [{ x0: 0, x1: rows[0].x0 }]; return sim; };
  assert.deepEqual(said(moved(), 0, rows[0].x0), []);
  assert.ok(said(moved(), rows[0].x0, rows[0].x1).some((q) => q.startsWith('shrine ')), 'said behind it');
});

test('a level that ends by itself, or whose shrine is to say nothing, never tells him to reach the shrine', () => {
  const quiet = everyLevel().filter((l) => { const st = laidRow(l) && (generateStage(l) as GeneratedStage); return !!st && (st.endsSelf || st.shrineQuiet); });
  assert.ok(quiet.length >= 3, quiet.map((l) => l.id).join(' '));
  for (const l of quiet) { const id = l.id, sim = play(l), x = sim.stage.exitTotemX; assert.deepEqual(said(sim, x - 760, x + 760).filter((q) => q.startsWith('shrine ')), [], id); }
});
