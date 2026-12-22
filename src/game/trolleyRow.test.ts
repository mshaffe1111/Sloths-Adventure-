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
import { SOFT, TROLLEY, trolleyGap, type Trolley, type TrolleyState } from './w5Kit.ts';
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


/** a trolley's solid body as the engine has it now (narrowed over its seat's inner end while the seat is out) */
const bodyOf = (sim: RealPlay, tr: { body?: number }) => (sim.e as unknown as { platforms: Array<{ id: number; x: number; width: number }> }).platforms.find((q) => q.id === tr.body);
const bodyX = (sim: RealPlay, tr: { body?: number }, st: { x: number }) => bodyOf(sim, tr)?.x ?? st.x;
const bodyW = (sim: RealPlay, tr: { body?: number }) => bodyOf(sim, tr)?.width ?? TROLLEY.w;
type View = ReadonlyArray<{ tr: Trolley; st: TrolleyState }>;
/** one bot's run, watched: frames pushed into a trolley's body, sits, and for each trolley whether he rode its top and whether he went
 *  past it (from short of its stretch to beyond it) while it was home */
function watched(bot: string, s: 'normal' | 'easy', seed: number, seatOnce = false) {
  setDifficulty(s);
  let inside = 0, sits = 0, was = false, placed = false, mostHeld = 0, held = 0;
  const rode = [false, false, false], pastHome = [false, false, false], side: number[] = [];
  firstTimer(TROLLEY_TOY, seed, CAST_BOTS[bot][s]!, { cap: 1200, dotSetting: true, onFrame: (sim: RealPlay) => {
    const w5 = (sim.e as unknown as { w5: { held: boolean; softNow: { phase: string }; trolleyView: View } | null }).w5;
    if (!w5) return;
    const p = sim.p;
    // (seatOnce: the first time a seat is out near him, the harness sets him in it, once: what the bot does from there is its own)
    if (seatOnce && !placed && p.grounded) {
      for (const { tr } of w5.trolleyView) {
        const q = (sim.e as unknown as { platforms: Array<{ id: number; x: number; y: number; width: number; broken?: boolean }> }).platforms.find((r) => r.id === tr.seatId);
        if (q && !q.broken && Math.abs(q.x - p.x) < 260) {
          // (in its seat and sitting: the soft rule's seat as W5Play sets it when he sits (w5Play.ts, r.sat), held from this frame)
          sim.stand(q.x + 12, q.y);
          const span = { x0: q.x, x1: q.x + q.width, y: q.y };
          Object.assign(w5 as unknown as Record<string, unknown>, {
            soft: { droop: 1, stopped: 0, phase: 'sink', t: 0, wig: 0, push: 0, lastDir: 0, dir: 0, idle: 1 },
            seat: { x: p.x, y: p.y, span, back: -1, land: { x: q.x - SOFT.past, y: tr.y } },
          });
          placed = true;
          break;
        }
      }
    }
    const h = w5.held && w5.softNow.phase !== 'pop';
    held = h ? held + 1 / 30 : 0;
    mostHeld = Math.max(mostHeld, held);
    if (h && !was) sits++;
    was = h;
    w5.trolleyView.forEach(({ tr, st }, i) => {
      const body = st.phase !== 'home' && trolleyGap(st.x, p.x, 1) < -1 && trolleyGap(st.x, p.x, -1) < -1;
      // (pushed or squeezed: his middle inside its body under its top. His outline may lap its side by a few px as he steps down off its
      //  end, as off any block: STAND_SIDE)
      if (st.phase !== 'home' && p.x > bodyX(sim, tr, st) + 2 && p.x < bodyX(sim, tr, st) + bodyW(sim, tr) - 2 && p.y > tr.y - TROLLEY.h + 4 && p.y <= tr.y + 2) inside++;
      if (body && p.grounded && Math.abs(p.y - (tr.y - TROLLEY.h)) < 2) rode[i] = true;
      const now = p.x < tr.x0 ? -1 : p.x > tr.x1 ? 1 : 0;
      if (side[i] !== undefined && now !== side[i] && now === 1 && st.phase === 'home') pastHome[i] = true;
      if (now !== 0) side[i] = now;
    });
  } });
  const r = castRun(bot, s, TROLLEY_TOY, seed);
  return { r, inside, sits, rode, pastHome, placed, mostHeld };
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

for (const bot of Object.keys(CAST_BOTS)) {
  for (const s of Object.keys(CAST_BOTS[bot]) as Array<'normal' | 'easy'>) {
    test(`${bot} ${s}: set in a trolley's seat (the painted seat is a step, so a bot never stops in it by itself), it wiggles free (W5A's SOFT_SKILL) and goes on; planted wiggle off: held to the seat's give-up (RED, Normal)`, () => {
      onToy(() => {
        const w = watched(bot, s, 2, true);
        assert.ok(w.placed && w.sits > 0, `set in a seat and sat (${w.sits})`);
        assert.equal(w.r.end, 'shrine');
        assert.ok(w.mostHeld < (s === 'easy' ? 2.2 : SOFT.sink + 1.6), `freed in ${w.mostHeld.toFixed(2)} s`);
        assert.equal(w.inside, 0, 'never pushed');
        if (s === 'normal' && bot === 'child') {
          SOFT_SKILL.wiggle = false;
          try {
            const bad = watched(bot, s, 2, true);
            assert.ok(bad.mostHeld > SOFT.giveUp - 0.5, `planted: held ${bad.mostHeld.toFixed(2)} s`);
          } finally {
            SOFT_SKILL.wiggle = true;
          }
        }
      });
    });
  }
}
