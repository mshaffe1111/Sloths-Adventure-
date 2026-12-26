/**
 * 4-9's piece 4, A LEDGE THAT ONLY COMES ROUND UNDER A SHORT GLIDE (toy 4-75's ring 4, direct/spireMovesHarness.ts glideGap; ENG-49B):
 * flown in the real engine on the game's own InputEngine (the phone's touch rule: a hold begins only with a flick), at his full run,
 * from every take-off spot over the last 40 px of the near ledge, Easy and Normal:
 *   - no jump crosses: a single jump and a double jump (its second flick at every frame from the first's top on), each let go at its top
 *     so no leaf opens, never land on the far ledge;
 *   - a short glide does: the leaf kept on (it opens as he falls), after one flick or after the double jump, lands on it from at least 3 of
 *     the 5 spots (measured: on Easy both do; on Normal one flick's leaf passes under the far ledge and the double jump's crosses).
 * The plant: the far ledge 60 px nearer, and "no jump crosses" goes red.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { glideGap, SPIRE_MOVES_TOY, spireMovesLayout } from './direct/spireMovesHarness.ts';
import type { Platform } from './types.ts';

type S = 'normal' | 'easy';
type Plan = { kind: 'single' } | { kind: 'double'; second: number } | { kind: 'glide' } | { kind: 'doubleGlide'; second: number };

/** one flight off the near ledge's lip at `takeoff` (x): where he lands (null: not on a floor within 5 s) */
function fly(r: RealPlay, takeoff: number, y: number, plan: Plan): { x: number; y: number } | null {
  r.useRealInput();
  r.stand(takeoff - 140, y);
  Object.assign(r.p, { vx: 285, facing: 1 });
  let f = -1, left = false, pressed2 = false, held = false;
  for (let i = 0; i < 150; i++) {
    const p = r.p;
    if (f < 0 && p.x >= takeoff) f = 0;
    if (f < 0) { r.frame({ right: true }); continue; }
    let pad: { right: true; press?: true; jump?: true } = { right: true };
    if (f === 0) { pad = { right: true, press: true }; held = true; }
    else if (plan.kind === 'glide') pad = { right: true, jump: true };
    else {
      const second = plan.kind === 'double' || plan.kind === 'doubleGlide' ? plan.second : -1;
      if (held && !pressed2 && p.vy >= 0) held = false;
      if (second >= 0 && !pressed2 && f >= second) { pad = { right: true, press: true }; pressed2 = true; held = true; }
      else if (held && pressed2 && plan.kind === 'double' && p.vy >= 0 && f > second + 2) held = false;
      if (held && !pad.press) pad = { right: true, jump: true };
      if (plan.kind === 'doubleGlide' && pressed2 && !pad.press) pad = { right: true, jump: true };
    }
    r.frame(pad);
    f++;
    if (!r.p.grounded) left = true;
    else if (left) return { x: r.p.x, y: r.p.y };
    if (r.died) return null;
  }
  return null;
}

/** every flight of a plan from the take-off spots, on the toy as laid (`near`: the far ledge this much nearer: the plant) */
function flights(s: S, plans: Plan[], near = 0): Array<{ plan: Plan; takeoff: number; across: boolean; at: { x: number; y: number } | null }> {
  setDifficulty(s);
  const g = glideGap(s);
  const L = spireMovesLayout(s);
  if (near) for (const b of L.beats) for (const fl of b.floors ?? []) if (fl.y === g.y && fl.x0 === g.x1) fl.x0 -= near;
  DIRECT_LEVELS[SPIRE_MOVES_TOY] = { id: SPIRE_MOVES_TOY, layouts: [{ normal: s === 'normal' ? L : spireMovesLayout('normal'), easy: s === 'easy' ? L : spireMovesLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(SPIRE_MOVES_TOY), () => {
      const out: Array<{ plan: Plan; takeoff: number; across: boolean; at: { x: number; y: number } | null }> = [];
      for (const plan of plans) for (let back = 0; back <= 40; back += 10) {
        const r = new RealPlay(SPIRE_MOVES_TOY, 1);
        const far = (r.e.platforms as Platform[]).find((q) => q.y === g.y && q.x >= g.x1 - near - 1 && q.x <= g.x1 - near + 1)!;
        const at = fly(r, g.x0 - back, g.y, plan);
        // (across: down on the far ledge, a foot on its lip counting as the engine lands it, never back on the near one)
        out.push({ plan, takeoff: g.x0 - back, at, across: !!at && Math.abs(at.y - g.y) < 2 && at.x > g.x0 + r.p.width / 2 + 2 && at.x + r.p.width / 2 >= far.x - 2 });
      }
      return out;
    });
  } finally {
    delete DIRECT_LEVELS[SPIRE_MOVES_TOY];
    setDifficulty('normal');
  }
}

const SECONDS = [8, 10, 12, 14, 16, 18];
const jumps: Plan[] = [{ kind: 'single' }, ...SECONDS.map((second): Plan => ({ kind: 'double', second }))];

for (const s of ['normal', 'easy'] as const) {
  test(`${s}: across the glide ledge's gap no jump lands, from any take-off spot; a short glide does`, () => {
    const g = glideGap(s);
    const j = flights(s, jumps);
    const crossed = j.filter((q) => q.across);
    assert.deepEqual(crossed.map((q) => `${q.plan.kind}${'second' in q.plan ? ` (2nd at frame ${q.plan.second})` : ''} from ${q.takeoff}`), [], `${s}: a jump crossed`);
    const best = Math.max(...j.map((q) => (q.at && Math.abs(q.at.y - g.y) < 2 ? q.at.x : q.at ? q.at.x : 0)));
    const gl = flights(s, [{ kind: 'glide' }, { kind: 'doubleGlide', second: 12 }]);
    const glideAcross = gl.filter((q) => q.plan.kind === 'glide' && q.across).length, dgAcross = gl.filter((q) => q.plan.kind === 'doubleGlide' && q.across).length;
    const reach = (k: string) => gl.filter((q) => q.plan.kind === k).map((q) => (q.at ? `${Math.round(q.at.x - q.takeoff)}@${Math.round(q.at.y)}` : "none")).join(" ");
    console.log(`# ${s}: jumps furthest ${Math.round(best - g.x0)} px past the lip; leaf from the lip: ${reach("glide")}; double + leaf: ${reach("doubleGlide")}`);
    // (a short glide: the leaf kept on after one flick, or after the double jump: on Normal one flick's leaf passes under the far ledge,
    //  the double jump's crosses; on Easy both do. Measured, both logged)
    assert.ok(Math.max(glideAcross, dgAcross) >= 3, `${s}: a glide crossed from ${glideAcross} (one flick) and ${dgAcross} (the double jump) of 5 spots`);
    console.log(`# ${s}: gap ${g.x1 - g.x0} px; ${j.length} jumps, none across (the furthest came down at x ${Math.round(best)}, the far lip at ${g.x1}); the leaf across from ${glideAcross}/5, double + leaf ${dgAcross}/5`);
  });
}

test('PLANT: the far ledge 60 px nearer: a double jump crosses, and "no jump lands" goes red', () => {
  const j = flights('normal', jumps, 60);
  assert.ok(j.some((q) => q.across), 'the plant: some double jump crosses');
  console.log(`# planted: ${j.filter((q) => q.across).length} of ${j.length} jumps cross`);
});
