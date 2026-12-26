/**
 * THE EATEN JUMP (ENG-BOTS2; the lead, 12-22). For the late-jump grace after he runs off a ledge he is still a jumper on that ledge
 * (physics.ts FORGIVE.coyote), and a climb whose top is at that ledge has nothing above it to climb to. So a jump pressed there is a JUMP,
 * and the climb leaves him alone on the way up: it took the press, vaulted him 21 px and he fell (3-7, the let-down climb at x 10,024).
 * He is plainly reaching for the climb with DOWN, or where it goes on up past the ledge, or once the grace is over: there it takes him
 * as before. Played on the keys, the phone's own touch chain (touchRig.ts) and the Pad, both settings, at every frame of the
 * grace, each beside the same run with no climb there.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { TouchRig, stroke } from './touchRig.ts';
import { PadInput } from './padControl.ts';
import { setDifficulty } from './difficulty.ts';
import { ASSIST, FORGIVE } from './physics.ts';
import type { Platform, Vine } from './types.ts';

const Y = 2400, TOP = Y - 600, EDGE = 1500;
const plank = (id: number, x0: number, x1: number, y: number, height = 46): Platform => ({ id, x: x0, y, width: x1 - x0, height, type: 'solid' }) as Platform;
const trunk = (x: number, topY: number): Vine => ({ id: 10, x, topY, bottomY: Y, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb' }) as unknown as Vine;
const SETTINGS = ['normal', 'easy'] as const;
type Setting = (typeof SETTINGS)[number];
type How = 'keys' | 'touch' | 'pad';

const key = (rig: TouchRig, code: string, down: boolean) => (rig.input as unknown as Record<string, (e: unknown) => void>)[down ? 'handleKeyDown' : 'handleKeyUp']({ code, preventDefault() {}, repeat: false, target: null });

interface Leap { /** frames past the edge at the frame the jump was taken (-1: never) */ late: number; /** the highest he got (y) */ apex: number; /** the frame a climb took him, before he was there (-1: never) */ climbed: number; /** where he was, each frame past the edge */ xs: number[] }
/**
 * he runs right off the ledge's end at x EDGE and jumps `ms` after the frame he left it; `climb` 0: no climb there. The press is held (a
 * full jump) unless the way of playing lets it go itself (a flick)
 */
function leap(o: { how: How; setting: Setting; ms: number; climb: Vine | null; ledge?: number; down?: boolean }): Leap {
  setDifficulty(o.setting);
  try {
    const ledge = o.ledge ?? TOP;
    const rig = new TouchRig('1-1', 1, 844);
    rig.r.bare([plank(1, 0, 6000, Y, 600), plank(2, EDGE - 900, EDGE, ledge)], o.climb ? [{ ...o.climb }] : []);
    rig.r.stand(EDGE - 320, ledge);
    rig.clear();
    rig.runFrames(10);
    let pad: PadInput | null = null;
    if (o.how === 'keys') key(rig, 'ArrowRight', true);
    else if (o.how === 'touch') rig.push(stroke(1, [[0, 70, 300], [80, 130, 300]], false));
    else { pad = new PadInput(rig.input); pad.pad(45, 0); }
    const press = () => {
      if (o.down) key(rig, 'ArrowDown', true);
      else if (o.how === 'keys') key(rig, 'Space', true);
      else if (o.how === 'touch') rig.push(stroke(2, [[0, 754, 320], [30, 754, 265]]));
      else pad!.jumpButton(true);
    };
    for (let i = 0; i < 90 && (rig.p.grounded || rig.p.x < EDGE); i++) rig.runFrames(1);
    assert.ok(!rig.p.grounded && !rig.p.climbing, 'he ran off the end');
    const out: Leap = { late: -1, apex: rig.p.y, climbed: -1, xs: [] };
    let n = 0, top = false, was = rig.p.vy;
    const each = () => {
      n++;
      const p = rig.p;
      if (out.late < 0 && p.vy < -PRESS && was > -PRESS && !p.climbing) out.late = n;
      was = p.vy;
      if (p.climbing && out.climbed < 0 && !top) out.climbed = n;
      if (p.y < out.apex) out.apex = p.y;
      else if (out.late >= 0 && p.vy > 0) top = true;
      out.xs.push(p.x);
    };
    if (o.ms > 0) rig.run(o.ms, each);
    press();
    rig.run(700, each);
    return out;
  } finally {
    setDifficulty('normal');
  }
}
/** rising faster than this he has jumped (a jump leaves at 640, the climb's vault at 190) */
const PRESS = 400;
/** the grace's frames where the toys stand, stage 1-1: the setting's, and the first stages' help in full (engine.ts coyoteTimer) */
const frames = (s: Setting) => Math.floor((FORGIVE[s].coyote + ASSIST.coyote + 0.001) * 30);

