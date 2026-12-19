/**
 * ONE DOT AT A KNOT (ENG-45A; the lead 12-15: "fix it for EVERY knot she is out at"; w4Play.ts dotOut, GuideView.dotOut, DotGuide.tsx):
 * on the first vine knot of the first shipped stage that lays one (layout 1; found by the property over every world, never by id: the old 4-8 laid it until
 * 4-8 went direct without knots, DIRECT-48; REL-48), in the real engine, standing still on its spot: from the moment she comes out by him,
 * through her flight and her picking, the guide knows Dot is out (no second Dot by him: her card speaks from the top band); once the knot is
 * free and she is back, it does not.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, levelConfig } from './realPlay.ts';
import { generateAllLevels } from './worldsData.ts';
import { generateStage } from './stageGenerator.ts';
import type { DotKnot, KnotState } from './w4Kit.ts';

type KnotEngine = { w4?: { knots: KnotState[]; w4: { knots?: DotKnot[] } }; guideView(o: object): void };
/** the first shipped stage (every world, layout 1) laying a knot that frees a vine, and that knot's index; none: a clear failure (the
 *  lead 12-19: found over every shipped stage; a toy row for the vine knot is ENG-47DRAW's job 4) */
function vineKnotStage(): { id: string; ki: number } {
  for (const c of generateAllLevels().filter((q) => !q.secret)) {
    const lays = (generateStage(levelConfig(c.id), 'normal') as { proto?: { w4?: { knots?: DotKnot[] } } }).proto?.w4?.knots ?? [];
    if (!lays.some((q) => q.releases.kind === 'vine')) continue;
    const ki = ((new RealPlay(c.id, 1).e as unknown as KnotEngine).w4?.w4.knots ?? []).findIndex((q) => q.releases.kind === 'vine');
    if (ki >= 0) return { id: c.id, ki };
  }
  throw new Error('no shipped stage lays a knot that frees a vine: this test needs one (a toy row for it: ENG-47DRAW job 4)');
}

test('a World 4 vine knot: the guide knows Dot is out while she asks, flies and picks, and not once it is free', () => {
  const { id, ki } = vineKnotStage();
  const r = new RealPlay(id, 1);
  const e = r.e as unknown as { w4: { knots: KnotState[]; w4: { knots: DotKnot[] } }; guideView(o: object): void };
  const k = e.w4.w4.knots[ki];
  assert.equal(k.releases.kind, 'vine', 'a vine knot');
  const out = () => { const v = {} as { dotOut?: boolean }; e.guideView(v); return !!v.dotOut; };
  assert.equal(out(), false, 'not out before he asks');
  r.stand((k.x0 + k.x1) / 2, k.ground);
  const seen = new Set<string>();
  let wrong = '';
  for (let i = 0; i < 30 * 6 && e.w4.knots[ki].phase !== 'free'; i++) {
    r.frame({});
    const st = e.w4.knots[ki];
    if (st.phase !== 'free' && (st.phase !== 'tied' || st.t > 0)) {
      seen.add(st.phase);
      if (!out()) wrong ||= `${st.phase} at ${st.t.toFixed(2)}`;
    }
  }
  assert.equal(e.w4.knots[ki].phase, 'free');
  assert.equal(wrong, '', `the guide showed a second Dot while she was out (${wrong})`);
  assert.ok(seen.has('flying') && seen.has('picking'), [...seen].join(','));
  for (let i = 0; i < 5; i++) r.frame({});
  assert.equal(out(), false, 'back with him: not out');
});
