/**
 * ONE DOT AT A KNOT (ENG-45A; the lead 12-15: "fix it for EVERY knot she is out at"; w4Play.ts dotOut, GuideView.dotOut, DotGuide.tsx):
 * on 4-8's first vine knot (layout 1), in the real engine, standing still on its spot: from the moment she comes out by him, through her
 * flight and her picking, the guide knows Dot is out (no second Dot by him: her card speaks from the top band); once the knot is free and
 * she is back, it does not.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import type { DotKnot, KnotState } from './w4Kit.ts';

test('4-8 vine knot: the guide knows Dot is out while she asks, flies and picks, and not once it is free', () => {
  const r = new RealPlay('4-8', 1);
  const e = r.e as unknown as { w4: { knots: KnotState[]; w4: { knots: DotKnot[] } }; guideView(o: object): void };
  const k = e.w4.w4.knots[0];
  assert.equal(k.releases.kind, 'vine', 'a vine knot');
  const out = () => { const v = {} as { dotOut?: boolean }; e.guideView(v); return !!v.dotOut; };
  assert.equal(out(), false, 'not out before he asks');
  r.stand((k.x0 + k.x1) / 2, k.ground);
  const seen = new Set<string>();
  let wrong = '';
  for (let i = 0; i < 30 * 6 && e.w4.knots[0].phase !== 'free'; i++) {
    r.frame({});
    const st = e.w4.knots[0];
    if (st.phase !== 'free' && (st.phase !== 'tied' || st.t > 0)) {
      seen.add(st.phase);
      if (!out()) wrong ||= `${st.phase} at ${st.t.toFixed(2)}`;
    }
  }
  assert.equal(e.w4.knots[0].phase, 'free');
  assert.equal(wrong, '', `the guide showed a second Dot while she was out (${wrong})`);
  assert.ok(seen.has('flying') && seen.has('picking'), [...seen].join(','));
  for (let i = 0; i < 5; i++) r.frame({});
  assert.equal(out(), false, 'back with him: not out');
});