for (const setting of SETTINGS) for (const how of ['keys', 'touch', 'pad'] as const) {
  test(`${setting}, ${how}: a jump pressed in the grace after a ledge's end is a full jump, whatever climb tops out beside it`, () => {
    const seen = new Set<number>(), lost: string[] = [];
    // (the climb 2 to 50 px past the end; its top level with the ledge, a little over it or a little under it)
    for (let ms = 0; ms <= 280; ms += how === 'touch' ? 12 : 16) {
      const free = leap({ how, setting, ms, climb: null });
      // (the grace is over: a second jump, not this test's)
      if (free.late < 0 || free.late > frames(setting)) continue;
      if (seen.has(free.late) && how !== 'touch') continue;
      seen.add(free.late);
      for (const [out, dy] of [[24, 0], [2, 0], [50, 0], [24, -12], [24, 10], [24, 20]]) {
        const got = leap({ how, setting, ms, climb: trunk(EDGE + out, TOP + dy) });
        if (got.climbed >= 0 || Math.abs(got.apex - free.apex) > 0.01) lost.push(`climb ${out} px out, top ${dy}: pressed ${ms} ms past the end (frame ${free.late}): up to ${Math.round(TOP - got.apex)} px over the ledge, not ${Math.round(TOP - free.apex)}${got.climbed >= 0 ? `, the climb had him at frame ${got.climbed}` : ''}`);
      }
    }
    const all = [...seen].sort((a, b) => a - b);
    console.log(`# ${setting} ${how}: jumps taken at frames ${all.join(' ')} past the end; ${lost.length} lost`);
    assert.deepEqual(all, Array.from({ length: frames(setting) }, (_, i) => i + 1), 'every frame of the grace played');
    assert.deepEqual(lost, []);
  });
}

for (const setting of SETTINGS) test(`${setting}: from the ledge itself the same: a jump beside a climb's top is never taken by it on its way up, the ledge level with the top or up to 14 px under it`, () => {
  const lost: string[] = [];
  for (const dy of [0, -6, -10, -13]) for (const face of ['stand', 'run'] as const) {
    const jump = (climb: boolean) => {
      setDifficulty(setting);
      const rig = new TouchRig('1-1', 1, 844);
      rig.r.bare([plank(1, 0, 6000, Y, 600), plank(2, EDGE - 900, EDGE, TOP)], climb ? [trunk(EDGE + 24, TOP + dy)] : []);
      rig.r.stand(face === 'run' ? EDGE - 60 : EDGE - 12, TOP);
      rig.clear();
      rig.runFrames(10);
      if (face === 'run') { key(rig, 'ArrowRight', true); while (rig.p.x < EDGE - 20) rig.runFrames(1); }
      assert.ok(rig.p.grounded, 'on the ledge');
      key(rig, 'Space', true);
      let apex = rig.p.y;
      rig.runFrames(20, () => { apex = Math.min(apex, rig.p.y); });
      setDifficulty('normal');
      return apex;
    };
    const a = jump(false), b = jump(true);
    if (Math.abs(a - b) > 0.01) lost.push(`${face}, the top ${-dy} px over the ledge: up ${Math.round(TOP - b)} px, not ${Math.round(TOP - a)}`);
  }
  assert.deepEqual(lost, []);
});

for (const setting of SETTINGS) test(`${setting}: plainly reaching for the climb, he takes it: down, a climb that goes on up past the ledge, or a press after the grace`, () => {
  const ms = 34;
  assert.ok(leap({ how: 'keys', setting, ms, climb: trunk(EDGE + 24, TOP), down: true }).climbed >= 0, 'down');
  assert.ok(leap({ how: 'keys', setting, ms, climb: trunk(EDGE + 24, TOP - 200) }).climbed >= 0, 'the climb goes on up');
  const late = leap({ how: 'keys', setting, ms: (frames(setting) + 1) * 34, climb: trunk(EDGE + 100, TOP) });
  assert.ok(late.climbed >= 0 && late.late < 0, `after the grace: ${JSON.stringify({ ...late, xs: late.xs.slice(0, 9).map(Math.round) })}`);
});

for (const setting of SETTINGS) test(`3-7 ${setting}, the let-down climb at x 10,024: a jump 0 to 3 frames past the ledge's end takes the shimmy root`, () => {
  const lost: number[] = [];
  for (const late of [0, 1, 2, 3]) {
    setDifficulty(setting);
    try {
      const rig = new TouchRig('3-7', 1, 844);
      const v = rig.r.e.vines.find((q: Vine) => q.vineType === 'tree_climb' && Math.abs(q.x - 10024) < 2)!;
      assert.ok(v, 'the climb stands where it did');
      v.off = false;
      rig.r.stand(9900, 850);
      rig.clear();
      rig.runFrames(12);
      key(rig, 'ArrowRight', true);
      for (let i = 0; i < 60 && rig.p.grounded; i++) rig.runFrames(1);
      if (late) rig.runFrames(late);
      key(rig, 'Space', true);
      let hung = false;
      rig.runFrames(24, () => { hung ||= !!rig.p.hanging; });
      if (!hung) lost.push(late);
    } finally {
      setDifficulty('normal');
    }
  }
  assert.deepEqual(lost, [], 'frames past the end at which the jump was lost');
});
