/**
 * THE BOTS AND THE POLITE TROLLEY (ENG-W5B; tools/inspect/firsttimer.ts TROLLEY_SKILL; the trolley toy direct/trolleyHarness.ts, 5-83):
 * every bot (the first-timer kid and adult, the child, middle and expert tiers), both settings, gets past all three trolleys to the
 * shrine unrescued, never pushed or squeezed by one. On seed 1 they take the hop (onto its top or over: every bot already hops a block);
 * on seed 2 they WAIT on the bark (TROLLEY_SKILL.wait) and pass each trolley while it is home, never on its top. The level check passes
 * the toy. Planted: TROLLEY_SKILL.wait off, the seed-2 bots never wait: they climb over (RED for the wait way). And SOFT_SKILL.keepMoving
 * off, a bot that stops on a trolley's offered seat sits in it, and W5A's wiggle (SOFT_SKILL.wiggle) frees it: it still gets through.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect } from './direct/lay.ts';
import { withFixtureConfig, type RealPlay } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { validateStage } from './levelCheck.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { TROLLEY, trolleyGap, type Trolley, type TrolleyState } from './w5Kit.ts';
import { TROLLEY_TOY, trolleyToyLayout } from './direct/trolleyHarness.ts';

const { castRun, CAST_BOTS } = await import('../../tools/inspect/castBots.ts');
const { SOFT_SKILL, TROLLEY_SKILL, firstTimer } = await import('../../tools/inspect/firsttimer.ts');

function onToy<X>(fn: () => X): X {
  DIRECT_LEVELS[TROLLEY_TOY] = { id: TROLLEY_TOY, layouts: [{ normal: trolleyToyLayout('normal'), easy: trolleyToyLayout('easy') }] };
  try {
    return withFixtureConfig(threadFixtureLevel(TROLLEY_TOY), fn);
  } finally {
    delete DIRECT_LEVELS[TROLLEY_TOY];
    setDifficulty('normal');
  }
}

type View = ReadonlyArray<{ tr: Trolley; st: TrolleyState }>;
/** one bot's run, watched: frames pushed into a trolley's body, sits, and for each trolley whether he rode its top and whether he went
 *  past it (from short of its stretch to beyond it) while it was home */
function watched(bot: string, s: 'normal' | 'easy', seed: number) {
  setDifficulty(s);
  let inside = 0, sits = 0, was = false;
  const rode = [false, false, false], pastHome = [false, false, false], side: number[] = [];
  firstTimer(TROLLEY_TOY, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
    const w5 = (sim.e as unknown as { w5: { held: boolean; softNow: { phase: string }; trolleyView: View } | null }).w5;
    if (!w5) return;
    const p = sim.p;
    const h = w5.held && w5.softNow.phase !== 'pop';
    if (h && !was) sits++;
    was = h;
    w5.trolleyView.forEach(({ tr, st }, i) => {
      const body = st.phase !== 'home' && trolleyGap(st.x, p.x, 1) < -1 && trolleyGap(st.x, p.x, -1) < -1;
      // (pushed or squeezed: his middle inside its body under its top. His outline may lap its side by a few px as he steps down off its
      //  end, as off any block: STAND_SIDE)
      if (st.phase !== 'home' && p.x > st.x + 2 && p.x < st.x + TROLLEY.w - 2 && p.y > tr.y - TROLLEY.h + 4 && p.y <= tr.y + 2) inside++;
      if (body && p.grounded && Math.abs(p.y - (tr.y - TROLLEY.h)) < 2) rode[i] = true;
      const now = p.x < tr.x0 ? -1 : p.x > tr.x1 ? 1 : 0;
      if (side[i] !== undefined && now !== side[i] && now === 1 && st.phase === 'home') pastHome[i] = true;
      if (now !== 0) side[i] = now;
    });
  } });
  const r = castRun(bot, s, TROLLEY_TOY, seed);
  return { r, inside, sits, rode, pastHome };
}

test('the level check passes the trolley toy, both settings', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s);
    const v = validateStage(layDirect(threadFixtureLevel(TROLLEY_TOY), trolleyToyLayout(s), s));
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
  }
  setDifficulty('normal');
});

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    for (const seed of [1, 2]) {
      test(`${bot} ${s} seed ${seed}: past all three trolleys (${seed % 2 ? 'the hop' : 'waiting'}), to the shrine unrescued, never pushed`, (t) => {
        onToy(() => {
          const { r, inside, sits, rode, pastHome } = watched(bot, s, seed);
          t.diagnostic(`${bot} ${s} ${seed}: ${r.end} in ${r.time.toFixed(1)} s, rescues ${r.rescues}, inside ${inside}, sits ${sits}, rode ${rode}, pastHome ${pastHome}`);
          assert.equal(r.end, 'shrine');
          assert.ok(r.pass && r.rescues === 0, `rescues ${r.rescues}`);
          assert.equal(inside, 0, 'never pushed or squeezed by a trolley');
          assert.equal(sits, 0, 'never sat in a seat');
          if (seed % 2 === 0) assert.ok(pastHome.some(Boolean) && rode.every((x) => !x), `waited: past a trolley while it was home, never on its top (rode ${rode})`);
        });
      });
    }
  }
}

test('planted: TROLLEY_SKILL.wait off, the waiting bots never wait: they go over the trolleys (RED for the wait way)', () => {
  onToy(() => {
    TROLLEY_SKILL.wait = false;
    try {
      const { r, rode } = watched('adult', 'normal', 2);
      assert.ok(rode.some(Boolean), `without the skill the adult rides a trolley's top (rode ${rode})`);
      assert.equal(r.end, 'shrine', 'and still gets past by the hop');
    } finally {
      TROLLEY_SKILL.wait = true;
    }
  });
});

test('planted: SOFT_SKILL.keepMoving off, the child stops on an offered seat and sits; the wiggle frees it each time and it gets through', () => {
  onToy(() => {
    SOFT_SKILL.keepMoving = false;
    try {
      let sits = 0;
      for (const seed of [1, 3, 5]) {
        const w = watched('child', 'normal', seed);
        sits += w.sits;
        assert.equal(w.r.end, 'shrine', `seed ${seed}: through`);
        assert.equal(w.inside, 0, 'never pushed');
      }
      assert.ok(sits > 0, `it sat in a seat (${sits} times)`);
    } finally {
      SOFT_SKILL.keepMoving = true;
    }
  });
});
